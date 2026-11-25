import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const base = new URL('../src/modules/coupon/', import.meta.url);
const read = (path) => readFileSync(new URL(path, base), 'utf8');
const pages = ['home', 'activity', 'wallet', 'coupon-detail', 'merchants', 'merchant', 'rules', 'manual-code', 'verification-confirm', 'verification-result', 'select-coupon', 'pending', 'pending-list', 'records', 'scan'];

test('活动券面随文字增高，不再用固定高度裁切名称', () => {
  const style = {};
  postcss.parse(read('styles/pages/activity.css')).walkRules('.cv-activity-page .cv-ticket-choices button', (rule) => {
    rule.walkDecls(({ prop, value }) => { style[prop] = value; });
  });
  assert.equal(style.height, 'auto');
  assert.equal(style.padding, 'var(--mobile-space-12) var(--mobile-space-8)');
});

test('核销记录弹窗与回执的字段保留可读行距', () => {
  const detail = {};
  postcss.parse(read('styles/pages/records.css')).walkRules('.cv-record-detail > dl > div', (rule) => {
    rule.walkDecls(({ prop, value }) => { detail[prop] = value; });
  });
  assert.equal(detail.padding, 'var(--mobile-space-16) 0');
  const receipt = {};
  postcss.parse(read('styles/pages/verification-result.css')).walkRules('.cv-result--merchant .cv-receipt-details', (rule) => {
    rule.walkDecls(({ prop, value }) => { receipt[prop] = value; });
  });
  assert.equal(receipt.gap, 'var(--mobile-space-16)');
});

test('消费券使用模块级设计令牌并按业务页面拆分样式', () => {
  assert.match(read('CouponApp.jsx'), /import '\.\/styles\/index\.css'/);
  const entry = read('styles/index.css');
  assert.match(entry, /tokens\.css/);
  assert.match(entry, /shell\.css/);
  assert.match(entry, /components\.css/);
  assert.match(entry, /pages\.css/);
  assert.match(entry, /responsive\.css/);
  assert.match(read('styles/tokens.css'), /\.coupon-app\s*\{/);
  assert.doesNotMatch(read('styles/tokens.css'), /:root/);
  for (const page of pages) {
    assert.match(read('styles/pages.css'), new RegExp(`@import './pages/${page}\\.css';`));
    assert.ok(postcss.parse(read(`styles/pages/${page}.css`)).nodes.length > 0);
  }
});

test('消费券页面跟随外层可用宽度且不保留手机固定宽度上限', () => {
  const paths = ['styles/tokens.css', 'styles/shell.css', 'styles/components.css', 'styles/responsive.css', ...pages.map((page) => `styles/pages/${page}.css`)];
  for (const path of paths) {
    const css = postcss.parse(read(path));
    css.walkDecls((decl) => {
      if (['width', 'max-width', 'min-width'].includes(decl.prop)) assert.doesNotMatch(decl.value, /(?:430|760)px/, `${path} 仍包含固定宽度 ${decl.value}`);
    });
  }
  assert.match(read('styles/shell.css'), /\.app-shell__content:has\(\.coupon-app\)[^{]*\{[^}]*width:\s*100%[^}]*max-width:\s*none/s);
  assert.match(read('styles/shell.css'), /\.coupon-app[^{]*\{[^}]*width:\s*100%[^}]*max-width:\s*none/s);
});

test('抢券活动的长名称不与副标题重叠', () => {
  const css = postcss.parse(read('styles/pages/activity.css'));
  const declarations = {};
  css.walkRules('.cv-activity-hero h1', (rule) => {
    rule.walkDecls((decl) => { declarations[decl.prop] = decl.value; });
  });

  const project = postcss.parse(readFileSync(new URL('../src/shared/styles/mobile-design.css', import.meta.url), 'utf8'));
  const tokens = {};
  project.walkDecls((decl) => { tokens[decl.prop] = decl.value; });
  const resolve = (value) => Number.parseFloat(tokens[value?.match(/^var\(([^)]+)\)$/)?.[1]]) * 16;
  assert.equal(resolve(declarations['font-size']), 24, '活动名称沿用项目页面标题字号');
  assert.equal(resolve(declarations['line-height']), 32);
  assert.equal(declarations.position, 'static', '长活动名称在正常文档流中增高，不占用副标题的绝对定位槽位');
  const subtitle = {};
  css.walkRules('.cv-activity-hero > p', (rule) => rule.walkDecls((decl) => { subtitle[decl.prop] = decl.value; }));
  assert.equal(subtitle.position, 'static', '副标题应跟随名称换行自然下移');
});
