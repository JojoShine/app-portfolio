import { createContext, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionSheet, Dialog, Toast } from 'antd-mobile';

export const Context = createContext(null);
export const root = '/home-service';
export const day = 86400000;
export const minute = 60000;
export const today = (t) => Math.floor((t + day / 3) / day) * day - day / 3;
export const local = (t) => new Date(t + day / 3);
export const pad = (n) => String(n).padStart(2, '0');
export const date = (t) => local(t).getUTCMonth() + 1 + '月' + local(t).getUTCDate() + '日';
export const week = (t) => '周' + '日一二三四五六'[local(t).getUTCDay()];
export const time = (t) => pad(local(t).getUTCHours()) + ':' + pad(local(t).getUTCMinutes());
export const when = (t) => date(t) + ' ' + time(t);
export const duration = (n) => (n >= 120 && n % 60 === 0 ? n / 60 + '小时' : n + '分钟');
export const timer = (ms) => {
  const secs = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60].map(pad).join(':');
};
export const labels = {
  pending: '待付款',
  paid: '待服务',
  travel: '正在上门',
  working: '服务中',
  done: '待评价',
  reviewed: '已评价',
  claim: '售后中',
  cancelled: '已取消',
  expired: '已超时',
};
export const groups = {
  全部: Object.keys(labels),
  待付款: ['pending'],
  待服务: ['paid', 'travel', 'working'],
  待评价: ['done'],
  售后: ['claim'],
};
export const amount = (o) => o.price * o.quantity - o.discount + o.extra;
export const mask = (n) => n.slice(0, 3) + '****' + n.slice(-4);
export const toast = (content) => Toast.show({ content });
export const info = (title, content) =>
  Dialog.alert({ className: 'hs-modal', title, content, confirmText: '知道了' });
export const confirm = (title, content, confirmText = '确定') =>
  Dialog.confirm({ className: 'hs-modal', title, content, confirmText });
export const pick = (extra, items, onClick) =>
  ActionSheet.show({
    popupClassName: 'hs-sheet',
    extra,
    closeOnAction: true,
    cancelText: '取消',
    actions: items.map((text, key) => ({ text, key, onClick: () => onClick(key) })),
  });
export const money = (n) => '¥' + n.toFixed(2);
export const used = (orders, id) =>
  orders.some((o) => o.coupon === id && !['expired', 'cancelled'].includes(o.status));
export function slots(data, worker, start, length) {
  const { busy, now } = data;
  return Array.from({ length: 22 }, (_, i) => {
    const t = start + (540 + i * 30) * minute;
    const end = t + length * minute;
    return {
      t,
      available:
        t > now &&
        end <= start + 1260 * minute &&
        !busy.some((b) => b.workerId === worker && b.start < end && b.end > t),
    };
  });
}
export function useHome() {
  const ctx = useContext(Context);
  const nav = useNavigate();
  const go = (path = '', options) => nav(root + path, options);
  const back = () => (window.history.state?.idx ? nav(-1) : go('', { replace: true }));
  return { ...ctx, go, back };
}
