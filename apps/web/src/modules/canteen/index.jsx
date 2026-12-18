import P from 'prop-types';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import { House, Receipt, User } from '@phosphor-icons/react';
import useSessionStore from '../../shared/auth/sessionStore';
import { Canteen, say } from './context';
import { initial, full } from './model';
import { Sheet } from './UI';
import { Home, Cart, Stores, CareSteps } from './Menu';
import { Checkout, Orders, ReceiptPage, Feedback } from './Orders';
import { Mine, Addresses, Family, Subsidy, Settings } from './Account';
import './style.css';
const dock = [
  ['', '首页', House],
  ['orders', '订单', Receipt],
  ['me', '我的', User],
];
const pages = {
  '': Home,
  store: Stores,
  cart: Cart,
  checkout: Checkout,
  method: CareSteps,
  meat: CareSteps,
  veg: CareSteps,
  orders: Orders,
  order: ReceiptPage,
  paid: ReceiptPage,
  review: Feedback,
  after: Feedback,
  rated: Feedback,
  me: Mine,
  addresses: Addresses,
  address: Addresses,
  family: Family,
  member: Family,
  benefits: Subsidy,
  rules: Subsidy,
  apply: Subsidy,
  verify: Subsidy,
  progress: Subsidy,
  benefit: Subsidy,
  care: Settings,
  messages: Settings,
  alerts: Settings,
  privacy: Settings,
  help: Settings,
};
function load(key) {
  try {
    const json = JSON.parse(localStorage.getItem(key));
    if (json?.draft && json.people?.length && json.addresses?.length && Array.isArray(json.orders)) return json;
  } catch {
    say('本机记录读取失败');
  }
  return initial();
}
function App({ storage }) {
  const navigate = useNavigate(),
    loc = useLocation(),
    params = loc.state || {};
  const [view, id] = useParams()['*'].split('/');
  const [s, set] = useState(() => load(storage)),
    [sheet, show] = useState(null);
  const d = s.draft,
    o = s.orders.find((x) => x.id === id);
  function save(patch) {
    const next = { ...s, ...patch };
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      say('本机存储不可用，刷新后修改会丢失');
    }
    set(next);
  }
  const edit = (patch) => save({ draft: { ...d, ...patch } });
  const update = (order, extra = {}) =>
    save({ read: false, orders: s.orders.map((a) => (a.id === order.id ? order : a)), ...extra });
  const close = () => {
    window.speechSynthesis?.cancel();
    show(null);
  };
  const open = (title, body, center = false) => show({ title, body, center, key: loc.key });
  function go(path = '', data = {}, replace = false) {
    close();
    navigate('/canteen' + (path ? '/' + path : ''), { state: { inside: true, ...data }, replace });
  }
  function back() {
    if (params.inside) navigate(-1);
    else go('', {}, true);
  }
  function info(title, text) {
    open(
      title,
      <>
        <p>{text}</p>
        <button className="primary" onClick={close}>
          知道了
        </button>
      </>,
      true,
    );
  }
  useEffect(() => {
    const prev = document.title;
    document.title = '幸福食堂';
    return () => {
      document.title = prev;
    };
  }, []);
  useEffect(() => () => window.speechSynthesis?.cancel(), [loc.key]);
  if (view === 'menu') return <Navigate replace to="/canteen" state={{ fixed: id === 'fixed' }} />;
  if (
    !Object.hasOwn(pages, view) ||
    (['order', 'after', 'review', 'rated', 'paid'].includes(view) && !o) ||
    (['checkout', 'cart'].includes(view) && !full(d))
  )
    return <Navigate replace to="/canteen" />;
  const Page = pages[view];
  return (
    <Canteen.Provider value={{ s, d, o, view, id, params, save, edit, update, open, close, info, go, back }}>
      <div
        className={'xf' + (s.care ? ' care' + (s.large ? ' xl' : '') + (s.contrast ? ' contrast' : '') : '')}
      >
        <main key={loc.key}>
          <Page />
        </main>
        {dock.some(([k]) => view === k) && (
          <nav>
            {dock.map(([k, t, I]) => (
              <button key={t} aria-current={view === k ? 'page' : undefined} onClick={() => go(k, {}, true)}>
                <I size={24} weight={view === k ? 'bold' : 'regular'} />
                {t}
              </button>
            ))}
          </nav>
        )}
        {sheet?.key === loc.key && <Sheet sheet={sheet} />}
      </div>
    </Canteen.Provider>
  );
}
App.propTypes = { storage: P.string };
export default function CanteenApp() {
  const id = useSessionStore((s) => s.user?.id) || 'demo';
  return <App key={id} storage={'canteen.v1.' + id} />;
}
