export const kinds = ['洗车', '保养', '美容', '轮胎'];
export const routes = ['services', 'fit', 'services', 'spec'];
export const jobs = [
  [
    ['标准洗车', 'wash', 29, 25, '车身清洗、轮毂与玻璃', '泡沫冲洗|轮毂清洁|玻璃擦干'],
    ['内外精洗', 'inside', 79, 55, '车身精洗、内饰清洁及吸尘', '外观精洗|内饰吸尘|细节擦拭'],
    ['泡沫水蜡洗', 'wipe', 49, 35, '车身清洗、水蜡护理', '泡沫冲洗|水蜡护理|车身擦干'],
  ],
  [
    ['小保养套餐', 'oil', 398, 60, '全合成机油、机滤、工时', '全合成机油|机油滤芯|更换工时'],
    ['进阶保养', 'filter', 598, 90, '小保养、空调及空气滤芯', '全合成机油|机油滤芯|空气及空调滤芯|更换工时'],
    ['单项检查', 'tech', 39, 20, '外观、油液及常规检查', '外观检查|油液检查|出具记录'],
  ],
  [
    ['车身打蜡', 'polish', 168, 60, '漆面清洁、手工上蜡', '车身清洁|全车上蜡|抛光收尾'],
    ['漆面镀晶', 'water', 899, 240, '漆面清洁、镀晶养护', '车身清洁|漆面处理|镀晶养护'],
    ['内饰护理', 'inside', 268, 120, '除尘、特殊皮革清洁', '内饰吸尘|座椅清洁|内饰养护'],
  ],
  [
    ['舒适静音胎', 'tire', 529, 45, '城市通勤 · 静音舒适', '轮胎安装|动平衡检测|旧胎回收'],
    ['城市耐磨胎', 'pair', 459, 45, '城市通勤 · 耐磨均衡', '轮胎安装|动平衡检测|旧胎回收'],
    ['轮胎检测', 'wheel', 0, 15, '检查胎压及轮胎外观', '胎压检查|外观检查|记录结果'],
  ],
].map((list) =>
  list.map(([name, img, price, duration, desc, work]) => ({
    name,
    img,
    price,
    duration,
    desc,
    work: work.split('|'),
  })),
);
export const stores = [
  '极速洗车 · 中坝店',
  '青禾汽车服务',
  '蓝湾养车',
  '悦行汽车服务',
  '同城车坊',
  '安途汽车美容',
  '卓越车护',
  '车匠工坊',
  '顺达汽修',
  '启程汽车服务',
  '爱车之家',
  '路畅养车',
].map((name, i) => ({
  name,
  id: i,
  img: i === 2 ? 'blue-bay' : ['store', 'green', 'blue'][i % 3],
  distance: [680, 1200, 1600, 1900, 2300, 2800, 3200, 3500, 3800, 4200, 4600, 4900][i],
  rating: [4.9, 4.8, 4.7, 4.6, 4.8, 4.9, 4.7, 4.8, 4.6, 4.5, 4.7, 4.8][i],
  address:
    ['中坝中路', '人民路', '海安大道', '长江中路', '宁海路', '黄海大道'][i % 6] + ' ' + (88 + i * 9) + ' 号',
  waits: [
    [0, 25, 10, 0],
    [15, 0, 20, 50],
    [5, 15, 0, 20],
    [20, 15, 25, 10],
  ][i % 4],
  prices: [
    [29, 398, 168, 529],
    [35, 368, 198, 499],
    [39, 428, 158, 549],
  ][i % 3],
  stock: [4, 0, 1, 6][i % 4],
  open: i !== 7,
  lounge: i % 3 !== 2,
  invoice: i !== 6,
}));
export const locations = ['海安 · 中坝中路', '海安大道 · 体育中心', '人民路 · 文化广场', '宁海路 · 海安站'];
export const positions = ['左前', '右前', '左后', '右后'];
export const days = ['今天', '明天', '周日', '周一', '周二'];
export const payTypes = ['微信支付', '支付宝', '银行卡支付'];
export const itemOf = (d) => jobs[d.kind][d.item];
export const unit = (d) => (d.item === 0 ? stores[d.shop].prices[d.kind] : itemOf(d).price);
export const installing = (d) => d.kind === 3 && d.item !== 2;
export const extras = [
  ['内饰吸尘', 10, 'inside'],
  ['玻璃深度清洁', 20, 'wipe'],
];
export function charges(d) {
  const n = unit(d),
    name = itemOf(d).name;
  let rows = [[name, n]];
  if (d.kind === 1 && d.item < 2)
    rows = [
      ['全合成机油 × 1', n - (d.item ? 310 : 110)],
      ['机油滤芯 × 1', 50],
      ...(d.item ? [['空气及空调滤芯', 200]] : []),
      ['更换工时', 60],
    ];
  if (d.kind === 2 && d.item !== 2)
    rows = [
      ['车身清洁', 30],
      [name, n - 30],
    ];
  if (installing(d))
    rows = [
      [name + ' × ' + d.wheels.length, n * d.wheels.length],
      ['安装及动平衡', 0],
    ];
  return [
    ...rows,
    ...d.add.map((i) => extras[i].slice(0, 2)),
    ...(d.extraPaid ? [['工单增项 · ' + addition(d)[0], addition(d)[1]]] : []),
  ];
}
export const total = (d) => charges(d).reduce((n, r) => n + r[1], 0);
export const addition = (d) =>
  [
    ['内饰细节清洁', 10, 'inside'],
    ['空调系统清洁', 80, 'tech'],
    ['玻璃养护', 40, 'wipe'],
    ['气门嘴更换', 20, 'wheel'],
  ][d.kind];
export const minutes = (d) =>
  itemOf(d).duration + d.add.reduce((sum, i) => sum + (i ? 15 : 10), 0) + (d.extraPaid ? 10 : 0);
export const time = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
export const slots = (d) =>
  Array.from({ length: 12 }, (_, i) => [600, 690, 750, 750][d.kind] + i * 30).filter(
    (t) => t + minutes(d) <= 1140,
  );
export const when = (d) => (d.queue ? '即时排队' : days[d.day] + ' ' + time(d.time));
export function draft(car, kind = 0, shop = 0, item = 0) {
  return {
    car,
    shop,
    kind,
    item,
    day: 0,
    time: [630, 840, 930, 960][kind],
    wheels: [0, 1],
    add: [],
    note: '',
    preference: '日常浮尘',
    scope: '全车外漆面',
    marks: [],
    reason: '胎压异常',
    old: '保留给我',
    contact: '林先生',
    phone: '138****6028',
    queue: false,
  };
}
export const locked = (o) => ['待支付', '待到店', '排队中', '服务中', '待取车'].includes(o.status);
export const collision = (d, o) => d.time < o.time + minutes(o) && o.time < d.time + minutes(d);
function holds(o, now) {
  return locked(o) && !(o.status === '待支付' && o.until <= now) && !(o.status === '排队中' && o.step === 3);
}
export function available(orders, d, now = Date.now()) {
  const reserved = orders.filter(
    (o) =>
      o.id !== d.id &&
      holds(o, now) &&
      o.shop === d.shop &&
      installing(o) &&
      o.item === d.item &&
      o.car.spec === d.car.spec,
  );
  return Math.max(0, stores[d.shop].stock - reserved.reduce((n, o) => n + o.wheels.length, 0));
}
export function conflict(orders, d, now = Date.now()) {
  if (!stores[d.shop].open) return '门店已休息';
  if (installing(d) && (!d.wheels.length || available(orders, d, now) < d.wheels.length)) return '当前库存不足';
  if (
    !d.queue &&
    (!slots(d).includes(d.time) || d.day < 0 || d.day >= days.length || (!d.day && d.time === slots(d)[0]))
  )
    return '该时段已满';
  for (const o of orders) {
    if (o.id === d.id || !holds(o, now)) continue;
    const same = d.car.plate === o.car.plate;
    if (d.queue || o.queue) {
      if (same && d.queue && o.queue) return '该车辆已有排队记录';
      continue;
    }
    if (d.day !== o.day || !collision(d, o)) continue;
    if (same) return '车辆预约时间冲突';
    if (d.shop === o.shop && d.kind === o.kind) return '该时段已满';
  }
  return '';
}
export function createOrder(d, orders, now = Date.now()) {
  const id = String(Math.max(202612180030, ...orders.map((o) => Number(o.id))) + 1);
  return {
    ...d,
    id,
    code: 'XBML'[d.kind] + id.slice(-3),
    pickup: String(8240 + Number(id.slice(-3))),
    status: d.queue ? '排队中' : '待支付',
    step: d.queue && !stores[d.shop].waits[d.kind] ? 2 : 0,
    until: now + 600000,
    created: now,
    notify: true,
  };
}
export function initial() {
  const car = {
    plate: '苏F·6K829',
    brand: '宝马 3 系 325Li',
    year: '2023',
    fuel: '汽油',
    km: 32680,
    spec: '225/45 R18',
  };
  const orders = [1, 2, 0, 1, 2, 3].map((k, i) => {
    const n = 26 - i;
    return {
      ...draft(car, k, i > 2 ? i % 3 : 0),
      id: String(202612180000 + n),
      code: 'XBML'[k] + String(n).padStart(3, '0'),
      pickup: String(8240 + n),
      status: ['待到店', '待支付', '已完成', '已完成', '已完成', '已完成'][i],
      until: Date.now() + 600000,
      paid: i !== 1,
      notify: true,
      payment: 0,
      review: i > 2 ? { stars: [5, 5, 5], text: '服务认真，按时交车。' } : null,
      date: ['', '', '今天', '10月16日', '09月15日', '08月20日'][i],
    };
  });
  return {
    cars: [car],
    current: 0,
    d: draft(car),
    orders,
    profile: '林先生',
    location: 0,
    favorites: [0, 1],
    liked: [],
    history: [],
    settings: [true, true, true, true],
    read: false,
    reminders: {},
    filter: { wait: 0, range: 0, options: [] },
    sort: 0,
  };
}

export const destination = (o) =>
  ({
    排队中: 'ticket',
    已退出: 'ticket',
    待支付: 'pay',
    待到店: 'booked',
    服务中: 'progress',
    待取车: 'pickup',
    已完成: 'done',
    退款中: 'refund',
    已退款: 'refund',
    售后中: 'support',
    已返工: 'support',
  })[o.status] || 'order';
