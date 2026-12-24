const env = import.meta.env || {};
const trimTrailingSlash = (value) => value.replace(/\/+$/, '');

const developmentUser = env.DEV ? Object.freeze({
  credentials: env.VITE_USE_MOCK_API === 'false'
    ? { userId: 'test-parent-001', displayName: '王芳', roles: ['reader', 'parent', 'citizen'] }
    : { userId: 'test-parent-001', displayName: '测试家长', roles: ['parent'] },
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
}) : null;

export const appConfig = Object.freeze({
  developmentUser,
  apiBaseUrl: trimTrailingSlash(env.VITE_API_BASE_URL || '/api'),
  publicSiteUrl: trimTrailingSlash(env.VITE_PUBLIC_SITE_URL || ''),
  routerBaseName: trimTrailingSlash(env.BASE_URL || '/') || '/',
  requestTimeoutMs: Number(env.VITE_REQUEST_TIMEOUT_MS || 10000),
  useMockApi: env.VITE_USE_MOCK_API !== 'false',
  publicDemo: env.VITE_PUBLIC_DEMO === 'true',
});
