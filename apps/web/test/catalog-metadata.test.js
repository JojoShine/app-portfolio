import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../../../packages/catalog/catalog.json' with { type: 'json' };
import { applicationModules, applicationByPath } from '../src/app/registry/applications.js';
import { resolveApplicationIcon } from '../src/app/registry/applicationIcons.js';
import { catalogMockApiAdapter } from '../src/features/catalog/mocks/mockApi.js';

test('模拟目录保留原有编码及分类顺序，应用与共享目录对应', async () => {
  const get = async path => (await catalogMockApiAdapter({ method: 'get', url: '/api/app/' + path })).data.data;
  const categories = await get('categories');
  const apps = await get('apps');
  assert.deepEqual(categories.slice(0, 3).map(row => row.id), ['004', '002', '003']);
  assert.deepEqual(apps.map(app => app.id), catalog.applications.map(app => app.code));
  assert.ok(apps.every(app => categories.some(category => category.id === app.categoryId)));
});

test('每个应用都有唯一的前端入口、图标及有效的访问声明', () => {
  assert.equal(applicationModules.length, catalog.applications.length);
  const fallback = Symbol('missing');
  for (const { id, path, name, icon } of catalog.applications) {
    const app = applicationByPath.get(path);
    assert.equal(app?.id, id);
    assert.equal(app.overviewPath, '/showcase/' + id);
    assert.equal(app.profile.name, name);
    assert.equal(app.profile.logo, icon);
    assert.notEqual(resolveApplicationIcon(icon, fallback), fallback, id);
    assert.equal(typeof app.load, 'function');
    assert.ok([undefined, 'public', 'optional', 'required'].includes(app.access), id);
    for (const subpath of app.publicPaths ?? []) assert.match(subpath, /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/);
    if (app.mock) assert.equal(typeof app.mock, 'function');
  }
  assert.equal(resolveApplicationIcon('UnknownIconName', fallback), fallback);
});

test('急救手册和报价分享页可匿名访问，消费券保留独立 Mock', () => {
  assert.equal(applicationByPath.get('/first-aid').access, 'public');
  assert.deepEqual(applicationByPath.get('/ai-quote').publicPaths, ['share']);
  assert.equal(typeof applicationByPath.get('/coupon').mock, 'function');
});
