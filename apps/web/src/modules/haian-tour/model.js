export const phases = ['morning', 'noon', 'night'];
export const periods = ['上午', '午后', '入夜'];

// 图稿中的时间、票种和店铺均是 2026 年 12 月的演示资料。
export const places = {
  park: ['江淮文化园', '海安市区 · 园林水景', '亭台映水，沿湖赏园', '园林风光'],
  museum: ['青墩遗址博物馆', '南莫镇 · 史前文化', '青墩镇馆陶器，六千年江海文明', '免费开放'],
  han: ['韩国钧故居', '原东大街 · 韩公馆', '穿过院门，在砖木之间读老城故事', '参观须知'],
  newm: ['海安市博物馆新馆', '原东大街 · 地方历史', '沿着展柜，寻找一座城的生活记忆', '免费开放'],
  water: ['白甸 · 西泊水乡', '白甸镇 · 沿着水岸看晨光', '一叶轻舟，穿过里下河的晨雾', '水乡慢游'],
  market: ['花海里文创街区', '花海里 · 夜游街区', '循着灯火，逛吃海安', '街区夜游'],
  church: ['苏北第一届参政会会址纪念馆', '文博寻踪 · 第四站', '走入老城深巷，留意沿途的历史建筑。', '文博寻踪', 'old'],
  plan: ['海安市城市规划展览馆', '文博寻踪 · 第五站', '从城市沙盘看海安的昨天与明天。', '城市记忆', 'culture'],
  cake: ['龚大特色烧饼', '宁海南路', '酥香烧饼 · 热豆腐脑', '上午'],
  cafe: ['字里行间 · 啡页', '市图书馆一楼', '书香咖啡 · 午后慢读', '午后'],
  bbq: ['97 小院', '海光路 116 号', '脆皮五花 · 炭火烤串', '入夜'],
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
export const shops = ['cake', 'cafe', 'bbq'];
export const sights = ['museum', 'park', 'han', 'newm', 'water', 'market'];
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
    phase: 0,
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
