import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css=readFileSync(new URL('../src/modules/library/styles/pages/catalog.css',import.meta.url),'utf8');
const catalog=readFileSync(new URL('../src/modules/library/pages/CatalogPage.jsx',import.meta.url),'utf8');
test('馆藏品牌与页面标题上下分层，保持纸张内容层',()=>{
 assert.match(css,/\.lib-catalog > \.lib-catalog-head\s*\{[^}]*display:\s*flex[^}]*max-width:\s*none[^}]*flex-direction:\s*column/s);
 assert.match(catalog,/<LibraryBrand \/>/);
});
test('馆藏分类与筛选分行，筛选保留44px点击区域',()=>{
 assert.match(catalog,/className="lib-catalog-filter-row"/);
 assert.match(css,/\.lib-catalog \.lib-filter-button\s*\{[^}]*min-height:\s*var\(--mobile-touch-target\)/s);
});
test('筛选箭头贴近文字并反馈展开状态',()=>{
 assert.match(catalog,/aria-expanded=\{activeFilter === 'sort'\}/);
 assert.match(css,/\.lib-catalog \.lib-filter-button\s*\{[^}]*gap:\s*var\(--mobile-space-4\)/s);
 assert.match(css,/\.lib-filter-button\[aria-expanded="true"\][^}]*color:\s*var\(--lib-red\)/s);
});
test('馆藏封面使用真实业务图片与轻量书脊阴影',()=>{
 assert.match(catalog,/className="lib-book-cover"><AssetImage remote=\{book.coverUrl\}/);
 assert.match(css,/\.lib-book-cover > img\s*\{[^}]*box-shadow:/s);
 assert.match(catalog,/已借出 · 可预约/);
});
