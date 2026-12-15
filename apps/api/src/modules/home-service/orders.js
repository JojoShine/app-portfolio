const { services, workers, coupons } = require('./catalog');
const { ValidationError, ConflictError } = require('../../common/utils/error');
const minute = 60000;
const day = 1440 * minute;
const startOfDay = now => Math.floor((now + 8 * 3600000) / day) * day - 8 * 3600000;
const total = row => row.price * row.quantity + row.extra - row.discount;

function text(value, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new ValidationError('请检查填写内容及长度');
  return value.trim();
}

function create(input, now) {
  const worker = workers.find(w => w.id === input?.workerId);
  const service = services.find(s => s.id === input?.serviceId);
  const option = service?.options.find(o => o.minutes === input.minutes);
  if (!option || !worker?.groups.includes(service.category)) throw new ValidationError('人员或服务选择有误');
  const { startsAt, quantity, coupon, address, remark } = input;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 3 || !Number.isSafeInteger(startsAt) ||
      startsAt <= now || startsAt >= startOfDay(now) + 14 * day) throw new ValidationError('请选择可预约的日期和数量');
  const time = (startsAt - startOfDay(startsAt)) / minute;
  const end = startsAt + option.minutes * quantity * minute;
  if (time % 30 || time < 540 ||
      time > 1170 || end > startOfDay(startsAt) + 21 * 3600000) throw new ValidationError('请选择营业时间内的可预约时段');
  const voucher = coupons.find(c => c.id === coupon);
  if (coupon != null && (!voucher || (voucher.code && voucher.code !== input.code) || voucher.minimum > option.price * quantity ||
      (voucher.category !== null && voucher.category !== service.category))) throw new ValidationError('优惠券不可用');
  if (typeof address?.phone !== 'string' || !/^1\d{2}\*{4}\d{4}$/.test(address.phone)) throw new ValidationError('请核对联系方式');
  return { workerId: worker.id, serviceId: service.id, startsAt: new Date(startsAt), endsAt: new Date(end),
    expiresAt: new Date(Math.min(startsAt, now + 15 * minute)), status: 'pending', quantity, price: option.price,
    coupon: voucher?.id ?? null, discount: voucher?.value || 0,
    details: { minutes: option.minutes, address: { title: text(address.title, 60), area: text(address.area, 40),
      name: text(address.name, 20), phone: address.phone }, remark: remark ? text(remark, 200) : '' } };
}

function change(row, action, body, now) {
  const state = row.status;
  if (state === 'pending' && row.expiresAt <= now) throw new ConflictError('支付超时，请重新预约');
  if (action === 'cancel' && ['pending','paid','travel'].includes(state)) return { status: 'cancelled' };
  if (action === 'pay' && state === 'pending') {
    if (!['微信支付','支付宝','银行卡支付'].includes(body.payment)) throw new ValidationError('请选择支付方式');
    return { status: 'paid', payment: body.payment };
  }
  if (action === 'depart' && state === 'paid') return { status: 'travel' };
  if (action === 'start' && state === 'travel') return { status: 'working', startedAt: new Date(now) };
  if (action === 'finish' && state === 'working') return { status: 'done' };
  if (action === 'extend' && state === 'working') {
    if (body.end !== row.endsAt.getTime()) throw new ConflictError('时长已更新，请重新确认');
    const end = body.end + 30 * minute;
    if (end > startOfDay(row.startsAt.getTime()) + 1260 * minute) throw new ConflictError('已超出服务时间');
    return { endsAt: new Date(end), extra: row.extra + Math.ceil(30 * row.price / row.details.minutes) };
  }
  if (action === 'review' && state === 'done' && !row.review) {
    if (![1,2,3,4,5].includes(body.rating) || !Array.isArray(body.tags) || body.tags.length > 6) throw new ValidationError('请检查评价内容');
    return { status: 'reviewed', review: { rating: body.rating, tags: body.tags.map(t => text(t, 12)),
      content: body.content ? text(body.content, 300) : '', anonymous: !!body.anonymous, files: body.files } };
  }
  if (action === 'claim' && ['done','reviewed'].includes(state) && !row.claim) {
    if (!['申请退款','申请返工'].includes(body.type) || !Number.isSafeInteger(body.cents) ||
      body.cents > total(row) * 100 || (body.type === '申请退款' ? body.cents <= 0 : body.cents !== 0) ||
      typeof body.phone !== 'string' || !/^1\d{2}\*{4}\d{4}$/.test(body.phone)) throw new ValidationError('请核对售后类型、金额及联系方式');
    return { status: 'claim', claim: { type: body.type, reason: text(body.reason, 50), content: text(body.content, 300),
      cents: body.cents, phone: body.phone, files: body.files } };
  }
  throw new ConflictError('订单状态已变化，请刷新后再试');
}

module.exports = { create, change, total };
