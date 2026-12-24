const db = require('../../config/database');
const response = require('../response');
const { NotFoundError } = require('./error');

const { applications } = require('../../../../../packages/catalog/catalog.json');
const catalogs = applications.filter(app => ['named', 'slots'].includes(app.displayImages)).map(app => app.id);
catalogs.push('artwork');
const standalone = ['quiz', 'green-points', 'library'];

function isDisplayImage(key) {
  const [app, ...parts] = key.split('/');
  if (!/^[\w-]+\.webp$/.test(parts.pop())) return false;
  return catalogs.includes(app) ? parts.length === 1 && parts[0] === 'catalog'
    : standalone.includes(app) && parts.length === 0;
}

async function displayImages(req, res) {
  const { app } = req.params;
  let rows;
  if (catalogs.includes(app)) {
    rows = await db.catalogImage.findMany({ where: { app }, select: { slot: true, objectKey: true } });
  } else if (app === 'quiz' || app === 'green-points') {
    const model = app === 'quiz' ? db.quizAsset : db.greenPointsAsset;
    rows = await model.findMany({ select: { id: true, objectKey: true } });
  } else {
    throw new NotFoundError('应用不存在');
  }
  const entries = rows.filter(({ objectKey }) => objectKey.startsWith(app + '/') && isDisplayImage(objectKey))
    .map(({ slot, id, objectKey }) => [slot ?? id, objectKey]);
  res.json(response.success(Object.fromEntries(entries)));
}

module.exports = { isDisplayImage, displayImages };
