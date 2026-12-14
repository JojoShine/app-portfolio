import { CATEGORIES } from './constants.js';

export const groupSchedule = (windows, stage) => {
  const groups = [];
  for (const category of CATEGORIES) {
    const entry = windows.find((item) => item.stage === stage && item.category === category.id);
    if (!entry) continue;
    const start = Date.parse(entry.startsAt);
    const end = Date.parse(entry.endsAt);
    if (!(start <= end)) continue;
    const group = groups.find((item) => item.start === start && item.end === end);
    if (group) group.categories.push(category);
    else groups.push({ start, end, categories: [category] });
  }
  return groups.sort((a, b) => a.start - b.start || a.end - b.end);
};

const formatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric', day: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export const scheduleDate = (timestamp) => {
  const { year, month, day, hour, minute } = Object.fromEntries(
    formatter.formatToParts(timestamp).map(({ type, value }) => [type, value]),
  );
  return { year, month, day, time: `${hour}:${minute}` };
};

export const scheduleStatus = ({ start, end }, now) => (
  now < start ? '未开始' : now > end ? '已结束' : '报名中'
);
