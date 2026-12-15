import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';

export const root = '/city-coupon';
export const Context = createContext(null);
export const useCity = () => useContext(Context);
export const toast = (content) => Toast.show({ content });
export const pad = (n) => String(n).padStart(2, '0');
export const day = 86400000;
export const local = (t) => new Date(+new Date(t) + day / 3).toISOString();
export const date = (t) => local(t).slice(0, 10).replaceAll('-', '.');
export const month = (t) => local(t).slice(0, 7);
export const clock = (t) => local(t).slice(11, 16);
export const end = (t) => date(+new Date(t) - 1);
export const scope = (o) => (o.id ? '指定' + o.category + '商户' : '全城合作商户');
export const status = (t, now) => (t.usedAt ? '已使用' : +new Date(t.expiresAt) <= now ? '已过期' : '待使用');
export const distance = (s) => (s.distance < 1000 ? s.distance + 'm' : s.distance / 1000 + 'km');
export const navigation = (s) =>
  'https://uri.amap.com/search?keyword=' + encodeURIComponent('海安市' + s.address + s.name);
export const money = (cents) => '¥' + (cents / 100).toFixed(2);

export function selectedBatch(batches, now, choice) {
  const current = batches.findLastIndex((b) => b.start <= now);
  const index = choice >= 0 && choice < batches.length ? choice : Math.max(0, current);
  return { current, index, batch: batches[index] };
}
