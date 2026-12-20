import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useSessionStore from '../../shared/auth/sessionStore';
import { Food, tell } from './context';
import { shops, initial, fresh, toggle, changeOrder } from './model';
import Home from './Home';
import Explore from './Explore';
import Store from './Store';
import Notes from './Notes';
import MapView from './Map';
import Orders from './Orders';
import Account from './Account';
import Merchant from './Merchant';
import './style.css';

function screen(page) {
  if (['search', 'results', 'nearby', 'flash', 'group', 'rank', 'rules'].includes(page)) return Explore;
  if (['shop', 'album', 'reviews', 'deal', 'terms'].includes(page)) return Store;
  if (['notes', 'note', 'video', 'write', 'posts', 'post'].includes(page)) return Notes;
  if (['map', 'list', 'route'].includes(page)) return MapView;
  if (['me', 'orders', 'tickets', 'refunds', 'favorites', 'messages', 'help', 'history', 'my-reviews'].includes(page))
    return Account;
  if (['scan', 'verify', 'records', 'verified'].includes(page)) return Merchant;
  if (
    [
      'checkout',
      'pay',
      'order',
      'pending',
      'failed',
      'success',
      'ticket',
      'redeemed',
      'refund',
      'progress',
      'after',
      'supplement',
      'review',
      'thanks',
    ].includes(page)
  )
    return Orders;
  return Home;
}

export default function FoodApp() {
  const uid = useSessionStore(s => s.user?.id) || 'demo';
  return <Session key={uid} />;
}
function Session() {
  const storage = 'haian-food:v1:' + (useSessionStore(s => s.user?.id) || 'demo');
  const { pathname, state, key } = useLocation(),
    nav = useNavigate();
  const [, , segment, raw] = pathname.split('/');
  const page = segment || 'home';
  const args = state?.food ? state : {};
  const [s, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storage)) || initial();
    } catch {
      return initial();
    }
  });
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(storage, JSON.stringify(s));
    } catch {
      tell('本机存储空间不足，数据未保存');
    }
  }, [storage, s]);
  useEffect(() => {
    const sync = e => {
      if (e.key === storage && e.newValue) set(JSON.parse(e.newValue));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [storage]);
  const orders = s.orders.map(o => fresh(o, now));
  const order = orders.find(o => o.id === raw);
  const id = Object.hasOwn(shops, raw) ? raw : order?.shop || 'mao';
  const update = patch => set(old => ({ ...old, ...patch }));
  function go(path, params = {}, replace = false) {
    if (path.startsWith('shop/')) update({ history: [path.slice(5), ...s.history.filter(k => k !== path.slice(5))] });
    nav('/haian-food' + (path === 'home' ? '' : '/' + path), { state: { food: true, ...params }, replace });
  }
  const back = () => (args.food ? nav(-1) : go('home', {}, true));
  function save(field, val) {
    update({ [field]: toggle(s[field], val) });
  }
  function move(next, patch = {}, target = 'order') {
    const changed = changeOrder(order, next, Date.now(), patch);
    if (changed === order || changed.status !== next) return tell('订单状态已变更，请返回订单查看');
    update({ orders: orders.map(o => (o.id === order.id ? changed : o)) });
    go(target + '/' + order.id, {}, true);
  }
  const Page = screen(page);
  return (
    <Food.Provider
      value={{ s: { ...s, orders }, page, id, raw, shop: shops[id], args, order, now, update, save, go, back, move }}
    >
      <div className="hf" data-view={page}>
        <Page key={key} />
      </div>
    </Food.Provider>
  );
}
