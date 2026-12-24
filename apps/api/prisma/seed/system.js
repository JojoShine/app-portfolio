const { seedIdPrefix, categories, applications } = require('../../../../packages/catalog/catalog.json');

const seedId = code => seedIdPrefix + code;

async function seedSystem(prisma) {
  for (const { code, name, sort } of categories) {
    const id = seedId(code);
    await prisma.category.upsert({ where: { id }, update: {}, create: { id, name, sort } });
  }
  for (const app of [...applications].sort((a, b) => a.seedSort - b.seedSort)) {
    const id = seedId(app.code);
    const { name, description, icon, path, status, isScenario = false } = app;
    const create = {
      id, name, description, icon, path, status, isScenario,
      categoryId: seedId(app.categoryCode), sort: app.seedSort,
    };
    await prisma.app.upsert({ where: { id }, update: {}, create });
  }
}

module.exports = { seedSystem };
