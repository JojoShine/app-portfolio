export const phases = ['morning', 'noon', 'night'];
export const periods = ['早上', '中午', '入夜'];

const haianTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function tourClock(time = new Date()) {
  const [hour, minute] = haianTime.format(time).split(':').map(Number);
  // 从清晨五点开始一轮，凌晨的月亮继续沿前一晚的轨迹移动。
  const hours = (hour < 5 ? hour + 24 : hour) + minute / 60;
  const start = [5, 11, 17, 29];
  const phase = hours < start[1] ? 0 : hours < start[2] ? 1 : 2;
  const span = [0.1, 0.34, 0.66, 0.9];
  const progress = (hours - start[phase]) / (start[phase + 1] - start[phase]);
  return { phase, position: span[phase] + (span[phase + 1] - span[phase]) * progress };
}

// 图稿中的时间、票种和店铺均是 2026 年 12 月的演示资料。
const shopPlaces = {
  cake: ['龚大特色烧饼', '宁海南路', '酥香烧饼 · 热豆腐脑', '早上', 'cake', '从一块烧饼的酥香开始，趁热掰开，看层层起酥。'],
  bao: ['何盈记', '黄海东路', '现蒸蟹包 · 热豆浆', '早上', 'food-bao', '赶上早茶的第一笼蟹包，先咬一个小口，慢慢尝里面的汤汁。'],
  wonton: ['四海楼', '宁海南路', '鱼汤馄饨 · 早茶', '早上', 'food-wonton', '趁馄饨刚端上桌，先喝一口鱼汤，再按自己的口味添一点白胡椒。'],
  noodle: ['茅家米线', '中坝北路', '肴肉米线 · 萝卜干', '早上', 'food-noodle', '逛中大街之前先吃碗热米线，留几口萝卜干配着薄切肴肉吃。'],
  pork: ['土灶世家', '黄海大道', '铁锅红烧肉 · 时蔬', '中午', 'food-pork', '两人午饭点一份红烧肉和时蔬，趁热舀一勺肉汁拌饭。'],
  fishball: ['年年有鱼', '中坝南路', '手工鱼圆 · 河鲜', '中午', 'food-fish', '午餐想吃得清淡些，点一碗手工鱼圆汤，尝尝河鲜的本味。'],
  dumpling: ['分外香水饺', '中坝路', '玉米虾仁 · 手工水饺', '中午', 'food-dumpling', '赶着去下一站，来盘玉米虾仁水饺，一人一份刚刚好。'],
  cafe: ['字里行间 · 啡页', '市图书馆一楼', '饭后咖啡 · 靠窗慢读', '中午', 'cafe', '午饭后找一本想读的书，选个靠窗的位置，给自己留一段慢下来的时间。'],
  bbq: ['97 小院', '海光路 116 号', '脆皮五花 · 炭火烤串', '入夜', 'bbq', '和朋友约一桌炭火烧烤，聊完一天的旅行。'],
  oyster: ['杭派善烤', '新宁路', '蒜蓉生蚝 · 砂锅粥', '入夜', 'food-oyster', '散步回来点一盘蒜蓉烤生蚝，配一锅滚烫的砂锅粥。'],
  lobster: ['串话新说烧烤店', '海光路', '香辣小龙虾 · 夜宵', '入夜', 'food-lobster', '约上同行的朋友，围着一盘香辣小龙虾，边剥边聊今天的见闻。'],
  yogurt: ['朱记抹茶炒酸奶', '人民路', '芒果炒酸奶 · 冰甜品', '入夜', 'food-dessert', '晚饭后沿街走一走，带一杯现炒的芒果酸奶，趁冰凉时吃。'],
};
export const shopGuides = {
  cake: {
    cover: 'cake',
    dishes: [
      ['food-cake', '萝卜丝烧饼', '白萝卜丝拌葱花，外壳烤得层层起酥。'],
      ['food-bao', '鲜肉小笼包', '薄皮裹着鲜肉和汤汁，蘸一点香醋。'],
      ['rice', '桂花夹心米糕', '米香清甜，掰开能看到一层细豆沙。'],
    ],
  },
  bao: {
    cover: 'food-steamers',
    dishes: [
      ['food-bao', '现蒸蟹包', '趁热轻轻咬开包子褶，先尝蟹鲜。'],
      ['food-dumpling', '虾仁蒸饺', '虾仁弹嫩，配几丝嫩姜更清爽。'],
      ['food-wonton', '小碗鲜肉馄饨', '皮薄馅嫩，撒一点青蒜提香。'],
    ],
  },
  wonton: {
    cover: 'food-dining',
    dishes: [
      ['food-wonton', '鱼汤馄饨', '乳白鱼汤配鲜肉馄饨，入口鲜润。'],
      ['cake', '芝麻酥饼', '轻轻掰开，饼边酥脆，饼心带着芝麻香。'],
      ['food-bao', '笋丁肉包', '笋丁清脆，和肉馅一起蒸得鲜甜。'],
    ],
  },
  noodle: {
    cover: 'food-cook',
    dishes: [
      ['food-bowl', '砂锅肴肉米线', '米线细滑，汤里浸着几片薄切肴肉。'],
      ['food-beef', '薄切肴肉', '肥瘦相间，配姜丝和醋单吃也合适。'],
      ['food-dumpling', '手工鲜肉水饺', '饺皮有嚼劲，肉馅里带一点葱香。'],
    ],
  },
  pork: {
    cover: 'food-dining',
    dishes: [
      ['food-roast', '土灶红烧肉', '五花肉慢火收汁，酱香浓，软糯下饭。'],
      ['food-fish', '青菜手打鱼圆', '鱼圆轻弹，清汤和嫩青菜正好解腻。'],
      ['food-wonton', '荠菜大馄饨', '荠菜切碎拌鲜肉，咬开有一股清香。'],
    ],
  },
  fishball: {
    cover: 'food-chef',
    dishes: [
      ['food-fish', '手工鱼圆汤', '鱼肉打成细蓉，煮出来松嫩又有弹性。'],
      ['food-wonton', '鱼汤小馄饨', '鱼汤醇厚，撒上葱花和少许白胡椒。'],
      ['food-dumpling', '河虾水饺', '鲜虾裹进薄面皮，清甜里带一点脆。'],
    ],
  },
  dumpling: {
    cover: 'food-bun',
    dishes: [
      ['food-dumpling', '玉米虾仁水饺', '玉米粒清甜，虾仁饱满，原味就很鲜。'],
      ['food-wonton', '青菜鲜肉馄饨', '青菜和肉馅各半，配一碗热汤。'],
      ['food-fish', '小份鱼圆汤', '鱼圆细嫩，配一盘水饺刚刚好。'],
    ],
  },
  cafe: {
    cover: 'cafe',
    dishes: [
      ['coffee', '热拿铁', '细奶泡托着咖啡香，适合坐下来慢慢喝。'],
      ['food-bread', '草莓奶油蛋糕', '酸甜草莓夹着轻奶油，配一杯黑咖啡。'],
      ['rice', '桂花豆沙米糕', '软糯米糕撒上桂花，带一点海安甜味。'],
    ],
  },
  bbq: {
    cover: 'food-barbecue',
    dishes: [
      ['food-grill', '炭烤脆皮五花', '炭火逼出油脂，边缘焦脆，趁热吃。'],
      ['bbq', '孜然羊肉串', '出炉前撒上孜然，咬开还能尝到肉汁。'],
      ['food-oyster', '蒜蓉烤生蚝', '蒜末烤出金边，连壳里的鲜汁一起尝。'],
    ],
  },
  oyster: {
    cover: 'food-street',
    dishes: [
      ['food-oyster', '炭火蒜蓉生蚝', '蚝肉饱满，蒜香里透着海味。'],
      ['food-grill', '蜜汁五花串', '薄刷一层蜜汁，焦香里带一点甜。'],
      ['food-lobster', '香辣小龙虾', '虾尾紧实，剥好再蘸一蘸盘底的辣汁。'],
    ],
  },
  lobster: {
    cover: 'food-barbecue',
    dishes: [
      ['food-lobster', '招牌香辣小龙虾', '虾肉弹牙，蒜末和辣椒的香气很足。'],
      ['bbq', '炭烤牛肉串', '外层微焦，里面还留着汁水。'],
      ['food-oyster', '蒜香烤蚝', '蒜蓉铺满半壳，和香辣虾换着吃。'],
    ],
  },
  yogurt: {
    cover: 'food-street',
    dishes: [
      ['food-dessert', '芒果炒酸奶', '薄薄的酸奶卷配鲜果，入口冰凉酸甜。'],
      ['food-bread', '草莓鲜奶小方', '松软蛋糕夹鲜草莓，果香比奶味更突出。'],
      ['rice', '桂花糯米糕', '桂花香淡淡的，搭配酸奶口感更丰富。'],
    ],
  },
};
export const places = {
  park: ['江淮文化园', '海安市区 · 园林水景', '亭台映水，沿湖赏园', '园林风光'],
  museum: ['青墩遗址博物馆', '南莫镇 · 史前文化', '青墩镇馆陶器，六千年江海文明', '免费开放'],
  han: ['韩国钧故居', '原东大街 · 韩公馆', '穿过院门，在砖木之间读老城故事', '参观须知'],
  newm: ['海安市博物馆新馆', '原东大街 · 地方历史', '沿着展柜，寻找一座城的生活记忆', '免费开放'],
  water: ['白甸 · 西泊水乡', '白甸镇 · 沿着水岸看晨光', '一叶轻舟，穿过里下河的晨雾', '水乡慢游'],
  market: ['花海里文创街区', '花海里 · 夜游街区', '循着灯火，逛吃海安', '街区夜游'],
  dye: ['华艺扎染博物馆', '长江西路 88-1 号', '看一块白布如何染出蓝白花纹', '非遗手作', 'lesson'],
  canal: ['新通扬河生态廊道', '通榆路至朝阳路 · 滨河步道', '沿河慢跑，听晚风拂过水面', '滨河漫步', 'water'],
  aolian: ['澳联广场美食街', '海安开发区 · 澳联商业广场', '沿街走走，挑一家热闹的夜宵摊', '夜市寻味', 'market'],
  church: ['苏北第一届参政会会址纪念馆', '文博寻踪 · 第四站', '走入老城深巷，留意沿途的历史建筑。', '文博寻踪', 'old'],
  plan: ['海安市城市规划展览馆', '文博寻踪 · 第五站', '从城市沙盘看海安的昨天与明天。', '城市记忆', 'culture'],
  ...shopPlaces,
  culture: ['一日读懂海安', '文博寻踪 · 共 5 站', '从青墩遗址，到老城深巷', '推荐游览顺序'],
  river: ['水乡与青墩', '跨镇慢游 · 2 站', '从白甸出发', '水乡', 'water'],
  evening: ['入夜逛花海里', '街区夜食 · 2 站', '打卡本地小店', '夜游', 'market'],
  old: ['老城两站', '步行漫游 · 2 站', '从市博物馆步行到韩公馆', '自由组合'],
  event: ['花海里 · 鱼灯工坊', '12.27 18:30 · 花海里', '扎骨架、糊灯面，带一盏鱼灯回家', '体验场次示例', 'fish'],
  past: ['花海里 · 非遗夜', '2026.06.12 · 花海里文创街区', '跟着龙舞逛海安', '活动回顾'],
  lesson: ['布里生花 · 扎染帆布包', '亲子手作 · 华艺扎染博物馆', '亲手染一只帆布包', '亲子研学'],
  arch: ['寻脉青墩', '展厅观察 · 青墩遗址博物馆', '带着三个问题走进青墩遗址博物馆', '自主探索', 'museum'],
  sauce: ['李堡麻虾酱', '水乡鲜味', '一罐水乡鲜，一份家乡味', '地方风物'],
  rice: ['海安米糕', '传统糕点', '松软香甜，尝尝家乡的米香', '到店选购'],
  scarf: ['扎染方巾', '非遗手作', '蓝白交织，带走一份独一无二的纹样', '到店选购'],
  read: ['五站漫游，读懂海安', '海安市博物馆 · 2026.11.24', '海安市博物馆发布五站漫游指南', '攻略', 'culture'],
  readstudy: ['从指尖读懂一座城', '海安亲子课堂 · 2026.11.11', '走进青墩，看六千年前的江海生活', '研学', 'lesson'],
  notice: ['入馆提示', '海安游讯 · 2026.12.19', '出发前请先确认开放时间和预约要求', '公告', 'newm'],
};
export const photo = id => places[id]?.[4] || id;
export const shops = Object.keys(shopPlaces);
// 与海安美食采用同一组示例距离，不代表用户的实时位置。
const shopMeters = {
  cake: 670, bao: 2100, wonton: 850, noodle: 380,
  pork: 1600, fishball: 1200, dumpling: 510, cafe: 800,
  bbq: 2000, oyster: 2400, lobster: 2900, yogurt: 3200,
};
export function shopDistance(id) {
  const meters = shopMeters[id];
  return meters < 1000 ? meters + ' 米' : meters / 1000 + ' 公里';
}
export const shopsForPhase = phase => shops.filter(id => shopPlaces[id][3] === periods[phase]);
export const nearbyShops = phase => shopsForPhase(phase).sort((a, b) => shopMeters[a] - shopMeters[b]);
export function shopsByTime(phase) {
  const first = shopsForPhase(phase);
  return [...first, ...shops.filter(id => !first.includes(id))];
}
export const sights = ['museum', 'park', 'han', 'newm', 'water', 'market', 'dye', 'canal', 'aolian'];
export const scenicBanners = [
  [
    { id: 'water', image: 'morning', detail: 'morning-detail', tag: '清晨 · 水乡慢游' },
    { id: 'park', image: 'garden', tag: '清晨 · 湖边散步', text: '沿着柳岸，听一听园里的鸟鸣' },
    { id: 'han', image: 'culture', tag: '清晨 · 老城寻访', text: '穿过老巷，看晨光落在青瓦上' },
  ],
  [
    { id: 'park', image: 'noon', detail: 'noon-detail', tag: '中午 · 园林漫游', text: '柳荫下，慢赏一池日光' },
    { id: 'museum', image: 'newm', detail: 'museum', tag: '中午 · 文博寻踪', text: '从一件陶器，读懂六千年前的青墩' },
    { id: 'dye', image: 'lesson', tag: '中午 · 扎染手作' },
    { id: 'han', image: 'old', tag: '中午 · 故居探访' },
  ],
  [
    { id: 'market', image: 'night', detail: 'night-detail', tag: '入夜 · 街区夜游' },
    { id: 'canal', image: 'water', tag: '入夜 · 滨河漫步' },
    { id: 'aolian', image: 'market', tag: '入夜 · 夜市寻味' },
  ],
];
export const routes = {
  culture: ['museum', 'newm', 'han', 'church', 'plan'],
  old: ['newm', 'han'],
  river: ['water', 'museum'],
  evening: ['market', 'bbq'],
};
export const schedule = ['09:00', '10:30', '13:30', '15:00', '16:30'];
export const business = {
  park: { title: '景点门票', price: 40, place: 'park', slot: '16:00 – 18:00', unit: '成人票', ready: '待使用' },
  lesson: { title: '亲子研学', price: 98, place: 'lesson', slot: '13:30 – 15:00', unit: '亲子套票', ready: '已预约' },
  event: { title: '活动报名', price: 0, place: 'market', slot: '18:30 – 20:00', unit: '亲子专场', ready: '已报名' },
  sauce: { title: '海安好礼', price: 38, place: 'market', slot: '17:00 – 19:00', unit: '双瓶礼盒', ready: '待备货' },
};
export const done = ['已使用', '已签到', '已取货', '已收货', '已完成'];
export const ended = ['已取消', '已退款', '已退课', '已超时', '已退出候补', '售后完成'];
export const total = order => business[order.item].price * order.qty + (order.mail ? 6 : 0);
export const toggle = (list, key) => (list.includes(key) ? list.filter(i => i !== key) : [key, ...list]);
export const dayName = day => '12 月 ' + day + ' 日 周' + '五六日一'[day - 25];
export function booking(item, opts = {}) {
  const info = business[item];
  return { item, qty: 1, day: item === 'event' ? 27 : 26, slot: info.slot, status: '待支付', ...opts };
}
export function initial() {
  return {
    phase: tourClock().phase,
    searches: ['扎染', '韩公馆', '咖啡', '花海里'],
    saved: ['park', 'cafe', 'culture', 'market', 'readstudy'],
    wish: [],
    orders: ['park', 'lesson', 'event', 'sauce'].map((item, i) =>
      booking(item, { id: '1226080' + i, qty: i ? 1 : 2, status: i === 3 ? '待取货' : business[item].ready }),
    ),
    people: ['游客甲', '游客乙', '小游客'],
    notes: {},
    foot: [],
    feedback: [],
    history: [],
    trip: {
      name: '海安的两天一夜',
      count: 2,
      days: [
        [
          ['cake', '09:00'],
          ['lesson', '13:30'],
          ['park', '16:00'],
          ['market', '18:30'],
        ],
        routes.culture.map((id, i) => [id, schedule[i]]),
      ],
    },
  };
}
export function search(q) {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  const related = {
    readstudy: '扎染 青墩 亲子',
    read: '五站 韩公馆 博物馆',
    lesson: '布里生花 非遗课程',
    past: '舞龙 灯会',
    han: '韩公馆',
  };
  return Object.keys(places).filter(id => [...places[id].slice(0, 4), related[id]].join(' ').toLowerCase().includes(query));
}
export function scheduleClash(rows, id, time) {
  const mins = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  return rows.find(([key, start]) => key !== id && Math.abs(mins(start) - mins(time)) < 90);
}
export function setVisit(rows, id, time) {
  return [...rows.filter(([key]) => key !== id), [id, time]].sort((a, b) => a[1].localeCompare(b[1]));
}

export function expireOrders(orders, now) {
  return orders.map(o => (o.status === '待支付' && o.expires <= now ? { ...o, status: '已超时' } : o));
}
