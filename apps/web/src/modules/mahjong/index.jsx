import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toast } from 'antd-mobile';
import api from '../../shared/api/api';
import { identityCapability } from '../../shared/capabilities/identity';
import { MahjongContext } from './context';
import { DAY, midnight } from './time';
import Home from './Home';
import { Booking, Checkout } from './Booking';
import { Orders, OrderDetail, Account } from './Orders';
import './mahjong.css';

const times = row => ({ ...row, start: Date.parse(row.startsAt), end: Date.parse(row.endsAt) });

export default function MahjongApp() {
  const { pathname } = useLocation();
  const [data, setData] = useState(null);
  const [storeId, setStore] = useState(1);
  const [selected, setDay] = useState(null);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const [saving, setSaving] = useState(false);
  const offset = useRef(0);
  const lock = useRef(false);
  const request = useRef(0);
  const ready = useRef(false);

  const refresh = useCallback(async () => {
    const version = ++request.current;
    try {
      if (!ready.current) await identityCapability.ensureLocalSession();
      ready.current = true;
      const result = await api.get('/mahjong', { networkOnly: true });
      if (version !== request.current) return;
      offset.current = result.now - Date.now();
      setNow(result.now);
      setData({ ...result, busy: result.busy.map(times), orders: result.orders.map(times) });
      setError('');
    } catch (e) {
      if (version === request.current) {
        if (e.status === 401) ready.current = false;
        setError(e.message);
      }
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 30000);
    const tick = setInterval(() => setNow(Date.now() + offset.current), pathname.includes('/orders/') ? 1000 : 10000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      clearInterval(tick);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh, pathname]);

  async function claimWelcome() {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      await api.post('/mahjong/welcome', {}, { networkOnly: true });
      setData(prev => ({ ...prev, welcome: { ...prev.welcome, claimed: true } }));
      await refresh();
      return true;
    } catch (e) {
      Toast.show(e.message);
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  async function save(path, body) {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      const row = await api.post('/mahjong/orders' + path, body, { networkOnly: true });
      const updated = times(row);
      setData(prev => ({ ...prev, orders: [updated, ...prev.orders.filter(o => o.id !== row.id)] }));
      await refresh();
      return updated;
    } catch (e) {
      Toast.show({ content: e.status ? e.message : '请求未完成，请先在订单中核对结果' });
      await refresh();
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  if (!data) return <div className="mj-app mj-empty">{error || '正在查询包间…'}
    {error && <button className="mj-btn" onClick={refresh}>重新加载</button>}</div>;
  const days = Array.from({ length: 5 }, (_, i) => midnight(now) + DAY * i);
  const value = { ...data, now, days, day: days.includes(selected) ? selected : days[0], setDay,
    store: data.stores.find(s => s.id === storeId), setStore, save, saving, claimWelcome };
  return <MahjongContext.Provider value={value}>
    <div className="mj-app">
      {error && <button className="mj-warning" onClick={refresh}>数据更新失败，点击重试</button>}
      <Routes>
        <Route index element={<Home/>}/>
        <Route path="rooms/:id" element={<Booking/>}/>
        <Route path="confirm" element={<Checkout/>}/>
        <Route path="orders" element={<Orders/>}/>
        <Route path="orders/:id" element={<OrderDetail/>}/>
        <Route path="me" element={<Account/>}/>
        <Route path="*" element={<Navigate to="/mahjong" replace/>}/>
      </Routes>
    </div>
  </MahjongContext.Provider>;
}
