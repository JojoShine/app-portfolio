export const today = '2026-11-29';
export const venue = {
  name: '零拍舞蹈工作室',
  english: 'ZERO BEAT DANCE STUDIO',
  city: '云序',
  branch: '星轨店',
  district: '星轨区',
  park: '拾拍创意园',
  room: '2栋501室',
};
export const area = venue.city + '市' + venue.district;
export const address = area + venue.park + venue.room;
export const days = '日一二三四五六';
export const pad = (n) => String(n).padStart(2, '0');
export const add = (date, n) => new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
export const weekday = (date) => new Date(date).getUTCDay();
export const md = (date) => date.slice(5).replace('-', '.');
export const dateText = (date) => Number(date.slice(5, 7)) + '月' + date.slice(8) + '日 周' + days[weekday(date)];
export const time = (n) => pad(Math.floor(n)) + ':' + (n % 1 ? '30' : '00');
export const range = (b) => time(b.hour) + ' – ' + time(b.hour + (b.hours || 1));
export const coaches = [
  {
    name: 'LIN',
    img: 'lin',
    styles: ['Hip Hop', 'Jazz'],
    title: '律动基础',
    bio: '从基础律动练起，找准节拍和重心。',
    intro:
      '擅长节奏律动与身体控制，教学风格细致有感染力。注重基础打磨与舞感表达，帮助学员建立稳定自信的舞蹈状态。',
  },
  {
    name: 'KIKI',
    img: 'kiki',
    styles: ['Urban', 'Hip Hop'],
    title: '编舞练习',
    bio: '逐拍拆解成套编舞，练出动作层次。',
    intro: '擅长编舞与舞台表现，风格兼具力量与细节。注重音乐理解与动作质感，引导学员提升编舞与表达能力。',
  },
];
export const rooms = [
  { name: 'A教室', area: 80, max: 15, price: 120, img: 'roomA' },
  { name: 'B教室', area: 45, max: 6, price: 80, img: 'roomB' },
];
export const courses = [
  {
    title: '律动基础',
    coach: 0,
    image: 'lin',
    hour: 18.5,
    style: 'Hip Hop',
    level: '入门',
    intro: '建立基础律动与节奏感，掌握 Hip Hop 核心律动，提升身体控制与音乐表现力。',
  },
  {
    title: '编舞练习',
    coach: 1,
    image: 'kiki',
    hour: 20,
    style: 'Urban',
    level: '进阶',
    intro: '以 Urban 编舞为核心的进阶练习课，强化编舞记忆、动作质感与舞台表达，适合具备一定基础的学员。',
  },
  {
    title: '身体控制',
    coach: 0,
    image: 'lesson',
    hour: 21,
    style: 'Jazz',
    level: '基础',
    intro: '通过分离练习与重心转换，训练身体控制与动作线条。',
  },
  {
    title: '基础训练',
    coach: 1,
    image: 'class',
    hour: 10,
    style: 'Hip Hop',
    level: '入门',
    intro: '从步伐与节奏练习开始，学习基础动作组合。',
  },
];
export const group = (date, index) => ({
  kind: 'group',
  date,
  index,
  hour: courses[index].hour,
  coach: courses[index].coach,
  room: 0,
});
export const title = (b) =>
  b.kind === 'rent'
    ? rooms[b.room].name + '租赁'
    : b.kind === 'private'
      ? coaches[b.coach].title + '私教'
      : b.kind === 'card'
        ? b.plan?.name ?? b.cardName
        : courses[b.index].title;
export const picture = (b) =>
  b.kind === 'rent' ? rooms[b.room].img : b.kind === 'group' ? courses[b.index].image : coaches[b.coach].img;
export const available = (b) =>
  b.date < today || (b.date === today && b.hour < 11)
    ? '已结束'
    : b.index === 2
      ? '暂停预约'
      : b.index === 1 && [today, add(today, 4)].includes(b.date)
        ? '可候补'
        : '可预约';
export const capacity = (lesson, record) => ({
  total: 12,
  used: available(lesson) === '可候补' ? 12 : record ? 9 : 8,
});
export const active = (b) => !['已取消', '已结束', '已完成', '已签到', '已退出'].includes(b.status);
export const booked = (data, b) =>
  data.records.find(
    (r) => (active(r) || r.status === '已签到') && r.kind === b.kind && r.date === b.date && r.index === b.index,
  );
export const timeSlots = {
  rent: [
    [10, 11, 12],
    [13, 14, 15, 16],
    [17, 18, 19, 20],
  ],
  private: [
    [10, 11, 11.5],
    [13, 14, 15, 16, 17],
    [19, 20, 21],
  ],
};
export function closed({ kind, hour, hours = 1, date }) {
  const blocked = kind === 'rent' ? [12, 19, 20] : [11.5, 17, 21];
  if (date < today || (date === today && hour < 11) || (kind === 'private' && hours !== 1)) return true;
  const offered = timeSlots[kind].flat();
  for (let i = hour; i < hour + hours; i++) if (!offered.includes(i) || blocked.includes(i)) return true;
  return false;
}
export function occupied(data, slot) {
  const overlaps = (other) =>
    other.hour < slot.hour + (slot.hours || 1) && slot.hour < other.hour + (other.hours || 1);
  // Group classes take place in A even when the current member hasn't booked a seat.
  const usesCoach = (other) => slot.kind === 'private' && slot.coach === other.coach;
  if (courses.some((c) => overlaps(c) && (slot.room === 0 || usesCoach(c)))) return true;
  return data.records.some(
    (r) =>
      ['rent', 'private'].includes(r.kind) &&
      r.date === slot.date &&
      (active(r) || r.status === '已签到') &&
      overlaps(r) &&
      (r.room === slot.room || usesCoach(r)),
  );
}
export const amount = (b) =>
  b.kind === 'rent' ? rooms[b.room].price * b.hours : b.kind === 'card' ? b.plan?.price ?? 699 : 350;
// 次数和有效天数分别用 null 表示不限。开卡当天计入有效期。
export const plans = {
  monthly: { price: 699, originalPrice: 799, name: '月次卡', uses: 7, validDays: 30 },
  bimonthly: { price: 1299, originalPrice: 1599, name: '双月次卡', uses: 16, validDays: 60 },
  annual: { price: 5999, originalPrice: 7999, name: '年次卡', uses: 96, validDays: 365 },
  unlimited: { price: 1099, originalPrice: 1399, name: '畅跳卡', uses: null, validDays: 30 },
  dedicated: { price: 899, originalPrice: 1099, name: '专项课程卡', uses: 8, validDays: null, courseIds: [1] },
};
export const cardScope = (card) =>
  card.courseIds ? card.courseIds.map((i) => courses[i].title).join('、') : '全部团课';
export const expiry = (card) => (card.validDays === null ? null : add(card.start, card.validDays - 1));

const issued = [
  { ...plans.monthly, id: '0621', start: '2026-11-09' },
  { ...plans.unlimited, id: '1129', start: '2026-11-06' },
  { name: '体验卡', id: 'old', number: '1101', start: '2026-11-01', uses: 1, validDays: 15, priorUses: 1 },
];

export function balance(data, cardId = data.cards[0]?.id) {
  const card = data.cards.find((c) => c.id === cardId);
  if (!card) return 0;
  if (card.uses === null) return null;
  const used = data.records.filter(
    (r) => r.kind === 'group' && r.cardId === cardId && r.charged && r.status !== '已取消',
  ).length;
  return Math.max(0, card.uses - (card.priorUses || 0) - used);
}

export function cardIssue(data, card, lesson) {
  const end = expiry(card);
  if (end && end < today) return '已过期';
  const date = lesson?.date || today;
  if (date < card.start) return '尚未生效';
  if (end && date > end) return '课程日期超出有效期';
  if (lesson && card.courseIds && !card.courseIds.includes(lesson.index)) return '不适用本课程';
  if (balance(data, card.id) === 0) return '次数不足';
  return '';
}

export function selectCard(data, lesson) {
  if (lesson.cardId != null) return data.cards.find((c) => c.id === lesson.cardId);
  return data.cards.find((c) => !cardIssue(data, c, lesson)) || data.cards[0];
}

export const paidStatus = (b) => (b.status === '待支付' || b.status === '已取消' ? b.status : '已支付');
export const status = (b) => (b.status === '候补中' ? '候补第2位' : b.status);
export const settings = ['预约提醒', '候补进度', '私教确认', '租赁提醒', '会员卡到期提醒'];
export const init = {
  cards: issued,
  name: '舞者小林',
  phone: '138****0621',
  birth: '1998-06-18',
  gender: '女',
  kids: [{ name: '小满', gender: '女', birth: '2018-03-12', relation: '母亲' }],
  alerts: [true, true, true, false, true],
  read: [],
  records: [
    { ...group('2026-12-02', 0), status: '已预约', cardId: issued[0].id, charged: issued[0].uses !== null },
    { ...group('2026-12-03', 1), status: '候补中', cardId: issued[0].id },
    { kind: 'private', coach: 0, date: '2026-11-30', hour: 16, room: 1, status: '待支付' },
    { kind: 'rent', date: '2026-12-01', hour: 15, hours: 1, room: 0, count: 5, use: '排练', status: '待使用' },
    { kind: 'rent', date: '2026-11-20', hour: 10, hours: 1, room: 1, count: 4, use: '练习', status: '已完成' },
    { kind: 'rent', date: '2026-11-12', hour: 14, hours: 1, room: 0, count: 3, use: '排练', status: '已取消' },
    {
      kind: 'card',
      cardId: issued[0].id,
      cardName: issued[0].name,
      date: '2026-11-09',
      hour: 11,
      status: '已支付',
    },
    ...[27, 24, 20].map((day, i) => ({
      ...group('2026-11-' + day, i % 2),
      status: '已签到',
      checkTime: i % 2 ? '19:53' : '18:22',
    })),
  ].map((r, i) => ({ ...r, id: 'ZB' + r.date.replaceAll('-', '') + (1837 + i), person: '舞者小林' })),
  messages: [
    {
      title: '私教预约已确认',
      text: 'LIN 教练已确认你的私教预约，请及时完成支付。',
      date: '11.29 10:30',
      link: 'order/ZB202611301839',
      type: 2,
    },
    {
      title: '候补进度更新',
      text: '你候补的「编舞练习」课程已进入排队，请留意补位提醒。',
      date: '11.29 09:20',
      link: 'record/ZB202612031838',
      type: 1,
    },
    {
      title: '上课提醒',
      text: '你预约的「律动基础」将于 12 月 2 日 18:30 开始，请提前到场。',
      date: '11.28 18:00',
      link: 'record/ZB202612021837',
      type: 0,
    },
    {
      title: '会员卡即将到期',
      text:
        '你的' + issued[0].name + '将于 ' + expiry(issued[0])?.replaceAll('-', '.') + ' 到期，请及时续卡。',
      date: '11.28 11:05',
      link: 'card/' + issued[0].id,
      type: 4,
    },
  ].filter((m) => m.type !== 4 || expiry(issued[0])),
};
export function restore(saved) {
  if (!saved) return init;
  if (saved.cards) return saved;
  const [card] = issued;
  return {
    ...saved,
    cards: issued,
    records: saved.records.map((r) => {
      if (r.kind === 'card') return { ...r, cardId: card.id, cardName: card.name };
      if (r.kind === 'group' && (r.charged || ['候补中', '已退出'].includes(r.status)))
        return { ...r, cardId: card.id };
      return r;
    }),
  };
}

export function reserve(data, request, now = Date.now()) {
  const r = { ...request, id: 'ZB' + now, person: request.person || data.name };
  if (r.date < today) return '请选择今天或以后的日期';
  if (r.kind === 'group') {
    const state = available(r);
    if (!['可候补', '可预约'].includes(state)) return state;
    if (booked(data, r)) return '本节课已预约或候补';
    const card = selectCard(data, r);
    if (!card) return '请选择可用会员卡';
    const issue = cardIssue(data, card, r);
    if (issue) return issue;
    r.cardId = card.id;
    r.status = state === '可预约' ? '已预约' : '候补中';
    r.charged = r.status === '已预约' && card.uses !== null;
  } else {
    if (occupied(data, r)) return '该时段已被预约';
    if (closed(r)) return '该时段不可用';
    if (r.kind === 'private') {
      r.status = '待确认';
      r.confirmAt = now + 15000;
    } else r.status = '待支付';
  }
  const result = { ...data, records: [r, ...data.records] };
  const type = r.status === '已预约' ? 0 : 1;
  if (r.kind === 'group' && data.alerts[type]) {
    result.messages = [
      {
        title: r.status === '已预约' ? '团课预约成功' : '已加入候补',
        text: title(r) + ' · ' + dateText(r.date) + ' ' + range(r),
        date: '今天',
        link: 'record/' + r.id,
        type,
      },
      ...data.messages,
    ];
  }
  return result;
}
export function orderCard(data, planId, now = Date.now()) {
  if (!Object.hasOwn(plans, planId)) return '请选择会员卡';
  const order = {
    id: 'ZB' + now,
    kind: 'card',
    planId,
    plan: { ...plans[planId] },
    person: data.name,
    date: today,
    orderedTime: new Date(now).toTimeString().slice(0, 5),
    status: '待支付',
  };
  return { ...data, records: [order, ...data.records] };
}

export function transition(data, id, action) {
  const item = data.records.find((r) => r.id === id);
  if (!item) return data;
  if (item.kind === 'card') {
    if (item.status !== '待支付' || !['支付', '取消'].includes(action)) return data;
    const paid = action === '支付';
    const order = { ...item, status: paid ? '已支付' : '已取消' };
    const result = { ...data, records: data.records.map((r) => (r.id === id ? order : r)) };
    if (paid) {
      order.cardId = id;
      const card = { ...item.plan, id, number: id.slice(-4), start: today };
      result.cards = [card, ...data.cards];
    }
    return result;
  }
  const next = {
    确认: item.status === '待确认' && '待支付',
    支付: item.status === '待支付' && (item.kind === 'rent' ? '待使用' : '已预约'),
    签到: item.status === '已预约' && '已签到',
    取消: active(item) && (item.status === '候补中' ? '已退出' : '已取消'),
  }[action];
  if (!next) return data;
  const changed = { ...item, status: next };
  if (next === '已取消' && ['待使用', '已预约'].includes(item.status) && item.kind !== 'group')
    changed.refund = true;
  if (action === '签到')
    changed.checkTime = pad(Math.floor((item.hour * 60 - 8) / 60)) + ':' + pad((item.hour * 60 - 8) % 60);
  const records = data.records.map((r) => (r.id === id ? changed : r));
  const type = item.kind === 'rent' ? 3 : item.kind === 'private' ? 2 : item.status === '候补中' ? 1 : 0;
  const result = { ...data, records };
  if (data.alerts[type]) {
    const message = {
      type,
      title: action === '确认' ? '私教预约已确认' : title(item) + next,
      text:
        dateText(item.date) +
        ' ' +
        range(item) +
        ' · ' +
        (action === '确认' ? coaches[item.coach].name + ' 教练已确认，请及时完成支付。' : next),
      date: '今天',
      link: (action === '确认' ? 'order/' : 'record/') + id,
    };
    result.messages = [...data.messages, message];
  }
  return result;
}
