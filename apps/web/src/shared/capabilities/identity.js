import apiClient, { ensurePublicDemoSession } from '../api/api';
import useSessionStore from '../auth/sessionStore';
import { appConfig } from '../../app/config/env';

const DEVELOPMENT_TEST_USER = Object.freeze({
  userId: 'test-parent-001',
  displayName: '测试家长',
  roles: ['parent'],
  testProfile: {
    student: {
      name: '李昕然',
      documentType: '居民身份证',
      documentNumber: '320701201901012318',
    },
    guardian: {
      name: '王芳',
      phone: '13800005678',
    },
  },
});

const withDevelopmentProfile = (user) => (
  appConfig.useMockApi && user?.id === DEVELOPMENT_TEST_USER.userId
    ? { ...user, testProfile: DEVELOPMENT_TEST_USER.testProfile }
    : user
);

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
let localSessionRequest;
let developmentSessionRequest;

export const identityCapability = {
  ensureLocalSession() {
    if (localSessionRequest) return localSessionRequest;
    localSessionRequest = (async () => {
      const store = useSessionStore.getState();
      if (canRestoreSession(store.accessToken)) {
        try {
          const user = await apiClient.get('/auth/me', { networkOnly: true });
          store.setUser(user);
          return user;
        } catch (error) {
          if (error.status !== 401) throw error;
        }
      }
      if (appConfig.publicDemo) {
        store.clearSession();
        await ensurePublicDemoSession();
        const user = await apiClient.get('/auth/me', { networkOnly: true });
        store.setUser(user);
        return user;
      }
      if (!import.meta.env.DEV) throw new Error('请通过外层应用登录后再进入');
      // 与图书馆共用预置身份；服务端仍检查开发环境与回环地址。
      const session = await apiClient.post('/auth/development-token', {
        userId: DEVELOPMENT_TEST_USER.userId, displayName: '王芳', roles: ['reader', 'parent', 'citizen'],
      }, { networkOnly: true });
      store.setAccessToken(session.accessToken);
      const user = await apiClient.get('/auth/me', { networkOnly: true });
      store.setUser(user);
      return user;
    })().finally(() => { localSessionRequest = null; });
    return localSessionRequest;
  },
  provideAccessToken(accessToken) {
    useSessionStore.getState().setAccessToken(accessToken);
  },

  async getCurrentUser() {
    const user = withDevelopmentProfile(await apiClient.get('/auth/me'));
    useSessionStore.getState().setUser(user);
    return user;
  },

  ensureDevelopmentUser() {
    if (!appConfig.useMockApi) return Promise.resolve(null);
    if (developmentSessionRequest) return developmentSessionRequest;
    developmentSessionRequest = (async () => {
      if (canRestoreSession(useSessionStore.getState().accessToken)) {
        try {
          return await this.getCurrentUser();
        } catch (error) {
          if (error.status !== 401) throw error;
          useSessionStore.getState().clearSession();
        }
      }

      const session = await apiClient.post('/auth/development-token', {
        userId: DEVELOPMENT_TEST_USER.userId,
        displayName: DEVELOPMENT_TEST_USER.displayName,
        roles: DEVELOPMENT_TEST_USER.roles,
      });
      useSessionStore.getState().setAccessToken(session.accessToken);
      return this.getCurrentUser();
    })().finally(() => { developmentSessionRequest = null; });
    return developmentSessionRequest;
  },

  clearSession() {
    useSessionStore.getState().clearSession();
  },
};
