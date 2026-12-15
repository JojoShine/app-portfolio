export const estates = ['云栖花园', '湖畔雅苑', '花语庭', '春和里', '晴川公馆'];
export const initial = {
  estate: estates[0],
  homes: { 云栖花园: '3栋1单元802室', 湖畔雅苑: '6栋2单元501室' },
  favorites: ['door', 'invite', 'bills', 'repair'],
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
    draft: first
      ? {
          text: '有几盆薄荷长得很旺，想分给喜欢养花的邻居，南门自取。',
          images: ['pot', 'mint'],
          topic: '邻里分享',
          visibility: '本小区居民',
          place: '云栖花园 · 南门',
          allow: true,
        }
      : null,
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

export function currentHome(state) {
  const { estate, homes, areas } = state;
  const room = homes[estate];
  const homeId = estate + '·' + room;
  const building = room.replace(/\d+室$/, '');
  const data = areas[homeId] || area(estate === initial.estate && room === initial.homes[estate]);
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
