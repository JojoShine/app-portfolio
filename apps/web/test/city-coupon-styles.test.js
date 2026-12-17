import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const base = new URL('../src/modules/city-coupon/', import.meta.url);
const read = (path) => readFileSync(new URL(path, base), 'utf8');
const css = postcss.parse(read('style.css'));

test('模拟核销的商户和金额字段共用高度与自定义聚焦样式', () => {
  const field = {};
  css.walkRules('.cc-field :is(input,button)', rule => {
    rule.walkDecls(({ prop, value }) => { field[prop] = value; });
  });
  assert.equal(field.height, 'var(--mobile-action-height)');
  assert.equal(field.appearance, 'none');
  assert.ok(css.some(rule => rule.selector === '.cc-field :is(input,button):focus'));
});

test('券包只有一个月份时显示文本，多个记录月份沿用底部选择面板', () => {
  const wallet = read('Explore.jsx').split('export function Wallet()')[1];
  assert.doesNotMatch(wallet, /<select\b/);
  assert.match(wallet, /months.length > 1 \? \(\s*<button/);
  assert.match(wallet, /<span>\{monthLabel\(selected\)\}<\/span>/);
  assert.match(wallet, /<OptionSheet[\s\S]*?value=\{selected\}[\s\S]*?setParams\(\{ tab, month: id \}/);
});

test('模拟核销从底部弹出商户列表，并标识当前选中的商户', () => {
  const code = read('Use.jsx');
  assert.doesNotMatch(code, /<select\b/);
  assert.match(code, /aria-haspopup="dialog"/);
  assert.match(code, /<OptionSheet/);
  const sheet = read('Shared.jsx');
  assert.match(sheet, /<dialog\s+ref=\{picker\}\s+className="cc-shop-sheet"/);
  assert.ok(css.some(rule => rule.selector === '.cc .cc-shop-sheet' && /inset:\s*auto 0 0/.test(rule)));
  assert.match(sheet, /role="listbox"/);
  assert.match(sheet, /role="option"\s+aria-selected=/);
});

test('本店可用券的去领券和去使用两种状态都使用完整的列表券面', () => {
  const section = read('Merchants.jsx').split('本店可用券')[1].split('</section>')[0];
  assert.match(section, /className="cc-list"/);
  const cards = section.match(/<Card\b[\s\S]*?\/>/g);
  assert.equal(cards.length, 2);
  for (const card of cards) assert.match(card, /\bfooter\b/);
  assert.ok(css.some(rule => rule.selector === '.cc-card' && rule.toString().includes('wallet-waves.svg')));
});

test('商户列表和详情共用消费券弹窗，地图链接使用主按钮样式', () => {
  const code = read('Merchants.jsx');
  assert.doesNotMatch(code, /Dialog\.(show|alert)\(/);
  assert.equal(code.match(/<MerchantDialog\b/g)?.length, 2);
  assert.match(code, /<dialog\s+[^>]*className="cc-dialog cc-guide"/);
  assert.match(code, /<a className="cc-btn" href=\{navigation\(shop\)\}/);
});

test('适用商户的三项筛选沿用核销的底部选择面板，传入当前选中值', () => {
  const code = read('Merchants.jsx');
  assert.doesNotMatch(code, /ActionSheet/);
  for (const title of ['所在区域', '商户分类', '排序方式']) assert.ok(code.includes(title));
  const sheet = code.split('<OptionSheet')[1].split('/>')[0];
  assert.ok(sheet.includes('title={filter.title}'));
  assert.ok(sheet.includes('value={filter.value}'));
});
