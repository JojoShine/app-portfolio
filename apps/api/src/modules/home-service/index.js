const routes = require('express').Router();
const { createHash } = require('node:crypto');
const { requireAuth } = require('../../common/middleware/authorize');
const rateLimit = require('../../common/middleware/rateLimit');
const { success } = require('../../common/response');
const { ValidationError, ConflictError, NotFoundError } = require('../../common/utils/error');
const db = require('../../config/database');
const catalogImage = require('../../common/utils/catalogImage');
const catalog = require('./catalog');
const { create, change } = require('./orders');

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const occupied = now => ({ OR: [{ status: { in: ['paid','travel','working'] } }, { status: 'pending', expiresAt: { gt: now } }] });
routes.get('/assets/:slot', catalogImage('home-service'));
routes.use(requireAuth, (req, res, next) => {
  // 公共体验账号在不同浏览器间共享，额外隔离各浏览器的订单与优惠券。
  const key = req.get('X-Home-Session');
  if (!uuid.test(key)) throw new ValidationError('请重新进入应用');
  req.owner = createHash('sha256').update(req.user.id + ':' + key).digest('hex');
  next();
});

routes.get('/', async (req, res) => {
  const now = new Date();
  const [orders, busy] = await db.$transaction([
    db.homeServiceOrder.findMany({ where: { userId: req.owner }, orderBy: { createdAt: 'desc' }, omit: { userId: true } }),
    db.homeServiceOrder.findMany({ where: { ...occupied(now), endsAt: { gt: now } },
      select: { workerId: true, startsAt: true, endsAt: true } }),
  ]);
  res.json(success({ ...catalog, orders, busy, now: now.getTime() }));
});

async function checkFree(tx, workerId, start, end) {
  const match = await tx.homeServiceOrder.findFirst({ where: { workerId, ...occupied(new Date()),
    startsAt: { lt: end }, endsAt: { gt: start } }, select: { id: true } });
  if (match) throw new ConflictError('该时段已被预订，请重新选择');
}

async function lock(tx, owner, workerId) {
  // 同一用户跨人员用券、同一人员跨用户占时，统一按用户再人员的顺序加锁。
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(157, hashtext(${owner}))`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(158, ${workerId}::integer)`;
}

routes.use(rateLimit(35, 60000));
routes.post('/orders', async (req, res) => {
  const { workerId } = create(req.body, Date.now());
  const order = await db.$transaction(async tx => {
    await lock(tx, req.owner, workerId);
    const data = create(req.body, Date.now());
    await checkFree(tx, workerId, data.startsAt, data.endsAt);
    if (data.coupon && await tx.homeServiceOrder.findFirst({ where: { userId: req.owner, coupon: data.coupon,
      OR: [{ status: { notIn: ['pending', 'cancelled'] } }, { status: 'pending', expiresAt: { gt: new Date() } }] } })) {
      throw new ConflictError('该优惠券已被使用');
    }
    return tx.homeServiceOrder.create({ data: { ...data, userId: req.owner }, omit: { userId: true } });
  });
  res.json(success(order));
});

routes.post('/orders/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  const body = req.body || {};
  if (!uuid.test(id)) throw new ValidationError('订单编号无效');
  const where = { id, userId: req.owner };
  const saved = await db.$transaction(async tx => {
    const current = await tx.homeServiceOrder.findFirst({ where, select: { workerId: true } });
    if (!current) throw new NotFoundError('订单不存在');
    await lock(tx, req.owner, current.workerId);
    const order = await tx.homeServiceOrder.findFirst({ where });
    if (!order) throw new NotFoundError('订单不存在');
    if (['review','claim'].includes(action)) {
      const files = body.files;
      if (!Array.isArray(files) || files.length > 6 || files.some(f => typeof f !== 'string' || !uuid.test(f)) ||
          (files.length && await tx.file.count({ where: { id: { in: files }, uploadedBy: req.user.id, isPublic: false, fileType: 'image' } }) !== files.length)) {
        throw new ValidationError('请检查附件');
      }
    }
    const data = change(order, action, body, Date.now());
    if (data.endsAt) await checkFree(tx, order.workerId, order.endsAt, data.endsAt);
    return tx.homeServiceOrder.update({ where, data, omit: { userId: true } });
  });
  res.json(success(saved));
});
module.exports = { routes };
