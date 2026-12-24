import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';

test('生产环境资源遵循应用 API 前缀，不改写外部或已加前缀的图片', async () => {
  const source = await readFile(new URL('../src/app/config/env.js', import.meta.url), 'utf8');
  // Node 没有 Vite 编译期变量；只替换环境输入，执行真实 URL 处理函数。
  const productionEnv = { VITE_API_BASE_URL: '/app-portfolio/api', BASE_URL: '/app-portfolio/', VITE_USE_MOCK_API: 'false' };
  const asUrl = text => 'data:text/javascript;base64,' + Buffer.from(text).toString('base64');
  const config = asUrl(source.replaceAll('import.meta.env', JSON.stringify(productionEnv)));
  const image = await readFile(new URL('../src/shared/utils/image.js', import.meta.url), 'utf8');
  const catalog = new URL('../../../packages/catalog/catalog.json', import.meta.url).href;
  const module = await import(asUrl(image.replace('../../app/config/env.js', config)
    .replace('../../../../../packages/catalog/catalog.json', catalog)));
  const { appConfig } = await import(config);
  assert.equal(appConfig.routerBaseName, '/app-portfolio');
  assert.equal(appConfig.useMockApi, false);
  assert.equal(module.catalogImageUrl('car-care', 'oil'), '/app-portfolio/api/car-care/assets/image-oil');
  assert.equal(module.artworkUrl('coupon-detail-banner'), 'https://tbtparent-app-portfolio.oss-cn-hangzhou.aliyuncs.com/artwork/catalog/coupon-detail-banner.webp');
  assert.equal(typeof module.resolveApiResourceUrl, 'function');
  for (const [input, expected] of [
    ['/api/quiz/assets/city', '/app-portfolio/api/quiz/assets/city'],
    ['/api/quiz/assets/city?v=20261026-webp', '/app-portfolio/api/quiz/assets/city?v=20261026-webp'],
    ['/api/green-points/assets/cup', '/app-portfolio/api/green-points/assets/cup'],
    ['/app-portfolio/api/quiz/assets/city', '/app-portfolio/api/quiz/assets/city'],
    ['https://example.com/cup.png', 'https://example.com/cup.png'],
    [undefined, undefined],
  ]) assert.equal(module.resolveApiResourceUrl(input), expected);
});

test('洗车和宠物服务的缩略图样式不依赖开发目录或构建后的文件名', async () => {
  for (const name of ['car-care', 'pet-service']) {
    const css = await readFile(new URL('../src/modules/' + name + '/style.css', import.meta.url), 'utf8');
    assert.equal(css.match(/\[src\s*[*^$]?=[^\]]+\]/g), null, name);
  }
});

test('展示图直接用 OSS 永久地址，私有文件和非展示应用保持原有访问路径', async t => {
  const { loadDisplayImages, catalogImageUrl, catalogSlotUrl, resolveApiResourceUrl, libraryImageUrl } =
    await import('../src/shared/utils/image.js');
  const base = 'https://tbtparent-app-portfolio.oss-cn-hangzhou.aliyuncs.com/';
  const data = {
    'car-care': { 'image-blue-bay': 'car-care/catalog/blue-bay-v2.webp' },
    mahjong: { 'room-11': 'mahjong/catalog/room-0.webp' },
    quiz: { city: 'quiz/city-sky.webp' },
  };
  const fetchImages = t.mock.method(globalThis, 'fetch', async url => ({
    ok: true, json: async () => ({ data: data[url.split('/').at(-1)] }),
  }));
  for (const name of [...Object.keys(data), 'smart-community', 'first-aid']) await loadDisplayImages(name);
  assert.equal(fetchImages.mock.callCount(), 3);
  assert.equal(catalogImageUrl('car-care', 'blue-bay'), base + 'car-care/catalog/blue-bay-v2.webp');
  assert.equal(catalogSlotUrl('mahjong', 'room-11'), base + 'mahjong/catalog/room-0.webp');
  assert.equal(resolveApiResourceUrl('/api/quiz/assets/city?v=20261026'), base + 'quiz/city-sky.webp');
  assert.equal(libraryImageUrl('/library/media/library/book.webp'), base + 'library/book.webp');
  assert.equal(resolveApiResourceUrl('/api/files/private?v=5'), '/api/files/private?v=5');
});
