export const estates = ['云栖花园', '湖畔雅苑', '花语庭', '春和里', '晴川公馆'];
export const initial = {
  estate: estates[0],
  homes: { 云栖花园: '3栋1单元802室', 湖畔雅苑: '6栋2单元501室' },
  favorites: ['invite', 'bills', 'repair', 'cars'],
  name: '林先生',
  phone: '138****5628',
  areas: {},
  roles: {},
};
export function area(first) {
  return {
    gate: '南门',
    history: [],
    visits: [],
    cars: first ? ['苏A·6K826'] : [],
    renewals: 0,
    paid: !first,
    repairs: first
      ? [
          {
            id: '1',
            title: '厨房水管报修',
            type: '水电维修',
            text: '厨房水槽下方水管漏水。',
            time: '12月16日 14:00–16:00',
            created: '12月15日 10:08',
            status: '已派单',
            images: ['pipe'],
          },
        ]
      : [],
    feedback: [],
    joined: [],
    posts: [],
    liked: [],
    comments: {},
    draft: null,
    members: first
      ? [
          { name: '陈女士', phone: '136****6820', avatar: 'ali', active: true, access: true },
          { name: '林爷爷', phone: '139****8530', avatar: 'grandpa' },
        ]
      : [],
    read: [],
    sales: [],
    lost: [],
    picked: false,
  };
}

// Older versions persisted the sample with unrelated changes, including likes.
function isSampleDraft(draft) {
  return draft?.text === '有几盆薄荷长得很旺，想分给喜欢养花的邻居，南门自取。' &&
    draft.images?.length === 2 && draft.images[0] === 'pot' && draft.images[1] === 'mint' &&
    draft.topic === '邻里分享' && draft.visibility === '本小区居民' &&
    draft.place === '云栖花园 · 南门' && draft.allow === true;
}

export function currentHome(state) {
  const { estate, homes, areas } = state;
  const room = homes[estate];
  const homeId = estate + '·' + room;
  const building = room.replace(/\d+室$/, '');
  const saved = areas[homeId];
  const data = isSampleDraft(saved?.draft)
    ? { ...saved, draft: null }
    : saved || area(estate === initial.estate && room === initial.homes[estate]);
  const unread = [0, 1].filter((i) => (i === 1 || data.repairs.length) && !data.read.includes(i));
  return { estate, room, building, data, homeId, unread };
}

export function updateHome(state, changes, global = {}) {
  const { homeId, data } = currentHome(state);
  return { ...state, ...global, areas: { ...state.areas, [homeId]: { ...data, ...changes } } };
}
export function visitorStatus(v, time = Date.now()) {
  if (v.revoked) return '已撤销';
  return new Date(v.date + 'T' + v.end).getTime() <= time ? '已过期' : '待使用';
}

export const shortcuts = [...initial.favorites, 'house', 'parcel', 'contact'];

export function homeServices(favorites) {
  const items = [...new Set([...favorites, ...shortcuts])].filter((key) => key !== 'services');
  return [...items.slice(0, 7), 'services'];
}

export function houseFields(state, name) {
  const address = state.homes[name] || '';
  const building = address.replace(/\d+室$/, '');
  return { building, room: address.slice(building.length, -1), role: state.roles[name] || '业主' };
}
