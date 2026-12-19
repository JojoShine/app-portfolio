export const defaultSettings = {
  issuer: '', validity: 15, showIssuer: true, autoSave: true, speak: false,
  terms: '报价以双方确认的服务明细为准，新增需求单独评估。',
  rate: 100000, lines: [],
};

export const deliveryOf = q => q.delivery ?? (q.days ? q.days + ' 天' : '');
export function periodLabel(q) {
  const value = deliveryOf(q).trim();
  return /^\d+$/.test(value) ? value + ' 天' : value || '待确认';
}

export function groupLines(lines) {
  const groups = new Map();
  lines.forEach((line, index) => {
    const key = line.module || '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ line, index });
  });
  return [...groups].map(([name, items]) => ({ name, items, subtotal: total(items.map(item => item.line)) }));
}

export function interviewData(source, text) {
  const { name, client, scope, exclude, question, messages } = source;
  const history = messages.slice(-30).map(m => ({ question: m.before.question, answer: m.text.slice(0,500) }));
  return { name, client, scope, exclude, question, hardware: source.hardware || [], delivery: deliveryOf(source), history, text };
}

export function applyRates(lines, prices) {
  return lines.map(line => {
    const match = prices.find(item => item.name === line.name);
    return match ? { ...line, cents: match.cents, halfDays: undefined } : line;
  });
}

export const total = lines => lines.reduce((sum, line) => sum + line.cents * line.quantity, 0);
export const money = (cents, decimals = 0) => '¥' + (cents / 100).toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: 2 });
export const date = value => new Date(value).toLocaleDateString('sv-SE');
export const time = value => new Date(value).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
export const number = q => 'Q-' + date(q.createdAt).slice(2).replaceAll('-', '') + '-' + q.project.slice(0, 5).toUpperCase();
export const available = share => !share.disabledAt && new Date(share.expiresAt) > new Date();

export function price(input) {
  const value = String(input).trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value) || Number(value) > 10000000) throw Error('请输入有效的非负金额，最多两位小数');
  return Math.round(Number(value) * 100);
}

export function changes(lines, updates) {
  return lines.map(line => {
    const change = updates.find(item => item.name === line.name);
    return change ? { ...line, cents: change.cents, detail: change.detail || line.detail } : line;
  });
}

export function newDraft() {
  return { project: crypto.randomUUID(), name: '', client: '', scope: '', exclude: '', days: 0, delivery: '',
    lines: [], hardware: [], question: '', options: [], messages: [], updated: Date.now() };
}

export function status(q) {
  if (!q.version) return '草稿';
  if (q.archivedAt) return '已归档';
  if (q.shares.some(s => s.confirmedAt)) return '已确认';
  return q.shares.length ? '已分享' : '未分享';
}

export function teamCosts({ team, participation, saving }) {
  const percent = value => /^\d{1,3}$/.test(value) && Number(value) <= 100;
  if (!percent(participation) || !percent(saving)) throw Error('参与度和节时比例请填写 0 到 100 的整数');
  let people = 0, daily = 0;
  for (const member of team) {
    const cents = price(member.yuan);
    if (!member.role.trim() || !/^[1-9]\d?$/.test(member.count) || !cents || cents > 10000000) {
      throw Error('请填写人员角色、人数（1–99）和每人天单价（大于 0 且不超过 10 万元）');
    }
    people += Number(member.count);
    daily += cents * member.count;
  }
  if (!people) throw Error('请至少填写一位投入人员');
  return { people, daily, rate: daily / people, factor: 1 - participation * saving / 10000 };
}

export function hardwareLines(hardware) {
  return hardware.map(item => {
    const name = item.name.trim(), unit = item.unit.trim();
    if (!name || !unit || !/^[1-9]\d{0,4}$/.test(item.quantity) || !String(item.yuan).trim()) {
      throw Error('请补齐硬件名称、数量、单位和含税单价，不计费的设备可移除');
    }
    return { kind:'hardware', module:'固定硬件', name, unit, quantity:Number(item.quantity), cents:price(item.yuan), detail:'' };
  });
}

export function reprice(lines, costs) {
  // halfDays 是整项的总工作量。人数影响均价与并行工期，不额外放大总工时。
  return lines.map(line => {
    if (line.kind === 'hardware' || !line.halfDays) return line;
    return { ...line, cents: Math.round(line.halfDays * costs.rate * costs.factor / 2) };
  });
}
