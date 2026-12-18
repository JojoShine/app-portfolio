const test = require('node:test');
const assert = require('node:assert/strict');
const { selectModules, runSeeds } = require('../prisma/seed');

// 内存 Prisma 替身：仅允许为空的新增规则补默认值，不接触开发数据库。
function isolatedDatabase() {
  const tables = new Map();
  const database = new Proxy({}, { get(_, model) {
    if (model === '$transaction') return (callback) => callback(database);
    if (!tables.has(model)) tables.set(model, new Map());
    return {
      findUnique: async ({where}) => tables.get(model).get(JSON.stringify(where)) || null,
      update: async ({where,data}) => {
        const row=tables.get(model).get(JSON.stringify(where));
        assert.equal(model,'policyDefinition');
        assert.deepEqual(Object.keys(data),['benefitRules']);
        assert.deepEqual(row.benefitRules || {},{});
        Object.assign(row,structuredClone(data));
        return row;
      },
      findMany: async ({where} = {}) => [...tables.get(model).values()].filter(row => Object.entries(where || {}).every(([key,value]) => row[key] === value)), upsert: async ({ where, update, create }) => {
      const table = tables.get(model);
      const key = JSON.stringify(where);
      if (Object.keys(update).length) {
        const allowed = { catalogImage: ['objectKey'], libraryBook: ['coverPath'], libraryEvent: ['coverPath'], libraryBranch: ['imagePath'], quizActivity: ['imageAssetId', 'thumbnailAssetId'], greenPointsAsset: ['objectKey', 'mimeType'], greenPointsProduct: ['name', 'imageAssetId', 'spec', 'description', 'usage'], greenPointsActivity: ['title', 'description', 'imageAssetId'] };
        assert.ok(allowed[model]);
        assert.ok(Object.keys(update).every((field) => allowed[model].includes(field)));
        if (table.has(key)) Object.assign(table.get(key), structuredClone(update));
      } else assert.deepEqual(update, {}, `${model} 不应覆盖已有数据`);
      if (!table.has(key)) table.set(key, structuredClone(create));
      return table.get(key);
    } };
  } });
  return { database, tables };
}

function isolatedAssetStore() {
  const uploads = [];
  return {
    uploads,
    store: { uploadFile: async (asset) => uploads.push({
      objectKey: asset.objectKey,
      filename: require('node:path').basename(asset.sourcePath),
      mimeType: asset.mimeType,
    }) },
  };
}

test('资源初始化失败时不写业务记录，避免产生缺图数据',async()=>{
  let writes=0;
  const database={$transaction:async()=>{writes++;}};
  await assert.rejects(runSeeds(database,['library'],{assetStore:{uploadFile:async()=>{throw new Error('OSS unavailable');}}}),/OSS unavailable/);
  assert.equal(writes,0);
});

test('种子入口严格校验模块并去重，默认包含所有已建后端模块', () => {
  assert.deepEqual(selectModules(), ['policy-match', 'system', 'enrollment', 'library', 'coupon', 'snap-report', 'green-points', 'quiz', 'mahjong', 'home-service', 'city-coupon', 'rental', 'car-care', 'canteen', 'sports', 'pet-service', 'dance-studio', 'artwork']);
  assert.deepEqual(selectModules(['coupon', 'coupon']), ['coupon']);
  assert.deepEqual(selectModules(['quiz', 'quiz']), ['quiz']);
  assert.throws(() => selectModules(['constructor']), /未知 seed 模块/);
});

test('政策初始化只补充空的重复享受规则，保留已配置规则',async()=>{
  const {database,tables}=isolatedDatabase();
  await runSeeds(database,['policy-match']);
  const rows=tables.get('policyDefinition');
  rows.get(JSON.stringify({id:'youth'})).benefitRules={};
  rows.get(JSON.stringify({id:'housing'})).benefitRules={source:'用户已配置'};
  await runSeeds(database,['policy-match']);
  assert.equal(rows.get(JSON.stringify({id:'youth'})).benefitRules.stacking,'exclusive');
  assert.deepEqual(rows.get(JSON.stringify({id:'housing'})).benefitRules,{source:'用户已配置'});
});

for (const module of selectModules()) {
  test(`${module} 重复初始化幂等并保留用户修改`, async () => {
    const { database, tables } = isolatedDatabase();
    const { store, uploads } = isolatedAssetStore();
    await runSeeds(database, [module], { assetStore: store });
    assert.ok(tables.size > 0);
    const firstTable = tables.values().next().value;
    firstTable.values().next().value.userEdit = '保留用户资料';
    const snapshot = structuredClone(tables);
    await runSeeds(database, [module], { assetStore: store });
    assert.deepEqual(tables, snapshot);
    if (module === 'coupon') {
      assert.equal(tables.get('couponActivity').size, 4);
      assert.equal(tables.get('couponTicket').size, 4);
      assert.equal(tables.get('couponMerchant').size, 4);
    }
    if (module === 'enrollment') assert.equal(tables.get('enrollmentDepartmentRecord').size, 5);
    if (module === 'green-points') {
      assert.equal(tables.get('greenPointsProduct').size, 16);
      assert.equal(tables.get('greenPointsAsset').size, 16);
      assert.equal(uploads.length, 32);
      assert.deepEqual(uploads.slice(0, 2), [
        { objectKey: 'green-points/cup-hero-approved.webp', filename: 'cup-hero-approved.webp', mimeType: 'image/webp' },
        { objectKey: 'green-points/bag-approved.webp', filename: 'bag-approved.webp', mimeType: 'image/webp' },
      ]);
    }
    if (module === 'quiz') {
      assert.equal(tables.get('quizActivity').size, 4);
      assert.equal(tables.get('quizQuestion').size, 65);
      assert.equal(tables.get('quizAsset').size, 18);
      assert.equal(uploads.length, 36);
      assert.deepEqual(uploads.slice(0, 2), [
        { objectKey: 'quiz/city-sky.webp', filename: 'city-sky.webp', mimeType: 'image/webp' },
        { objectKey: 'quiz/science-sky.webp', filename: 'science-sky.webp', mimeType: 'image/webp' },
      ]);
    }
    if (module === 'library') {
      assert.equal(uploads.length, 10);
      assert.deepEqual(uploads.slice(0, 2), [
        { objectKey: 'library/reading-circle.webp', filename: 'reading-circle.webp', mimeType: 'image/webp' },
        { objectKey: 'library/branch-interior.webp', filename: 'branch-interior.webp', mimeType: 'image/webp' },
      ]);
    }
    if (module === 'snap-report') {
      const report = tables.get('snapReport').values().next().value;
      assert.equal(report.userId, 'demo-snap-report');
      assert.match(report.content.description, /虚构演示/);
      assert.equal(tables.has('snapReportPhoto'), false);
      assert.equal(tables.has('snapAnalysis'), false);
    }
  });
}

test('答题插画升级只替换旧版默认图，保留自定义图片和活动内容', async () => {
  const { database, tables } = isolatedDatabase();
  const { store } = isolatedAssetStore();
  await runSeeds(database, ['quiz'], { assetStore: store });
  const activities = tables.get('quizActivity');
  const city = activities.get(JSON.stringify({ id: 'city' }));
  Object.assign(city, { imageAssetId: 'banner-city', thumbnailAssetId: 'city', title: '保留活动标题' });
  const science = activities.get(JSON.stringify({ id: 'science' }));
  Object.assign(science, { imageAssetId: 'user-poster', thumbnailAssetId: 'user-thumbnail' });
  await runSeeds(database, ['quiz'], { assetStore: store });
  assert.equal(city.imageAssetId, 'city-detail-approved');
  assert.equal(city.thumbnailAssetId, 'city-home-integrated');
  assert.equal(city.title, '保留活动标题');
  assert.equal(science.imageAssetId, 'user-poster');
  assert.equal(science.thumbnailAssetId, 'user-thumbnail');
  Object.assign(city, { imageAssetId: 'city-approved', thumbnailAssetId: 'city-approved' });
  await runSeeds(database, ['quiz'], { assetStore: store });
  assert.equal(city.imageAssetId, 'city-detail-approved');
  Object.assign(city, { imageAssetId: 'city-detail-sky' });
  await runSeeds(database, ['quiz'], { assetStore: store });
  assert.equal(city.imageAssetId, 'city-detail-approved');
  assert.equal(city.thumbnailAssetId, 'city-home-integrated');
  Object.assign(city, { thumbnailAssetId: 'city-home-approved' });
  await runSeeds(database, ['quiz'], { assetStore: store });
  assert.equal(city.thumbnailAssetId, 'city-home-integrated');
  Object.assign(science, { imageAssetId: 'science-sky', thumbnailAssetId: 'science-sky' });
  await runSeeds(database, ['quiz'], { assetStore: store });
  assert.equal(science.imageAssetId, 'science-detail-approved');
  assert.equal(science.thumbnailAssetId, 'science-home-approved');
  for (const type of ['culture', 'safety']) {
    const activity = activities.get(JSON.stringify({ id: type }));
    Object.assign(activity, { imageAssetId: `${type}-sky` });
  }
  await runSeeds(database, ['quiz'], { assetStore: store });
  for (const type of ['culture', 'safety']) {
    assert.equal(activities.get(JSON.stringify({ id: type })).imageAssetId, `${type}-detail-approved`);
  }
});

 test('商城升级同步旧版默认图片，保留实际库存与价格', async () => {
  const { database, tables } = isolatedDatabase();
  await runSeeds(database, ['green-points'], { assetStore: isolatedAssetStore().store });
  const cup = tables.get('greenPointsAsset').get(JSON.stringify({ id: 'cup' }));
  const product = tables.get('greenPointsProduct').get(JSON.stringify({ id: 'cup-set' }));
  const activity = tables.get('greenPointsActivity').get(JSON.stringify({ id: 'bonus' }));
  Object.assign(cup, { objectKey: 'green-points/cup.png', mimeType: 'image/png' });
  Object.assign(product, { imageAssetId: 'cup', stock: 1, price: 999 });
  Object.assign(activity, { imageAssetId: 'park', bonus: 42 });
  await runSeeds(database, ['green-points'], { assetStore: isolatedAssetStore().store });
  assert.equal(cup.objectKey, 'green-points/cup-hero-approved.webp');
  assert.equal(cup.mimeType, 'image/webp');
  assert.equal(product.imageAssetId, 'cup-set');
  assert.equal(product.stock, 1);
  assert.equal(product.price, 999);
  assert.equal(activity.imageAssetId, 'activity-checkin');
  assert.equal(activity.bonus, 42);
});

test('压缩版只更新仍指向默认原图的绑定，保留手动换图', async () => {
  const { database, tables } = isolatedDatabase();
  const modules = ['library', 'dance-studio'];
  const options = { assetStore: isolatedAssetStore().store };
  await runSeeds(database, modules, options);
  const [first, second] = tables.get('libraryBook').values();
  first.coverPath = 'library/book-human-world.png';
  second.coverPath = 'library/custom.png';
  const images = [...tables.get('catalogImage').values()];
  const door = images.find(row => row.slot === 'image-door');
  const room = images.find(row => row.slot === 'image-roomA');
  door.objectKey = 'dance-studio/catalog/door.webp';
  room.objectKey = 'dance-studio/catalog/custom.webp';
  await runSeeds(database, modules, options);
  assert.equal(first.coverPath, 'library/book-human-world.webp');
  assert.equal(second.coverPath, 'library/custom.png');
  assert.equal(door.objectKey, 'dance-studio/catalog/door-v2.webp');
  assert.equal(room.objectKey, 'dance-studio/catalog/custom.webp');
});
