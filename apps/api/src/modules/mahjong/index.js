const routes = require('express').Router();
const { requireAuth } = require('../../common/middleware/authorize');
const rateLimit = require('../../common/middleware/rateLimit');
const { success } = require('../../common/response');
const { ConflictError, NotFoundError, ValidationError } = require('../../common/utils/error');
const db = require('../../config/database');
const catalogImage = require('../../common/utils/catalogImage');
const { rooms, stores, reservation, change, welcomeAmount } = require('./booking');

routes.get('/assets/:slot', catalogImage('mahjong'));
routes.use(requireAuth);
routes.get('/', async (req, res) => {
  const [busy, orders, coupon] = await db.$transaction([
    db.mahjongBooking.findMany({
      where: { cancelledAt: null, endsAt: { gt: new Date() } },
      select: { roomId: true, startsAt: true, endsAt: true },
    }),
    db.mahjongBooking.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } }),
    db.mahjongWelcomeCoupon.findUnique({ where: { userId: req.user.id } }),
  ]);
  const welcome = { amount: welcomeAmount, claimed: !!coupon, used: orders.some(o => o.discount > 0 && !o.cancelledAt) };
  res.json(success({ stores, rooms, busy, orders, welcome, now: Date.now() }));
});

async function lockRoom(tx, roomId) {
  // 预订与续时共用房间事务锁，等待的请求在获得锁后再检查最新占用。
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(156, ${roomId}::integer)`;
}

async function checkFree(tx, roomId, start, end) {
  const conflict = await tx.mahjongBooking.findFirst({
    where: { roomId, cancelledAt: null, startsAt: { lt: end }, endsAt: { gt: start } },
    select: { id: true },
  });
  if (conflict) throw new ConflictError('该时段已被预订，请重新选择时间');
}

routes.use(rateLimit(30, 60000));
routes.post('/welcome', async (req, res) => {
  const userId = req.user.id;
  await db.mahjongWelcomeCoupon.upsert({ where: { userId }, create: { userId }, update: {} });
  res.json(success({ amount: welcomeAmount }));
});

routes.post('/orders', async (req, res) => {
  const userId = req.user.id;
  const coupon = req.body?.useWelcomeCoupon === true && await db.mahjongWelcomeCoupon.findUnique({ where: { userId } });
  const { roomId } = reservation(req.body, Date.now(), !!coupon);
  const order = await db.$transaction(async tx => {
    await lockRoom(tx, roomId);
    const data = reservation(req.body, Date.now(), !!coupon);
    await checkFree(tx, roomId, data.startsAt, data.endsAt);
    try {
      return await tx.mahjongBooking.create({ data: { ...data, userId } });
    } catch (error) {
      // 不同包间的锁互不阻塞，跨房间重复抵扣由数据库唯一索引兜底。
      if (data.discount && error.code === 'P2002') throw new ConflictError('新人券已使用，请重新确认订单');
      throw error;
    }
  });
  res.json(success(order));
});

routes.post('/orders/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  if (!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id) || !['open','extend','cancel'].includes(action)) {
    throw new ValidationError('无效的订单操作');
  }
  const where = { id, userId: req.user.id };
  const order = await db.$transaction(async tx => {
    const current = await tx.mahjongBooking.findFirst({ where, select: { roomId: true } });
    if (!current) throw new NotFoundError('未找到订单');
    await lockRoom(tx, current.roomId);
    const row = await tx.mahjongBooking.findFirst({ where });
    if (!row) throw new NotFoundError('未找到订单');
    const data = change(row, action, req.body, Date.now());
    if (data.endsAt) await checkFree(tx, row.roomId, row.endsAt, data.endsAt);
    return tx.mahjongBooking.update({ where, data });
  });
  res.json(success(order));
});

module.exports = { routes };
