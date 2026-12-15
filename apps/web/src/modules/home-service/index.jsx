import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import api from '../../shared/api/api';
import { identityCapability } from '../../shared/capabilities/identity';
import { Context, root, toast, today, day } from './model';
import { Home, Catalog, Providers, Worker, Service, Saved } from './Explore';
import { Schedule, Checkout, Pay, Success } from './Booking';
import { Orders, Detail, Progress, Chat, Feedback, Inbox } from './Orders';
import { Account, Addresses, Coupons, Settings, Login, Profile, Tools } from './Account';
import './style.css';

const defaults = {
  name: '林女士',
  phone: '138****0621',
  saved: [],
  records: [],
  messages: {},
  settings: {},
  addresses: ['春晖花园 6幢201室', '中洋现代城 3幢502室', '星湖湾 8幢301室'].map((title, i) => ({
    id: String(i),
    title,
    area: i === 2 ? '海安市 城东镇' : '海安市 海安街道',
    name: i === 2 ? '李先生' : '林女士',
    phone: i === 2 ? '186****2678' : '138****0621',
  })),
};
const paths = {
  '': Home,
  services: Catalog,
  'service/:id': Service,
  'providers/:id': Providers,
  'worker/:id': Worker,
  'schedule/:id': Schedule,
  confirm: Checkout,
  'pay/:id': Pay,
  'success/:id': Success,
  orders: Orders,
  'order/:id': Detail,
  'progress/:id': Progress,
  'chat/:id': Chat,
  messages: Inbox,
  'feedback/:id/:type': Feedback,
  me: Account,
  addresses: Addresses,
  coupons: Coupons,
  settings: Settings,
  login: Login,
  register: Login,
  profile: Profile,
  'list/:type': Saved,
  'tools/:type': Tools,
};
const range = (row) => ({ ...row, start: Date.parse(row.startsAt), end: Date.parse(row.endsAt) });

export default function HomeService() {
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const [selected, setDay] = useState(null);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(null);
  const session = useRef(null);
  const lock = useRef(false);
  const request = useRef(0);
  const { pathname } = useLocation();

  const refresh = useCallback(async () => {
    const version = ++request.current;
    try {
      if (!session.current) {
        const user = await identityCapability.ensureLocalSession();
        const key = 'orange.v1.' + user.id;
        const stored = JSON.parse(localStorage.getItem(key) || 'null');
        const next = stored || { ...defaults, session: crypto.randomUUID() };
        localStorage.setItem(key, JSON.stringify(next));
        session.current = { key, config: { networkOnly: true, headers: { 'X-Home-Session': next.session } } };
        setProfile(next);
      }
      const result = await api.get(root, session.current.config);
      if (version !== request.current) return;
      session.current.offset = result.now - Date.now();
      setNow(result.now);
      setData({ ...result, busy: result.busy.map(range), orders: result.orders.map(range) });
      setError('');
    } catch (e) {
      if (version === request.current) setError(e.message);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
    const tick = setInterval(() => setNow(Date.now() + (session.current?.offset || 0)), 1000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      clearInterval(tick);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);

  function update(fields) {
    const next = { ...profile, ...fields };
    try {
      localStorage.setItem(session.current.key, JSON.stringify(next));
      setProfile(next);
      return true;
    } catch {
      toast('本地空间不足，未保存修改');
      return false;
    }
  }
  async function save(path, body = {}) {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      const row = range(await api.post(root + '/orders' + path, body, session.current.config));
      request.current++;
      setData((prev) => ({ ...prev, orders: [row, ...prev.orders.filter((o) => o.id !== row.id)] }));
      await refresh();
      return row;
    } catch (e) {
      toast(e.status ? e.message : '请求未完成，请先核对订单');
      await refresh();
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }
  if (!data)
    return (
      <div className="hs hs-loading" role="status">
        {!error && (
          <div className="hs-skeleton" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
        <span>{error || '正在查找附近服务…'}</span>
        {error && (
          <button className="hs-btn" onClick={refresh}>
            重新加载
          </button>
        )}
      </div>
    );
  const days = Array.from({ length: 14 }, (_, i) => today(now) + day * i);
  const expired = (o) => o.status === 'pending' && Date.parse(o.expiresAt) <= now;
  const orders = data.orders.map((o) => (expired(o) ? { ...o, status: 'expired' } : o));
  const value = {
    ...data,
    now,
    orders,
    profile,
    update,
    save,
    saving,
    days,
    selected: days.includes(selected) ? selected : days[0],
    setDay,
    draft,
    setDraft,
    address: profile.addresses.find((a) => a.id === profile.addressId) || profile.addresses[0],
  };
  const guest = profile.loggedOut && ![root + '/login', root + '/register'].includes(pathname);
  return (
    <Context.Provider value={value}>
      <div className="hs">
        {error && (
          <button className="hs-error" onClick={refresh}>
            更新失败，点击重试
          </button>
        )}
        {guest ? (
          <Navigate to={root + '/login'} replace />
        ) : (
          <Routes>
            {Object.entries(paths).map(([path, Page]) => (
              <Route path={path} key={path} element={<Page key={pathname} />} />
            ))}
            <Route path="*" element={<Navigate to={root} replace />} />
          </Routes>
        )}
      </div>
    </Context.Provider>
  );
}
