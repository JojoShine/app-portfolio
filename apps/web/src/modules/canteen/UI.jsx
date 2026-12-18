import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useRef, useEffect } from 'react';
import {
  Check,
  MagnifyingGlass,
  CaretLeft,
  CaretRight,
  Circle,
  CheckCircle,
  X,
  SpeakerHigh,
  Minus,
  Plus,
  Info,
} from '@phosphor-icons/react';
import { pic, useFood, speak } from './context';
import { dishes, fees, title, names } from './model';
export function Top({ children, right }) {
  const { back, s } = useFood();
  return (
    <header>
      <button aria-label="返回" onClick={back}>
        <CaretLeft size={22} />
      </button>
      <h2>{children}</h2>
      {right ||
        (s.care && s.audio ? (
          <button
            aria-label="朗读本页"
            onClick={() => speak(document.querySelector('.xf main').innerText, s.speed)}
          >
            <SpeakerHigh size={21} />
          </button>
        ) : (
          <span />
        ))}
    </header>
  );
}
Top.propTypes = { children: P.node, right: P.node };
export function Sheet({ sheet }) {
  const { close } = useFood(),
    ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={sheet.center ? 'center' : ''}
      ref={ref}
      aria-label={sheet.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <header>
          <h2>{sheet.title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X size={20} />
          </button>
        </header>
        {sheet.body}
      </section>
    </dialog>
  );
}
Sheet.propTypes = { sheet: P.object.isRequired };
export function SearchField({ placeholder, value, change }) {
  return (
    <label className="xf-search">
      <MagnifyingGlass size={20} />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
SearchField.propTypes = {
  placeholder: P.string.isRequired,
  value: P.string.isRequired,
  change: P.func.isRequired,
};
export function Row({ label, children, onClick, icon: Icon }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="xf-row" onClick={onClick}>
      {Icon && <Icon size={19} className="red" />}
      <span>{label}</span>
      <div>{children}</div>
      {onClick && <CaretRight className="muted" size={15} />}
    </Tag>
  );
}
Row.propTypes = { label: P.node, children: P.node, onClick: P.func, icon: P.elementType };
export function Switch({ label, checked, change }) {
  return (
    <button className="xf-row" role="switch" aria-checked={!!checked} onClick={() => change(!checked)}>
      <span>{label}</span>
      <i />
    </button>
  );
}
Switch.propTypes = { label: P.node, checked: P.bool, change: P.func };
export function Banner({ art = 'meal', tag, children, sub }) {
  return (
    <div className="xf-banner">
      <AppImage src={pic(art)} alt="" />
      <div>
        <b className="red">{tag}</b>
        <h1>{children}</h1>
        <small>{sub}</small>
      </div>
    </div>
  );
}
Banner.propTypes = { art: P.string, tag: P.node, children: P.node, sub: P.node };
export function Note({ children, warm }) {
  return (
    <div className={'xf-note' + (warm ? ' warm' : '')}>
      <Info size={17} />
      <span>{children}</span>
    </div>
  );
}
Note.propTypes = { children: P.node, warm: P.bool };
export function Options({ list, value, change, grid = false }) {
  return (
    <div className={grid ? 'xf-grid' : 'xf-card'}>
      {list.map((a, i) => (
        <button className={grid ? '' : 'xf-row'} key={i} aria-pressed={value === i} onClick={() => change(i)}>
          <span>{a}</span>
          {!grid &&
            (value === i ? (
              <CheckCircle className="red" size={19} weight="fill" />
            ) : (
              <Circle className="muted" size={19} weight="light" />
            ))}
        </button>
      ))}
    </div>
  );
}
Options.propTypes = { list: P.array, value: P.number, change: P.func, grid: P.bool };
export function Count({ value, change, min = 1 }) {
  return (
    <div className="xf-count">
      <button aria-label="减少" disabled={value <= min} onClick={() => change(value - 1)}>
        <Minus weight="bold" />
      </button>
      <output>{value}</output>
      <button aria-label="增加" disabled={value >= 9} onClick={() => change(value + 1)}>
        <Plus weight="bold" />
      </button>
    </div>
  );
}
Count.propTypes = { value: P.number, change: P.func, min: P.number };
export function Steps({ steps, index }) {
  return (
    <div className="xf-steps">
      {steps.map((step, i) => (
        <span key={step} aria-current={index === i ? 'step' : undefined} className={index >= i ? 'red' : ''}>
          <b>{index > i ? <Check size={16} weight="bold" /> : i + 1}</b>
          {step}
        </span>
      ))}
    </div>
  );
}
Steps.propTypes = { steps: P.array, index: P.number };
export function Meal({ order }) {
  const { s } = useFood();
  return (
    <div className="xf-meal">
      <AppImage src={pic(order.items[0])} alt="" />
      <div>
        <strong>
          {s.care && order.set < 0 ? '自选配餐' : title(order)} <span className="meal-qty">× {order.qty}</span>
        </strong>
        <small>
          {names(order)}、白米饭{order.rice === '少饭' ? '（少饭）' : ''}
          {order.extra > 0 ? ' · 加饭 × ' + order.extra : ''}
          {order.soup > 0 ? ' · 加汤 × ' + order.soup : ''}
        </small>
      </div>
    </div>
  );
}
Meal.propTypes = { order: P.object };
export function Bill({ order, children }) {
  const { food, pack, delivery } = fees(order);
  return (
    <section className="xf-card xf-bill">
      <Meal order={order} />
      <Row label="餐品小计">¥{food.toFixed(2)}</Row>
      {pack > 0 && <Row label="打包费">¥{pack.toFixed(2)}</Row>}
      {delivery > 0 && <Row label="配送费">¥{delivery.toFixed(2)}</Row>}
      {children}
      {order.discount > 0 && (
        <Row label={order.discount === 5 ? '高龄优惠' : '长者补贴'}>
          <b className="green">−¥{order.discount}.00</b>
        </Row>
      )}
      <Row label="合计金额">
        <strong className="price">¥{order.total}</strong>
      </Row>
    </section>
  );
}
Bill.propTypes = { order: P.object, children: P.node };
export function DishStrip({ items }) {
  return (
    <div className="xf-strip">
      {items.map((k) => (
        <AppImage key={k} src={pic(k)} alt={dishes[k][0]} />
      ))}
    </div>
  );
}
DishStrip.propTypes = { items: P.array };
