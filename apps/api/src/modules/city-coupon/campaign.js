const { ValidationError, ConflictError } = require('../../common/utils/error');

const offers = [
  ['通用', 50, 150, 600], ['餐饮', 30, 100, 450], ['商超', 20, 60, 500],
  ['零售', 15, 50, 300], ['文旅', 40, 120, 200],
].map(([category, value, minimum, quota], id) => ({ id, category, value, minimum, quota }));

const shops = [
  ['悦邻生活超市（海安店）', '商超', '中坝南路 88 号', 380, 8, 22, 0],
  ['江南小馆', '餐饮', '人民中路 16 号', 650, 10, 22, 1],
  ['拾光书店', '零售', '长江中路 52 号', 920, 9, 21, 2],
  ['云朵咖啡', '餐饮', '安平路 36 号', 1200, 8, 21, 3],
  ['拾光书店·城市文化体验馆', '文旅', '长江中路 52 号 2 楼', 1250, 9, 20, 2],
].map(([name, category, address, distance, open, close, photo], id) => ({
  id, name, category, address, distance, open, close, photo,
  kinds: offers.filter(o => !o.id || o.category === category).map(o => o.id),
}));

const hour = 3600000;
function schedule(now) {
  const local = new Date(now + 8 * hour);
  const day = new Date(local.toISOString().slice(0, 10));
  const batches = [10, 15, 20].map(h => +day + (h - 8) * hour);
  const expiresAt = Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 1, -8);
  return { day, batches, expiresAt, active: batches.findLast(t => t <= now) };
}

function claim(body, now) {
  const offer = offers.find(o => o.id === body?.kind);
  if (!offer) throw new ValidationError('请选择有效的消费券');
  const { day, active, expiresAt } = schedule(now);
  if (!active || body.batch !== active) throw new ConflictError('当前场次不可领取，请刷新');
  return { kind: offer.id, day, batch: new Date(active), expiresAt: new Date(expiresAt) };
}

function simulate(ticket, body, now) {
  if (ticket.usedAt || +ticket.expiresAt <= now) throw new ConflictError('该券已使用或过期');
  const shop = shops.find(s => s.id === body?.shop);
  if (!shop?.kinds.includes(ticket.kind)) throw new ValidationError('请选择适用商户');
  const amount = body.amount;
  if (!Number.isSafeInteger(amount) || amount < offers[ticket.kind].minimum * 100 || amount > 99999999)
    throw new ValidationError('请检查消费金额和用券门槛');
  return { shop: shop.id, amount, usedAt: new Date(now) };
}

module.exports = { schedule, offers, shops, claim, simulate };
