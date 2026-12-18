export const dishes = {
  pork: ['红烧肉', '五花肉、姜、葱、冰糖', '咸甜 · 不辣', '大豆、小麦'],
  fish: ['清蒸鱼', '鲈鱼、葱姜、蒸鱼豉油', '清淡 · 有鱼刺', '鱼、大豆、小麦'],
  chicken: ['宫保鸡丁', '鸡肉、花生、辣椒', '微辣', '花生、大豆、小麦'],
  beef: ['番茄牛腩', '番茄、牛腩、土豆', '酸甜', '大豆'],
  greens: ['蒜蓉青菜', '青菜、蒜末', '清淡', '无特殊标注'],
  egg: ['番茄炒蛋', '鸡蛋、番茄', '酸甜', '蛋'],
  tofu: ['香菇豆腐', '豆腐、香菇、葱花', '鲜香', '大豆'],
  potato: ['清炒土豆丝', '土豆、青椒', '爽口', '无特殊标注'],
  rice: ['白米饭', '大米', '软糯', '无特殊标注'],
  soup: ['紫菜蛋汤', '紫菜、鸡蛋', '清淡', '蛋'],
};
export const meats = Object.keys(dishes).slice(0, 4),
  veg = Object.keys(dishes).slice(4, 8);
export const sets = [
  { title: '红烧肉套餐', items: ['pork', 'greens', 'potato'], price: 16, tag: '醇香' },
  { title: '清蒸鱼套餐', items: ['fish', 'tofu', 'greens'], price: 18, tag: '清鲜' },
  { title: '宫保鸡丁饭', items: ['chicken', 'greens', 'potato'], price: 15, tag: '微辣' },
];
// 本机旧订单按套餐下标保存，保留已下架套餐的名称和单价。
const orderSets = [
  ...sets,
  { title: '番茄牛腩', price: 19 },
  { title: '红烧肉双蔬饭', price: 16 },
  { title: '鲈鱼土豆丝饭', price: 18 },
];
export const stores = [
  ['幸福社区店', '海安路 18 号 · 社区中心一楼', '320 m'],
  ['邻里中心店', '春晖路 26 号 · 南门旁', '850 m'],
  ['清河社区店', '清河路 8 号 · 便民中心一楼', '1.6 km'],
];
export const methods = ['堂食', '自提', '配送'],
  meals = ['午餐', '晚餐'],
  payments = ['微信支付', '支付宝', '食堂余额'];
export const title = (d) => orderSets[d.set]?.title || '自选配餐 · 1 荤 2 素';
export const names = (d) =>
  d.items
    .filter(Boolean)
    .map((i) => dishes[i][0])
    .join('、');
export const slots = (d) =>
  d.mode === 0
    ? ['11:00', '11:10', '11:20', '11:30', '12:00', '12:30'].map((t) => shift(t, d.meal * 6))
    : ['11:00', '11:20', '11:40', '12:00', '12:20', '12:40'].map(
        (t) => shift(t, d.meal * 6) + ' – ' + shift(t, d.meal * 6, 20),
      );
function shift(t, h, m = 0) {
  let [a, b] = t.split(':').map(Number);
  return a + h + Math.floor((b + m) / 60) + ':' + String((b + m) % 60).padStart(2, '0');
}
export const schedule = (d) => ['今天', '明天'][d.day] + meals[d.meal] + ' ' + slots(d)[d.slot];
export const full = (d) =>
  d.items.length === 3 &&
  meats.includes(d.items[0]) &&
  d.items.slice(1).every((k) => veg.includes(k)) &&
  d.items[1] !== d.items[2];
export const empty = {
  items: ['pork'],
  set: -1,
  qty: 1,
  rice: '正常饭量',
  extra: 0,
  soup: 0,
  day: 0,
  meal: 0,
  mode: 0,
  slot: 3,
  note: '',
  person: 0,
  address: 0,
  store: 0,
};
export const outside = (store, address) => store !== 1 && !!address.other;
export function fees(d) {
  const food = (orderSets[d.set]?.price ?? 15) * d.qty + d.extra + d.soup * 2;
  const pack = d.mode ? d.qty : 0,
    delivery = d.mode === 2 ? 3 : 0;
  return { food, pack, delivery, gross: food + pack + delivery };
}
export function discount(state, d) {
  const p = state.people[d.person];
  if (!p?.benefit || p.stage !== '已通过' || p.authorized === false) return 0;
  return state.orders.some(
    (o) =>
      o.id !== d.id &&
      o.discount &&
      o.person === d.person &&
      o.day === d.day &&
      o.meal === d.meal &&
      !['已退款', '待支付', '已取消'].includes(o.status),
  )
    ? 0
    : p.benefit;
}
export function quote(state, d) {
  const { gross } = fees(d),
    cut = discount(state, d);
  return {
    ...d,
    discount: cut,
    total: gross - cut,
    recipient: state.people[d.person].name,
    addr: state.addresses[d.address],
  };
}
export const statuses = [
  ['已付款', '备餐中', '待取餐', '已完成'],
  ['已付款', '待备餐', '待自提', '已完成'],
  ['已付款', '备餐中', '配送中', '已送达', '已完成'],
];
export const active = (o) => statuses[o.mode].slice(0, -1).includes(o.status);
export const returned = (o) => ['退款中', '已退款', '售后中', '已解决'].includes(o.status);
export const orderKey = (o) =>
  o.status === '待支付' ? '待支付' : returned(o) ? '售后' : active(o) ? '进行中' : '已完成';
export const uid = () => String(Date.now());
export function initial() {
  const state = {
    draft: { ...empty },
    care: false,
    large: false,
    contrast: true,
    speed: '慢速',
    audio: true,
    balance: 26,
    read: false,
    people: [
      { name: '林女士', phone: '138 **** 6028', relation: '本人' },
      {
        name: '王秀兰',
        phone: '156 **** 9120',
        relation: '母亲',
        stage: '已通过',
        benefit: 5,
        authorized: true,
        address: 1,
      },
    ],
    addresses: [
      { place: '幸福花园', door: '3 幢 201 室', tag: '家', name: '林女士', phone: '138 **** 6028' },
      { place: '春晖里', door: '6 幢 102 室', tag: '家人', name: '王女士', phone: '156 **** 9120' },
      {
        place: '滨河大厦',
        door: 'A 座 802 室',
        tag: '公司',
        name: '林女士',
        phone: '138 **** 6028',
        other: true,
      },
    ],
    orders: [],
    alerts: [true, true, true, true, true, false],
    privacy: [false, false, true],
  };
  state.orders = ['配送中', '待支付', '已完成'].map((status, i) => ({
    ...quote(state, {
      ...empty,
      items: ['pork', 'greens', 'egg'],
      mode: 2 - i,
      slot: i === 2 ? 3 : 2,
      meal: i === 0 ? 1 : 0,
    }),
    status,
    id: '2026121800' + (36 - i),
    code: ['C036', 'B128', 'A034'][i],
    payment: payments[0],
  }));
  return state;
}
