export const HOUR = 3600000;
export const DAY = HOUR * 24;
export const durations = [2, 3, 4, 6];
export const midnight = ms => Math.floor((ms + 8 * HOUR) / DAY) * DAY - 8 * HOUR;
const local = ms => new Date(ms + 8 * HOUR);
const pad = n => String(n).padStart(2, '0');
export const clock = ms => pad(local(ms).getUTCHours()) + ':' + pad(local(ms).getUTCMinutes());
export const date = ms => (local(ms).getUTCMonth() + 1) + '/' + local(ms).getUTCDate();
export const weekday = ms => '周' + '日一二三四五六'[local(ms).getUTCDay()];
export const dayName = (day, now) => day === midnight(now) ? '今天' : day === midnight(now) + DAY ? '明天' : weekday(day);
export function interval(start, end, now) {
  return (midnight(start) === midnight(now) ? '今天' : date(start)) + ' ' + clock(start) + ' - ' +
    (midnight(start) === midnight(end) ? '' : '次日 ') + clock(end);
}
export function remaining(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
}
export function status(order, now) {
  if (order.cancelledAt) return '已取消';
  if (order.end <= now) return '已完成';
  return order.start <= now ? '使用中' : '待使用';
}
export function slots(day, now) {
  const times = Array.from({ length: 24 }, (_, i) => day + i * HOUR).filter(t => t > now);
  return day === midnight(now) ? ['now', ...times] : times;
}
export function free(busy, roomId, start, hours) {
  return !busy.some(b => b.roomId === roomId && b.start < start + hours * HOUR && b.end > start);
}
