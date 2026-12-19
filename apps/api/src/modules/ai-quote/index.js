const crypto = require('node:crypto');
const router = require('express').Router();
const multer = require('multer');
const db = require('../../config/database');
const env = require('../../config/env');
const { requireAuth } = require('../../common/middleware/authorize');
const rateLimit = require('../../common/middleware/rateLimit');
const { success } = require('../../common/response');
const { ApiError, ConflictError, NotFoundError } = require('../../common/utils/error');
const { check, text, snapshot } = require('./domain');
const { analyze, estimate, recognize } = require('./deepseek');

function uuid(id) {
  check(typeof id === 'string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id), '编号不正确');
  return id;
}

function accessCode(share) {
  if (!share.protected) return '';
  const digest = crypto.createHmac('sha256', env.JWT_SECRET).update('quote-share:' + share.id).digest();
  return String(digest.readUInt32BE(0) % 10000).padStart(4, '0');
}

const ownedShare = share => ({ ...share, code: accessCode(share) });
const event = (type, note = '') => ({ type, note, time: new Date().toISOString() });
const unavailable = () => new ApiError('这条链接已失效', 1410, 410);
const active = id => ({ id, disabledAt: null, expiresAt: { gt: new Date() } });
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

// 客户无需登录。访问码与分享标识均置于请求体，不能经由地址和访问日志泄露。
router.post('/visit', rateLimit(40, 60000), rateLimit(12, 60000, req => req.body?.id), async (req, res) => {
  const { id, action, code, note } = req.body || {};
  const share = await db.quoteShare.findFirst({ where: active(uuid(id)), include: { quote: true } });
  if (!share) throw unavailable();
  if (share.protected && code == null) return res.json(success({ locked: true }));
  if (share.protected && code !== accessCode(share)) throw new ApiError('访问码不正确', 1403, 403);
  if (action === 'status') return res.json(success());
  const { version, project, snapshot: data, createdAt } = share.quote;
  if (action === 'open') {
    if (share.events.length < 100) await db.quoteShare.update({ where: { id }, data: { events: { push: event('客户已查看') } } });
    return res.json(success({ quote: { ...data, project, version, createdAt }, download: share.download,
      feedback: share.feedback, confirmedAt: share.confirmedAt, expiresAt: share.expiresAt }));
  }
  check(action === 'confirm' || (action === 'feedback' && share.feedback), '未开启意见反馈');
  const confirm = action === 'confirm';
  const entry = confirm ? event('客户已确认') : event('客户意见', text(note, 500, true));
  const result = await db.quoteShare.updateMany({
    where: { ...active(id), confirmedAt: null },
    data: { events: { push: entry }, ...(confirm && { confirmedAt: new Date() }) },
  });
  if (!result.count) throw new ConflictError('该链接已关闭或已确认，请重新查看');
  res.json(success(entry));
});

router.use(requireAuth);
const aiLimit = rateLimit(20, 60000);
router.post('/analyze', aiLimit, async (req, res) => res.json(success(await analyze(req.body))));
router.post('/estimate', aiLimit, async (req, res) => res.json(success(await estimate(req.body))));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 0 } });
router.post('/recognize/:kind', aiLimit, upload.single('file'), async (req, res) => {
  check(['audio', 'document'].includes(req.params.kind));
  res.json(success(await recognize(req.file, req.params.kind === 'audio')));
});

router.use(rateLimit(100, 60000, req => req.ip), (req, res, next) => {
  // 公共体验账号共用身份，报价按本机生成的随机工作区进一步隔离。
  const space = uuid(req.get('X-Quote-Space'));
  req.owner = crypto.createHash('sha256').update(req.user.id + ':' + space).digest('hex');
  next();
});

router.get('/versions', async (req, res) => {
  const versions = await db.quoteVersion.findMany({ where: { owner: req.owner }, orderBy: { createdAt: 'desc' },
    select: { project: true, version: true, snapshot: true, reason: true, createdAt: true, archivedAt: true,
      shares: { orderBy: { createdAt: 'desc' } } } });
  res.json(success(versions.map(({ snapshot: data, shares, ...meta }) => ({ ...data, ...meta, shares: shares.map(ownedShare) }))));
});

router.post('/versions', async (req, res) => {
  const { project, base, data, reason } = req.body || {};
  const owner = req.owner;
  const current = await db.quoteVersion.findFirst({ where: { project: uuid(project) }, orderBy: { version: 'desc' } });
  if (current && current.owner !== owner) throw new NotFoundError();
  if (base !== (current?.version || 0) || current?.archivedAt) throw new ConflictError('报价已更新或归档，请重新打开历史报价');
  const version = base + 1;
  try {
    const saved = await db.quoteVersion.create({ data: {
      owner, project, version, snapshot: snapshot(data), reason: text(reason, 160, true),
    } });
    res.json(success({ ...saved.snapshot, project, version, createdAt: saved.createdAt, reason: saved.reason, shares: [] }));
  } catch (err) {
    if (err.code === 'P2002') throw new ConflictError('该版本已保存，请重新打开历史报价');
    throw err;
  }
});

router.post('/archive', async (req, res) => {
  const { count } = await db.quoteVersion.updateMany({
    where: { project: uuid(req.body?.project), owner: req.owner }, data: { archivedAt: new Date() },
  });
  if (!count) throw new NotFoundError();
  res.json(success());
});

router.post('/shares', async (req, res) => {
  const { project, version, days, protected: locked, feedback, download } = req.body || {};
  check([1, 3, 7, 15, 30].includes(days) && Number.isInteger(version));
  check([locked, feedback, download].every(value => typeof value === 'boolean'));
  const owned = await db.quoteVersion.findFirst({ where: { project: uuid(project), version, owner: req.owner, archivedAt: null } });
  if (!owned) throw new NotFoundError();
  const share = await db.quoteShare.create({ data: { project, version, protected: locked, feedback, download,
    expiresAt: new Date(Date.now() + days * 86400000), events: [event('分享链接已创建')] } });
  res.json(success(ownedShare(share)));
});

router.post('/shares/disable', async (req, res) => {
  const { count } = await db.quoteShare.updateMany({ where: { id: uuid(req.body?.id), quote: { owner: req.owner } },
    data: { disabledAt: new Date() } });
  if (!count) throw new NotFoundError();
  res.json(success());
});

module.exports = { routes: router };
