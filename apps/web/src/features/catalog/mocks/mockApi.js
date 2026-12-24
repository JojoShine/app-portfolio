import catalog from '../../../../../../packages/catalog/catalog.json' with { type: 'json' };

const success = (data) => ({ code: 0, message: '操作成功', data });

const categories = catalog.categories
  .map(({ code, name, sort, mockSort }) => ({ id: code, name, sort: mockSort ?? sort }))
  .sort((a, b) => a.sort - b.sort);
const applications = catalog.applications.map((app, index) => ({
  id: app.code,
  name: app.name,
  description: app.mockDescription ?? app.description,
  icon: app.icon,
  path: app.path,
  status: app.status,
  categoryId: app.categoryCode,
  sort: index + 1,
}));

const response = (config, data) => Promise.resolve({
  data: success(data),
  status: 200,
  statusText: 'OK',
  headers: { 'x-mock-api': 'true' },
  config,
  request: { mock: true },
});

export const catalogMockApiAdapter = (config) => {
  const method = String(config.method || 'get').toLowerCase();
  const path = new URL(config.url || '/', 'http://mock.local').pathname.replace(/^\/app-portfolio\/api|^\/api/, '');

  if (method === 'get' && path === '/app/apps') return response(config, applications);
  if (method === 'get' && path === '/app/categories') return response(config, categories);
  return null;
};
