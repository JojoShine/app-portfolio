import AppImage from '../../shared/components/AppImage';
import { useLayoutEffect, useRef, useState } from 'react';
import P from 'prop-types';
import {
  CaretLeft,
  CaretRight,
  Check,
  X,
  CalendarBlank,
  Clock,
  MapPin,
  User,
  CaretDown,
} from '@phosphor-icons/react';
import { useDance, art } from './context';
import { dateText, time, range, coaches, rooms, picture, title, today, pad, weekday, add, days } from './model';

export function StudioMark() {
  return (
    <svg className="ad-mark" viewBox="0 0 56 30" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8 1h23l-2 6L12 22h13l-2 7H0l2-6L19 8H6Zm25 0h15q10 0 7 8-1 4-6 6 5 2 3 7-2 7-11 7H25Zm6 6-1.4 5h6q3 0 3.6-2.5Q48 7 45 7Zm-3.2 11-1.5 5h6.5q3 0 3.7-2.5.8-2.5-2.2-2.5Z"
      />
    </svg>
  );
}
export function Avatar({ src, name }) {
  if (src) return <AppImage className="ad-avatar" src={src} alt="" />;
  return (
    <span className="ad-avatar ad-initial" aria-hidden="true">
      {Array.from(name.trim()).at(-1) || <User />}
    </span>
  );
}
Avatar.propTypes = { src: P.string, name: P.string.isRequired };

export function Heading({ title, action, onClick }) {
  return (
    <div className="ad-between ad-heading">
      <h2>{title}</h2>
      {onClick ? (
        <button className="ad-inline" onClick={onClick}>
          {action}
          <CaretRight weight="bold" />
        </button>
      ) : (
        action
      )}
    </div>
  );
}
Heading.propTypes = { title: P.node, action: P.node, onClick: P.func };

export function Row({ icon: Icon, label, children, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="ad-row" onClick={onClick}>
      {Icon && <Icon />}
      <b className={children != null && typeof label === 'string' ? 'ad-muted' : undefined}>{label}</b>
      <div>{children}</div>
      {onClick && <CaretRight />}
    </Tag>
  );
}
Row.propTypes = { icon: P.elementType, label: P.node, children: P.node, onClick: P.func };

export function Actions({ children }) {
  return <div className="ad-actions">{children}</div>;
}
Actions.propTypes = { children: P.node };

export function Tabs({ list, value, set, mode = '' }) {
  return (
    <div className={'ad-tabs ' + mode}>
      {list.map((name, i) => (
        <button key={name} aria-pressed={i === value} onClick={() => set(i)}>
          {name}
        </button>
      ))}
    </div>
  );
}
Tabs.propTypes = { list: P.array, value: P.number, set: P.func, mode: P.string };

export function Sheet({ title, children, close }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header className="ad-between">
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
Sheet.propTypes = { title: P.node, children: P.node, close: P.func };

export function Picker({ name, items, value, select, close, grid, reset, children }) {
  const [chosen, set] = useState(value);
  return (
    <Sheet title={name} close={close}>
      <div className={grid ? 'ad-grid' : 'ad-options'}>
        {items.map((label, i) => (
          <button key={i} aria-pressed={chosen === i} onClick={() => set(i)}>
            {label}
            {!grid && <span>{i === chosen && <Check weight="bold" />}</span>}
          </button>
        ))}
      </div>
      {children}
      <Actions>
        {reset && (
          <button className="ad-outline" onClick={() => set(0)}>
            重置
          </button>
        )}
        <button
          onClick={() => {
            select(chosen);
            close();
          }}
        >
          确定
        </button>
      </Actions>
    </Sheet>
  );
}
Picker.propTypes = {
  name: P.string,
  items: P.array,
  value: P.number,
  select: P.func,
  close: P.func,
  grid: P.bool,
  reset: P.bool,
  children: P.node,
};

export function Toggle({ label, value, set }) {
  return (
    <button
      role="switch"
      aria-label={label}
      aria-checked={value}
      className="ad-toggle"
      onClick={() => set(!value)}
    />
  );
}
Toggle.propTypes = { label: P.string, value: P.bool, set: P.func };

export function Person({ value, set }) {
  const { data, go } = useDance();
  const [open, show] = useState(false);
  const people = [data.name, ...data.kids.map((k) => k.name)];
  return (
    <>
      <Row label="上课人" icon={User} onClick={() => show(true)}>
        {value}
      </Row>
      {open && (
        <Picker
          name="选择上课人"
          items={people.map((p, i) => (
            <span key={i} className="ad-inline">
              <Avatar src={(i ? data.kids[i - 1] : data).avatar} name={p} />
              {p}（{i ? '孩子' : '本人'}）
            </span>
          ))}
          value={Math.max(0, people.indexOf(value))}
          select={(i) => set(people[i])}
          close={() => show(false)}
        >
          <Row onClick={() => go('child')} label={<span className="ad-red">＋ 添加孩子</span>} />
        </Picker>
      )}
    </>
  );
}
Person.propTypes = { value: P.string, set: P.func };

export function Summary({ item: b, detail = false }) {
  const rent = b.kind === 'rent';
  return (
    <div className="ad-summary">
      <AppImage src={art(picture(b))} alt="" />
      <div>
        <h3>{rent ? rooms[b.room].name : title(b)}</h3>
        {!rent && (
          <p>
            {coaches[b.coach].name} · {b.kind === 'private' ? '一对一' : '团课'} · 60分钟
          </p>
        )}
        <p className="ad-inline">
          <CalendarBlank />
          {dateText(b.date)}
        </p>
        <p className="ad-inline">
          <Clock />
          {range(b)}
        </p>
        {detail && (
          <p className="ad-inline">
            <MapPin />
            {rooms[b.room].name}
          </p>
        )}
      </div>
    </div>
  );
}
Summary.propTypes = { item: P.object, detail: P.bool };

export function Week({ value, set, slots }) {
  const [month, show] = useState('');
  const [temp, pick] = useState(value);
  const start = slots && value <= add(today, 6) ? today : add(value, -((weekday(value) + 6) % 7));
  function shift(n) {
    const next = add(month + '-01', n < 0 ? -1 : 32).slice(0, 7);
    show(next);
    pick(slots && next === today.slice(0, 7) ? today : next + '-01');
  }
  const label = (s) => s.slice(0, 4) + '年' + Number(s.slice(5, 7)) + '月';
  const list = Array.from({ length: 7 }, (_, i) => add(start, i));
  return (
    <>
      <div className="ad-between ad-month">
        <button
          className="ad-inline"
          onClick={() => {
            show(value.slice(0, 7));
            pick(value);
          }}
        >
          {label(value)}
          <CaretDown weight="bold" />
        </button>
        <button onClick={() => set(today)}>今天</button>
      </div>
      <div className="ad-week">
        {list.map((d) => (
          <button key={d} aria-pressed={d === value} onClick={() => set(d)}>
            <span>{days[weekday(d)]}</span>
            <b>
              {d.endsWith('-01') ? Number(d.slice(5, 7)) + '/' : ''}
              {Number(d.slice(8))}
            </b>
          </button>
        ))}
      </div>
      {month && (
        <Sheet title="选择日期" close={() => show('')}>
          <div className="ad-between ad-month">
            <button aria-label="上个月" disabled={slots && month <= today.slice(0, 7)} onClick={() => shift(-1)}>
              <CaretLeft />
            </button>
            {label(month)}
            <button aria-label="下个月" onClick={() => shift(1)}>
              <CaretRight />
            </button>
          </div>
          <div className="ad-week ad-calendar">
            {[...'一二三四五六日'].map((v) => (
              <span key={v}>{v}</span>
            ))}
            {Array.from(
              { length: new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate() },
              (_, i) => {
                const d = month + '-' + pad(i + 1);
                return (
                  <button
                    key={d}
                    disabled={slots && d < today}
                    style={!i ? { gridColumnStart: ((weekday(d) + 6) % 7) + 1 } : undefined}
                    onClick={() => pick(d)}
                    aria-pressed={temp === d}
                  >
                    {i + 1}
                  </button>
                );
              },
            )}
          </div>
          <Actions>
            <button
              className="ad-outline"
              onClick={() => {
                pick(today);
                show(today.slice(0, 7));
              }}
            >
              回到今天
            </button>
            <button
              onClick={() => {
                set(temp);
                show('');
              }}
            >
              确定
            </button>
          </Actions>
        </Sheet>
      )}
    </>
  );
}
Week.propTypes = { value: P.string, set: P.func, slots: P.bool };

export function Stepper({ steps, at }) {
  return (
    <div className="ad-steps">
      {steps.map((s, i) => (
        <div key={s} className={i <= at ? 'on' : ''}>
          <span>{i < at && <Check weight="bold" />}</span>
          {s}
        </div>
      ))}
    </div>
  );
}
Stepper.propTypes = { steps: P.array, at: P.number };

export function CourseTime({ item, dated = false }) {
  return (
    <div className="ad-time">
      <b>{dated ? item.date.slice(5).replace('-', '.') : time(item.hour)}</b>
      <small>{time(item.hour + (dated ? 0 : 1))}</small>
    </div>
  );
}
CourseTime.propTypes = { item: P.object, dated: P.bool };
