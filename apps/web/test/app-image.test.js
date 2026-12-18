import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { imageBackground } from '../src/shared/utils/image.js';

const { outputFiles } = await build({
  stdin: {
    contents: `import AppImage from './src/shared/components/AppImage';
      import { createElement } from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      export const render = props => renderToStaticMarkup(createElement(AppImage, props));`,
    resolveDir: new URL('..', import.meta.url).pathname,
  },
  bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic',
  packages: 'external', loader: { '.css': 'empty' },
  define: { 'import.meta.env': JSON.stringify({ VITE_API_BASE_URL: '/app-portfolio/api' }) },
});
const compiled = { exports: {} };
new Function('module', 'exports', 'require', outputFiles[0].text)(compiled, compiled.exports, createRequire(import.meta.url));
const { render } = compiled.exports;

test('远程图片默认懒加载，保留原生尺寸、裁切标记和首屏加载设置', () => {
  const src = 'https://example.com/shop.webp';
  const image = render({ src, width: 80, height: 60, alt: '门店', 'data-image': 'shop' });
  assert.match(image, /^<img /);
  for (const attr of ['width="80"', 'height="60"', 'alt="门店"', 'data-image="shop"', 'loading="lazy"', 'decoding="async"']) {
    assert.ok(image.includes(attr), attr);
  }
  assert.match(render({ src, loading: 'eager' }), /loading="eager"/);
});

test('私有路径保留查询参数，本地预览地址不改写，缺图时支持默认和自定义占位', () => {
  assert.ok(render({ src: '/api/files/private?v=2' }).includes('src="/app-portfolio/api/files/private?v=2"'));
  assert.ok(render({ src: 'blob:local' }).includes('src="blob:local"'));
  assert.match(render({ src: '' }), /data-image-fallback="true"/);
  assert.equal(render({ fallback: '待补图' }), '待补图');
});

test('可配置背景只传 CSS 变量，带括号的地址保持完整', () => {
  assert.deepEqual(imageBackground('/cover(2).webp'), { '--image-url': 'url("/cover(2).webp")' });
});
