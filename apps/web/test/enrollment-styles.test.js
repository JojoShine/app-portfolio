import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import postcss from 'postcss';

const base = new URL('../src/modules/enrollment/', import.meta.url);
const read = (path) => readFileSync(new URL(path, base), 'utf8');
const pages = ['home', 'category', 'school-list', 'school-policy', 'preprocess', 'application-overview', 'cluster-edit', 'review-submit', 'submit-success', 'application-list', 'application-detail', 'schedule', 'policies', 'faq', 'district-lookup', 'property-degree', 'guide', 'public-query'];

test('报名预览的同行字段保留上下16px留白，不压缩正文行高', () => {
  const css = postcss.parse(read('styles/pages/review-submit.css'));
  const style = (selector) => {
    const declarations = {};
    css.walkRules(selector, (rule) => rule.walkDecls(({ prop, value }) => { declarations[prop] = value; }));
    return declarations;
  };
  assert.equal(style('.review-page .summary-row').padding, 'var(--mobile-space-16) 0');
  assert.equal(style('.review-page .summary-row strong')['line-height'], 'var(--mobile-leading-body)');
});

test('时间轴和报名回执的只读信息行不再压缩上下留白', () => {
  for (const [file, selector] of [
    ['application-overview', '.application-overview-page .summary-row'],
    ['submit-success', '.success-receipt .summary-row'],
  ]) {
    const css = postcss.parse(read(`styles/pages/${file}.css`));
    let padding;
    css.walkRules(selector, (rule) => rule.walkDecls('padding', (decl) => { padding = decl.value; }));
    assert.equal(padding, 'var(--mobile-space-16) 0', `${file} 的信息行上下留白不足`);
  }
});

test('加载状态采用纸纹主题，查询说明独立换行，政策页保留操作区空间', () => {
  assert.match(read('EnrollmentApp.jsx'), /edit-page--paper enrollment-session-page/);
  assert.match(read('EnrollmentApp.jsx'), /重新加载/);
  assert.match(read('pages/PortalPages.jsx'), /<strong>审核地点<\/strong><span>/);
  assert.match(read('styles/pages/public-query.css'), /\.offline-arrangement p > span\s*\{ grid-column: 2/);
  assert.match(read('styles/pages/school-policy.css'), /\.enrollment-page\.policy-page\.edit-page--paper\s*\{ padding-bottom: calc\(156px/);
});

test('首页使用独立水彩主题，保留动态数据、报名入口与真实咨询弹层', () => {
  const home = read('pages/EnrollmentHomeFlow.jsx').split('export const CategoryPage')[0];
  assert.match(home, /portalYear/);
  assert.match(home, /portalServices\.map/);
  assert.match(home, /listApplications\(\)/);
  assert.match(home, /start\(stage.id\)/);
  assert.match(home, /ContactEntry variant="home"/);
  assert.doesNotMatch(home, /stage-entry--featured/);
  assert.match(read('components/ContactStrip.jsx'), /useContacts\(visible\)/);
  assert.match(read('components/ContactStrip.jsx'), /href: `tel:\$\{contact.dial\}`/);
  assert.match(read('styles/pages/home.css'), /--enroll-primary: #123a43/);
});

test('招生所有页面独立维护样式，并使用业务范围内的设计变量', () => {
  assert.match(read('EnrollmentApp.jsx'), /import '\.\/styles\/index\.css'/);
  const entry = read('styles/index.css');
  assert.match(entry, /tokens\.css/);
  assert.match(entry, /shared\.css/);
  assert.match(entry, /pages\.css/);
  assert.doesNotMatch(read('styles/tokens.css'), /:root/);
  assert.match(read('styles/tokens.css'), /\.enrollment-app\s*\{/);
  for (const page of pages) {
    assert.ok(read('styles/pages.css').includes(`@import './pages/${page}.css';`));
    assert.ok(postcss.parse(read(`styles/pages/${page}.css`)).nodes.length > 0);
  }
});

test('招生页面无业务固定宽度上限，移动后的图片路径均有效', () => {
  for (const path of ['styles/shared.css', ...pages.map(page => `styles/pages/${page}.css`)]) {
    const css = postcss.parse(read(path));
    css.walkDecls(decl => {
      if (['width', 'max-width', 'min-width'].includes(decl.prop)) assert.doesNotMatch(decl.value, /(?:430|760)px/);
      for (const [, asset] of decl.value.matchAll(/url\(['"]?(\.\.[^)'"\s]+)['"]?\)/g)) {
        assert.ok(existsSync(new URL(asset, new URL(path, base))), `${path}: ${asset}`);
      }
    });
  }
  assert.match(read('styles/shared.css'), /width: var\(--enroll-container-width, 100%\)/);
  assert.match(read('styles/shared.css'), /left: var\(--enroll-container-left, 0px\)/);
  assert.match(read('components/LayoutComponents.jsx'), /new ResizeObserver\(syncBounds\)/);
});

test('待提交报名可从列表调用后端删除并同步移除前端记录', () => {
  const page = read('pages/PortalPages.jsx');
  const service = read('services/application.service.js');
  assert.match(page, /application\.status === '待提交'/);
  assert.match(page, /enrollmentService\.deleteApplication\(application\.id\)/);
  assert.match(page, /setSource\(\(items\) => items\.filter\(\(item\) => item\.id !== application\.id\)\)/);
  assert.match(page, /event\.stopPropagation\(\)/);
  assert.match(service, /api\.delete\(`\/enrollment\/applications\/\$\{encodeURIComponent\(applicationId\)\}`\)/);
});

test('招生政策与首页共用学段插画，查阅政策不启动报名', () => {
  const home = read('pages/EnrollmentHomeFlow.jsx');
  const policies = read('pages/PortalPages.jsx').split('const PolicySchools =')[1].split('export const FaqPage')[0];
  for (const page of [home, policies]) {
    assert.match(page, /<StageArt stageId=\{stage\.id\} \/>/);
  }
  assert.doesNotMatch(read('styles/pages/policies.css'), /\.stage-entry__art/);
  assert.match(policies, /<SchoolPolicyPopup /);
  assert.doesNotMatch(policies, /onConfirm=|selectSchool\(|acceptPolicy\(|\/enrollment\/apply/);
  assert.match(read('components/SchoolPolicyPopup.jsx'), /onConfirm && <footer>/);
  assert.match(read('pages/SchoolListPage.jsx'), /<SchoolPolicyPopup .*onConfirm=/);
});
