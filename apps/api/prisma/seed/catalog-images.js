const path = require('node:path');

// 默认图可以共用对象，每个业务条目的绑定独立，重复初始化不重置换过的图片。
function imageSeed(app, entries) {
  const bindings = entries.map(([slot, file]) => ({ app, slot, objectKey: `${app}/catalog/${file}.webp` }));
  return {
    async seedAssets(store) {
      for (const objectKey of new Set(bindings.map(row => row.objectKey))) {
        const sourcePath = path.join(__dirname, 'assets', app, path.basename(objectKey));
        await store.uploadFile({ objectKey, sourcePath, mimeType: 'image/webp' });
      }
    },
    async seedData(tx) {
      for (const row of bindings) {
        const { app, slot } = row;
        await tx.catalogImage.upsert({ where: { app_slot: { app, slot } }, update: {}, create: row });
      }
    },
  };
}

exports.rental = () => {
  // One independent slot per listing and album position, even for shared demo photos.
  const albums = [[1, 10, 8, 9], [2, 5, 8, 6], [3, 2, 8, 9], [4, 1, 8, 2],
    [6, 3, 8, 10], [7, 6, 8, 2], [5, 9, 8, 6]];
  return imageSeed('rental', albums.flatMap((photos, i) =>
    photos.map((file, j) => [`room-${i + 1}${j + 1}`, `room-${file}`])));
};

exports.mahjong = () => {
  const { rooms } = require('../../src/modules/mahjong/booking');
  return imageSeed('mahjong', rooms.map(r => [`room-${r.id}`, `room-${r.photo}`]));
};

exports.cityCoupon = () => {
  const { shops } = require('../../src/modules/city-coupon/campaign');
  return imageSeed('city-coupon', shops.map(s => [`shop-${s.id}`, `shop-${s.photo}`]));
};

exports.homeService = () => {
  const { workers, services, categories } = require('../../src/modules/home-service/catalog');
  const images = workers.map(w => [`worker-${w.id}`, `worker-${w.id}`]);
  images.push(['reviewer-0', 'worker-2']);
  categories.slice(0, 4).forEach((_, i) => images.push([`category-${i}`, `icon-${i}`]));
  for (const s of services) {
    images.push([`service-${s.id}`, `service-${s.photo}`]);
    if (s.category === 0) images.push([`cover-${s.id}`, 'cleaning']);
    // 周、月、季度保洁使用前端绘制的日历。
    if (s.id < 9 || s.id > 11) images.push([`icon-${s.id}`, `icon-${s.icon}`]);
  }
  return imageSeed('home-service', images);
};

// 前端演示中的业务配图使用稳定名称，装饰素材不在上传清单中。
function namedImages(app, names) {
  return imageSeed(app, names.map(name => ['image-' + name, name]));
}

exports.carCare = () => namedImages('car-care', [
  'blue-bay', 'blue', 'clean', 'cloth', 'filter', 'green', 'inside', 'oil', 'pair',
  'polish', 'scratch', 'store', 'tech', 'tire', 'wash', 'water', 'wheel', 'wipe',
  'worker',
]);
exports.canteen = () => namedImages('canteen', [
  'beef', 'chicken', 'egg', 'fish', 'greens', 'meal', 'pork', 'potato', 'rice',
  'soup', 'store', 'tofu',
]);
exports.sports = () => namedImages('sports', [
  'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'banner', 'bird', 'c0',
  'club-poster', 'club', 'coach', 'coupon-poster', 'e0', 'event-poster', 'g0', 'g1', 'g2',
  'g3', 'girl', 'hall', 'l0', 'l1', 'l2', 'l3', 'match', 'park',
  'run', 't0', 't1', 't2', 'user', 'v0', 'v1', 'v2', 'v3',
]);
exports.petService = () => namedImages('pet-service', [
  '10', '12', '13', '14', '15', '20', '21', '22', '23',
  '24', '25', '30', '31', '32', '33', '34', '35', '40',
  '41', '42', '43', '44', '45', '50', '51', '52', '53',
  '54', '55', 'bath', 'washed',
]);
exports.danceStudio = () => namedImages('dance-studio', [
  'class', 'door', 'kiki', 'lesson', 'lin', 'lobby', 'poster', 'roomA', 'roomB',
  'studio', 'team',
]);
