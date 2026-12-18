const db = require('../../config/database');
const storage = require('../../config/oss');
const pipeFile = require('./pipeFile');
const { NotFoundError } = require('./error');

// 仅供展示的业务图可匿名读取；不接受客户端传入 OSS 路径或跨应用的对象。
module.exports = (app, slotPattern = /^[a-z]+-\d{1,10}$/) => async (req, res) => {
  const slot = req.params.slot;
  if (!slotPattern.test(slot)) throw new NotFoundError('图片不存在');
  const image = await db.catalogImage.findUnique({ where: { app_slot: { app, slot } } });
  const prefix = `${app}/catalog/`;
  if (!image?.objectKey.startsWith(prefix) || !/^[\w-]+\.webp$/.test(image.objectKey.slice(prefix.length))) {
    throw new NotFoundError('图片不存在');
  }
  const stream = await storage.getObject(image.objectKey);
  res.setHeader('Content-Type', 'image/webp');
  res.setHeader('Cache-Control', 'public, max-age=300');
  await pipeFile(stream, res);
};
