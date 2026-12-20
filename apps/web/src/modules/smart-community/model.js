import { createContext, useContext, useEffect, useState } from 'react';
import { Toast } from 'antd-mobile';

export const root = '/smart-community';
export const Community = createContext(null);
export const useCommunity = () => useContext(Community);
export const toast = (content) => Toast.show({ content, duration: 1600 });
const files = import.meta.glob('./assets/*.webp', { eager: true, import: 'default' });
export const art = (name) => files['./assets/' + name + '.webp'] || name;
export const background = (name) => ({ '--artwork': 'url(' + art(name) + ')' });
export const mask = (value) => value.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
export const phonePattern = '1[0-9]{2}([0-9]{4}|[*]{4})[0-9]{4}';
export const now = () =>
  new Date().toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
export function date(offset = 0) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return formatDate(day);
}
export function formatDate(day) {
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((v) => String(v).padStart(2, '0')).join('-');
}
export const labels = {
  door: '门禁管理',
  invite: '访客邀请',
  bills: '物业缴费',
  repair: '报事报修',
  cars: '车辆管理',
  house: '房屋管理',
  parcel: '快递服务',
  contact: '联系物业',
  services: '全部服务',
  history: '通行记录',
  pass: '访客通行证',
  switch: '切换小区',
  bill: '账单详情',
  progress: '报修进度',
  feedback: '投诉建议',
  notices: '社区公告',
  events: '社区活动',
  circle: '邻里圈',
  lost: '失物招领',
  shops: '周边商户',
  sale: '闲置交易',
  cleaning: '家政保洁',
  family: '家庭成员',
  messages: '消息中心',
  repairs: '我的报修',
  registrations: '我的报名',
  publish: '发布动态',
  mine: '我的发布',
  visits: '访客记录',
};
export function useUnlock() {
  const { data, homeId, save } = useCommunity();
  const gateId = homeId + data.gate;
  const [openedGate, setOpenedGate] = useState(null);
  useEffect(() => {
    if (!openedGate) return;
    const timer = setTimeout(() => setOpenedGate(null), 2000);
    return () => clearTimeout(timer);
  }, [openedGate]);
  function unlock() {
    if (save({ history: [{ gate: data.gate, time: now() }, ...data.history] })) {
      setOpenedGate(gateId);
      toast(data.gate + '模拟开门成功，未操作真实门禁');
    }
  }
  return { opened: openedGate === gateId, unlock };
}

export const groups = [
  ['智慧通行', 'accessStrip', ['history', 'pass', 'cars', 'switch']],
  ['物业服务', 'propertyStrip', ['bill', 'progress', 'feedback', 'contact']],
  ['社区生活', 'lifeStrip', ['notices', 'events', 'circle', 'lost']],
  ['便民服务', 'shopStrip', ['parcel', 'shops', 'sale', 'cleaning']],
];
export const events = [
  {
    name: '周末邻里市集',
    image: 'fair',
    day: '12月19日 周六',
    start: '10:00',
    end: '16:00',
    place: '中央草坪',
    count: 24,
    limit: 40,
    desc: '带上闲置好物和手作，来草坪和邻居们交换惊喜。',
    plan: ['摊主签到', '市集开放'],
  },
  {
    name: '冬日花环手作课',
    image: 'wreath',
    day: '12月20日 周日',
    start: '14:00',
    end: '16:00',
    place: '社区活动室',
    count: 12,
    limit: 20,
    desc: '和家人一起用松果、枝叶与鲜花制作冬日花环。材料由社区提供。',
    plan: ['签到领材料', '花环制作'],
  },
  {
    name: '社区花园养护日',
    image: 'garden',
    day: '12月12日 周六',
    start: '09:00',
    end: '11:00',
    place: '南门花园',
    count: 18,
    limit: 20,
    ended: true,
    desc: '和园艺师一起学习绿植养护，打理社区花园。',
    plan: ['集合签到', '花园养护'],
  },
];
export const samplePosts = [
  {
    id: 'keys',
    author: '阿梨',
    avatar: 'ali',
    time: '10分钟前',
    topic: '失物招领',
    text: '在南门捡到一串钥匙，已送至物业。',
    images: ['keys'],
    preview: 'keysPreview',
    likes: 12,
    replies: 4,
  },
  {
    id: 'pump',
    author: '周小满',
    avatar: 'zhou',
    time: '半小时前',
    topic: '邻里互助',
    text: '有邻居可以借一下打气筒吗？',
    images: ['pump'],
    preview: 'pumpPreview',
    likes: 8,
    replies: 6,
  },
  {
    id: 'table',
    author: '阿梨',
    avatar: 'ali',
    time: '昨天',
    topic: '闲置交易',
    text: '原木小边几，南门自提，65元。',
    images: ['table'],
    likes: 3,
    replies: 0,
  },
];
export const postsFor = (data) => [...data.posts.filter((p) => p.visibility !== '仅自己'), ...samplePosts];
export async function share(text, url) {
  try {
    if (navigator.share) await navigator.share({ text, url });
    else {
      await navigator.clipboard.writeText([text, url].filter(Boolean).join('\n'));
      toast('已复制到剪贴板');
    }
  } catch (error) {
    if (error.name !== 'AbortError') toast('暂时无法分享');
  }
}
