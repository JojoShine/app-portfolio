export const sections = {
  v: '场馆预订',
  host: '发起约球',
  t: '教练预约',
  e: '赛事报名',
  l: '运动课程',
  c: '运动社群',
  map: '运动地图',
  coupons: '体育惠券',
};
export const venues = [
  ['奥体羽毛球馆', '羽毛球', 38, 4.9, 680, '运动中心 · 12 片室内场', '体育路 18 号', '停车场 更衣室 淋浴间'],
  ['城东网球场', '网球', 48, 4.8, 1600, '城东体育公园 · 6 片场地', '东海大道 26 号', '停车场 更衣室'],
  ['跃动篮球公园', '篮球', 60, 4.8, 1200, '人民路 · 室内木地板', '人民路 36 号', '更衣室 淋浴间'],
  ['海安游泳中心', '游泳', 28, 4.8, 2400, '体育馆 · 室内恒温池', '体育路 50 号', '停车场 更衣室 淋浴间'],
  ['凤山公园', '跑步', 0, 4.8, 1800, '滨河步道 · 5 公里', '长江路南门', '停车场'],
].map(([name, sport, price, score, distance, text, address, facilities], i) => ({
  id: 'v' + i,
  name,
  sport,
  price,
  score,
  distance,
  text,
  address,
  facilities,
  photo: i === 4 ? 'park' : 'v' + i,
  cover: ['hall', 'v1', 'v2', 'v3', 'park'][i],
}));
export const games = [
  ['下班羽毛球搭子', 0, 18, 19, 2, 4, 6, 20, true, '大家轮流搭档打双打，每局 11 分。球拍自备，记得带上水。'],
  ['河畔轻松跑 5km', 4, 19, 7, 1, 6, 10, 0, false, '沿河岸步道跑 5 公里，预计每公里 7 分钟，跑完一起拉伸。'],
  [
    '周末网球局',
    1,
    19,
    15,
    2,
    2,
    4,
    48,
    false,
    '新手友好，前半小时练习对拉，之后双打。请自备球拍，现场提供练习球。',
  ],
  ['周日半场 3v3', 2, 20, 16, 2, 5, 6, 20, true, '半场三对三，每局 11 分，带好球鞋和水，开场前 10 分钟集合。'],
].map(([name, v, day, hour, duration, count, max, price, approval, text], i) => ({
  id: 'g' + i,
  name,
  v,
  sport: venues[v].sport,
  day,
  hour,
  duration,
  count,
  max,
  price,
  approval,
  text,
  level: i === 2 ? '新手友好' : '初级及以上',
  field: [3, 0, 2, 1][i],
  photo: 'g' + i,
  cover: ['bird', 'run', 'g2', 'g3'][i],
}));
export const coaches = [
  ['陈扬', 0, 168, 4.9, 386, '初级进阶 / 双打'],
  ['林悦', 1, 198, 4.9, 256, '启蒙 / 正反手'],
  ['许航', 2, 150, 4.8, 219, '运球 / 核心力量'],
].map(([name, v, price, score, total, text], i) => ({
  id: 't' + i,
  name,
  v,
  sport: venues[v].sport,
  price,
  score,
  total,
  text,
  photo: 't' + i,
}));
export const events = [
  ['海安周末羽毛球挑战赛', 0, '12月26日', 39, ['女子单打', '男子单打', '公开组']],
  ['迎新年城市欢乐跑', 4, '1月1日', 0, ['欢乐组 5km', '挑战组 10km']],
  ['街区篮球 3v3 公开赛', 2, '1月9日', 99, ['青年组', '公开组']],
].map(([name, v, date, price, groups], i) => ({
  id: 'e' + i,
  name,
  v,
  date,
  price,
  groups,
  sport: venues[v].sport,
  photo: ['e0', 'g1', 'g3'][i],
  cover: ['match', 'run', 'g3'][i],
}));
export const lessons = [
  ['羽毛球零基础入门', 0, '陈扬', '握拍入门 准备姿势 高远球挥拍 正手发球 前场步法 双打配合'],
  ['跑后拉伸与放松', 4, '可可', '呼吸放松 小腿拉伸 大腿伸展 背部放松'],
  ['网球正手第一课', 1, '林悦', '握拍站位 侧身引拍 转体挥拍 击球点 随挥还原'],
  ['篮球控球入门', 2, '许航', '基本站姿 原地运球 左右手交替 行进运球 急停 变向 保护球 综合练习'],
].map(([name, v, teacher, steps], i) => ({
  id: 'l' + i,
  name,
  v,
  teacher,
  sport: venues[v].sport,
  steps: steps.split(' '),
  photo: 'l' + i,
}));
export const clubs = ['周五羽毛球俱乐部', '凤山晨跑团', '网球初体验', '三分线外篮球社'].map((name, i) => ({
  id: 'c' + i,
  name,
  game: games[i].id,
  sport: games[i].sport,
  total: [128, 306, 82, 113][i],
  photo: ['c0', 'g1', 'g2', 'g3'][i],
  cover: i === 0 ? 'club' : games[i].cover,
}));
export const coupons = [
  ['羽毛球订场券', 15, 80, 'v0'],
  ['游泳体验券', 10, 30, 'v3'],
  ['私教体验券', 30, 150, 't0'],
  ['赛事报名券', 10, 39, 'e0'],
].map(([name, price, min, target], i) => ({
  id: 'q' + i,
  name,
  price,
  min,
  target,
  type: { v: '场馆券', t: '课程券', e: '赛事券' }[target[0]],
}));
export const catalog = { v: venues.slice(0, 4), t: coaches, e: events, g: games, c: clubs, l: lessons };
// Existing orders are separate from the public activities that can be booked.
const samples = [
  { ...games[0], id: 'g4', name: '晚间羽毛球双打', count: 5 },
  { ...events[0], id: 'e3', name: '冬季羽毛球友谊赛', date: '12月20日' },
];
export const items = Object.fromEntries(
  [...samples, ...venues, ...coaches, ...events, ...games, ...clubs, ...lessons, ...coupons].map((x) => [
    x.id,
    x,
  ]),
);
export const days = [18, 19, 20, 21, 22, 23];
const venueHours = [17, 18, 19, 20, 21];
const swimHours = [8, 13, 18];
export const hoursFor = (id) => (id === 'v3' ? swimHours : id === 'v1' ? [16, ...venueHours] : venueHours);
export const swimLabel = (hour) => ['早场', '午场', '晚场'][swimHours.indexOf(hour)];
export const venueFields = [1, 2, 3, 4];
export const distanceLabel = (m) => (m < 1000 ? m + 'm' : m / 1000 + 'km');
export const clock = (h) => String(h).padStart(2, '0') + ':00';
export const period = (x) => clock(x.hour) + '–' + clock(x.hour + x.duration);
export const when = (x) =>
  '12月' +
  x.day +
  '日 ' +
  (x.item === 'v3' && !x.field
    ? swimLabel(x.hour) + ' ' + clock(x.hour) + ' 入场' + (x.quantity ? ' · ' + x.quantity + ' 张' : '')
    : period(x));
export const money = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export function initial() {
  return {
    profile: {
      name: '小雨',
      sport: '羽毛球、慢跑、网球',
      bio: '下班运动，周末看球。',
      area: '海安城区',
      level: '初级',
      visibility: '仅球友可见',
    },
    fav: ['v0', 'g2', 't0', 'l0'],
    claimed: ['q1'],
    posts: [],
    joined: [],
    messages: [],
    progress: { l0: [0, 1, 2] },
    hosted: [],
    read: false,
    orders: [
      { id: '1001', item: 'v0', day: 18, hour: 19, duration: 2, field: 3, total: 120 },
      { id: '1002', item: 'g4', ...schedule(games[0]), total: 20 },
      { id: '1003', item: 't0', day: 19, hour: 10, duration: 1, total: 168 },
      { id: '1004', item: 'e3', group: '女子单打', total: 39 },
    ].map((o, i) => ({ ...o, status: '待使用', code: String(82706119 + i) })),
  };
}
export function schedule({ day, hour, duration, field }) {
  return { day, hour, duration, field };
}
export function slotPrice(item, h) {
  return item.id === 'v0' && h >= 18 ? 60 : item.price;
}
export function remainingFields(orders, id, day, hour) {
  if (id === 'v3') return Number(!unavailable(orders, id, day, hour));
  return venueFields.filter((field) => !unavailable(orders, id, day, hour, field)).length;
}
export function unavailable(orders, id, day, hour, field) {
  if (
    id.startsWith('v') &&
    ['2-17', '1-18', '3-18', '1-19', '2-19', '4-20', '3-21'].includes(field + '-' + (hour + 18 - day))
  )
    return true;
  return orders.some(
    (o) =>
      o.status !== '售后' &&
      o.item === id &&
      o.day === day &&
      (id === 'v3' || o.field === field) &&
      o.hour <= hour &&
      hour < o.hour + o.duration,
  );
}
export function eligible(state, item, total) {
  return coupons.filter(
    (q) =>
      q.target === item &&
      q.min <= total &&
      state.claimed.includes(q.id) &&
      !state.orders.some((o) => o.coupon === q.id && o.status !== '售后'),
  );
}
export function createOrder(state, draft, coupon) {
  const x = items[draft.item];
  if (!x) throw new Error('未找到项目');
  const kind = x.id[0];
  if (!['g', 'v', 't', 'e'].includes(kind) || x.id === 'v4') throw new Error('该项目不可预订');
  if (kind === 'e' && !x.groups.includes(draft.group)) throw new Error('请选择参赛组别');
  if (kind === 'g' && x.count >= x.max) throw new Error('球局已满');
  let total = x.price;
  if (kind === 'v' || kind === 't') {
    const { day, hour, field, duration } = draft;
    const swim = x.id === 'v3';
    const quantity = swim ? (draft.quantity ?? 1) : 1;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 4) throw new Error('请选择有效票数');
    if (
      !days.includes(day) ||
      !Number.isInteger(hour) ||
      !Number.isInteger(duration) ||
      duration < 1 ||
      (kind === 't'
        ? duration !== 1 || hour < 9 || hour > 20 || field != null
        : !hoursFor(x.id).includes(hour) ||
          (swim ? field != null || duration !== 1 : !venueFields.includes(field) || hour + duration > 22))
    )
      throw new Error('请选择有效时段');
    total = 0;
    for (let t = hour; t < hour + duration; t++) {
      if (unavailable(state.orders, x.id, day, t, field)) throw new Error('时段已被预订，请重新选择');
      total += slotPrice(x, t) * quantity;
    }
  } else if (state.orders.some((o) => o.item === x.id && o.status !== '售后')) throw new Error('请勿重复报名');
  const discount = eligible(state, x.id, total).find((q) => q.id === coupon);
  if (coupon && !discount) throw new Error('此券不可用，请重新选择');
  return {
    ...draft,
    total: total - (discount?.price || 0),
    coupon,
    id: uid(),
    status: '待使用',
    code: String(Math.floor(Math.random() * 90000000) + 10000000),
  };
}

export function expire(state, now) {
  if (!state.orders.some((o) => o.status === '待付款' && o.expires <= now)) return state;
  return {
    ...state,
    orders: state.orders.map((o) =>
      o.status === '待付款' && o.expires <= now ? { ...o, status: '售后', refund: 0, reason: '支付超时' } : o,
    ),
  };
}
