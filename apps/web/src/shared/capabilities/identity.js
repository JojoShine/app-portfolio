import apiClient, { ensurePublicDemoSession } from '../api/api';
import useSessionStore from '../auth/sessionStore';
import { appConfig } from '../../app/config/env';

// 仅用于避免拿已知无效的本地会话探测接口；真实身份仍由服务端校验。
const canRestoreSession = (token) => {
  if (!token || token.startsWith('mock-')) return false;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return !Number.isFinite(exp) || exp * 1000 > Date.now() + 30000;
  } catch {
    return true; // 非 JWT 外层凭证交给服务端验证。
  }
};
let pending;

async function getCurrentUser() {
  const { accessToken } = useSessionStore.getState();
  const user = await apiClient.get('/auth/me', { networkOnly: true });
  if (accessToken !== useSessionStore.getState().accessToken) throw new Error('登录身份已切换');
  if (typeof user?.id !== 'string' || !user.id.trim()) throw new Error('登录身份无效');
  const fixture = appConfig.developmentUser;
  const current = useSessionStore.getState().source === 'development' && fixture?.credentials.userId === user.id
    ? { ...user, testProfile: fixture.testProfile } : user;
  useSessionStore.getState().setUser(current);
  return current;
}

async function initialize(store) {
  if (store.source === 'host') {
    if (!store.accessToken) throw new Error('请通过外层应用重新登录');
    return getCurrentUser();
  }
  if (canRestoreSession(store.accessToken)) {
    try {
      return await getCurrentUser();
    } catch (error) {
      if (error.status !== 401 || store.revision !== useSessionStore.getState().revision) throw error;
    }
  }
  if (appConfig.publicDemo) {
    await ensurePublicDemoSession(true);
  } else if (import.meta.env.DEV) {
    const session = await apiClient.post('/auth/development-token', appConfig.developmentUser?.credentials, {
      networkOnly: true,
    });
    if (store.revision !== useSessionStore.getState().revision) throw new Error('登录身份已切换');
    store.setAccessToken(session.accessToken, 'development');
  } else {
    throw new Error('请通过外层应用登录后再进入');
  }
  return getCurrentUser();
}

function ensureLocalSession() {
  const store = useSessionStore.getState();
  if (store.user && store.accessToken) return Promise.resolve(store.user);
  if (pending && pending.revision === store.revision) return pending.request;
  const request = initialize(store).finally(() => {
    if (pending?.request === request) pending = null;
  });
  pending = { revision: store.revision, request };
  return request;
}

export const identityCapability = {
  ensureLocalSession,
  getCurrentUser,
  ensureDevelopmentUser() {
    return appConfig.useMockApi ? ensureLocalSession() : Promise.resolve(null);
  },
  provideAccessToken(accessToken) {
    useSessionStore.getState().setAccessToken(accessToken);
  },
  clearSession() {
    useSessionStore.getState().clearSession();
  },
};
