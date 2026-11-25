import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';

test('公共演示并发请求共用一次签发，过期自动续签且不会无限重试', async () => {
  let issued = 0;
  const server = createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/auth/demo-token') {
      issued++;
      res.end(JSON.stringify({code:0,data:{accessToken:'demo-' + issued}}));
    } else if (req.url === '/denied' || req.headers.authorization !== 'Bearer demo-' + issued) {
      res.statusCode = 401;
      res.end(JSON.stringify({code:1003,message:'expired'}));
    } else res.end(JSON.stringify({code:0,data:{ok:true}}));
  });
  server.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const config = {apiBaseUrl:`http://127.0.0.1:${server.address().port}`,requestTimeoutMs:3000,publicDemo:true};
    const source = (await readFile(new URL('../src/shared/api/api.js', import.meta.url), 'utf8'))
      .replace("from 'axios'", `from '${import.meta.resolve('axios')}'`)
      .replace("import { appConfig } from '../../app/config/env';", `const appConfig = ${JSON.stringify(config)};`)
      .replace("import useSessionStore from '../auth/sessionStore';", 'const state={accessToken:null,setAccessToken(token){this.accessToken=token},clearSession(){this.accessToken=null}}; const useSessionStore={getState:()=>state};');
    const module = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
    assert.equal(typeof module.ensurePublicDemoSession, 'function');
    await Promise.all([module.ensurePublicDemoSession(), module.ensurePublicDemoSession()]);
    assert.equal(issued, 1);
    issued = 2; // 模拟已有 Token 过期。
    assert.deepEqual(await module.default.get('/protected'), {ok:true});
    assert.equal(issued, 3);
    await assert.rejects(module.default.get('/denied'), error => error.status === 401);
    assert.equal(issued, 4);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});

test('开发登录跳过模拟和已过期Token，并发初始化只签发一次', async () => {
  const source = await readFile(new URL('../src/shared/capabilities/identity.js', import.meta.url), 'utf8');
  const expired = `test.${Buffer.from(JSON.stringify({exp: Math.floor(Date.now() / 1000) - 60})).toString('base64url')}.test`;
  for (const initialToken of [null, 'mock-parent-access-token', expired, 'host-session-token']) {
    for (const method of ['ensureDevelopmentUser', 'ensureLocalSession']) {
    const body = source
      .replace("import apiClient, { ensurePublicDemoSession } from '../api/api';", `
        const calls = [];
        const apiClient = {
          async get(url) {
            calls.push(['get', url]);
            if (!state.accessToken || state.accessToken.startsWith('mock-') || state.accessToken === ${JSON.stringify(expired)}) {
              const error = new Error('Unauthorized'); error.status = 401; throw error;
            }
            return {id:'test-parent-001', displayName:'测试家长'};
          },
          async post(url) { calls.push(['post', url]); return {accessToken:'server-session-token'}; },
        };
        const ensurePublicDemoSession = async () => {};
      `)
      .replace("import useSessionStore from '../auth/sessionStore';", `
        const state = {accessToken:${JSON.stringify(initialToken)}, user:null,
          setAccessToken(token){this.accessToken=token}, setUser(user){this.user=user},
          clearSession(){this.accessToken=null;this.user=null},
        };
        const useSessionStore = {getState:()=>state};
      `)
      .replace("import { appConfig } from '../../app/config/env';", 'const appConfig = {useMockApi:true,publicDemo:false};')
      .replaceAll('import.meta.env.DEV', 'true');
    const module = await import('data:text/javascript;base64,' + Buffer.from(body + `\nexport {calls, state};\nexport const scenario = '${method}';`).toString('base64'));
    await Promise.all([module.identityCapability[method](), module.identityCapability[method]()]);
    assert.deepEqual(module.calls, initialToken === 'host-session-token'
      ? [['get', '/auth/me']]
      : [['post', '/auth/development-token'], ['get', '/auth/me']]);
    assert.equal(module.state.user.id, 'test-parent-001');
    }
  }
});

test('开发会话失效后并发业务请求恢复原身份，并且只重试一次', async () => {
  let issued = 0;
  const loginBodies = [];
  const server = createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/auth/development-token') {
      let body = ''; for await (const chunk of req) body += chunk;
      loginBodies.push(JSON.parse(body)); issued++;
      res.end(JSON.stringify({code:0,data:{accessToken:`local-${issued}`}}));
    } else if (req.url === '/denied' || req.headers.authorization !== `Bearer local-${issued}`) {
      res.statusCode = 401; res.end(JSON.stringify({code:1003,message:'expired'}));
    } else res.end(JSON.stringify({code:0,data:{ok:true}}));
  });
  server.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const config = {apiBaseUrl:`http://127.0.0.1:${server.address().port}`,requestTimeoutMs:3000,publicDemo:false,useMockApi:true};
    const source = (await readFile(new URL('../src/shared/api/api.js', import.meta.url), 'utf8'))
      .replace("from 'axios'", `from '${import.meta.resolve('axios')}'`)
      .replace("import { appConfig } from '../../app/config/env';", `const appConfig = ${JSON.stringify(config)};`)
      .replace("import useSessionStore from '../auth/sessionStore';", `const state={accessToken:'expired-local',user:{id:'test-reader',displayName:'测试读者',roles:['reader'],schoolIds:[]},setAccessToken(token){this.accessToken=token},setUser(user){this.user=user},clearSession(){this.accessToken=null;this.user=null}};const useSessionStore={getState:()=>state};`);
    const module = await import('data:text/javascript;base64,' + Buffer.from(source.replaceAll('import.meta.env.DEV', 'true')).toString('base64'));
    assert.deepEqual(await Promise.all([module.default.get('/protected'), module.default.get('/protected')]), [{ok:true},{ok:true}]);
    assert.equal(issued, 1);
    assert.deepEqual(loginBodies[0], {userId:'test-reader',displayName:'测试读者',roles:['reader'],schoolIds:[]});
    await assert.rejects(module.default.get('/denied'), error => error.status === 401);
    assert.equal(issued, 2);
    const production = await import('data:text/javascript;base64,' + Buffer.from(source.replaceAll('import.meta.env.DEV', 'false')).toString('base64'));
    await assert.rejects(production.default.get('/protected'), error => error.status === 401);
    assert.equal(issued, 2, '生产环境不会自动签发开发凭证');
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});

test('较晚返回的旧请求401不会清掉刚恢复的新会话', async () => {
  let issued = 0, delayed;
  const server = createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/auth/development-token') {
      issued++;
      res.end(JSON.stringify({code:0,data:{accessToken:`fresh-${issued}`}}));
      setTimeout(() => { delayed.statusCode=401; delayed.end(JSON.stringify({code:1003,message:'old request'})); }, 30);
    } else if (req.headers.authorization === `Bearer fresh-${issued}`) {
      res.end(JSON.stringify({code:0,data:{ok:true}}));
    } else if (req.url === '/slow') delayed = res;
    else { res.statusCode=401; res.end(JSON.stringify({code:1003,message:'expired'})); }
  });
  server.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const config = {apiBaseUrl:`http://127.0.0.1:${server.address().port}`,requestTimeoutMs:3000,publicDemo:false,useMockApi:true};
    const source = (await readFile(new URL('../src/shared/api/api.js', import.meta.url), 'utf8'))
      .replace("from 'axios'", `from '${import.meta.resolve('axios')}'`)
      .replace("import { appConfig } from '../../app/config/env';", `const appConfig = ${JSON.stringify(config)};`)
      .replace("import useSessionStore from '../auth/sessionStore';", `const state={accessToken:'old',user:{id:'test-parent-001',roles:['parent']},setAccessToken(token){this.accessToken=token},setUser(user){this.user=user},clearSession(){this.accessToken=null;this.user=null}};const useSessionStore={getState:()=>state};`)
      .replaceAll('import.meta.env.DEV', 'true');
    const module = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
    assert.deepEqual(await Promise.all([module.default.get('/slow'), module.default.get('/fast')]), [{ok:true},{ok:true}]);
    assert.equal(issued, 1);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
