export const homes = [
  [
    1,
    '海安悦府',
    '整租',
    3800,
    2,
    1,
    86,
    '朝南',
    '海安街道',
    '3 幢 602 室',
    ['有阳台', '精装修', '有电梯', '近公园'],
    64,
    38,
  ],
  [
    2,
    '云锦公寓',
    '整租',
    2200,
    1,
    1,
    45,
    '朝南',
    '海安街道',
    '2 幢 905 室',
    ['拎包入住', '随时看房', '有电梯', '可短租'],
    29,
    55,
  ],
  [
    3,
    '湖畔花园',
    '整租',
    4200,
    3,
    2,
    112,
    '南北通透',
    '高新区',
    '6 幢 301 室',
    ['有电梯', '可养宠物', '近公园', '有阳台'],
    73,
    65,
  ],
  [4, '书香里', '整租', 1900, 1, 1, 52, '朝东', '高新区', '5 幢 202 室', ['独立厨房', '可短租'], 25, 25],
  [
    5,
    '春晖花园',
    '合租',
    1200,
    1,
    0,
    23,
    '朝南',
    '开发区',
    '1 幢 302 室次卧',
    ['拎包入住', '有阳台', '可短租'],
    62,
    18,
  ],
  [
    6,
    '云锦 Loft',
    '公寓',
    2550,
    1,
    1,
    56,
    '朝东',
    '开发区',
    'A 座 608 室',
    ['精装修', '独立厨房', '拎包入住'],
    76,
    50,
  ],
  [
    7,
    '中央华府',
    '整租',
    4800,
    4,
    2,
    138,
    '南北通透',
    '海安街道',
    '2 幢 501 室',
    ['近公园', '有电梯', '精装修'],
    30,
    72,
  ],
].map(([id, name, type, rent, rooms, hall, area, face, district, room, tags, x, y]) => ({
  id,
  name,
  type,
  rent,
  rooms,
  area,
  face,
  district,
  room,
  tags,
  x,
  y,
  layout: hall ? rooms + '室' + hall + '厅' : '单间',
  album: [2, 4, 5].includes(id) ? ['卧室', '客厅', '厨房', '卧室'] : ['客厅', '卧室', '厨房', '卧室'],
}));
export const homeById = (id) => homes.find((item) => item.id === Number(id));
export const types = ['整租', '合租', '公寓'];
export const budgets = ['不限', '1500以下', '1500–2500', '2500–4000', '4000以上', '自定义'];
export const rooms = ['一室', '两室', '三室', '四室以上'];
export const terms = ['半年', '一年', '两年'];
export const months = [6, 12, 24];
export const money = (n) => '¥' + n.toLocaleString('en-US');
export const blank = { q: '', type: '', district: '', price: '不限', min: '', max: '', layout: '', tags: [] };
export const toggle = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
export function findHomes(f) {
  const range = [
    [0, Infinity],
    [0, 1500],
    [1500, 2500],
    [2500, 4000],
    [4000, Infinity],
    [Number(f.min), f.max === '' ? Infinity : Number(f.max)],
  ][budgets.indexOf(f.price)];
  const query = f.q.trim().toLowerCase().split(/\s+/);
  return homes.filter((h) => {
    const words = [
      h.name,
      '海安市',
      h.district,
      h.room,
      h.layout,
      h.layout.replace(/\d/g, (n) => '零一二三四'[n]),
      h.type,
      h.face,
      ...h.tags,
    ]
      .join(' ')
      .toLowerCase();
    return (
      query.every((s) => words.includes(s)) &&
      (!f.type || h.type === f.type) &&
      (!f.district || h.district === f.district) &&
      h.rent >= range[0] &&
      h.rent <= range[1] &&
      (!f.layout || rooms[h.rooms - 1] === f.layout) &&
      f.tags.every((s) => h.tags.includes(s))
    );
  });
}

export const now = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
export const today = () => now().slice(0, 10);
export const day = (offset = 0, base = today()) =>
  new Date(Date.parse(base) + offset * 86400000).toISOString().slice(0, 10);
export const weekday = (d) => '周' + '日一二三四五六'[new Date(d).getUTCDay()];
export const short = (d) => Number(d.slice(5, 7)) + '月' + Number(d.slice(8, 10)) + '日';
export const dot = (d) => d.replaceAll('-', '.');
export const stamp = (t) => (t.slice(0, 10) === today() ? t.slice(11) : short(t));
export const nextMonth = () => addMonths(today().slice(0, 8) + '01', 1);
export function addMonths(start, n) {
  const d = new Date(start),
    num = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + n + 1, 0);
  d.setUTCDate(Math.min(num, d.getUTCDate()));
  return d.toISOString().slice(0, 10);
}
export const endDate = (start, n) => day(-1, addMonths(start, n));
export function calendarMonth(first) {
  const count = Number(day(-1, addMonths(first, 1)).slice(-2));
  return {
    column: ((new Date(first).getUTCDay() + 6) % 7) + 1,
    dates: Array.from({ length: count }, (_, i) => day(i, first)),
  };
}
export const futureSlot = (date, slot, current = now()) => Boolean(slot) && date + ' ' + slot.slice(0, 5) > current;
export const period = (c) => dot(c.start) + ' – ' + dot(endDate(c.start, c.months));
export function schedule(c) {
  const { rent } = homeById(c.home);
  return Array.from({ length: c.months / 3 }, (_, i) => ({
    index: i,
    start: addMonths(c.start, i * 3),
    end: endDate(c.start, (i + 1) * 3),
    rent: rent * 3,
    deposit: i ? 0 : rent,
    total: rent * (i ? 3 : 4),
    payment: c.payments?.[i],
    name: i ? '第' + '一二三四五六七八'[i] + '期租金' : '首期租金及押金',
  }));
}
export const billPeriod = (b) => dot(b.start) + ' – ' + dot(b.end);
export const contractState = (c) => (c.stage !== 'signed' ? '待签署' : c.payments.length ? '履约中' : '待付款');
export const visitState = (v) => (v.cancelled ? '已取消' : v.date + ' ' + v.time <= now() ? '已完成' : '待看房');
export const visitLabel = (v) => short(v.date) + ' ' + weekday(v.date) + ' ' + v.time;
export const termsFor = (c) => terms[months.indexOf(c.months)];
export const unit = (c) => homeById(c.home).name + ' · ' + (c.unit || homeById(c.home).room);
export function initial() {
  const start = addMonths(nextMonth(), -2);
  const time = day(-2) + ' 11:12';
  const id = 'HA' + start.replaceAll('-', '') + '01';
  return {
    favorites: [2, 4],
    recent: ['海安悦府', '海安街道', '云锦公寓'],
    history: [1, 2, 3, 4].map((home) => ({ home, date: home < 3 ? today() : day(-1) })),
    visits: [{ id: '0', home: 2, date: day(2), time: '14:30' }],
    leases: [
      {
        id,
        home: 1,
        unit: '5 幢 802 室',
        months: 12,
        start,
        stage: 'signed',
        tenant: day(-2) + ' 10:26',
        owner: day(-2) + ' 11:05',
        payments: [{ time, method: '微信支付' }],
      },
    ],
    repairs: [],
    messages: [
      {
        icon: 'calendar',
        title: '看房提醒',
        body: '你预约的云锦公寓看房时间为 ' + short(day(2)) + ' 14:30。',
        link: 'visits',
        action: '查看预约',
        time: now(),
      },
      {
        icon: 'wallet',
        title: '账单通知',
        body: '海安悦府首期租金及押金 ¥15,200 已支付成功。',
        link: 'receipt/' + id + '/0',
        action: '查看支付凭证',
        time,
      },
      {
        icon: 'paper',
        title: '签约完成',
        body: '房屋租赁合同已归档，可在合同详情下载保存。',
        link: 'contract/' + id,
        action: '查看合同',
        time: day(-2) + ' 11:05',
      },
    ],
  };
}
export const updateList = (rows, item) => [item, ...rows.filter((r) => r.id !== item.id)];
export function message(icon, title, body, link, action) {
  return { icon, title, body, link, action, time: now() };
}
export function savePayment(c, index, method) {
  if (c.stage !== 'signed' || index !== c.payments.length || index >= c.months / 3) return null;
  return { ...c, payments: [...c.payments, { method, time: now() }] };
}
