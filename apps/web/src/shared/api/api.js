import axios from 'axios';
import { appConfig } from '../../app/config/env';
import useSessionStore from '../auth/sessionStore';

export class ApiClientError extends Error {
  constructor(message, { status, code, requestId, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

const api = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: appConfig.requestTimeoutMs,
  headers: { Accept: 'application/json' },
});
const networkAdapter = axios.getAdapter(api.defaults.adapter);

api.interceptors.request.use((config) => {
  const accessToken = useSessionStore.getState().accessToken;
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload) || payload instanceof Blob) {
      return payload;
    }
    if (payload.code !== 0) {
      throw new ApiClientError(payload?.message || '业务请求失败', {
        code: payload?.code,
        requestId: payload?.requestId,
      });
    }
    return payload.data;
  },
  async (error) => {
    if (error.response?.status === 401) {
      const store = useSessionStore.getState();
      const config = error.config;
      const canRetry = config && !config.sessionRetried && !config.demoRetried;
      const failedAuthorization = config?.headers?.Authorization;
      if (failedAuthorization && store.accessToken && failedAuthorization !== `Bearer ${store.accessToken}`) {
        // 较早请求的401不能清掉并发请求刚恢复的新会话。
        if (canRetry) { config.sessionRetried = true; return api(config); }
      } else {
        const user = store.user;
        store.clearSession();
        if (canRetry && !config.url?.startsWith('/auth/')
          && (appConfig.publicDemo || (import.meta.env.DEV && appConfig.useMockApi))) {
          config.sessionRetried = true;
          if (appConfig.publicDemo) await ensurePublicDemoSession();
          else await ensureDevelopmentSession(user);
          return api(config);
        }
      }
    }
    const payload = error.response?.data;
    return Promise.reject(new ApiClientError(
      payload?.message || error.message || '请求失败',
      {
        status: error.response?.status,
        code: payload?.code,
        requestId: payload?.requestId,
        cause: error,
      }
    ));
  }
);

export const configureApiAdapter = (adapter) => {
  api.defaults.adapter = async (config) => config.networkOnly
    ? networkAdapter(config)
    : (await adapter(config)) ?? networkAdapter(config);
};

export default api;

let demoSessionRequest;
export const ensurePublicDemoSession = async () => {
  if (!appConfig.publicDemo) return;
  if (useSessionStore.getState().accessToken) return;
  if (!demoSessionRequest) {
    demoSessionRequest = api.post('/auth/demo-token', {}, {networkOnly:true})
      .then(session => useSessionStore.getState().setAccessToken(session.accessToken))
      .finally(() => { demoSessionRequest = null; });
  }
  return demoSessionRequest;
};

let developmentSessionRequest;
const ensureDevelopmentSession = (user) => {
  if (!developmentSessionRequest) {
    developmentSessionRequest = api.post('/auth/development-token', {
      userId: user?.id || 'test-parent-001',
      displayName: user?.displayName || '测试家长',
      roles: user?.roles || ['parent'],
      schoolIds: user?.schoolIds || [],
    }, { networkOnly: true }).then((session) => {
      useSessionStore.getState().setAccessToken(session.accessToken);
      if (user) useSessionStore.getState().setUser(user);
    }).finally(() => { developmentSessionRequest = null; });
  }
  return developmentSessionRequest;
};
