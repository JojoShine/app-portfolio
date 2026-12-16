import P from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { CaretLeft, CaretRight, Check, CheckCircle, X, Heart, ImageSquare } from '@phosphor-icons/react';
import { appConfig } from '../../app/config/env';
import { art, useRental } from './context';
import favorite from './assets/favorite.svg';
import historyIcon from './assets/history.svg';
import renew from './assets/renew.svg';
import leave from './assets/leave.svg';
import { addMonths, calendarMonth, dot, futureSlot, short, today, toggle } from './data';

const shortcutIcons = {
  calendar: art('book'),
  paper: art('sign'),
  wallet: art('bill'),
  tools: art('fix'),
  favorite,
  clock: historyIcon,
  renew,
  keys: leave,
};

const profileIcons = {
  favorite: {
    path: 'M12 21S2 15 2 8.5a5.5 5.5 0 0 1 10-3.1 5.5 5.5 0 0 1 10 3.1C22 15 12 21 12 21Z',
    accent: 'M16 6.5a2.5 2.5 0 0 1 2.5 2.5',
  },
  clock: {
    path: 'M3 3v6h6M3.5 9A9.5 9.5 0 1 1 3 15',
    accent: 'M12 7v5l3.5 2',
  },
  calendar: {
    path: 'M5 4h14q2 0 2 2v15q0 1-2 1H5q-2 0-2-2V6q0-2 2-2ZM7 2v4m10-4v4M3 10h18',
    accent: 'M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01',
  },
  paper: {
    path: 'M14 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V8l-6-6v5q0 1 1 1h5',
    accent: 'M9 15l2 2 4-4',
  },
  wallet: {
    path: 'M19 6V4q0-2-2-2H5a2 2 0 0 0 0 4h15q1 0 1 1v12q0 2-2 2H5q-2 0-2-2V4',
    accent: 'M21 11h-4a2.5 2.5 0 0 0 0 5h4Z',
  },
  tools: {
    path: 'M21.8 5.8A6 6 0 0 1 14 13L6 21a2.12 2.12 0 0 1-3-3l8-8a6 6 0 0 1 7.4-7.6L15 6l3 3Z',
    accent: 'M5.5 18.5l6-6',
  },
  renew: {
    path: 'M14 22H5q-2 0-2-2V6q0-2 2-2h14q2 0 2 2v7M7 2v4m10-4v4M3 10h18',
    accent: 'M19 16v6m-3-3h6',
  },
  keys: {
    path: 'M9 3H5q-2 0-2 2v14q0 2 2 2h4',
    accent: 'M15 6l6 6-6 6M9 12h12',
  },
};

export function LineIcon({ path, accent }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
      {accent && <path d={accent} stroke="var(--hot)" strokeWidth="2" />}
    </svg>
  );
}
LineIcon.propTypes = { path: P.string.isRequired, accent: P.string };

export function Shortcut({ to, icon, children }) {
  const { go, view } = useRental();
  const profile = view === 'me';
  return (
    <button className="rt-shortcut" onClick={() => go(to)}>
      {profile ? <LineIcon {...profileIcons[icon]} /> : <img src={shortcutIcons[icon]} alt="" />}
      {children}
    </button>
  );
}
Shortcut.propTypes = {
  to: P.string.isRequired,
  icon: P.oneOf(Object.keys(shortcutIcons)).isRequired,
  children: P.node.isRequired,
};

export function Header({ title, right, back, root = false }) {
  const { prev } = useRental();
  return (
    <header className="rt-head">
      {!root && (
        <button aria-label="返回" onClick={back || prev}>
          <CaretLeft size={23} />
        </button>
      )}
      <h1>{title}</h1>
      <div>{right}</div>
    </header>
  );
}
Header.propTypes = { title: P.node, right: P.node, back: P.func, root: P.bool };
export function Nav() {
  const { view, go, state } = useRental();
  return (
    <nav className="rt-nav">
      {[
        ['', '首页', 'M3 10q0-1 1-2l7-5.5q1-.8 2 0L20 8q1 1 1 2v10q0 2-2 2H5q-2 0-2-2ZM9 22v-9h6v9'],
        ['list', '找房', 'M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2.4 5.6L22 22'],
        ['contracts', '合同', 'M14 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V8l-6-6v5q0 1 1 1h5M8 9h2m-2 4h8m-8 4h8'],
        ['messages', '消息', 'M3.5 17A10 10 0 1 1 7 20.5L2 22ZM8 12h.01M12 12h.01M16 12h.01'],
        ['me', '我的', 'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM4 21a8 8 0 0 1 16 0'],
      ].map(([path, text, shape]) => (
        <button key={path} aria-current={view === path ? 'page' : undefined} onClick={() => go(path, true)}>
          <LineIcon path={shape} />
          {text}
          {path === 'messages' && state.messages.some((x) => !x.read) && <i />}
        </button>
      ))}
    </nav>
  );
}
export function Foot({ children }) {
  return <footer className="rt-foot">{children}</footer>;
}
Foot.propTypes = { children: P.node };
export function Sheet({ modal, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="rt-sheet"
      ref={ref}
      aria-label={modal.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (e.clientY < box.top || e.clientX < box.left || e.clientX > box.right) close();
      }}
    >
      <header>
        <h2>{modal.title}</h2>
        <button aria-label="关闭" onClick={close}>
          <X size={21} />
        </button>
      </header>
      {modal.body}
    </dialog>
  );
}
Sheet.propTypes = { modal: P.object, close: P.func };
export function Tabs({ items, value, onChange, extra }) {
  return (
    <div className="rt-tabs">
      {items.map((item) => (
        <button key={item} aria-pressed={value === item} onClick={() => onChange(item)}>
          {item}
        </button>
      ))}
      {extra}
    </div>
  );
}
Tabs.propTypes = { items: P.array, value: P.string, onChange: P.func, extra: P.node };
export function Chips({ items, value, onChange, cols = 3 }) {
  return (
    <div className="rt-chips" style={{ '--cols': cols }}>
      {items.map((s, i) => (
        <button
          key={s}
          aria-pressed={Array.isArray(value) ? value.includes(s) : s === value}
          onClick={() => onChange(s, i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
Chips.propTypes = { items: P.array, value: P.oneOfType([P.string, P.array]), onChange: P.func, cols: P.number };
export function Row({ label, children, onClick, large = false }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={'rt-row' + (large ? ' tall' : '')} onClick={onClick}>
      <span>{label}</span>
      <div>{children}</div>
      {onClick && <CaretRight />}
    </Tag>
  );
}
Row.propTypes = { label: P.node, children: P.node, onClick: P.func, large: P.bool };

function DateSheet({ value, min, max, slots, time, onChange, note }) {
  const { close } = useRental();
  const [date, pick] = useState(value < min ? min : value);
  const [month, show] = useState(date.slice(0, 8) + '01');
  const [slot, select] = useState(time);
  const { dates, column } = calendarMonth(month);
  const current = today();
  const available = (d) => d >= min && (!max || d <= max) && (!slots || slots.some((s) => futureSlot(d, s)));
  const selected = dates.includes(date) && available(date);
  const valid = selected && (!slots || futureSlot(date, slot));
  return (
    <div className="rt-calendar">
      <div className="rt-between">
        <button aria-label="上个月" disabled={month <= min} onClick={() => show(addMonths(month, -1))}>
          <CaretLeft />
        </button>
        <b aria-live="polite">
          {month.slice(0, 4)} 年 {Number(month.slice(5, 7))} 月
        </b>
        <button
          aria-label="下个月"
          disabled={max && addMonths(month, 1) > max}
          onClick={() => show(addMonths(month, 1))}
        >
          <CaretRight />
        </button>
      </div>
      <div className="rt-days">
        {[...'一二三四五六日'].map((s) => (
          <span key={s}>{s}</span>
        ))}
        {dates.map((d, i) => (
          <button
            key={d}
            aria-label={d}
            aria-current={d === current ? 'date' : undefined}
            aria-pressed={date === d}
            disabled={!available(d)}
            style={i === 0 ? { gridColumnStart: column } : undefined}
            onClick={() => {
              pick(d);
              if (slots && !futureSlot(d, slot)) select('');
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {slots && (
        <div className="rt-chips">
          {slots.map((s) => (
            <button
              key={s}
              aria-pressed={selected && slot === s}
              disabled={!selected || !futureSlot(date, s)}
              onClick={() => select(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {note && <p>{note}</p>}
      <div className="rt-actions">
        <button className="rt-btn soft" onClick={close}>
          取消
        </button>
        <button
          className="rt-btn"
          disabled={!valid}
          onClick={() => {
            onChange(date, slot);
            close();
          }}
        >
          确定
        </button>
      </div>
    </div>
  );
}
DateSheet.propTypes = {
  value: P.string.isRequired,
  min: P.string.isRequired,
  max: P.string,
  slots: P.arrayOf(P.string),
  time: P.string,
  onChange: P.func.isRequired,
  note: P.string,
};

export function DateField({ label, ...props }) {
  const { open } = useRental();
  return (
    <Row large label={label} onClick={() => open('选择' + label, <DateSheet {...props} />)}>
      {props.slots ? short(props.value) + ' ' + props.time : dot(props.value)}
    </Row>
  );
}
DateField.propTypes = { ...DateSheet.propTypes, label: P.string.isRequired };

export function Panel({ title, right, children }) {
  return (
    <section className="rt-panel">
      {title && (
        <div className="rt-between">
          <h3>{title}</h3>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}
Panel.propTypes = { title: P.node, right: P.node, children: P.node };
export function Hint({ icon, title, children, big = false }) {
  return (
    <section className={big ? 'rt-result' : 'rt-hint'}>
      <img alt="" src={art(icon)} />
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </section>
  );
}
Hint.propTypes = { icon: P.string, title: P.string, children: P.node, big: P.bool };
export function Empty({ children }) {
  return <p className="rt-empty">{children}</p>;
}
Empty.propTypes = { children: P.node };
export function Photo({ home, index = 0 }) {
  const [fail, setFail] = useState(false);
  const url = appConfig.apiBaseUrl + '/rental/assets/room-' + home.id + (index + 1);
  useEffect(() => setFail(false), [url]);
  return fail ? (
    <span className="rt-photo-error">
      <ImageSquare />
      暂无图片
    </span>
  ) : (
    <img className="rt-photo" alt={home.name + home.album[index]} src={url} onError={() => setFail(true)} />
  );
}
Photo.propTypes = { home: P.object, index: P.number };
export function HeartButton({ home }) {
  const { state, save } = useRental();
  const liked = state.favorites.includes(home.id);
  return (
    <button
      className="rt-heart"
      aria-label={(liked ? '取消收藏' : '收藏') + home.name}
      aria-pressed={liked}
      onClick={() => save({ favorites: toggle(state.favorites, home.id) })}
    >
      <Heart weight={liked ? 'fill' : 'regular'} />
    </button>
  );
}
HeartButton.propTypes = { home: P.object };
export function Listing({ home, compact = false, manage = false }) {
  const { go, save, state } = useRental();
  return (
    <article className={'rt-listing' + (compact ? ' compact' : '')}>
      <button className="rt-open" onClick={() => go('detail/' + home.id)}>
        <Photo home={home} />
        <div>
          <h3>
            {!compact && home.type + ' · '}
            {home.name}
          </h3>
          <p>
            {compact && home.type + ' · '}
            {home.layout} · {home.area}㎡ · {home.face}
          </p>
          {compact ? (
            <p>海安市 · {home.district}</p>
          ) : (
            <>
              <div className="rt-tags">
                {home.tags.slice(0, 2).map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className="rt-price">
                <b>
                  ¥<strong>{home.rent}</strong>
                </b>
                /月
              </div>
            </>
          )}
        </div>
      </button>
      {!compact &&
        (manage ? (
          <button
            className="rt-heart"
            aria-label={'移除' + home.name}
            onClick={() => save({ favorites: state.favorites.filter((id) => id !== home.id) })}
          >
            <X />
          </button>
        ) : (
          <HeartButton home={home} />
        ))}
    </article>
  );
}
Listing.propTypes = { home: P.object, compact: P.bool, manage: P.bool };
export function Agreement({ checked, set, children }) {
  return (
    <div className="rt-agree">
      <button role="checkbox" aria-label="阅读并同意" aria-checked={checked} onClick={() => set(!checked)}>
        {checked ? <CheckCircle weight="fill" /> : <span />}
      </button>
      {children}
    </div>
  );
}
Agreement.propTypes = { checked: P.bool, set: P.func, children: P.node };
export function Choice({ items, value, choose, disabled }) {
  const { close } = useRental();
  return items.map((item) => (
    <button
      key={item}
      className="rt-option"
      disabled={disabled?.(item)}
      aria-pressed={item === value}
      onClick={() => {
        close();
        choose(item);
      }}
    >
      {item}
      {item === value && <Check />}
    </button>
  ));
}
Choice.propTypes = { items: P.array, value: P.string, choose: P.func, disabled: P.func };
