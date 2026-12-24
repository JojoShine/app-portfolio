import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';

async function session(t, name, cached, injected) {
  const items = new Map([['app-portfolio.session', JSON.stringify(cached)]]);
  globalThis.window = {
    __APP_CONTEXT__: { accessToken: injected },
    location: { search: '' },
    sessionStorage: {
      getItem: key => items.get(key),
      setItem: (key, value) => items.set(key, value),
      removeItem: key => items.delete(key),
    },
  };
  t.after(() => { delete globalThis.window; });
  const url = new URL('../src/shared/auth/sessionStore.js?' + name, import.meta.url);
  const { default: store } = await import(url);
  const source = (await readFile(new URL('../src/shared/capabilities/identity.js', import.meta.url), 'utf8'))
    .replace("from '../auth/sessionStore'", "from '" + url.href + "'")
    .replace("import { appConfig } from '../../app/config/env';", 'const appConfig = {publicDemo:true};')
    .replace("import apiClient, { ensurePublicDemoSession } from '../api/api';", `
      export const apiClient = {};
      const ensurePublicDemoSession = () => { throw new Error('不得切换到演示身份'); };
    `);
  const { identityCapability, apiClient } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  return { store, identity: identityCapability, apiClient };
}

test('宿主凭证优先于缓存，切换账号后先验证再暴露新用户', async t => {
  const { store, identity, apiClient } = await session(t, 'replace', { accessToken: 'old', user: { id: 'a' } }, 'new');
  assert.equal(store.getState().accessToken, 'new');
  assert.equal(store.getState().user, null);
  apiClient.get = async url => { assert.equal(url, '/auth/me'); return { id: 'b' }; };
  await identity.ensureLocalSession();
  assert.equal(store.getState().user.id, 'b');
  identity.provideAccessToken('another');
  assert.equal(store.getState().user, null);
});

test('宿主凭证无效时不自动降级到演示账号', async t => {
  const { identity, apiClient } = await session(t, 'reject', null, 'host');
  apiClient.get = async () => { throw Object.assign(new Error('过期'), { status: 401 }); };
  await assert.rejects(identity.ensureLocalSession(), { status: 401 });
});

test('旧账号迟到的身份响应不能覆盖当前账号', async t => {
  const { store, identity, apiClient } = await session(t, 'race', null, 'first');
  let finish;
  apiClient.get = () => new Promise(resolve => { finish = resolve; });
  const old = identity.ensureLocalSession();
  identity.provideAccessToken('second');
  apiClient.get = async () => ({ id: 'b' });
  const current = identity.ensureLocalSession();
  finish({ id: 'a' });
  await assert.rejects(old);
  assert.equal((await current).id, 'b');
  assert.equal(store.getState().user.id, 'b');
});

async function client(name) {
  const source = (await readFile(new URL('../src/shared/api/api.js', import.meta.url), 'utf8'))
    .replace("from 'axios'", `from '${import.meta.resolve('axios')}'`)
    .replace("from '../auth/sessionStore'", `from '${new URL('../src/shared/auth/sessionStore.js?' + name, import.meta.url).href}'`)
    .replace("import { appConfig } from '../../app/config/env';", 'const appConfig = {publicDemo:true};');
  const { default: api } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  return api;
}

test('切换账号后不向新账号重放旧写请求，也不接受旧请求的成功响应', async t => {
  const { store, identity } = await session(t, 'requests', null, 'first');
  const api = await client('requests');
  const attempts = [];
  let rejectOld, finishOld;
  api.defaults.adapter = config => {
    attempts.push(config.headers.Authorization);
    if (attempts.length > 2) throw new Error('旧请求被重放');
    return new Promise((resolve, reject) => {
      if (config.method === 'post') rejectOld = () => reject({ response: { status: 401 }, config });
      else finishOld = () => resolve({ data: { code: 0, data: 'old' }, config });
    });
  };
  const write = api.post('/example', {});
  const read = api.get('/example');
  await Promise.resolve();
  identity.provideAccessToken('second');
  rejectOld();
  finishOld();
  await assert.rejects(write, { status: 401 });
  await assert.rejects(read, /登录身份已切换/);
  assert.deepEqual(attempts, ['Bearer first', 'Bearer first']);
  assert.equal(store.getState().accessToken, 'second');
});

test('浏览器禁用会话存储时仍可在内存中使用宿主身份', async t => {
  globalThis.window = {
    __APP_CONTEXT__: { accessToken: 'host' },
    get sessionStorage() { throw new DOMException('blocked', 'SecurityError'); },
  };
  t.after(() => { delete globalThis.window; });
  const { default: store } = await import('../src/shared/auth/sessionStore.js?blocked');
  assert.equal(store.getState().accessToken, 'host');
  store.getState().clearSession();
  assert.equal(store.getState().accessToken, null);
});

test('续签后业务接口仍返回 401 时保留身份，不触发路由重新登录', async t => {
  const { store } = await session(t, 'denied', { accessToken: 'old', source: 'demo' });
  store.getState().setUser({ id: 'demo' });
  const api = await client('denied');
  let attempts = 0;
  api.defaults.adapter = async config => {
    if (config.url === '/auth/demo-token') {
      return { config, data: { code: 0, data: { accessToken: 'renewed' } } };
    }
    attempts++;
    throw Object.assign(new Error('denied'), { response: { status: 401 }, config });
  };
  await assert.rejects(api.get('/example'), { status: 401 });
  assert.equal(attempts, 2);
  assert.equal(store.getState().user?.id, 'demo');
  assert.equal(store.getState().accessToken, 'renewed');
});
