const { ValidationError } = require('../../common/utils/error');

function check(ok, message = '请核对报价信息') {
  if (!ok) throw new ValidationError(message);
}

function text(value, max, required = false) {
  check(typeof value === 'string' && value.length <= max && (!required || value.trim()), '文字为空或超出长度限制');
  return value.trim();
}

function amount(value) {
  check(Number.isSafeInteger(value) && value >= 0 && value <= 1000000000, '单价超出允许范围');
  return value;
}

function period(value) {
  check(Number.isInteger(value) && value > 0 && value <= 3650, '天数须在 1 到 3650 之间');
  return value;
}

function services(input) {
  check(Array.isArray(input) && input.length >= 1 && input.length <= 60);
  const lines = input.map(line => {
    const hardware = line?.kind === 'hardware';
    const max = hardware ? 99999 : 999;
    check(line && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= max, '数量须为 1 到 ' + max);
    return { name: text(line.name, 30, true), detail: text(line.detail, 240), cents: amount(line.cents), quantity: line.quantity,
      ...(hardware ? { kind: 'hardware', module: '固定硬件', unit: text(line.unit, 4, true) } : line.module && { module: text(line.module, 24, true) }) };
  });
  check(new Set(lines.map(line => line.name)).size === lines.length, '服务项名称不能重复');
  return lines;
}

// 只接受对外展示字段，忽略来自报价端的合计、对话和内部说明。
function snapshot(input) {
  const lines = services(input?.lines);
  return {
    name: text(input.name, 48, true), client: text(input.client, 48), scope: text(input.scope, 1600, !lines.every(line => line.kind === 'hardware')),
    exclude: text(input.exclude, 400), days: input.days === 0 ? 0 : period(input.days), validity: period(input.validity),
    ...(input.delivery && { delivery: text(input.delivery, 40) }),
    issuer: text(input.issuer, 48), terms: text(input.terms, 240), lines,
    total: lines.reduce((sum, line) => sum + line.cents * line.quantity, 0),
  };
}

// 未提供数量或单价时留空，在报价前由用户补齐。
function equipment(items = []) {
  check(Array.isArray(items) && items.length <= 20, '硬件最多 20 种');
  return items.map(item => {
    const name = text(item?.name, 30, true);
    const quantity = item.quantity == null ? '' : String(item.quantity);
    const yuan = item.yuan == null ? '' : String(item.yuan);
    check(!quantity || /^[1-9]\d{0,4}$/.test(quantity), '请核对硬件数量');
    check(!yuan || (/^\d{1,8}(\.\d{1,2})?$/.test(yuan) && Number(yuan) <= 10000000), '请核对硬件单价');
    return { name, unit: text(item.unit || '台', 4, true), quantity, yuan };
  });
}

function parseProposal(result, lines) {
  check(result && typeof result.question === 'string', '模型响应不完整，请重新分析');
  const question = text(result.question, 200);
  if (lines) {
    check(Array.isArray(result.changes) && result.changes.length <= lines.length);
    check(question ? !result.changes.length : result.changes.length, '请明确服务项和新单价');
    const seen = new Set();
    const changes = result.changes.map(change => {
      check(change && lines.some(line => line.name === change.name) && !seen.has(change.name), '调整项无效');
      seen.add(change.name);
      return { name: change.name, cents: amount(change.cents), detail: text(change.detail ?? '', 240) };
    });
    return { question, changes };
  }
  check(Array.isArray(result.features), '未获得完整的业务范围，请重新分析');
  const features = [...new Set(result.features.map(feature => text(feature, 240, true)))];
  check(Array.isArray(result.options) && result.options.length <= 3);
  return {
    name: text(result.name, 48, true), client: text(result.client, 48), scope: text(features.join('\n'), 1600),
    hardware: equipment(result.hardware), exclude: text(result.exclude, 400), delivery: text(result.delivery ?? '', 40),
    question, options: question ? result.options.map(option => text(option, 24, true)) : [],
  };
}

// 交付说明只能摘录已确认的范围，不能把追问或建议带进费用明细。
function parseBreakdown(result, scope, rate) {
  check(Number.isInteger(rate) && rate > 0 && rate <= 10000000, '请检查人日单价');
  check(Array.isArray(result?.items) && result.items.length > 0 && result.items.length <= 40, '未能拆分功能，请核对需求后重试');
  const lines = result.items.map(item => {
    const detail = text(item?.detail, 240, true);
    check(scope.includes(detail), '功能说明与已确认范围不一致，请重新拆分');
    check(Number.isInteger(item.halfDays) && item.halfDays > 0 && item.halfDays <= 200, '工时估算无效，请重新拆分');
    return { module: text(item.module, 24, true), name: text(item.name, 30, true), detail,
      cents: Math.round(rate * item.halfDays / 2), quantity: 1 };
  });
  return services(lines).map((line, i) => ({ ...line, halfDays: result.items[i].halfDays }));
}

module.exports = { check, text, services, snapshot, parseProposal, parseBreakdown, equipment };
