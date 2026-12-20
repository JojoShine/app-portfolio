import P from 'prop-types';
import {
  CaretLeft,
  CaretRight,
  Compass,
  MapTrifold,
  Path,
  User,
  DotsThree,
  Info,
  CheckCircle,
  Circle,
  MagnifyingGlass,
  Minus,
  Plus,
} from '@phosphor-icons/react';
import AppImage from '../../shared/components/AppImage';
import { artworkUrl } from '../../shared/utils/image';
import { useTour } from './context';
import { photo, places } from './model';

export function Pic({ id, cls = '', eager = false }) {
  const key = photo(id);
  const src = artworkUrl(key.startsWith('food-') ? key : 'tour-' + key);
  return <AppImage className={cls} src={src} alt="" loading={eager ? 'eager' : 'lazy'} />;
}
Pic.propTypes = { id: P.string.isRequired, cls: P.string, eager: P.bool };

export function Header({ children, right }) {
  const { go, back, page } = useTour();
  return (
    <header className="ht-head">
      <button aria-label="返回" onClick={back}>
        <CaretLeft />
      </button>
      <h1>{children}</h1>
      {right ||
        (page !== 'more' ? (
          <button aria-label="更多服务" onClick={() => go('more')}>
            <DotsThree weight="bold" />
          </button>
        ) : (
          <span />
        ))}
    </header>
  );
}
Header.propTypes = { children: P.node, right: P.node };

export function Dock() {
  const { page, go } = useTour();
  return (
    <nav className="ht-dock">
      {[
        ['home', '发现', Compass],
        ['map', '地图', MapTrifold],
        ['trip', '行程', Path],
        ['me', '我的', User],
      ].map(([key, label, Icon]) => (
        <button
          key={key}
          aria-current={key === page ? 'page' : undefined}
          onClick={() => (key === page ? window.scrollTo(0, 0) : go(key))}
        >
          <Icon />
          {label}
        </button>
      ))}
    </nav>
  );
}

export function Bar({ main, alt, total }) {
  return (
    <footer className="ht-bar">
      {total != null && (
        <span>
          合计 <strong>¥{total}</strong>
        </span>
      )}
      {alt && (
        <button className="ht-soft" onClick={alt[1]}>
          {alt[0]}
        </button>
      )}
      <button className="ht-primary" disabled={!main[1]} onClick={main[1]}>
        {main[0]}
      </button>
    </footer>
  );
}
Bar.propTypes = { main: P.array.isRequired, alt: P.array, total: P.number };

export function MoreLink({ children, onClick }) {
  return (
    <button className="ht-link" onClick={onClick}>
      {children} <CaretRight aria-hidden="true" />
    </button>
  );
}
MoreLink.propTypes = { children: P.node.isRequired, onClick: P.func.isRequired };

export function Title({ children, link }) {
  return (
    <div className="ht-title">
      <h2>{children}</h2>
      {link && (
        <button onClick={link[1]}>
          {link[0]} <CaretRight />
        </button>
      )}
    </div>
  );
}
Title.propTypes = { children: P.node, link: P.array };

export function Row({ id, title, sub, value, icon, act, selected }) {
  const Tag = act ? 'button' : 'div';
  return (
    <Tag className="ht-row" aria-pressed={selected} onClick={act}>
      {id && <Pic id={id} />}
      {icon && <i>{icon}</i>}
      <span>
        <span>{title || places[id][0]}</span>
        {sub && <small>{sub}</small>}
      </span>
      {value && <span className="ht-val">{value}</span>}
      {selected != null ? (
        selected ? (
          <CheckCircle weight="fill" className="ht-on" />
        ) : (
          <Circle />
        )
      ) : (
        act && <CaretRight className="ht-chevron" />
      )}
    </Tag>
  );
}
Row.propTypes = { id: P.string, title: P.node, sub: P.node, value: P.node, act: P.func, icon: P.node, selected: P.bool };

export function Rows({ items, act }) {
  const { go } = useTour();
  return items.map(id => <Row key={id} id={id} sub={places[id][1]} act={() => (act ? act(id) : go(id))} />);
}
Rows.propTypes = { items: P.array.isRequired, act: P.func };

export function Choices({ items, value, change, box = false }) {
  return (
    <div className={box ? 'ht-boxes' : 'ht-tabs'}>
      {items.map((v, i) => {
        const [label, sub, disabled] = Array.isArray(v) ? v : [v];
        return (
          <button
            key={label}
            disabled={disabled}
            aria-pressed={value === label || value === i}
            onClick={() => change(typeof value === 'number' ? i : label)}
          >
            <span>{label}</span>
            {sub && <small>{sub}</small>}
          </button>
        );
      })}
    </div>
  );
}
Choices.propTypes = { items: P.array.isRequired, value: P.oneOfType([P.string, P.number]), change: P.func, box: P.bool };

export function Hint({ children }) {
  return (
    <div className="ht-hint">
      <Info />
      {children}
    </div>
  );
}
Hint.propTypes = { children: P.node };

export function Feature({ id, pic, title, sub, tag, act, short = false, children }) {
  const { go } = useTour();
  const p = places[id];
  return (
    <button data-photo={photo(pic || id)} className={'ht-feature' + (short ? ' short' : '')} onClick={act || (() => go(id))}>
      <Pic id={pic || id} eager />
      <span>
        {(tag || p?.[3]) && <em>{tag || p[3]}</em>}
        <b>{title || p[0]}</b>
        {sub ?? p?.[2]}
        {children}
      </span>
    </button>
  );
}
Feature.propTypes = {
  id: P.string,
  pic: P.string,
  title: P.string,
  tag: P.string,
  sub: P.node,
  act: P.func,
  short: P.bool,
  children: P.node,
};

export function Grid({ items, act }) {
  const { go } = useTour();
  return (
    <div className="ht-grid">
      {items.map(id => (
        <button key={id} onClick={() => (act ? act(id) : go(id))}>
          <Pic id={id} />
          <b>{places[id][0]}</b>
          <small>{places[id][1]}</small>
        </button>
      ))}
    </div>
  );
}
Grid.propTypes = { items: P.array, act: P.func };

export function Actions({ items }) {
  return (
    <div className="ht-actions">
      {items.map(([icon, label, act]) => (
        <button key={label} onClick={act}>
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}
Actions.propTypes = { items: P.array.isRequired };

export function Counter({ value, change, max = 6 }) {
  return (
    <span className="ht-counter">
      <button aria-label="减少" disabled={value <= 1} onClick={() => change(value - 1)}>
        <Minus />
      </button>
      {value}
      <button aria-label="增加" disabled={value >= max} onClick={() => change(value + 1)}>
        <Plus />
      </button>
    </span>
  );
}
Counter.propTypes = { value: P.number, change: P.func, max: P.number };

export function SearchLink({ label = '搜索景点、小店、活动…' }) {
  const { go } = useTour();
  return (
    <button className="ht-search" onClick={() => go('find')}>
      <MagnifyingGlass />
      {label}
    </button>
  );
}
SearchLink.propTypes = { label: P.string };
