const env = import.meta.env || {};
const trimTrailingSlash = (value) => value.replace(/\/+$/, '');

export const appConfig = Object.freeze({
  apiBaseUrl: trimTrailingSlash(env.VITE_API_BASE_URL || '/api'),
  publicSiteUrl: trimTrailingSlash(env.VITE_PUBLIC_SITE_URL || ''),
  routerBaseName: trimTrailingSlash(env.BASE_URL || '/') || '/',
  requestTimeoutMs: Number(env.VITE_REQUEST_TIMEOUT_MS || 10000),
  useMockApi: env.VITE_USE_MOCK_API !== 'false',
  publicDemo: env.VITE_PUBLIC_DEMO === 'true',
});
