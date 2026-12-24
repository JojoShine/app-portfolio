const test = require('node:test');
const assert = require('node:assert/strict');
const { applications, categories } = require('../../../packages/catalog/catalog.json');
const { seedSystem } = require('../prisma/seed/system');

test('目录编码、路径和排序唯一，应用不得占用平台入口', () => {
  const reserved = new Set(['auth', 'users', 'files', 'app', 'display-images', 'artwork', 'showcase', 'api']);
  for (const rows of [categories, applications]) {
    assert.equal(new Set(rows.map(row => row.code)).size, rows.length);
    for (const { code } of rows) assert.match(code, /^\d{3}$/);
  }
  assert.equal(new Set(applications.map(app => app.id)).size, applications.length);
  assert.equal(new Set(applications.map(app => app.seedSort)).size, applications.length);
  for (const app of applications) {
    assert.match(app.id, /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
    assert.ok(!reserved.has(app.id), app.id);
    assert.equal(app.path, '/' + app.id);
    assert.ok(Number.isInteger(app.seedSort), app.id);
    assert.ok(categories.some(category => category.code === app.categoryCode), app.id);
    assert.ok(['active', 'developing', 'offline'].includes(app.status), app.id);
    assert.ok([undefined, 'named', 'slots', 'legacy'].includes(app.displayImages), app.id);
  }
});

test('初始化保留既有 UUID、排序和目录运营数据', async () => {
  const rows = [];
  const table = { upsert: async ({ where, update, create }) => {
    assert.deepEqual(update, {});
    assert.equal(where.id, create.id);
    rows.push(create);
  } };
  await seedSystem({ category: table, app: table });
  assert.equal(rows.length, categories.length + applications.length);
  const car = rows.find(row => row.path === '/car-care');
  assert.equal(car.id, '550e8400-e29b-41d4-a716-446655440166');
  assert.equal(car.sort, -10);
  assert.equal(car.categoryId, '550e8400-e29b-41d4-a716-446655440009');
  assert.equal(rows.find(row => row.path === '/policy-match').sort, 6);
});
