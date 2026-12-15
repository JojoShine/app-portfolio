import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import api from '../../shared/api/api';
import { identityCapability } from '../../shared/capabilities/identity';
import { Context, date, root, toast } from './model';
import { Center, Rules, Wallet } from './Explore';
import { Merchants, Store } from './Merchants';
import { Detail, Code, Result } from './Use';
import './style.css';

const pages = {
  '': Center,
  wallet: Wallet,
  rules: Rules,
  'ticket/:id': Detail,
  merchants: Merchants,
  'store/:id': Store,
  'code/:id': Code,
  'result/:id': Result,
};

export default function CityCoupon() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [alarms, setAlarms] = useState([]);
  const session = useRef();
  const version = useRef(0);
  const offset = useRef(0);
  const lock = useRef(false);
  const { pathname } = useLocation();

  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      if (!session.current) {
        const user = await identityCapability.ensureLocalSession();
        const key = 'city-coupon.v1.' + user.id;
        const id = localStorage.getItem(key) || crypto.randomUUID();
        localStorage.setItem(key, id);
        session.current = { networkOnly: true, headers: { 'X-City-Session': id } };
        const stored = JSON.parse(localStorage.getItem(id + '.alarms') || '[]');
        if (Array.isArray(stored))
          setAlarms(stored.filter((a) => a?.start > Date.now() && Number.isInteger(a.kind)));
      }
      const next = await api.get(root, session.current);
      if (request !== version.current) return;
      offset.current = next.now - Date.now();
      setData(next);
      setNow(next.now);
      setError('');
    } catch (e) {
      if (request === version.current) setError(e.status ? e.message : '未能加载消费券，请重试');
    }
  }, []);
  useEffect(() => {
    refresh();
    const tick = setInterval(() => setNow(Date.now() + offset.current), 1000);
    const timer = setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(tick);
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);
  const today = date(now);
  const loaded = data && date(data.now);
  useEffect(() => {
    if (loaded && today !== loaded) refresh();
  }, [today, loaded, refresh]);
  function saveAlarms(items) {
    try {
      localStorage.setItem(session.current.headers['X-City-Session'] + '.alarms', JSON.stringify(items));
      setAlarms(items);
      return true;
    } catch {
      toast('无法保存提醒，请检查浏览器存储权限');
      return false;
    }
  }
  useEffect(() => {
    const due = alarms.filter((a) => a.start - now <= 300000);
    if (!data || !due.length) return;
    const names = due.map((a) => data.offers[a.kind]?.category).filter(Boolean);
    toast(names.join('、') + '消费券' + (due[0].start > now ? '即将开抢' : '已开抢'));
    const rest = alarms.filter((a) => !due.includes(a));
    if (!saveAlarms(rest)) setAlarms(rest);
  }, [alarms, data, now]);

  async function save(path, body) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const row = await api.post(root + path, body, session.current);
      ++version.current;
      setData((prev) => ({
        ...prev,
        tickets: [
          { ...prev.tickets.find((t) => t.id === row.id), ...row },
          ...prev.tickets.filter((t) => t.id !== row.id),
        ],
      }));
      await refresh();
      return row;
    } catch (e) {
      toast(e.status ? e.message : '操作结果暂未确认，请查看券包');
      await refresh();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const retry = (
    <div className="cc-retry" role="alert">
      {error}
      <button onClick={refresh}>重新加载</button>
    </div>
  );
  if (!data) return <div className="cc cc-loading">{error ? retry : '正在加载城市好券…'}</div>;
  return (
    <Context.Provider value={{ ...data, now, save, busy, alarms, saveAlarms }}>
      <div className="cc">
        {error && retry}
        <Routes>
          {Object.entries(pages).map(([path, Page]) => (
            <Route key={path} path={path} element={<Page key={pathname} />} />
          ))}
          <Route path="*" element={<Navigate to={root} replace />} />
        </Routes>
      </div>
    </Context.Provider>
  );
}
