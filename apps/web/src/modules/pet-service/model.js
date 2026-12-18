import { services } from './catalog.js';

const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
export const shift = (days, day = dayKey(new Date())) => {
  const d = new Date(day + 'T12:00');
  d.setDate(d.getDate() + days);
  return dayKey(d);
};
export const label = (day) => Number(day.slice(5, 7)) + '月' + Number(day.slice(8)) + '日';
export const weekday = (day) => '周' + '日一二三四五六'[new Date(day + 'T12:00').getDay()];
export function clock(time, extra = 0) {
  const [h, m] = time.split(':').map(Number);
  const t = h * 60 + m + extra;
  return pad(Math.floor(t / 60) % 24) + ':' + pad(t % 60);
}
export function age(birth) {
  const today = new Date();
  const born = new Date(birth + 'T00:00');
  const m =
    (today.getFullYear() - born.getFullYear()) * 12 +
    today.getMonth() -
    born.getMonth() -
    (today.getDate() < born.getDate() ? 1 : 0);
  return (m >= 12 ? Math.floor(m / 12) + '岁' : '') + (m % 12 ? (m % 12) + '个月' : m < 1 ? '未满月' : '');
}
export const kinds = Object.fromEntries(services.map((s) => [s.key, s]));
export const stages = ['待服务', '进行中', '交接中', '待评价', '已评价', '售后'];
export const nextStage = { 待服务: '进行中', 进行中: '交接中', 交接中: '待评价', 待评价: '已评价' };
export const pets = [
  {
    id: 'cat',
    name: '雪宝',
    species: '猫',
    breed: '布偶猫',
    birth: '2024-09-18',
    weight: '4.2',
    sex: '妹妹',
    hair: '长毛',
    image: '10',
    likes: '怕吹风 喜欢逗猫棒 亲人',
    note: '洗澡时请轻声安抚，吹干时从小风量开始。',
  },
  {
    id: 'dog',
    name: '豆包',
    species: '狗',
    breed: '柯基犬',
    birth: '2023-12-01',
    weight: '11',
    sex: '弟弟',
    hair: '短毛',
    image: '40',
    likes: '爱散步 亲人',
    note: '避开车流和大型犬。',
  },
];
export const timespan = (o) =>
  o.kind === 'board' ? label(o.day) + ' — ' + label(o.end) : label(o.day) + ' ' + o.time;
export const nights = (o) => Math.round((Date.parse(o.end) - Date.parse(o.day)) / 86400000);
export const units = (o) =>
  o.kind === 'board' ? nights(o) : o.round ? 2 : ['feed', 'walk'].includes(o.kind) ? o.minutes / 30 : 1;
export const total = (o) => o.offer.price * units(o);
export const endTime = (o) => (o.kind === 'board' ? '12:00' : clock(o.time, o.minutes * (o.round ? 2 : 1)));
export const petFor = (kind, state) =>
  state.pets.find((p) => p.id === state.current && (kind !== 'walk' || p.species === '狗')) ||
  state.pets.find((p) => p.species === '狗');
export function optionsFor(kind, pet, tab) {
  const providers = kinds[kind].providers;
  if (kind === 'groom')
    return providers
      .filter((p) => !(pet.species === '狗' && p.id === '13'))
      .map((p) => ({
        ...p,
        title: tab >= 2 ? ['造型修剪', '局部护理'][tab - 2] : pet.species === '狗' ? '狗狗精致洗护' : p.title,
      }));
  if (kind === 'board')
    return providers
      .filter((p) => (tab === 2 ? p.id === '31' : pet.species === '猫' || p.id !== '31'))
      .map((p) => ({ ...p, title: tab === 2 ? '家庭寄养' : pet.species === '狗' ? '阳光独立犬房' : p.title }));
  if (kind === 'walk' || kind === 'feed')
    return providers.filter((p, i) => !tab || i === tab - 1 || (tab === 1 && i === 1));
  return providers;
}
export function addressesOf(state) {
  if (state.addressBook?.length) return state.addressBook;
  return [state.address, ...(state.otherAddresses || [])].map((street) => ({ street }));
}

export function formatAddress({ region, township, street, room }) {
  return [region, township, street, room].filter(Boolean).join(' ');
}

export function addressPatch(addressBook) {
  // Keep the string fields readable by older clients.
  const [address, ...otherAddresses] = addressBook.map(formatAddress);
  return { addressBook, address, otherAddresses };
}

export const maskPhone = (phone) => phone.slice(0, 3) + ' **** ' + phone.slice(-4);

export function pickupPoint(state) {
  const primary = addressesOf(state)[0];
  return primary.room ? formatAddress(primary) : primary.street + '东门';
}

export function draftFor(kind, offer, pet, address, ride = {}, contact) {
  const s = kinds[kind];
  const fields = {
    groom: { 到店方式: '自行到店', 联系电话: '138 **** 5628', 洗护备注: pet.note },
    feed: { 服务地址: address, 入户方式: '物业交接钥匙', 喂养要求: '干粮 40g、换水、清洁' },
    board: {
      到店方式: '自行送宠',
      日常主粮: '自带主粮',
      喂食习惯: '每天早晚各一次',
      疫苗记录: '到店出示',
      随身物品: '宠物包、毛毯',
    },
    walk: { 交接地点: contact ? address : address + '东门', 牵引装备: '自备胸背及牵引绳', 注意事项: pet.note },
    ride: {
      出发地点: ride.from || (contact ? address : address + '东门'),
      送达地点: ride.to || '小森林宠物生活馆',
      送宠人: '夏先生 · 138 **** 5628',
      接收人: '小林 · 156 **** 3916',
      航空箱: '自备航空箱',
      随行人: '无人随行',
    },
  }[kind];
  if (contact && ['feed', 'walk', 'ride'].includes(kind)) {
    if (kind === 'ride') fields.送宠人 = contact.name;
    else fields.联系人 = contact.name;
    fields.联系电话 = maskPhone(contact.phone);
  }
  return {
    kind,
    offer: { ...offer, title: offer.title.replace(/60 分钟/, '30 分钟') },
    pet,
    fields,
    day: ride.day || shift(1),
    time: ride.time || { feed: '18:00', walk: '16:00' }[kind] || s.times[1] || s.times[0],
    minutes: s.minutes,
    end: shift(3),
    round: kind === 'ride' && !!ride.round,
  };
}
function interval(o) {
  const t = Date.parse(o.day + 'T' + o.time);
  return [t, o.kind === 'board' ? Date.parse(o.end + 'T12:00') : t + o.minutes * 60000 * (o.round ? 2 : 1)];
}

export function conflict(draft, orders, now = Date.now()) {
  const [start, end] = interval(draft);
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start ||
    start <= now ||
    (draft.kind === 'board' && nights(draft) < 1)
  )
    return '请选择有效的未来时段';
  if (draft.kind === 'ride' && draft.fields.出发地点 === draft.fields.送达地点)
    return '出发地点和送达地点不能相同';
  for (const o of orders) {
    if (o.id === draft.id || !['待服务', '进行中', '交接中'].includes(o.status)) continue;
    const [a, b] = interval(o);
    if (a < end && b > start) {
      if (o.offer.id === draft.offer.id) return '该服务时段已被预约';
      if (o.pet.id === draft.pet.id) return draft.pet.name + ' 在此时段已有预约';
    }
  }
  return '';
}
export function initial() {
  const address = '万达华府 · 3 栋';
  const orders = ['groom', 'feed', 'board'].map((kind, i) => ({
    ...draftFor(kind, kinds[kind].providers[0], pets[0], address),
    id: 'sample-' + i,
    status: ['待服务', '进行中', '待评价'][i],
    code: '6829 3516',
    day: shift([1, 0, -3][i]),
    end: shift(-1),
    time: ['11:30', '18:00', '14:00'][i],
  }));
  return { pets, current: 'cat', address, area: '万达广场', orders, favorites: [], reminders: [] };
}

export function selectProviders(providers, sort, filters, basePrice) {
  function meters(p) {
    return parseFloat(p.distance) * (p.distance.endsWith('km') ? 1000 : 1);
  }
  const matches = providers.filter(
    (p) =>
      (!filters.radius || meters(p) <= filters.radius) &&
      (!filters.topRated || Number(p.score) >= 4.9) &&
      (!filters.budget || p.price <= basePrice),
  );
  switch (sort) {
    case 'near':
      return matches.sort((a, b) => meters(a) - meters(b));
    case 'rating':
      return matches.sort((a, b) => b.score - a.score || meters(a) - meters(b));
    case 'cheap':
      return matches.sort((a, b) => a.price - b.price);
    case 'premium':
      return matches.sort((a, b) => b.price - a.price);
    default:
      return matches;
  }
}
