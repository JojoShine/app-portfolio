const rows = [
  [
    'mao',
    '茅家米线',
    '肴肉米线单人餐',
    16.8,
    '肴肉砂锅米线',
    '中大街',
    '中坝北路4号',
    380,
    1,
    '粉面小吃',
    'noodle',
    'dining',
    '07:00 – 20:00',
    ['肴肉砂锅米线', '萝卜干'],
    '中大街的米线，先喝一口汤',
    'cook',
    '一口热汤很舒服，肴肉切得薄。萝卜干别一下全放，留一点配最后几口米线。',
  ],
  [
    'tu',
    '土灶世家',
    '红烧肉双人餐',
    98,
    '农家铁锅红烧肉',
    '黄海大道',
    '黄海大道5号',
    1600,
    2,
    '家常土菜',
    'pork',
    'meal',
    '11:00 – 13:30　17:00 – 20:30',
    ['农家铁锅红烧肉', '时蔬', '特色大馄饨', '米饭 × 2'],
    '红烧肉，记得多添一碗饭',
    'roast',
    '红烧肉软糯，配上青菜很解腻，两个人刚好。',
  ],
  [
    'he',
    '何盈记',
    '老味道早点组合',
    19.9,
    '蟹包',
    '星湖001',
    '黄海东路',
    2100,
    1,
    '早茶早点',
    'bao',
    'lady',
    '06:30 – 11:00',
    ['蟹包 × 2', '鲜肉包', '豆浆'],
    '第一笼出锅，海安醒了',
    'steamers',
    '蒸笼一开，白汽先扑到窗边。等雾散一散，才看清阿姨手里一只只小小的褶子。',
  ],
  ['fen', '分外香水饺', '手工水饺单人餐', 15.9, '玉米虾仁水饺', '中大街', '中坝路17号', 510, 1, '粉面小吃', 'dumpling'],
  ['si', '四海楼', '双人早茶套餐', 39.9, '鱼汤馄饨', '宁海南路', '宁海南路26号', 850, 2, '早茶早点', 'wonton'],
  ['fish', '年年有鱼·全鱼宴', '鱼圆汤双人餐', 128, '手工鱼圆汤', '中坝南路', '中坝南路16号', 1200, 2, '江海河鲜', 'fish'],
  ['cake', '龚大特色烧饼', '现烤烧饼早餐', 9.9, '萝卜丝大饼', '宁海南路', '宁海南路7号', 670, 1, '早茶早点', 'cake'],
  ['coffee', '字里行间·啡页', '午后咖啡单人券', 18.8, '拿铁咖啡', '图书街', '市图书馆一楼', 800, 1, '甜品咖啡', 'coffee'],
  [
    'grill',
    '97 小院',
    '双人炭火小聚',
    68,
    '脆皮五花',
    '海光路',
    '海光路116号',
    2000,
    2,
    '烧烤夜宵',
    'grill',
    'barbecue',
    '17:00 – 01:30',
    ['脆皮五花 × 4', '羊肉串 × 6', '烤时蔬'],
    '夜里，海光路的炭火刚好',
    'barbecue',
  ],
  ['oyster', '杭派善烤', '烧烤砂锅粥双人餐', 79, '蒜蓉生蚝', '新宁路', '新宁路9号', 2400, 2, '烧烤夜宵', 'oyster'],
  ['ice', '朱记抹茶炒酸奶', '芒果炒酸奶', 12.9, '芒果炒酸奶', '中大街', '人民路15号', 3200, 1, '甜品咖啡', 'dessert'],
  ['bread', '麦香人家', '蛋糕下午茶', 22.8, '奶油蛋糕', '人民路', '人民路12号', 1600, 1, '甜品咖啡', 'bread'],
  ['spicy', '串话新说烧烤店', '夜宵三人餐', 88, '香辣小龙虾', '海光路', '海光路12号', 2900, 3, '烧烤夜宵', 'lobster'],
  ['xu', '徐记烧烤', '招牌小龙虾套餐', 58, '香辣龙虾', '海光路', '海光路30号', 3400, 2, '烧烤夜宵', 'lobster'],
];
export const shops = Object.fromEntries(
  rows.map(
    (
      [
        id,
        name,
        deal,
        price,
        dish,
        area,
        addr,
        meters,
        people,
        kind,
        pic,
        cover = pic,
        hours = '08:00 – 21:00',
        items = [dish],
        title = dish + '，趁热吃',
        story = pic,
        text = '沿着' + area + '走，遇到一家做' + dish + '的小店。第一口就记住了这里的味道。',
      ],
      i,
    ) => [
      id,
      {
        id,
        name,
        deal,
        price,
        dish,
        area,
        addr,
        meters,
        people,
        kind,
        pic,
        cover,
        hours,
        items,
        title,
        story,
        text,
        stars: [4.9, 4.9, 4.9, 4.7, 4.8, 4.6][i % 6],
        sold: 386 - i * 19,
        closed: id === 'xu',
        reservation: id === 'fish' || id === 'spicy',
        weekdaysOnly: id === 'bread' || id === 'ice',
      },
    ],
  ),
);
export const all = Object.keys(shops);
export const nearby = [
  'mao',
  'fen',
  'cake',
  'coffee',
  'si',
  'fish',
  'tu',
  'grill',
  'he',
  'oyster',
  'bread',
  'ice',
  'spicy',
  'xu',
];
export const rankings = [
  ['tu', 'he', 'si', 'fish', 'grill'],
  ['mao', 'fen', 'cake', 'ice'],
  ['he', 'si', 'cake'],
  ['grill', 'oyster', 'spicy', 'xu'],
];
export const labels = ['风味榜', '小吃榜', '早点榜', '夜宵榜'];
export const rankNames = ['海安风味榜', '街巷小吃榜', '早茶早点榜', '夜宵人气榜'];
export const stories = ['he', 'mao', 'tu', 'grill', 'coffee', 'cake'];
export const gallery = id => [
  ...new Set(
    {
      mao: ['dining', 'soup', 'chef', 'bowl', 'beef', 'noodle'],
      he: ['lady', 'bao', 'bun', 'steamers'],
      tu: ['meal', 'pork', 'roast'],
      coffee: ['tea', 'coffee'],
    }[id] || [shops[id].cover, shops[id].pic],
  ),
];
export const author = id =>
  ({ tu: '小满吃海安', grill: '小城夜食', coffee: '午后散步', cake: '海陵早餐铺' })[id] || '阿禾的早餐本';
export const distance = id => (shops[id].meters < 800 ? shops[id].meters + ' m' : shops[id].meters / 1000 + ' km');
export const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [v, ...list]);
export function search(q, ids = nearby) {
  const words = q.trim().split(/\s+/);
  return ids.filter(id => {
    const s = shops[id];
    return words.every(w =>
      [s.name, s.deal, s.area, s.addr, s.dish, s.kind, s.title, s.people === 1 ? '一人食 单人餐' : '聚餐']
        .join(' ')
        .includes(w),
    );
  });
}
export function filtered(ids, [people, range, price, needs = []]) {
  return ids.filter(id => {
    const s = shops[id];
    return (
      (!people || Math.min(s.people, 3) === people) &&
      (!range || s.meters <= [0, 1000, 3000, 5000][range]) &&
      [true, s.price <= 20, s.price > 20 && s.price <= 50, s.price > 50][price] &&
      (!needs.length || !s.closed) &&
      (!needs.includes(0) || !s.reservation) &&
      (!needs.includes(1) || !s.weekdaysOnly)
    );
  });
}
export const day = 86400000;
export const deadline = o => o.created + 900000;
export const expires = o => (o.paid || o.created) + 30 * day;
export const amount = o => ((Math.round(shops[o.shop].price * 100) * o.qty) / 100).toFixed(2);
export const code = o => 'DEMO ' + o.id.slice(-6, -2) + ' ' + o.id.slice(-2);
export const stamp = t => new Date(t).toLocaleString('sv-SE', { hour12: false }).slice(0, 16);
export const refundable = ['退款中', '退款异常', '过期退款中'];
export const serviced = ['售后中', '售后已解决'];
export const used = ['待评价', '已完成', ...serviced];
export function fresh(o, now) {
  if (o.status === '待付款' && now >= deadline(o)) return { ...o, status: '支付超时' };
  if (o.status === '待使用' && now >= expires(o))
    return { ...o, status: '过期退款中', reason: '团购券到期未使用', requested: expires(o) };
  return o;
}
export function canUse(o, shop, now) {
  if (!o) return '未找到此券';
  if (o.shop !== shop) return '此券不适用于本店';
  const { status } = fresh(o, now);
  if (used.includes(status)) return '此券已核销';
  if (refundable.includes(status)) return '退款中，暂停核销';
  return status === '待使用' ? '' : '此券不可用';
}
export function changeOrder(o, next, now, patch = {}) {
  const current = fresh(o, now);
  const transitions = {
    待付款: ['待使用', '已取消'],
    待使用: ['待评价', '退款中'],
    待评价: ['已完成', '售后中'],
    退款中: ['已退款', '退款异常'],
    退款异常: ['已退款'],
    过期退款中: ['已退款'],
    售后中: ['售后已解决'],
  };
  if (!transitions[current.status]?.includes(next)) return current;
  const field = {
    待使用: 'paid',
    待评价: 'used',
    退款中: 'requested',
    已退款: 'refunded',
    售后中: 'requested',
    售后已解决: 'resolved',
    已取消: 'cancelled',
    已完成: 'reviewed',
  }[next];
  return { ...current, ...patch, status: next, ...(field ? { [field]: now } : {}) };
}
export function initial(now = Date.now()) {
  const orders = [
    ['mao', '待使用'],
    ['tu', '待付款'],
    ['he', '待评价'],
    ['si', '已完成'],
    ['mao', '退款中'],
    ['si', '已退款'],
    ['tu', '售后已解决'],
    ['mao', '待评价'],
    ['mao', '退款异常'],
    ['mao', '过期退款中'],
    ['mao', '支付超时'],
  ].map(([shop, status], i) => {
    const created = now - (status === '过期退款中' ? 31 * day : i === 1 ? 120000 : i * 3600000 + 600000);
    return {
      shop,
      status,
      id: 'HA26121908' + String(3601 + i),
      qty: 1,
      created,
      ...(!['待付款', '支付超时'].includes(status) && { paid: created + 10000, method: '微信支付' }),
      ...(used.includes(status) && { used: created + 300000 }),
      ...((status.startsWith('退') || status === '已退款' || status.startsWith('售后') || status === '过期退款中') && {
        requested: created + 600000,
        reason: status === '过期退款中' ? '团购券到期未使用' : '行程有变，暂时用不上',
      }),
      ...(status === '已完成' && {
        review: { score: 5, text: '汤鲜味美，来得早不用等位。', pics: ['wonton'], reply: '谢谢你的喜欢，欢迎再来！' },
      }),
    };
  });
  return {
    orders,
    name: '小满吃海安',
    saved: ['mao', 'tu', 'he', 'grill'],
    bookmarks: ['he', 'tu'],
    deals: ['mao', 'tu'],
    likes: [],
    follows: [],
    history: [],
    recent: ['茅家米线', '土灶世家', '中大街'],
    comments: {},
    helpful: [],
    posts: [],
    area: '中大街',
  };
}
