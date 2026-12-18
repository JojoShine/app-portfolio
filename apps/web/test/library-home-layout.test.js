import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const css = ['shell.css', 'pages/foundation.css', 'pages/home.css', 'responsive.css', 'unified.css']
  .map((file) => readFileSync(new URL(`../src/modules/library/styles/${file}`, import.meta.url), 'utf8')).join('\n');
const home = readFileSync(new URL('../src/modules/library/pages/HomePage.jsx', import.meta.url), 'utf8');
const assets = readFileSync(new URL('../src/modules/library/components/AssetImage.jsx', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../src/modules/library/components/LibraryLayout.jsx', import.meta.url), 'utf8');

test('底部导航首页使用房屋轮廓图标', () => {
  assert.match(layout, /function HomeIcon\(\)/);
  assert.match(layout, /\['首页', '\/library', HomeIcon\]/);
  assert.doesNotMatch(layout, /AppOutline/);
});

test('首页保留朱砂快捷图标，行楷题字带有可读的馆名', () => {
  assert.match(css, /\.library-app \.lib-home \.lib-quick button svg\s*\{[^}]*color:\s*var\(--lib-red\)/s);
  assert.match(layout, /home-wordmark\.webp/);
  assert.match(layout, /<strong><LibraryWordmark \/><\/strong>/);
  assert.match(layout, /<AppImage src=\{wordmark\} alt="书香海安"/);
});

test('首页提醒卡保留连续边框，与快捷区之间不重复画线', () => {
  assert.match(home, /className="lib-reminder-copy"/);
  assert.match(home, /className="lib-reminder-ticket"><span>借阅提醒<\/span><RightOutline/);
  assert.doesNotMatch(home, /READING|REMINDER/);
  assert.match(css, /\.lib-home \.lib-reminder\s*\{[^}]*padding:\s*var\(--mobile-space-12\)[^}]*grid-template-columns:\s*48px minmax\(0,1fr\) 64px/s);
  assert.doesNotMatch(css, /\.lib-reminder-ticket::(?:before|after)/);
  assert.doesNotMatch(css, /\.lib-quick\s*\{[^}]*border-bottom:/);
  assert.match(css, /\.lib-home \.lib-reminder\s*\{[^}]*border: 1px solid var\(--lib-edge\)/);
});

test('首页按今日一书、海安共读、近期活动的顺序通栏展示，活动保留两个入口', () => {
  assert.match(css, /\.lib-home \.lib-home-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(home, /今日一书[\s\S]*lib-book-editorial-copy[\s\S]*<blockquote>[\s\S]*海安共读[\s\S]*近期活动/);
  assert.doesNotMatch(home, /01 \/ 365/);
  assert.match(css, /\.lib-home \.lib-event-peek b, \.lib-home \.lib-event-peek small\s*\{[^}]*white-space:\s*normal/s);
  assert.match(home, /navigate\('\/library\/events'\)/);
  assert.match(home, /\/library\/events\/\$\{data.events\[0\].id\}/);
});

test('海安共读使用水墨横幅，文字可换行且独立于背景', () => {
  const tabs = readFileSync(new URL('../src/modules/library/hooks/tabData.js', import.meta.url), 'utf8');
  for (const source of [assets, tabs]) assert.match(source, /artworkUrl\('library-home-community-ink'\)/);
  assert.match(home, /lib-community-visual[\s\S]*\/library\/reading-plan[\s\S]*fallback="homeCommunity"[\s\S]*海安共读[\s\S]*在书中，遇见同频的你/);
  assert.match(css, /\.lib-community-visual\s*\{[^}]*min-height:[^}]*overflow:\s*hidden/s);
  assert.doesNotMatch(css, /\.lib-community-visual\s*\{[^}]*(?:box-shadow|(?<!-)height):/s);
  assert.match(css, /\.lib-community-visual > img\s*\{[^}]*position:\s*absolute[^}]*width:\s*100%[^}]*height:\s*100%/s);
});

test('今日一书封面使用书脊阴影呈现实体书厚度', () => {
  assert.match(css, /\.lib-book-editorial > img\s*\{[^}]*box-shadow:\s*-3px 1px 0 rgba\(111,99,83,\.28\),\s*6px 9px 14px rgba\(62,48,34,\.24\)/s);
  assert.match(css, /\.lib-book-editorial > img\s*\{[^}]*transform:\s*perspective\(400px\) rotateY\(1deg\)/s);
});

test('首页箭头使用图标库并保持搜索与列表的不同用途', () => {
  assert.match(home, /RightOutline/);
  assert.match(home, /<ArrowRight className="lib-search-arrow"/);
  assert.doesNotMatch(home, /BellOutline|navigate\('\/library\/messages'\)/);
  assert.match(css, /\.lib-home \.lib-chevron\s*\{[^}]*width:\s*12px[^}]*height:\s*12px[^}]*flex:\s*0 0 12px/s);
  assert.doesNotMatch(home, /lib-community-arrow/);
  assert.doesNotMatch(css, /\.lib-page \.lib-community-arrow/);
  assert.doesNotMatch(home, /lib-long-arrow/);
});

test('首页不显示外部返回入口，内页保留统一的返回箭头和点击区域', () => {
  assert.match(layout, /className="lib-back-button"/);
  assert.match(css, /\.lib-page-header > \.lib-back-button\s*\{[^}]*width:\s*var\(--lib-touch-target\)[^}]*height:\s*var\(--lib-touch-target\)[^}]*min-height:\s*var\(--lib-touch-target\)/s);
  assert.match(css, /\.lib-page-header > \.lib-back-button svg\s*\{[^}]*width:\s*20px[^}]*height:\s*20px[^}]*flex:\s*0 0 20px/s);
  assert.doesNotMatch(home, /lib-home-return|to="\/"/);
});

test('五个主页面共用路由外层的底部导航，内容切换时导航不重建', () => {
  const app = readFileSync(new URL('../src/modules/library/LibraryApp.jsx', import.meta.url), 'utf8');
  const group = app.match(/<Route element=\{<LibraryTabs[\s\S]*?<\/Route>/)?.[0] || '';
  for (const page of ['Home', 'Catalog', 'Services', 'Events', 'Profile']) {
    assert.ok(group.includes('<' + page + 'Page />'), page);
  }
  assert.match(layout, /<Outlet[\s\S]*?<nav className="lib-tabbar/);
  assert.doesNotMatch(home, /<BottomNav/);
});

test('首页使用公共江景，活动时间不显示秒', () => {
  assert.match(home, /className="lib-hero lib-river"/);
  assert.doesNotMatch(home, /<clipPath/);
  assert.match(home, /formatLibraryDateTime\(data.events\[0\].startsAt\)/);
  assert.doesNotMatch(home, /toLocaleString/);
  assert.match(css, /\.lib-home \.lib-search-entry span\s*\{[^}]*font-size:\s*var\(--mobile-font-body\)/s);
  assert.match(css, /\.lib-home \.lib-event-peek small\s*\{[^}]*font-size:\s*var\(--mobile-font-secondary\)/s);
});


test('首页业务字号使用项目变量', () => {
  const homeCss = readFileSync(new URL('../src/modules/library/styles/pages/home.css', import.meta.url), 'utf8');
  postcss.parse(homeCss).walkDecls('font-size', (decl) => {
    assert.ok(decl.value === 'inherit' || decl.value.startsWith('var(--mobile-font-'), decl.parent.selector);
  });
});

test('五个主Tab统一使用同一品牌组件，消息集中在我的', () => {
  for (const page of ['Home', 'Catalog', 'Services', 'Events', 'Profile']) {
    const source = readFileSync(new URL(`../src/modules/library/pages/${page}Page.jsx`, import.meta.url), 'utf8');
    assert.match(source, /<LibraryBrand \/>/, page);
    assert.match(source, /lib-river/, page);
  }
  assert.match(layout, /function LibraryBrand\(\)/);
  const profile = readFileSync(new URL('../src/modules/library/pages/ProfilePage.jsx', import.meta.url), 'utf8');
  assert.match(profile, /navigate\('\/library\/messages'\)/);
  assert.match(profile, /profile.counts.unreadMessages/);
});

test('图书预约页左上角复用首页行楷字标', () => {
  const reservations = readFileSync(new URL('../src/modules/library/pages/BookReservationsPage.jsx', import.meta.url), 'utf8');
  assert.match(reservations, /<h2><LibraryWordmark \/><\/h2>/);
});
