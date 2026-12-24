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
  const { accessToken, revision } = useSessionStore.getState();
  config.sessionRevision = revision;
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
}, undefined, { synchronous: true });

api.interceptors.response.use(
  (response) => {
    if (response.config?.sessionRevision !== useSessionStore.getState().revision) {
      throw new ApiClientError('登录身份已切换');
    }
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
    const config = error.config;
    const store = useSessionStore.getState();
    // 仅允许同一身份续签后重试，切换账号时不能重放旧请求。
    if (error.response?.status === 401 && config && config.sessionRevision === store.revision
      && !config.url?.startsWith('/auth/')) {
      const canRetry = !config.sessionRetried && !config.demoRetried;
      const stale = store.accessToken && config.headers?.Authorization !== `Bearer ${store.accessToken}`;
      if (store.source === 'host') {
        store.setAccessToken(null, 'host');
      } else if (canRetry && (stale || appConfig.publicDemo || (import.meta.env.DEV && (appConfig.useMockApi || store.source === 'development')))) {
        config.sessionRetried = true;
        if (!stale) {
          if (appConfig.publicDemo) await ensurePublicDemoSession(true);
          else await ensureDevelopmentSession(store.user);
        }
        if (store.revision === useSessionStore.getState().revision) return api(config);
      } else if (canRetry && !stale) {
        store.clearSession();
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
export const ensurePublicDemoSession = async (renew = false) => {
  if (!appConfig.publicDemo) return;
  const store = useSessionStore.getState();
  if (store.source === 'host' || (store.accessToken && !renew)) return;
  if (!demoSessionRequest) {
    demoSessionRequest = api.post('/auth/demo-token', {}, {networkOnly:true})
      .then(session => {
        if (store.revision !== useSessionStore.getState().revision) throw new ApiClientError('登录身份已切换');
        store.setAccessToken(session.accessToken, 'demo', store.user);
      })
      .finally(() => { demoSessionRequest = null; });
  }
  return demoSessionRequest;
};

let developmentSessionRequest;
const ensureDevelopmentSession = (user) => {
  if (!developmentSessionRequest) {
    const store = useSessionStore.getState();
    const credentials = user ? {
      userId: user.id, displayName: user.displayName, roles: user.roles, schoolIds: user.schoolIds || [],
    } : appConfig.developmentUser?.credentials;
    developmentSessionRequest = api.post('/auth/development-token', credentials, { networkOnly: true }).then((session) => {
      if (store.revision !== useSessionStore.getState().revision) throw new ApiClientError('登录身份已切换');
      store.setAccessToken(session.accessToken, 'development', user);
    }).finally(() => { developmentSessionRequest = null; });
  }
  return developmentSessionRequest;
};
