import { create } from 'zustand';

const STORAGE_KEY = 'app-portfolio.session';

const readSession = () => {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

const readHostAccessToken = () => {
  if (typeof window === 'undefined') return null;
  const injectedToken = window.__APP_CONTEXT__?.accessToken
    || window.__APP_PORTFOLIO__?.accessToken;
  if (injectedToken) return String(injectedToken);
  const params = new URLSearchParams(window.location.search);
  return params.get('access_token') || params.get('token');
};

const writeSession = (session) => {
  if (typeof window === 'undefined') return;
  try {
    if (session) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // 部分内嵌浏览器禁用存储，当前页面仍可使用内存会话。
    if (error.name === 'QuotaExceededError') window.sessionStorage.removeItem(STORAGE_KEY);
    else if (error.name !== 'SecurityError') throw error;
  }
};

const cached = readSession();
const hostAccessToken = readHostAccessToken();
const cachedToken = typeof cached?.accessToken === 'string' ? cached.accessToken : null;
const source = hostAccessToken ? 'host' : cached?.source || null;

// 宿主切换账号时立即丢弃旧缓存，用户信息只由 /auth/me 确认。
if (hostAccessToken) writeSession({ accessToken: hostAccessToken, source });

const useSessionStore = create((set, get) => ({
  accessToken: hostAccessToken || cachedToken,
  source,
  user: null,
  revision: 0,
  setAccessToken: (accessToken, source = 'host', user = null) => {
    writeSession(accessToken ? { accessToken, source } : null);
    set({
      accessToken, source, user: accessToken ? user : null,
      revision: get().revision + (source === 'host' ? 1 : 0),
    });
  },
  setUser: (user) => set({ user }),
  clearSession: () => {
    writeSession(null);
    set({ accessToken: null, source: null, user: null, revision: get().revision + 1 });
  },
}));

export default useSessionStore;
