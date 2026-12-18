import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import { applicationModules } from '../src/app/registry/applications.js';

const web = fileURLToPath(new URL('../', import.meta.url));
// These applications migrate when their visual redesign begins; new apps are checked automatically.
const awaitingRedesign = new Set(['library', 'policy-match']);
const applications = applicationModules.filter(({ id }) => !awaitingRedesign.has(id));
const iconOnly = (selector = '') => selector.split(/,(?![^()]*\))/).every((part) => (
  /\bsvg(?:[:\w()[\]="'-]*)?$/.test(part.trim())
  || /\.(?:cv-icon-button|school-choice__check|prefill-photo__remove|student-edit-photo__remove)(?:\b[^ >]*)?$/.test(part.trim())
));
const shared = postcss.parse(readFileSync(join(web, 'src/shared/styles/mobile-design.css'), 'utf8'));
const tokens = new Map();
shared.walkDecls((decl) => tokens.set(decl.prop, decl.value));

test('答题采用晴空插画，参与记录底部探索入口不复用记录按钮', () => {
  const quiz = join(web, 'src/modules/quiz');
  const css = readFileSync(join(quiz, 'quiz.css'), 'utf8');
  const records = readFileSync(join(quiz, 'pages/RecordPages.jsx'), 'utf8');
  assert.match(css, /artwork\(quiz-sky-city-background\)/);
  assert.match(records, /className="q-explore-link"/);
  assert.match(css, /\.q-explore-link\s*\{[^}]*background:\s*transparent/s);
});

test('答题首页顶部使用用户确认稿原画，不再重新拼字或重绘人物', () => {
  const page = readFileSync(join(web, 'src/modules/quiz/pages/ActivityPages.jsx'), 'utf8');
  assert.match(page, /artworkUrl\('quiz-home-poster'\)/);
  assert.match(page, /width=\{853\} height=\{412\}/);
  assert.doesNotMatch(page, /className="q-home-welcome"/);
});

test('答题首页导航沉浸于同一幅原画，推荐卡保留拱弧和标题级差', () => {
  const css = readFileSync(join(web, 'src/modules/quiz/quiz.css'), 'utf8');
  const page = readFileSync(join(web, 'src/modules/quiz/pages/ActivityPages.jsx'), 'utf8');
  assert.match(page, /artworkUrl\('quiz-home-masthead'\)/);
  assert.match(css, /\.q-home-masthead\s*>\s*\.q-header\s*\{[^}]*position:\s*absolute[^}]*background:\s*transparent/s);
  assert.match(css, /\.q-feature\s*\{[^}]*border-radius:\s*50%\s+50%/s);
  assert.match(css, /\.q-home\s+\.q-section-title\s*>\s*h2\s*\{[^}]*font-size:\s*var\(--mobile-font-section\)[^}]*font-weight:\s*700/s);
});

// Decorative branding, glyphs and non-essential filter/empty-state notes may stay at 12px.
const nonCriticalCaption = (app, selector = '') => app === 'enrollment'
  ? /gov-hero__copy\s*>\s*span|faq-item header\s*>\s*span|faq-answer\s*>\s*span|guide-step-card__visual\s*>\s*span|application-filter-panel\s*>\s*p|application-list-empty p|detail-status__stamp i|success-receipt--empty p|^\.timeline-source-note$/.test(selector)
  : /\.cv-home\b|cv-lettered|cv-ticket-subtitle|cv-receipt-(?:thanks|letterhead|motto)|cv-receipt-title\s*>\s*small|cv-confirm-ticket(?:\s+small|\s+p|\s*>\s*\.cv-confirm-stub-caption)|cv-merchant-stats-motto|cv-pending-endline|cv-records-hero p|cv-wallet-hero p|cv-claim-ticket(?:\s*>\s*div|\s+small)|cv-paper-panel\s*>\s*header\s*>?\s*span|cv-activity-description(?:\s*>\s*aside|\s+small)/.test(selector);

test('项目级字号有可读下限和64px展示上限，未禁用用户缩放', () => {
  const sizes = [...tokens].filter(([key]) => key.startsWith('--mobile-font-')).map(([, value]) => parseFloat(value) * 16);
  assert.equal(Math.min(...sizes), 12);
  assert.equal(Math.max(...sizes), 64);
  assert.equal(tokens.get('--mobile-font-body'), '1rem');
  assert.equal(tokens.get('--mobile-page-gutter'), 'var(--mobile-space-16)');
  const html = readFileSync(join(web, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:["',\s>]|$)/i);
});

test('已优化和后续新增应用的业务字号必须引用项目规范，不随屏宽缩放', () => {
  const violations = [];
  for (const { id } of applications) {
    const folder = join(web, 'src/modules', id);
    for (const file of readdirSync(folder, { recursive: true }).filter((name) => name.endsWith('.css'))) {
      // User-requested restoration: the approved coupon home keeps its original display typography.
      if (id === 'coupon' && file === 'styles/pages/home.css') continue;
      const css = postcss.parse(readFileSync(join(folder, file), 'utf8'));
      css.walkDecls((decl) => {
        if (iconOnly(decl.parent.selector)) return;
        if (!['font-size', '--font-size', 'font'].includes(decl.prop)) return;
        if (/^(inherit|initial|unset)$/.test(decl.value)) return;
        if (!decl.value.includes('var(--mobile-font-') || /\b(?:\d*\.)?\d+(?:cqw|vw)\b|--(?:home|school)-u/.test(decl.value)) {
          violations.push(`${id}/${file}:${decl.source.start.line}: ${decl.prop}: ${decl.value}`);
        }
      });
    }
  }
  assert.deepEqual(violations, [], violations.join('\n'));
});

test('招生只读字段标签至少14px，不能误用非关键备注字号', () => {
  const labels = [
    ['review-submit', '.review-page .summary-row span'],
    ['review-submit', '.review-photo'],
    ['application-overview', '.application-overview-page .summary-row span'],
    ['submit-success', '.success-receipt .summary-row span'],
    ['application-list', '.application-list-shell .application-list-card__meta span'],
    ['property-degree', '.property-degree-page.edit-page--paper .property-degree-result p span'],
    ['schedule', '.schedule-card__times > div > span'],
  ];
  for (const [page, selector] of labels) {
    const css = postcss.parse(readFileSync(join(web, `src/modules/enrollment/styles/pages/${page}.css`), 'utf8'));
    const style = {};
    css.walkRules(selector, (rule) => rule.walkDecls((decl) => { style[decl.prop] = decl.value; }));
    const resolve = (value) => parseFloat(tokens.get(value?.match(/^var\(([^)]+)\)$/)?.[1])) * 16;
    assert.ok(resolve(style['font-size']) >= 14, `${page}: ${selector} 的字段标签小于14px`);
    assert.ok(resolve(style['line-height']) >= 22, `${page}: ${selector} 的标签行高小于22px`);
  }
});

test('招生、消费券与答题的重要说明、状态和条件不使用12px备注字号', () => {
  const violations = [];
  for (const app of ['enrollment', 'coupon', 'quiz']) {
    const root = join(web, 'src/modules', app, app === 'quiz' ? '' : 'styles');
    for (const file of readdirSync(root, { recursive: true }).filter((name) => name.endsWith('.css'))) {
      if (app === 'coupon' && file === 'pages/home.css') continue;
      postcss.parse(readFileSync(join(root, file), 'utf8')).walkDecls((decl) => {
        if (!['font-size', '--font-size', 'font'].includes(decl.prop) || !decl.value.includes('--mobile-font-caption')) return;
        if (!iconOnly(decl.parent.selector) && !nonCriticalCaption(app, decl.parent.selector)) {
          violations.push(`${app}/${file}: ${decl.parent.selector}`);
        }
      });
    }
  }
  assert.deepEqual(violations, [], violations.join('\n'));
});
