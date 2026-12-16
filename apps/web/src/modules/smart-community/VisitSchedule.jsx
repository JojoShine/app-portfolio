import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { date, formatDate, useCommunity } from './model';

function PickerActions({ label, onConfirm, disabled }) {
  const { close } = useCommunity();
  return (
    <div className="y-flex">
      <button type="button" className="y-outline" onClick={close}>
        取消
      </button>
      <button
        type="button"
        className="y-primary"
        disabled={disabled}
        onClick={() => {
          onConfirm();
          close();
        }}
      >
        {label}
      </button>
    </div>
  );
}
PickerActions.propTypes = { label: P.string, onConfirm: P.func, disabled: P.bool };

export function VisitDatePicker({ value, onConfirm, min = date(), children }) {
  const [selected, setSelected] = useState(value);
  const [page, setPage] = useState(() => new Date(value.slice(0, 7) + '-01T00:00:00'));
  const today = date();
  const year = page.getFullYear();
  const month = page.getMonth();
  const monthKey = formatDate(page).slice(0, 7);
  const count = new Date(year, month + 1, 0).getDate();
  const move = (offset) => setPage(new Date(year, month + offset, 1));
  return (
    <div className="y-visit-sheet">
      <div className="y-between y-month">
        <button type="button" aria-label="上个月" disabled={formatDate(page) <= min} onClick={() => move(-1)}>
          <CaretLeft />
        </button>
        <b aria-live="polite">
          {year}年{month + 1}月
        </b>
        <button type="button" aria-label="下个月" onClick={() => move(1)}>
          <CaretRight />
        </button>
      </div>
      <div className="y-days">
        {[...'一二三四五六日'].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const day = formatDate(new Date(year, month, i + 1));
          return (
            <button
              key={day}
              type="button"
              aria-label={day}
              disabled={day < min}
              aria-pressed={day === selected}
              aria-current={day === today ? 'date' : undefined}
              style={i === 0 ? { gridColumnStart: ((page.getDay() + 6) % 7) + 1 } : undefined}
              onClick={() => setSelected(day)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      {children}
      <PickerActions
        label={children ? '确定' : '确定日期'}
        disabled={selected < min || !selected.startsWith(monthKey)}
        onConfirm={() => onConfirm(selected)}
      />
    </div>
  );
}
VisitDatePicker.propTypes = {
  value: P.string.isRequired,
  onConfirm: P.func.isRequired,
  min: P.string,
  children: P.node,
};

export function RepairTimePicker({ value, onConfirm }) {
  const [slot, setSlot] = useState(value.slot);
  return (
    <VisitDatePicker value={value.day} min={date(1)} onConfirm={(day) => onConfirm({ day, slot })}>
      <div className="y-flex y-time-options y-repair-slots">
        {['09:00–11:00', '14:00–16:00', '16:00–18:00'].map((time) => (
          <button key={time} type="button" aria-pressed={time === slot} onClick={() => setSlot(time)}>
            {time}
          </button>
        ))}
      </div>
    </VisitDatePicker>
  );
}
RepairTimePicker.propTypes = {
  value: P.shape({ day: P.string, slot: P.string }).isRequired,
  onConfirm: P.func.isRequired,
};

function TimeWheel({ unit, value, onChange }) {
  const wheel = useRef(null);
  const count = unit === '时' ? 24 : 60;
  const initial = useRef(Number(value));
  // The wheel has no measurable rows until the parent calls showModal().
  useEffect(() => {
    const list = wheel.current;
    list.scrollTop = initial.current * list.firstChild.offsetHeight;
  }, []);
  function scroll({ currentTarget: list }) {
    const index = Math.round(list.scrollTop / list.firstChild.offsetHeight);
    if (index >= 0 && index < count && index !== Number(value)) onChange(String(index).padStart(2, '0'));
  }
  function navigate(event) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const index = Number(value) + (event.key === 'ArrowDown' ? 1 : -1);
    if (index < 0 || index >= count) return;
    choose(index);
    wheel.current.children[index].focus({ preventScroll: true });
  }
  function choose(index) {
    const list = wheel.current;
    list.scrollTop = index * list.firstChild.offsetHeight;
    onChange(String(index).padStart(2, '0'));
  }
  return (
    <div className="y-time-wheel" ref={wheel} onScroll={scroll}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          tabIndex={i === Number(value) ? 0 : -1}
          onKeyDown={navigate}
          aria-pressed={i === Number(value)}
          onClick={() => choose(i)}
        >
          {String(i).padStart(2, '0')} {unit}
        </button>
      ))}
    </div>
  );
}
TimeWheel.propTypes = { unit: P.string, value: P.string, onChange: P.func };

export function VisitTimePicker({ value, onConfirm }) {
  const [times, setTimes] = useState(value);
  const [active, setActive] = useState(0);
  const valid = times[0] < times[1];
  function changeTime(column, part) {
    setTimes((old) => {
      const next = [...old];
      const parts = next[active].split(':');
      parts[column] = part;
      next[active] = parts.join(':');
      return next;
    });
  }
  return (
    <div className="y-visit-sheet">
      <div className="y-flex y-time-options">
        {['开始时间', '结束时间'].map((label, i) => (
          <button key={label} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
            {label}
            <strong>{times[i]}</strong>
          </button>
        ))}
      </div>
      <div key={active} className="y-flex y-time-wheels">
        {['时', '分'].map((unit, column) => (
          <TimeWheel
            key={unit}
            unit={unit}
            value={times[active].split(':')[column]}
            onChange={(part) => changeTime(column, part)}
          />
        ))}
      </div>
      {!valid && <p role="alert">结束时间须晚于开始时间</p>}
      <PickerActions label="确定时段" disabled={!valid} onConfirm={() => onConfirm(times)} />
    </div>
  );
}
VisitTimePicker.propTypes = { value: P.arrayOf(P.string).isRequired, onConfirm: P.func.isRequired };
