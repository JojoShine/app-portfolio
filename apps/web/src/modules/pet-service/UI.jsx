import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { DatePickerView } from 'antd-mobile';
import { icons } from './icons';
import { usePaw, src, tell, useSwipe } from './context';
import { age, kinds, dayKey, shift, weekday } from './model';

export function Icon({ name, size = 19, fill = false }) {
  return (
    <svg
      className={name === 'star' ? 'rating-star' : undefined}
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={fill || name === 'star' ? 'currentColor' : 'none'}
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function Photo({ id, size, round = false, alt = '' }) {
  return (
    <AppImage
      className={'paw-img' + (round ? ' round' : '') + (size ? ' sized' : '')}
      alt={alt}
      style={size ? { '--photo-size': size + 'px' } : undefined}
      data-image={id}
      src={src(id)}
    />
  );
}
export function Head({ children, right, back }) {
  const { prev } = usePaw();
  return (
    <header className="paw-head">
      <button aria-label="返回" onClick={back || prev}>
        <Icon name="back" size={22} />
      </button>
      <h2>{children}</h2>
      {right}
    </header>
  );
}
export function Bar({ children }) {
  return <footer className="paw-bar">{children}</footer>;
}
export function Money({ amount, unit }) {
  return (
    <span className="paw-price">
      ¥<b>{amount}</b>
      {unit && <small>{unit}</small>}
    </span>
  );
}
export function Line({ label, children, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="paw-line" onClick={onClick}>
      <span>{label}</span>
      <span>
        {children}
        {onClick && <Icon name="next" size={15} />}
      </span>
    </Tag>
  );
}
export function Product({ order, caption, price = true }) {
  const { offer } = order;
  return (
    <div className="row gap paw-product">
      <Photo id={offer.id} size={56} />
      <div className="grow">
        <div className="row wrap between">
          <h3>{offer.title}</h3>
          {price && <Money amount={offer.price} unit={kinds[order.kind].unit} />}
        </div>
        <p className="muted">{caption || offer.store}</p>
      </div>
    </div>
  );
}
export function Pet({ pet, change }) {
  const { choosePet } = usePaw();
  return (
    <button className="paw-pet nature row gap" onClick={change || (() => choosePet())}>
      <Photo id={pet.image} size={52} round />
      <span className="grow">
        <strong>{pet.name}</strong>
        <small>
          {pet.breed} · {age(pet.birth)} · {pet.weight}kg
        </small>
      </span>
      <span className="row">
        切换宠物 <Icon name="swap" size={14} />
      </span>
    </button>
  );
}
export function Steps({ service, complete }) {
  return (
    <div className={'paw-steps ' + service.key}>
      {service.steps.split(' ').map((step) => {
        const [ic, t] = step.split('/');
        return (
          <div key={t}>
            <span>
              <Icon name={ic} size={service.key === 'groom' ? 31 : 21} />
              {complete && (
                <i>
                  <Icon name="tick" size={11} />
                </i>
              )}
            </span>
            {t}
          </div>
        );
      })}
    </div>
  );
}
export function Tabs({ items, value, select }) {
  return (
    <div className="paw-tabs">
      {items.map((t, i) => (
        <button type="button" aria-pressed={value === i} key={t} onClick={() => select(i)}>
          {t}
        </button>
      ))}
    </div>
  );
}
export function Check({ on }) {
  return <span className={'paw-dot' + (on ? ' on' : '')}>{on && <Icon name="tick" size={13} />}</span>;
}
export function Hint({ children }) {
  return (
    <div className="paw-hint row">
      <Icon name="safe" size={17} />
      {children}
    </div>
  );
}
export function Sheet({ title, children, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="paw-sheet"
      ref={ref}
      aria-label={title}
      onCancel={(ev) => {
        // Cancelling a nested date picker must leave the underlying form intact.
        if (ev.target === ref.current) close();
      }}
      onClick={(ev) => {
        if (ev.target === ref.current) close();
      }}
    >
      <header className="paw-sheet-head">
        <h2>{title}</h2>
        <button type="button" className="paw-dismiss" aria-label="关闭" onClick={close}>
          <Icon name="x" size={18} />
        </button>
      </header>
      <div className="paw-sheet-body stack">{children}</div>
    </dialog>
  );
}
const dateUnits = { year: '年', month: '月', day: '日' };

function DateWheel({ value, min, max, done }) {
  const [day, setDay] = useState(value < min ? min : max && value > max ? max : value);
  const end = max || Math.max(Number(value.slice(0, 4)), Number(min.slice(0, 4))) + 10 + '-12-31';
  return (
    <>
      <div className="between paw-day-preview">
        <button type="button" disabled={day <= min} aria-label="前一天" onClick={() => setDay(shift(-1, day))}>
          <Icon name="back" />
        </button>
        <strong aria-live="polite">
          {day.replaceAll('-', '.')} · {weekday(day)}
        </strong>
        <button type="button" disabled={day >= end} aria-label="后一天" onClick={() => setDay(shift(1, day))}>
          <Icon name="next" />
        </button>
      </div>
      <DatePickerView
        className="paw-wheel"
        mouseWheel
        precision="day"
        value={new Date(day + 'T12:00')}
        min={new Date(min + 'T00:00')}
        max={new Date(end + 'T23:59')}
        renderLabel={(unit, n) => n + dateUnits[unit]}
        onChange={(date) => setDay(dayKey(date))}
      />
      <button className="primary" type="button" onClick={() => done(day)}>
        确定
      </button>
    </>
  );
}
DateWheel.propTypes = {
  value: P.string.isRequired,
  min: P.string.isRequired,
  max: P.string,
  done: P.func.isRequired,
};

export function DateField({ label, value, min, max, onChange, name }) {
  const [visible, show] = useState(false);
  const [selected, setSelected] = useState(value);
  const day = onChange ? value : selected;
  return (
    <div className="row gap">
      <span>{label}</span>
      {name && <input type="hidden" name={name} value={day} />}
      <button
        type="button"
        className="grow between paw-date-field"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={visible}
        onClick={() => show(true)}
      >
        {day.replaceAll('-', '.')}
        <Icon name="cal" size={18} />
      </button>
      {visible && (
        <Sheet title={label} close={() => show(false)}>
          <DateWheel
            value={day}
            min={min}
            max={max}
            done={(v) => {
              if (onChange) onChange(v);
              else setSelected(v);
              show(false);
            }}
          />
        </Sheet>
      )}
    </div>
  );
}
DateField.propTypes = {
  label: P.string.isRequired,
  value: P.string.isRequired,
  min: P.string.isRequired,
  max: P.string,
  onChange: P.func,
  name: P.string,
};

export function Edit({ label, value, done, type = 'text', min, max }) {
  const [input, set] = useState(value);
  if (type === 'date') return <DateWheel value={value} min={min} max={max} done={done} />;
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!input.trim()) return tell('请填写' + label);
        done(input.trim());
      }}
    >
      <input
        autoFocus
        required
        type={type}
        aria-label={label}
        value={input}
        maxLength={60}
        onChange={(e) => set(e.target.value)}
      />
      <button className="primary">确定</button>
    </form>
  );
}
export function Gallery({ images }) {
  const [index, set] = useState(0);
  const ref = useRef(null);
  const swipe = useSwipe(images.length, set);
  const move = (dir) => set((i) => (i + dir + images.length) % images.length);
  return (
    <div className="paw-gallery" {...swipe}>
      <button aria-label="查看大图" onClick={() => ref.current.showModal()}>
        <Photo key={images[index]} id={images[index]} alt="服务照片" />
      </button>
      <button className="counter" aria-label="下一张" onClick={() => move(1)}>
        {index + 1} / {images.length}
      </button>
      <dialog
        ref={ref}
        aria-label="照片预览"
        className="paw-lightbox"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1);
          if (e.key === 'ArrowLeft') move(-1);
        }}
      >
        <button className="paw-dismiss" aria-label="关闭预览" onClick={() => ref.current.close()}>
          <Icon name="x" size={20} />
        </button>
        <AppImage key={images[index]} src={src(images[index])} alt="服务照片" />
        <div className="row centered">
          <button aria-label="上一张" onClick={() => move(-1)}>
            <Icon name="back" />
          </button>
          <span aria-live="polite">
            {index + 1} / {images.length}
          </span>
          <button aria-label="下一张" onClick={() => move(1)}>
            <Icon name="next" />
          </button>
        </div>
      </dialog>
    </div>
  );
}
Icon.propTypes = { name: P.string.isRequired, size: P.number, fill: P.bool };
Photo.propTypes = { id: P.string.isRequired, size: P.number, round: P.bool, alt: P.string };
Head.propTypes = { children: P.node, right: P.node, back: P.func };
Bar.propTypes = { children: P.node };
Money.propTypes = { amount: P.number, unit: P.string };
Line.propTypes = { label: P.node, children: P.node, onClick: P.func };
Product.propTypes = { order: P.object.isRequired, caption: P.node, price: P.bool };
Pet.propTypes = { pet: P.object.isRequired, change: P.func };
Steps.propTypes = { service: P.object.isRequired, complete: P.bool };
Tabs.propTypes = { items: P.arrayOf(P.string), value: P.number, select: P.func };
Check.propTypes = { on: P.bool };
Hint.propTypes = { children: P.node };
Sheet.propTypes = { title: P.string, children: P.node, close: P.func };
Edit.propTypes = {
  label: P.string,
  value: P.string,
  done: P.func,
  type: P.string,
  min: P.string,
  max: P.string,
};
Gallery.propTypes = { images: P.arrayOf(P.string) };
