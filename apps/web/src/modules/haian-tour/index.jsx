import { Account, People, Journal } from './Account';
import Trip from './Trip';
import MapView from './Map';
import { Booking } from './Booking';
import { Order, Orders } from './Orders';
import { useEffect, useState } from 'react';
import P from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import useSessionStore from '../../shared/auth/sessionStore';
import { Tour, tell } from './context';
import { initial, tourClock, phases, places, toggle, expireOrders } from './model';
import { Explore, Find, Detail, Guide } from './Explore';
import Home from './Home';
import { Pic } from './UI';
import './style.css';

const pages = {
  me: Account,
  more: Account,
  saved: Account,
  wish: Account,
  messages: Account,
  history: Account,
  foot: Account,
  stamps: Account,
  feedback: Account,
  people: People,
  help: Journal,
  work: Journal,
  checkin: Journal,
  map: MapView,
  location: MapView,
  planRoute: MapView,
  arrive: MapView,
  trip: Trip,
  create: Trip,
  choose: Trip,
  edit: Trip,
  delete: Trip,
  insert: Trip,
  share: Trip,
  poster: Trip,
  memory: Trip,
  walking: Trip,
  date: Booking,
  calendar: Booking,
  confirm: Booking,
  pay: Booking,
  signup: Booking,
  waitlist: Booking,
  sku: Booking,
  shipping: Booking,
  pickupshop: Booking,
  addr: Booking,
  order: Order,
  change: Order,
  withdraw: Order,
  rate: Order,
  orders: Orders,
  wallet: Orders,
  regs: Orders,
  goodsorder: Orders,
  home: Home,
  find: Find,
  spots: Explore,
  routes: Explore,
  study: Explore,
  events: Explore,
  goods: Explore,
  shops: Explore,
  news: Explore,
  gallery: Guide,
  policy: Guide,
  rules: Guide,
};
export default function TourApp() {
  const user = useSessionStore(x => x.user?.id) || 'demo';
  return <Session key={user} user={user} />;
}
function Session({ user }) {
  const store = 'haian-tour:v1:' + user;
  const [clock, setClock] = useState(tourClock);
  const [s, set] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(store));
      return saved ? { ...saved, phase: clock.phase } : initial();
    } catch {
      return initial();
    }
  });
  useEffect(() => {
    function sync() {
      const next = tourClock();
      setClock(next);
      // 手动预览保留到下一个时段，避免每分钟刷新时打断浏览。
      if (next.phase !== clock.phase) set(prev => ({ ...prev, phase: next.phase }));
    }
    const timer = setTimeout(sync, 60000 - (Date.now() % 60000));
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [clock]);
  useEffect(() => {
    const deadline = Math.min(...s.orders.filter(o => o.status === '待支付').map(o => o.expires));
    if (!Number.isFinite(deadline)) return;
    const timer = setTimeout(
      () => set(prev => ({ ...prev, orders: expireOrders(prev.orders, Date.now()) })),
      Math.max(deadline - Date.now(), 0),
    );
    return () => clearTimeout(timer);
  }, [s.orders]);
  const { pathname, key, state } = useLocation(),
    nav = useNavigate();
  const page = pathname.split('/')[2] || 'home';
  const args = state?.tour ? state : {};
  function go(name, params = {}, replace = false) {
    nav('/haian-tour' + (name === 'home' ? '' : '/' + name), { state: { ...params, tour: true }, replace });
  }
  const back = () => (args.tour ? nav(-1) : go('home', {}, true));
  function update(changes) {
    set(prev => ({ ...prev, ...changes }));
  }
  useEffect(() => {
    try {
      localStorage.setItem(store, JSON.stringify(s));
    } catch {
      tell('本机无法保存，刷新后会丢失更改');
    }
  }, [s, store]);
  function save(id, field = 'saved') {
    update({ [field]: toggle(s[field], id) });
    tell(s[field].includes(id) ? '已移除' : field === 'wish' ? '已加入手信清单' : '已收藏');
  }
  const Screen = Object.hasOwn(places, page) ? Detail : Object.hasOwn(pages, page) ? pages[page] : Home;
  return (
    <Tour.Provider value={{ s, clock, update, page, args, go, back, save }}>
      <div className={'ht ' + phases[s.phase]} data-page={page}>
        {page !== 'home' && (
          <>
            <Pic id={phases[s.phase]} cls="ht-wash" eager />
            <Pic id={['water', 'culture', 'market'][s.phase]} cls="ht-midscene" />
          </>
        )}
        <Screen key={key} />
      </div>
    </Tour.Provider>
  );
}

Session.propTypes = { user: P.string.isRequired };
