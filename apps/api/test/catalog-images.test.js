const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const db = require('../src/config/database');
const { runSeeds } = require('../prisma/seed');
const catalogImage = require('../src/common/utils/catalogImage');

test('业务图按应用和条目独立绑定，只上传去重后的业务原件，初始化保留换图', async () => {
  const rows = new Map();
  const uploads = [];
  const prisma = {
    $transaction: fn => fn(prisma),
    catalogImage: {
      findUnique: ({ where }) => rows.get(where.app_slot.app + '/' + where.app_slot.slot),
      upsert({ where, create, update }) {
        const key = where.app_slot.app + '/' + where.app_slot.slot;
        rows.set(key, rows.has(key) ? { ...rows.get(key), ...update } : { ...create });
      },
    },
  };
  const options = { assetStore: { uploadFile: ({ objectKey }) => uploads.push(objectKey) } };
  await runSeeds(prisma, ['mahjong', 'home-service', 'city-coupon', 'rental'], options);
  assert.equal(uploads.length, new Set(uploads).size);
  assert.equal(uploads.length, 47);
  assert.equal(rows.size, 100);
  assert.equal(rows.get('rental/room-11').objectKey, 'rental/catalog/room-1.webp');
  assert.equal(rows.get('rental/room-74').objectKey, 'rental/catalog/room-6.webp');
  for (const row of rows.values()) {
    assert(uploads.includes(row.objectKey));
    assert.match(row.objectKey, /\/catalog\/(?:room|worker|service|icon|shop|cleaning)(?:-\d+)?(?:-v2)?\.webp$/);
  }
  const first = rows.get('mahjong/room-11');
  assert.equal(first.objectKey, rows.get('mahjong/room-22').objectKey);
  first.objectKey = 'mahjong/catalog/changed.webp';
  await runSeeds(prisma, ['mahjong'], options);
  assert.equal(rows.get('mahjong/room-11').objectKey, first.objectKey);
  assert.notEqual(rows.get('mahjong/room-22').objectKey, first.objectKey);
});

test('私有附件、其他应用和目录外的对象不能通过配图接口读取', async t => {
  const get = catalogImage('mahjong');
  const slot = 'test-' + require('node:crypto').randomInt(1e9);
  const req = { params: { slot } };
  const reject = { statusCode: 404 };
  await assert.rejects(get({ params: { slot: '../image' } }), reject);
  const where = { app_slot: { app: 'mahjong', slot } };
  const read = t.mock.method(require('../src/config/oss'), 'getObject', () => assert.fail('不应访问 OSS'));
  await db.catalogImage.create({ data: { app: 'mahjong', slot, objectKey: 'image/private.webp' } });
  t.after(() => db.catalogImage.delete({ where }));
  await assert.rejects(get(req), reject);
  for (const objectKey of ['city-coupon/catalog/shop-1.webp', 'mahjong/catalog/../other.webp']) {
    await db.catalogImage.update({ where, data: { objectKey } });
    await assert.rejects(get(req), reject);
  }
  assert.equal(read.mock.callCount(), 0);
});

test('三个应用能展示已初始化的业务图，业务接口仍要求认证', async t => {
  const assetStore = require('../test-support/storage')(t);
  const modules = ['mahjong', 'home-service', 'city-coupon'];
  await runSeeds(db, modules, { assetStore });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  for (const module of modules) {
    assert.equal((await fetch(base + module)).status, 401);
    assert.equal((await fetch(base + module + '/assets/unknown-99')).status, 404);
  }
  for (const name of ['mahjong/assets/room-11', 'city-coupon/assets/shop-0', 'home-service/assets/worker-0',
    'home-service/assets/service-3', 'home-service/assets/icon-0', 'home-service/assets/cover-0']) {
    const res = await fetch(base + name);
    assert.equal(res.status, 200, name);
    assert.equal(res.headers.get('content-type'), 'image/webp');
    assert.equal(Buffer.from(await res.arrayBuffer()).toString('ascii', 8, 12), 'WEBP');
  }
});

test('业务图片及大幅插画可按名称读取，本地图标未公开', async t => {
  const images = {
    'car-care': ['oil', 'blue-bay', 'worker', 'city'],
    canteen: ['beef', 'store', 'chef'],
    artwork: ['coupon-detail-banner', 'enrollment-schedule', 'library-ink-landscape'],
    sports: ['t0', 'event-poster'],
    'pet-service': ['12', 'bath'],
    'dance-studio': ['roomA', 'class'],
  };
  await runSeeds(db, Object.keys(images), { assetStore: require('../test-support/storage')(t) });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  for (const [module, names] of Object.entries(images)) {
    const base = 'http://127.0.0.1:' + server.address().port + '/api/' + module + '/assets/image-';
    for (const name of names) {
      const res = await fetch(base + name);
      assert.equal(res.status, 200, module + '/' + name);
      assert.equal(res.headers.get('content-type'), 'image/webp');
      assert.equal(Buffer.from(await res.arrayBuffer()).toString('ascii', 8, 12), 'WEBP');
    }
    assert.equal((await fetch(base + 'brand')).status, 404);
  }
});

test('展示图清单只返回本应用的配图绑定，不暴露用户文件或其他应用的对象', async t => {
  const prefix = 'image-test-' + require('node:crypto').randomInt(1e9) + '-';
  const appName = 'car-care';
  const data = [
    ['oil', 'car-care/catalog/oil.webp'],
    ['user', 'image/user.webp'],
    ['wrong', 'canteen/catalog/box.webp'],
    ['unsafe', 'car-care/catalog/../private.webp'],
  ].map(([name, objectKey]) => ({ app: appName, slot: prefix + name, objectKey }));
  await db.catalogImage.createMany({ data });
  t.after(() => db.catalogImage.deleteMany({ where: { app: appName, slot: { in: data.map(row => row.slot) } } }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port + '/api/display-images/';
  const result = await (await fetch(base + 'car-care')).json();
  assert.equal(result.data[prefix + 'oil'], 'car-care/catalog/oil.webp');
  for (const name of ['user', 'wrong', 'unsafe']) assert.equal(result.data[prefix + name], undefined);
  assert.equal((await fetch(base + 'image')).status, 404);
});
