const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const env = require('../src/config/env');
const { verifyAccessToken } = require('../src/system/auth').service;
const app = require('../src/app');

const tokenFor = (claims) => jwt.sign({ type: 'access', sub: 'operator', ...claims }, env.JWT_SECRET, {
  issuer: env.JWT_ISSUER, audience: env.JWT_AUDIENCE, expiresIn: '5m',
});

test('业务应用只读取宿主为当前应用签发的角色，旧凭证保留原有角色', () => {
  const token = tokenFor({ roles: ['reader'], appRoles: { enrollment: ['admin'], coupon: ['merchant'] } });
  assert.deepEqual(verifyAccessToken(token, 'enrollment').roles, ['admin']);
  assert.deepEqual(verifyAccessToken(token, 'coupon').roles, ['merchant']);
  assert.deepEqual(verifyAccessToken(token, 'library').roles, []);
  assert.deepEqual(verifyAccessToken(token).roles, ['reader']);
  assert.deepEqual(verifyAccessToken(tokenFor({ roles: ['reviewer'] }), 'enrollment').roles, ['reviewer']);
  for (const claims of [{ sub: ' ' }, { sub: 123 }, { appRoles: null }, { appRoles: { coupon: 'merchant' } }]) {
    assert.throws(() => verifyAccessToken(tokenFor(claims), 'coupon'), { name: 'UnauthorizedError' });
  }
});

test('应用角色不能用于平台管理，客户端指定的应用名不能更改服务端权限', async t => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const request = (path, appRoles) => fetch(base + path, { headers: {
    Authorization: 'Bearer ' + tokenFor({ appRoles }), 'X-App-Id': 'coupon',
  } });
  assert.equal((await request('/users', { coupon: ['admin'] })).status, 403);
  assert.equal((await request('/enrollment/review/applications', { coupon: ['admin'] })).status, 403);
  assert.equal((await request('/coupon/verifications', { enrollment: ['merchant'] })).status, 403);
  assert.equal((await request('/coupon/verifications', { coupon: ['merchant'] })).status, 400);
});

test('只允许以已登记的业务 ID 挂载 API，平台保留路径不可覆盖', () => {
  const { applications } = require('../../../packages/catalog/catalog.json');
  const routes = require('../src/modules');
  const reserved = new Set(['auth', 'users', 'files', 'app', 'display-images']);
  for (const [appId, router] of Object.entries(routes)) {
    assert.equal(reserved.has(appId), false, appId);
    assert.ok(applications.some(item => item.id === appId), appId);
    assert.equal(typeof router, 'function', appId);
  }
});
