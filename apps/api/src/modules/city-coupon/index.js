const routes = require('express').Router();
const { createHash } = require('node:crypto');
const { requireAuth } = require('../../common/middleware/authorize');
const rateLimit = require('../../common/middleware/rateLimit');
const { success } = require('../../common/response');
const { ValidationError, ConflictError, NotFoundError } = require('../../common/utils/error');
const db = require('../../config/database');
const catalogImage = require('../../common/utils/catalogImage');
const { ENABLE_PUBLIC_DEMO } = require('../../config/env');
const { offers, shops, schedule, claim, simulate } = require('./campaign');

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const omit = { owner: true };
routes.get('/assets/:slot', catalogImage('city-coupon'));
routes.use(requireAuth, (req, res, next) => {
  // 公共演示共用账号，按浏览器隔离券包。正常登录时以认证身份为准。
  const key = ENABLE_PUBLIC_DEMO ? req.get('X-City-Session') : '';
  if (ENABLE_PUBLIC_DEMO && !uuid.test(key)) throw new ValidationError('请重新进入应用');
  req.owner = createHash('sha256').update(req.user.id + ':' + key).digest('hex');
  next();
});

routes.get('/', async (req, res) => {
  const now = Date.now();
  const { batches, expiresAt } = schedule(now);
  const [tickets, counts] = await db.$transaction([
    db.cityCoupon.findMany({ where: { owner: req.owner }, orderBy: { claimedAt: 'desc' }, omit }),
    db.cityCoupon.groupBy({ by: ['batch', 'kind'], where: { batch: { gte: new Date(batches[0]) } }, _count: true }),
  ]);
  res.json(success({ now, offers, shops, tickets, expiresAt, batches: batches.map(start => ({
    start, remaining: offers.map(o => Math.max(0, o.quota -
      (counts.find(c => +c.batch === start && c.kind === o.id)?._count || 0))),
  })) }));
});

routes.use(rateLimit(40, 60000));
routes.post('/claim', async (req, res) => {
  const data = claim(req.body, Date.now());
  const ticket = await db.$transaction(async tx => {
    // 同一券种的库存检查和领取串行执行，跨场次限领由每日唯一键保护。
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(159, ${data.kind}::integer)`;
    claim(req.body, Date.now());
    const where = { kind: data.kind, batch: data.batch };
    const count = await tx.cityCoupon.count({ where });
    if (count >= offers[data.kind].quota) throw new ConflictError('本场已领完');
    const { owner } = req;
    if (await tx.cityCoupon.findFirst({ where: { owner, day: data.day, kind: data.kind } }))
      throw new ConflictError('今天已经领取过这张券');
    return tx.cityCoupon.create({ data: { ...data, owner }, omit });
  });
  res.json(success(ticket));
});

// 仅更新本应用的模拟记录，不接受专项场景的商户凭证。
routes.post('/:id/simulate', async (req, res) => {
  if (!uuid.test(req.params.id)) throw new ValidationError('券编号无效');
  const where = { id: req.params.id, owner: req.owner };
  const ticket = await db.cityCoupon.findFirst({ where });
  if (!ticket) throw new NotFoundError('未找到消费券');
  const data = simulate(ticket, req.body, Date.now());
  const result = await db.cityCoupon.updateMany({ where: { ...where, usedAt: null, expiresAt: { gt: data.usedAt } }, data });
  if (!result.count) throw new ConflictError('该券已使用或过期');
  res.json(success({ id: ticket.id, ...data }));
});
module.exports = { routes };
