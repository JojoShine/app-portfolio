import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import { House, Storefront, Receipt, User } from '@phosphor-icons/react';
import useSessionStore from '../../shared/auth/sessionStore';
import { initial, draft, stores, jobs, routes } from './model';
import { Auto, say } from './context';
import { Sheet } from './UI';
import Discover from './Discover';
import Service from './Service';
import Booking from './Booking';
import Orders from './Orders';
import Account from './Account';
import './style.css';
const dock = [
  ['', '首页', House],
  ['shops', '门店', Storefront],
  ['orders', '订单', Receipt],
  ['me', '我的', User],
];
const groups = [
  [Discover, 'shops search store reviews compare location favorites navigate'],
  [Service, 'services packages details preferences fit parts cases scope spec inspection wheels stock'],
  [Booking, 'arrival slots checkout queue'],
  [
    Orders,
    'orders order pay booked change changed ticket checkin signed work progress quote added report pickup done review refund after support invoice',
  ],
  [Account, 'me garage vehicle history messages settings help reminder invoices'],
];
function read(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const data = JSON.parse(raw);
      if (
        data.cars?.length &&
        stores[data.d.shop] &&
        jobs[data.d.kind]?.[data.d.item] &&
        Array.isArray(data.orders)
      )
        return data;
    }
  } catch {
    say('无法读取本机记录');
  }
  return initial();
}
export default function CarCare() {
  const key = 'car-care.v1.' + (useSessionStore((s) => s.user?.id) || 'demo');
  const [s, set] = useState(() => read(key)),
    [sheet, show] = useState(null);
  const [view, id] = useParams()['*'].split('/'),
    nav = useNavigate(),
    loc = useLocation(),
    params = loc.state || {};
  const d = s.d,
    o = s.orders.find((a) => a.id === id);
  const close = () => show(null);
  function open(title, body, center = false) {
    show({ title, body, center, key: loc.key });
  }
  function go(page = '', orderId, state = {}, replace = false) {
    close();
    nav('/car-care' + (page ? '/' + page : '') + (orderId ? '/' + orderId : ''), {
      state: { inside: true, ...state },
      replace,
    });
  }
  function back() {
    if (params.inside) nav(-1);
    else go('', null, {}, true);
  }
  function save(patch) {
    set((old) => ({ ...old, ...patch }));
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      say('本机存储已满，刷新后更改可能丢失');
    }
  }, [s, key]);
  const edit = (patch) => save({ d: { ...d, ...patch } });
  function update(order, other = {}) {
    save({ orders: s.orders.map((a) => (a.id === order.id ? order : a)), read: false, ...other });
  }
  function rebook(order) {
    start(order.kind, order.shop, order.item);
  }
  function start(kind = d.kind, shop = d.shop, item = 0, page = routes[kind]) {
    save({ d: { ...draft(s.cars[s.current], kind, shop, item), contact: s.profile } });
    if (page !== null) go(page);
  }
  const Page = !view ? Discover : groups.find(([, names]) => names.split(' ').includes(view))?.[0];
  if (!Page) return <Navigate replace to="/car-care" />;
  if (Page === Orders && view !== 'orders' && !o) return <Navigate replace to="/car-care/orders" />;
  return (
    <Auto.Provider
      value={{ s, d, o, view, id, params, go, back, open, close, save, edit, update, start, rebook }}
    >
      <div className={'ac ac-' + (view || 'home')}>
        <main key={loc.key}>
          <Page />
        </main>
        {dock.some(([path]) => path === view) && (
          <nav>
            {dock.map(([path, t, I]) => (
              <button
                aria-current={path === view ? 'page' : undefined}
                key={t}
                onClick={() => go(path, null, {}, true)}
              >
                <I size={24} weight={path === view ? 'fill' : 'regular'} />
                {t}
              </button>
            ))}
          </nav>
        )}
        {sheet?.key === loc.key && <Sheet key={sheet.title} sheet={sheet} />}
      </div>
    </Auto.Provider>
  );
}
