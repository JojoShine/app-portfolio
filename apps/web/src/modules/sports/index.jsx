import P from 'prop-types';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { House, User, Basketball, CourtBasketball, CheckCircle, CaretRight } from '@phosphor-icons/react';
import useSessionStore from '../../shared/auth/sessionStore';
import { Sport, tell } from './context';
import { Sheet } from './UI';
import { initial, items, expire } from './model';
import { Home, Discover, Info, Search } from './Explore';
import { Slots, Checkout, Register, Ticket, Review, Orders, EventPass } from './Orders';
import { Host, Manage, Join, Chat } from './Games';
import { Classes, Community, Coupons, MapPage } from './Services';
import { Account } from './Account';
import './style.css';
const dock = [
  ['', '首页', House],
  ['v', '场馆', CourtBasketball],
  ['g', '约球', Basketball],
  ['me', '我的', User],
];
const pages = {
  '': Home,
  v: Discover,
  g: Discover,
  c: Discover,
  t: Discover,
  e: Discover,
  l: Discover,
  search: Search,
  info: Info,
  slots: Slots,
  checkout: Checkout,
  register: Register,
  ticket: Ticket,
  success: Ticket,
  refund: Ticket,
  review: Review,
  rated: Review,
  orders: Orders,
  schedule: EventPass,
  scores: EventPass,
  certificate: EventPass,
  host: Host,
  rules: Host,
  preview: Host,
  published: Manage,
  invite: Manage,
  manage: Manage,
  requests: Manage,
  approved: Manage,
  split: Manage,
  join: Join,
  waiting: Join,
  pay: Join,
  joined: Join,
  chat: Chat,
  members: Chat,
  checkin: Chat,
  checked: Chat,
  recap: Chat,
  learn: Classes,
  history: Classes,
  finished: Classes,
  apply: Community,
  feed: Community,
  post: Community,
  coupons: Coupons,
  coupon: Coupons,
  wallet: Coupons,
  map: MapPage,
  place: MapPage,
  route: MapPage,
  directions: MapPage,
  me: Account,
  profile: Account,
  favorites: Account,
  inbox: Account,
  settings: Account,
};
function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.profile && Array.isArray(saved.orders) && Array.isArray(saved.hosted))
      return expire(saved, Date.now());
  } catch {
    tell('本机记录读取失败，已加载示例');
  }
  return initial();
}
function App({ storage }) {
  const navigate = useNavigate(),
    location = useLocation(),
    params = location.state || {};
  const [view, id] = useParams()['*'].split('/');
  const [state, setState] = useState(() => load(storage));
  const [sheet, show] = useState(null);
  const close = () => show(null);
  function open(title, body) {
    show({ title, body, key: location.key });
  }
  function choose(title, options, fn, { value, hint } = {}) {
    open(
      title,
      <div className="sheet-body options">
        {hint && <p className="sheet-hint">{hint}</p>}
        {options.map((o) => (
          <button
            key={o}
            aria-pressed={value === undefined ? undefined : value === o}
            onClick={() => {
              close();
              fn(o);
            }}
          >
            {o}
            {value === o && <CheckCircle size={21} weight="fill" />}
            {value === undefined && <CaretRight className="muted" />}
          </button>
        ))}
      </div>,
    );
  }
  function notice(title, message, action) {
    open(
      title,
      <>
        <div className="sheet-body sheet-message">{message}</div>
        <div className="buttons">
          <button onClick={close}>{action ? '取消' : '知道了'}</button>
          {action && (
            <button
              className={action.danger ? 'danger' : undefined}
              onClick={() => {
                close();
                action.run();
              }}
            >
              {action.label}
            </button>
          )}
        </div>
      </>,
    );
  }
  function save(patch) {
    const next = { ...state, ...patch };
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {
      tell('本机空间不足，保存失败');
      return false;
    }
    setState(next);
    return true;
  }
  function go(path = '', data = {}, replace = false) {
    close();
    navigate('/sports' + (path ? '/' + path : ''), { state: { inside: true, ...data }, replace });
  }
  function back() {
    if (params.inside) navigate(-1);
    else go('', {}, true);
  }
  useEffect(() => {
    const next = Math.min(...state.orders.filter((o) => o.status === '待付款').map((o) => o.expires));
    if (!Number.isFinite(next)) return;
    const handle = setTimeout(
      () => setState((s) => expire(s, Date.now())),
      Math.max(0, next - Date.now() + 50),
    );
    return () => clearTimeout(handle);
  }, [state.orders]);
  const find = (key) =>
    state.hosted.find((g) => g.id === key) || (Object.hasOwn(items, key) ? items[key] : undefined);
  const order = state.orders.find((o) => o.id === id);
  const x = find(order?.item || id);
  function update(patch, extra = {}) {
    return save({ orders: state.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)), ...extra });
  }
  useEffect(() => {
    const title = document.title;
    document.title = '动场 · 海安运动服务';
    return () => {
      document.title = title;
    };
  }, []);
  const Page = Object.hasOwn(pages, view) && pages[view];
  const requiresOrder = [
    'ticket',
    'success',
    'refund',
    'review',
    'rated',
    'schedule',
    'scores',
    'certificate',
    'waiting',
    'pay',
    'joined',
    'members',
    'checkin',
    'checked',
    'recap',
  ];
  const requiresItem = {
    info: 'vgtelc',
    slots: 'vt',
    checkout: 'vte',
    register: 'e',
    join: 'g',
    manage: 'g',
    invite: 'g',
    published: 'g',
    approved: 'g',
    requests: 'g',
    split: 'g',
    learn: 'l',
    finished: 'l',
    apply: 'c',
    feed: 'c',
    post: 'c',
    coupon: 'q',
    place: 'v',
    route: 'v',
    directions: 'v',
    chat: 'gtc',
  };
  const restricted = {
    members: 'g',
    checkin: 'g',
    checked: 'g',
    recap: 'g',
    waiting: 'g',
    pay: 'g',
    joined: 'g',
    schedule: 'e',
    certificate: 'e',
    scores: 'e',
  };
  if (
    (Object.hasOwn(restricted, view) && order?.item[0] !== restricted[view]) ||
    !Page ||
    (requiresOrder.includes(view) && !order) ||
    (Object.hasOwn(requiresItem, view) && (!x || !requiresItem[view].includes(x.id[0]))) ||
    (['manage', 'requests', 'approved', 'published', 'split'].includes(view) && !x.host) ||
    (['rules', 'preview'].includes(view) && !params.draft)
  )
    return <Navigate to="/sports" replace />;
  return (
    <Sport.Provider
      value={{ view, id, state, save, go, back, open, close, notice, choose, find, x, params, order, update }}
    >
      <div className="dc-app">
        <Page key={location.key} />
        {dock.some(([key]) => key === view) && (
          <nav>
            {dock.map(([key, label, Icon]) => (
              <button
                key={key}
                aria-current={view === key ? 'page' : undefined}
                onClick={() => go(key, {}, true)}
              >
                <Icon size={24} weight={!view && !key ? 'fill' : 'regular'} />
                {label}
              </button>
            ))}
          </nav>
        )}
        {sheet?.key === location.key && <Sheet title={sheet.title}>{sheet.body}</Sheet>}
      </div>
    </Sport.Provider>
  );
}
App.propTypes = { storage: P.string.isRequired };
export default function Sports() {
  const id = useSessionStore((s) => s.user?.id) || 'demo';
  return <App key={id} storage={'sports.v1.' + id} />;
}
