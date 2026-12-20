import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { X } from '@phosphor-icons/react';
import useSessionStore from '../../shared/auth/sessionStore';
import { initial, currentHome, updateHome } from './state';
import { Community, root, toast, art } from './model';
import { EstatePicker } from './Shared';
import { Home, Services, Switch, Todos } from './Home';
import { Door, Invite, Pass, Cars, Visits, History } from './Access';
import { Bills, Bill, Repair, Progress, Contact, Feedback, Repairs } from './Property';
import { Notices, Events, Detail, Circle, Publish } from './Life';
import { Parcel, Shops, Sale, Lost } from './Local';
import { Me, HouseForm, Family, Messages } from './Profile';
import './style.css';

const pages = {
  '': Home,
  services: Services,
  switch: Switch,
  todos: Todos,
  door: Door,
  history: History,
  invite: Invite,
  visits: Visits,
  'pass/:id?': Pass,
  cars: Cars,
  bills: Bills,
  'bill/:month?': Bill,
  repair: Repair,
  repairs: Repairs,
  'progress/:id?': Progress,
  contact: Contact,
  feedback: Feedback,
  notices: Notices,
  events: Events,
  registrations: Events,
  'event/:id': Detail,
  circle: Circle,
  publish: Publish,
  mine: Circle,
  parcel: Parcel,
  shops: Shops,
  sale: Sale,
  lost: Lost,
  me: Me,
  house: HouseForm,
  family: Family,
  messages: Messages,
};
const nav = [
  ['', '首页', 'navInactive', 'navHome'],
  ['services', '服务', 'navServices', 'navActiveServices'],
  ['circle', '邻里', 'navCircle', 'navActiveCircle'],
  ['me', '我的', 'navMe', 'navActiveMe'],
];

export default function SmartCommunity() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const tab = pathname.slice(root.length + 1).replace(/\/$/, '');
  const user = useSessionStore((s) => s.user?.id);
  const key = 'smart-community.v1.' + (user || 'demo');
  const [state, setState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || initial;
    } catch {
      return initial;
    }
  });
  const [modal, setModal] = useState(null);
  const dialog = useRef();
  const home = currentHome(state);
  const gates = ['南门', '北门', home.building];
  function save(changes, global = {}) {
    const next = updateHome(state, changes, global);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      toast('保存失败，请检查浏览器存储空间');
      return false;
    }
    setState(next);
    return true;
  }
  function open(title, body, placement = 'bottom') {
    setModal({ title, body, placement });
  }
  function close() {
    dialog.current?.close();
    setModal(null);
  }
  useEffect(() => {
    setModal(null);
  }, [pathname, search]);
  useLayoutEffect(() => {
    if (!modal) return;
    const el = dialog.current;
    el.showModal();
    const viewport = window.visualViewport;
    if (!viewport || !el.querySelector('form')) return;
    function fitKeyboard() {
      const bottom = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      el.style.bottom = bottom + 'px';
      el.style.maxHeight = viewport.height * 0.94 + 'px';
      const field = el.querySelector('input:focus');
      if (field && el.scrollHeight > el.clientHeight) el.scrollTop = field.offsetTop - el.clientHeight / 2;
    }
    fitKeyboard();
    viewport.addEventListener('resize', fitKeyboard);
    viewport.addEventListener('scroll', fitKeyboard);
    return () => {
      viewport.removeEventListener('resize', fitKeyboard);
      viewport.removeEventListener('scroll', fitKeyboard);
    };
  }, [modal]);
  function go(path = '', replace = false) {
    navigate(root + (path ? '/' + (path === 'cleaning' ? 'shops?type=家政' : path) : ''), { replace });
  }
  function confirm(title, body, action, label = '确认') {
    open(
      title,
      <>
        <p>{body}</p>
        <div className="y-flex">
          <button className="y-outline" onClick={close}>
            取消
          </button>
          <button
            className="y-primary"
            onClick={() => {
              close();
              action();
            }}
          >
            {label}
          </button>
        </div>
      </>,
      'center'
    );
  }
  const chooseEstate = () => open('切换小区', <EstatePicker />);
  const showNav = nav.some(([path]) => path === tab);
  return (
    <Community.Provider value={{ ...home, state, gates, save, open, close, confirm, go, tab, chooseEstate }}>
      <div className={'yq ' + (showNav ? 'y-tabbed' : '')}>
        <Routes>
          {Object.entries(pages).map(([path, Page]) => (
            <Route key={path} path={path} element={<Page key={pathname + search} />} />
          ))}
          <Route path="*" element={<Navigate replace to={root} />} />
        </Routes>
        {showNav && (
          <nav className="y-nav" aria-label="社区导航">
            {nav.map(([path, name, icon, active]) => (
              <button key={path} aria-current={tab === path ? 'page' : undefined} className={tab === path ? 'active' : ''} onClick={() => go(path, true)}>
                <img src={art(tab === path ? active : icon)} alt="" />
                {name}
              </button>
            ))}
          </nav>
        )}
        {modal && (
          <dialog
            className={'y-dialog ' + modal.placement}
            ref={dialog}
            onCancel={close}
            onClick={(e) => {
              if (e.target !== e.currentTarget || modal.placement !== 'bottom') return;
              const box = e.currentTarget.getBoundingClientRect();
              if (e.clientY < box.top || e.clientX < box.left || e.clientX > box.right) close();
            }}
            aria-label={modal.title}
          >
            <header className="y-dialog-head">
              <h2>{modal.title}</h2>
              <button aria-label="关闭" onClick={close}>
                <X />
              </button>
            </header>
            {typeof modal.body === 'string' ? <p>{modal.body}</p> : modal.body}
          </dialog>
        )}
      </div>
    </Community.Provider>
  );
}
