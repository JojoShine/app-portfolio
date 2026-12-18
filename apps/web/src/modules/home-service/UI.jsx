import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CaretLeft,
  ChatCircleDots,
  CheckCircle,
  ClipboardText,
  Heart,
  House,
  MagnifyingGlass,
  Export,
  ShieldCheck,
  SquaresFour,
  Star,
  User,
} from '@phosphor-icons/react';
import { catalogSlotUrl } from '../../shared/utils/image';
import { duration, root, toast, useHome } from './model';

export function Header({ title, action, large, home }) {
  const { back, go } = useHome();
  return (
    <header className={'hs-header' + (large ? ' large' : '')}>
      {!large && (
        <button aria-label="返回" onClick={home ? () => go('') : back}>
          <CaretLeft size={22} />
        </button>
      )}
      <h1>{title}</h1>
      <div>{action}</div>
    </header>
  );
}
Header.propTypes = { title: P.node, action: P.node, large: P.bool, home: P.bool };

export function BrandMark() {
  return (
    <svg
      className="hs-mark"
      viewBox="0 0 40 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 17 18 3.5a3 3 0 0 1 4 0L38 17M30 10V5M7 17v13a3 3 0 0 0 3 3h10" />
      <path d="M24 32S14.5 26.3 14.5 21a5 5 0 0 1 9.5-2.3 5 5 0 0 1 9.5 2.3C33.5 26.3 24 32 24 32Z" />
    </svg>
  );
}

export function Nav() {
  return (
    <nav className="hs-nav hs-fixed">
      {[
        [House, '首页', ''],
        [SquaresFour, '服务', '/services'],
        [ClipboardText, '订单', '/orders'],
        [User, '我的', '/me'],
      ].map(([Icon, name, path]) => (
        <NavLink key={name} end to={root + path} replace>
          {({ isActive }) => (
            <>
              <Icon weight={isActive ? 'fill' : 'regular'} size={25} />
              {name}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Pic({ kind = 'worker', id, className = '' }) {
  const classes = 'hs-pic ' + kind + ' ' + className;
  if (kind === 'tools' || kind === 'icons' || kind === 'account') {
    const column = kind === 'account' ? id * 50 : (id % 4) * 100 / 3;
    const row = kind === 'account' ? 50 : Math.floor(id / 4) * 100 / 3;
    return <span aria-hidden="true" className={classes} style={{ '--sprite-x': column + '%', '--sprite-y': row + '%' }} />;
  }
  return <AppImage className={classes} src={catalogSlotUrl('home-service', kind + '-' + id)} alt="" />;
}
Pic.propTypes = { kind: P.string, id: P.number.isRequired, className: P.string };

export function Price({ option }) {
  return (
    <span className="hs-price">
      ¥<b>{option.price}</b> <small>/ {duration(option.minutes)}</small>
    </span>
  );
}
Price.propTypes = { option: P.object.isRequired };
export function Verified() {
  return (
    <span className="hs-verified">
      <CheckCircle weight="fill" />
      已实名
    </span>
  );
}
export function Score({ person }) {
  return (
    <div className="hs-score">
      <b>
        <Star weight="fill" />
        {person.rating}
      </b>
      <span>已服务 {person.sales} 单</span>
    </div>
  );
}
Score.propTypes = { person: P.object };
export function Assurance() {
  return (
    <div className="hs-assure">
      {['实名认证', '明码标价', '售后保障'].map((t) => (
        <span key={t}>
          <ShieldCheck />
          {t}
        </span>
      ))}
    </div>
  );
}
export function Messages() {
  const { profile } = useHome();
  return (
    <Link to={root + '/messages'} aria-label="消息" className={profile.mute ? '' : 'hs-message'}>
      <ChatCircleDots size={25} />
    </Link>
  );
}
export function Search({ value, change, placeholder }) {
  return (
    <label className="hs-search">
      <MagnifyingGlass size={20} />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        placeholder={placeholder}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
Search.propTypes = { value: P.string, change: P.func, placeholder: P.string };
export function Options() {
  const { pathname } = useLocation();
  const { profile, update } = useHome();
  const active = profile.saved.includes(pathname);
  useEffect(() => {
    if (!profile.noHistory && profile.records[0] !== pathname)
      update({ records: [pathname, ...profile.records.filter((p) => p !== pathname)].slice(0, 25) });
  }, [pathname, profile.records, profile.noHistory, update]);
  return (
    <>
      <button
        aria-label={active ? '取消收藏' : '收藏'}
        aria-pressed={active}
        onClick={() =>
          update({ saved: active ? profile.saved.filter((p) => p !== pathname) : [pathname, ...profile.saved] })
        }
      >
        <Heart weight={active ? 'fill' : 'regular'} size={23} />
      </button>
      <button
        aria-label="复制分享链接"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(location.origin + location.pathname);
            toast('链接已复制');
          } catch {
            toast('请从浏览器地址栏复制链接');
          }
        }}
      >
        <Export size={22} />
      </button>
    </>
  );
}
export function Empty({ text = '暂无相关记录' }) {
  return (
    <div className="hs-empty">
      <Pic kind="tools" id={1} />
      <h3>{text}</h3>
      <Link className="hs-btn" to={root + '/services'}>
        浏览服务
      </Link>
    </div>
  );
}
Empty.propTypes = { text: P.string };
export function Tabs({ items, active, choose }) {
  return (
    <div className="hs-tabs">
      {items.map((t) => (
        <button key={t} aria-pressed={active === t} onClick={() => choose(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}
Tabs.propTypes = { items: P.array, active: P.string, choose: P.func };
export function WorkerLine({ person, children, serviceId }) {
  return (
    <div className="hs-line">
      <Pic kind={serviceId == null ? 'worker' : 'service'} id={serviceId ?? person.id} />
      <div>{children}</div>
    </div>
  );
}
WorkerLine.propTypes = { person: P.object, children: P.node, serviceId: P.number };
