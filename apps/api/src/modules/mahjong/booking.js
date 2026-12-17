const { ValidationError, ConflictError } = require('../../common/utils/error');

const HOUR = 3600000;
const DAY = 24 * HOUR;
const stores = [
  { id: 1, name: '雀喜麻将 · 万象城店', address: '万象路88号 3楼 301室', guide: '乘电梯到 3 楼，出电梯右转第一间' },
  { id: 2, name: '雀喜麻将 · 湖滨店', address: '湖滨路16号 2楼 206室', guide: '从北门进入，乘电梯到 2 楼，左转至走廊尽头' },
];
const rooms = [
  { id: 11, store: 1, name: '青竹', type: '标准间', seats: 4, feature: '独立空调', rate: 28, photo: 0 },
  { id: 12, store: 1, name: '听雨', type: '舒适间', seats: 4, feature: '独立卫浴', rate: 38, photo: 1 },
  { id: 13, store: 1, name: '云栖', type: '豪华间', seats: 6, feature: '休闲沙发', rate: 58, photo: 2 },
  { id: 21, store: 2, name: '松间', type: '标准间', seats: 4, feature: '独立空调', rate: 26, photo: 3 },
  { id: 22, store: 2, name: '暖阳', type: '舒适间', seats: 4, feature: '落地窗', rate: 36, photo: 0 },
  { id: 23, store: 2, name: '揽月', type: '豪华间', seats: 6, feature: '休闲沙发', rate: 56, photo: 2 },
];

const welcomeAmount = 20;

function reservation(input, now, claimed = false) {
  if (input?.useWelcomeCoupon !== undefined && typeof input.useWelcomeCoupon !== 'boolean') {
    throw new ValidationError('请选择是否使用新人券');
  }
  if (input?.useWelcomeCoupon && !claimed) throw new ConflictError('请先领取新人券');
  const room = rooms.find(r => r.id === input?.roomId);
  if (!room || ![2, 3, 4, 6].includes(input.hours)) throw new ValidationError('请选择包间和预订时长');
  const midnight = Math.floor((now + 8 * HOUR) / DAY) * DAY - 8 * HOUR;
  const start = input.startsAt === 'now' ? now : input.startsAt;
  if (!Number.isSafeInteger(start) || start < now || start >= midnight + 5 * DAY ||
      (input.startsAt !== 'now' && start % HOUR !== 0)) {
    throw new ValidationError('请选择未来五天内的可用时段');
  }
  return { roomId: room.id, rate: room.rate, discount: input.useWelcomeCoupon ? welcomeAmount : 0,
    startsAt: new Date(start), endsAt: new Date(start + input.hours * HOUR) };
}

function change(order, action, input, now) {
  if (order.cancelledAt) throw new ConflictError('订单已取消');
  if (action === 'cancel') {
    if (order.startsAt.getTime() - now < HOUR / 2) throw new ConflictError('距开始不足 30 分钟，无法取消');
    return { cancelledAt: new Date(now) };
  }
  if (order.startsAt > now || order.endsAt <= now) throw new ConflictError('当前不在预约时段内');
  if (action === 'open') return { openedAt: new Date(now) };
  if (action !== 'extend' || ![1, 2, 3, 4].includes(input?.hours)) throw new ValidationError('请选择续时时长');
  if (input.endsAt !== order.endsAt.toISOString()) throw new ConflictError('订单已更新，请重新确认');
  const end = order.endsAt.getTime() + input.hours * HOUR;
  if (end - order.startsAt.getTime() > DAY) throw new ConflictError('单次预约含续时最多 24 小时');
  return { endsAt: new Date(end) };
}

module.exports = { rooms, stores, reservation, change, welcomeAmount };
