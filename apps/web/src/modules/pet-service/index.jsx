import P from 'prop-types';
import { startTransition, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import useSessionStore from '../../shared/auth/sessionStore';
import { Paw, tell } from './context';
import { initial, kinds, age, petFor, draftFor, conflict, addressesOf } from './model';
import { Sheet, Edit, Icon, Photo, Check } from './UI';
import { Home, Services, List, Detail } from './Explore';
import { Configure, Checkout } from './Booking';
import { Orders, Order } from './Orders';
import { Review, Success } from './Review';
import { Me, Profile, Calendar, PetForm } from './Account';
import { Addresses, Favorites, Support, Settings } from './AccountPages';
import './style.css';

const nav = [
  ['', '首页', 'home'],
  ['services', '服务', 'heart'],
  ['orders', '订单', 'order'],
  ['me', '我的', 'me'],
];
const routes = {
  '': Home,
  services: Services,
  list: List,
  detail: Detail,
  configure: Configure,
  checkout: Checkout,
  orders: Orders,
  order: Order,
  review: Review,
  success: Success,
  me: Me,
  profile: Profile,
  calendar: Calendar,
  addresses: Addresses,
  favorites: Favorites,
  support: Support,
  settings: Settings,
};
function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data?.pets?.length && Array.isArray(data.orders) && data.pets.some((p) => p.id === data.current))
      return data;
  } catch {
    tell('本机记录读取失败，暂用示例数据');
  }
  return initial();
}
export default function PetService() {
  const user = useSessionStore((s) => s.user?.id) || 'demo';
  return <App key={user} storage={'paw.v1.' + user} />;
}
function App({ storage }) {
  useEffect(() => {
    const oldTitle = document.title;
    document.title = '爪邻 · 宠物生活服务';
    return () => {
      document.title = oldTitle;
    };
  }, []);
  const navigate = useNavigate();
  const location = useLocation();
  const [view, id] = useParams()['*'].split('/');
  const [state, setState] = useState(() => load(storage));
  const [sheet, show] = useState(null);
  const [draft, setDraft] = useState(null);
  const pet = state.pets.find((p) => p.id === state.current);
  const order = state.orders.find((o) => o.id === id);
  const detailService =
    view === 'detail' && Object.values(kinds).find((s) => s.providers.some((p) => p.id === id));
  const params =
    detailService && !location.state?.offer
      ? { kind: detailService.key, offer: detailService.providers.find((p) => p.id === id) }
      : location.state || {};
  const Page = Object.hasOwn(routes, view) && routes[view];
  const close = () => show(null);
  const open = (title, body) => show({ title, body, path: location.key });
  function save(patch) {
    const data = { ...state, ...patch };
    try {
      localStorage.setItem(storage, JSON.stringify(data));
    } catch {
      tell('本机存储空间不足，请清理后再试');
      return false;
    }
    setState(data);
    return true;
  }
  function go(path = '', replace = false, data = {}) {
    close();
    navigate('/pet-service' + (path ? '/' + path : ''), { replace, state: { inside: true, ...data } });
  }
  // Keep list controls on this history entry when returning from a detail page.
  function changeList(patch) {
    close();
    navigate(location.pathname, { replace: true, state: { ...params, ...patch } });
  }
  function prev() {
    close();
    if (location.state?.inside) navigate(-1);
    else go('', true);
  }
  function edit(label, value, done, options = {}) {
    open(
      label,
      <Edit
        label={label}
        value={value}
        {...options}
        done={(v) => {
          close();
          done(v);
        }}
      />,
    );
  }
  function choose(label, items, value, done) {
    open(
      label,
      items.map((t) => (
        <button
          key={t}
          aria-pressed={t === value}
          className="between option"
          onClick={() => {
            close();
            done(t);
          }}
        >
          {t}
          <Check on={t === value} />
        </button>
      )),
    );
  }
  function editPet(existing, after) {
    open(
      existing ? '编辑宠物档案' : '添加宠物',
      <PetForm
        existing={existing}
        done={(p) => {
          if (
            save({
              pets: existing ? state.pets.map((x) => (x.id === p.id ? p : x)) : [...state.pets, p],
              current: p.id,
            })
          ) {
            close();
            after?.(p, true);
          }
        }}
      />,
    );
  }
  function choosePet(after, selected = pet) {
    open(
      '切换宠物',
      <>
        {state.pets.map((p) => (
          <button
            key={p.id}
            className="row gap pet-choice"
            aria-pressed={selected.id === p.id}
            onClick={() => {
              close();
              if (after) after(p);
              else save({ current: p.id });
            }}
          >
            <Photo id={p.image} round size={54} />
            <div className="grow">
              <h3>{p.name}</h3>
              <small>
                {p.breed} · {age(p.birth)} · {p.weight}kg
              </small>
            </div>
            <Check on={p.id === selected.id} />
          </button>
        ))}
        <div className="paw-sheet-actions">
          <button className="paw-outline grow" onClick={() => editPet(null, after)}>
            <Icon name="plus" size={17} />
            添加宠物
          </button>
        </div>
      </>,
    );
  }
  function contact(name) {
    go('support', false, { name });
  }
  function share(title) {
    open(
      '分享',
      <>
        <p>{title}</p>
        <input readOnly value={window.location.href} aria-label="分享链接" onFocus={(e) => e.target.select()} />
        <button
          className="primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              tell('链接已复制');
              close();
            } catch {
              tell('请选中链接复制');
            }
          }}
        >
          复制链接
        </button>
      </>,
    );
  }
  function book(kind, offer, ride, selected = petFor(kind, state)) {
    const address = addressesOf(state)[0];
    const d = draftFor(kind, offer, selected, state.address, ride, address.phone ? address : undefined);
    if (kind !== 'ride' && kind !== 'board') {
      const time = [d.time, ...kinds[kind].times].find((t) => !conflict({ ...d, time: t }, state.orders));
      if (time) d.time = time;
    }
    setDraft(d);
    go('configure');
  }
  function update(o, path = 'order') {
    const orders = [o, ...state.orders.filter((x) => x.id !== o.id)];
    // Keep the checkout and review guards on the same render as navigation.
    startTransition(() => {
      if (!save({ orders })) return;
      setDraft(null);
      go(path + '/' + o.id, true);
    });
  }
  const dock = nav.some(([v]) => v === view);
  if (
    !Page ||
    (view === 'list' && !Object.hasOwn(kinds, id)) ||
    (view === 'detail' && !detailService) ||
    (['configure', 'checkout'].includes(view) && !draft) ||
    (['order', 'review', 'success'].includes(view) && !order)
  )
    return <Navigate replace to="/pet-service" />;
  return (
    <Paw.Provider
      value={{
        state,
        save,
        go,
        prev,
        open,
        close,
        edit,
        choose,
        choosePet,
        editPet,
        pet,
        book,
        draft,
        setDraft,
        order,
        update,
        contact,
        share,
        params,
        changeList,
        sheetTitle: sheet?.path === location.key ? sheet.title : null,
        id,
      }}
    >
      <div className={'paw-app paw-' + (view || 'home')}>
        <Page key={view === 'list' || view === 'orders' ? location.pathname : location.key} />
        {dock && (
          <nav>
            {nav.map(([v, t, ic]) => (
              <button key={t} aria-current={view === v ? 'page' : undefined} onClick={() => go(v, true)}>
                <Icon name={ic} size={23} fill={view === v} />
                {t}
              </button>
            ))}
          </nav>
        )}
        {sheet?.path === location.key && (
          <Sheet key={sheet.title} title={sheet.title} close={close}>
            {sheet.body}
          </Sheet>
        )}
      </div>
    </Paw.Provider>
  );
}
App.propTypes = { storage: P.string.isRequired };
