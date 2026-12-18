import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useEffect, useRef } from 'react';
import {
  CourtBasketball,
  Bag,
  Car,
  Shower,
  TShirt,
  CaretLeft,
  CaretRight,
  Check,
  Heart,
  Export,
  Star,
  X,
  ArrowUpRight,
} from '@phosphor-icons/react';
import { src, useSport, share } from './context';
import { venues, clock, money, distanceLabel } from './model';
export function Sheet({ title, children }) {
  const { close } = useSport(),
    ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X size={17} weight="bold" />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
Sheet.propTypes = { title: P.string, children: P.node };
export function Top({ title, children, home = false }) {
  const { back } = useSport();
  return (
    <header className={home ? 'homebar' : ''}>
      {!home && (
        <button aria-label="返回" onClick={back}>
          <CaretLeft size={22} />
        </button>
      )}
      <h2>{title}</h2>
      <div className="line">{children}</div>
    </header>
  );
}
Top.propTypes = { title: P.node, children: P.node, home: P.bool };
export function Tabs({ options, value, set, style = 'tabs', counts }) {
  return (
    <div className={style}>
      {options.map((o, index) => (
        <button key={o} aria-pressed={value === o} onClick={() => set(o)}>
          {o}
          {counts && <span>{counts[index]}</span>}
        </button>
      ))}
    </div>
  );
}
Tabs.propTypes = {
  options: P.arrayOf(P.string),
  value: P.string,
  set: P.func,
  style: P.string,
  counts: P.arrayOf(P.number),
};
export function Foot({ children }) {
  return <footer>{children}</footer>;
}
Foot.propTypes = { children: P.node };
export function CheckBox({ checked, onChange, children }) {
  return (
    <label className="checkline">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{checked && <Check weight="bold" />}</span>
      {children}
    </label>
  );
}
CheckBox.propTypes = { children: P.node, checked: P.bool, onChange: P.func };
export function Faces({ count = 3 }) {
  return (
    <span className="faces">
      {Array.from({ length: Math.min(count, 6) }, (_, i) => (
        <AppImage src={src('a' + i)} key={i} alt="" />
      ))}
    </span>
  );
}
Faces.propTypes = { count: P.number };
const facilityIcons = { 室内球场: CourtBasketball, 储物柜: Bag, 停车场: Car, 更衣室: TShirt, 淋浴间: Shower };

export function Facilities({ value }) {
  return (
    <div className="facilities">
      {value.split(' ').map((name) => {
        const Icon = facilityIcons[name];
        return (
          <span key={name}>
            {Icon && <Icon size={19} weight="duotone" />}
            {name}
          </span>
        );
      })}
    </div>
  );
}
Facilities.propTypes = { value: P.string.isRequired };

export function Favorite({ item, label }) {
  const { state, save } = useSport(),
    fav = state.fav.includes(item.id);
  return (
    <button
      className={label ? 'tool' : undefined}
      aria-label="收藏"
      aria-pressed={fav}
      onClick={() => save({ fav: fav ? state.fav.filter((id) => id !== item.id) : [item.id, ...state.fav] })}
    >
      <Heart size={20} weight={fav ? 'fill' : 'regular'} />
      {label && '收藏'}
    </button>
  );
}
Favorite.propTypes = { item: P.object.isRequired, label: P.bool };
export function Hero({ item, tag, sub }) {
  return (
    <div className="hero" data-kind={item.id[0]}>
      <AppImage src={src(item.id === 't0' ? 'coach' : item.cover || item.photo)} alt="" />
      <Top>
        <Favorite item={item} />
        <button aria-label="分享" onClick={() => share('info/' + item.id)}>
          <Export size={20} />
        </button>
      </Top>
      <div>
        <mark>{tag}</mark>
        <h1>{item.name}</h1>
        {sub}
      </div>
    </div>
  );
}
Hero.propTypes = { item: P.object, tag: P.string, sub: P.node };
export function Promo({ photo, tag, title, sub, onClick }) {
  if (photo?.endsWith('-poster'))
    return (
      <button className="poster" onClick={onClick}>
        <AppImage src={src(photo)} alt={tag + '，' + title + '，' + sub} />
      </button>
    );
  return (
    <button className="promo" data-photo={photo} onClick={onClick}>
      <AppImage src={src(photo)} alt="" />
      <div>
        <mark>{tag}</mark>
        <h1>{title}</h1>
        {sub}
      </div>
      <span>
        <ArrowUpRight size={24} weight="bold" />
      </span>
    </button>
  );
}
Promo.propTypes = { photo: P.string, tag: P.string, title: P.string, sub: P.node, onClick: P.func };
export function Strip({ title, sub, onClick, action, green }) {
  return (
    <button className={'strip spread' + (green ? ' mint' : '')} onClick={onClick}>
      <div>
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </div>
      {action ? <b>{action}</b> : <CaretRight size={17} weight="bold" />}
    </button>
  );
}
Strip.propTypes = { title: P.node, sub: P.node, onClick: P.func, action: P.node, green: P.bool };
export function Result({ title, sub, children }) {
  return (
    <>
      <div className="result">
        <Check size={40} weight="bold" />
        <h1>{title}</h1>
        {sub && <small>{sub}</small>}
      </div>
      {children}
    </>
  );
}
Result.propTypes = { title: P.string, sub: P.node, children: P.node };
export function Price({ value, unit }) {
  return (
    <span className="dc-price">
      ¥<b>{money(value)}</b>
      {unit}
    </span>
  );
}
Price.propTypes = { value: P.number.isRequired, unit: P.string };

export function Card({ x, compact = false, onClick, action, sub }) {
  const { go, state, view } = useSport();
  const k = x.id[0],
    g = k === 'g',
    v = k === 'v',
    t = k === 't',
    e = k === 'e',
    l = k === 'l',
    c = k === 'c';
  const joined = g && state.orders.some((o) => o.item === x.id && o.status !== '售后');
  const count = x.count + (joined ? 1 : 0);
  const badge = g
    ? joined
      ? '已加入'
      : count >= x.max
        ? '已满'
        : !x.price
          ? '免费'
          : x.level === '新手友好'
            ? x.level
            : '缺' + (x.max - count) + '人'
    : v
      ? x.id === 'v3'
        ? '可购票'
        : '有空场'
      : t
        ? '已认证'
        : null;
  const caption = {
    v: x.text,
    t: x.sport + ' · ' + x.text,
    g:
      (x.day === 18 ? '今天' : x.day === 19 ? '明天' : '12月' + x.day + '日') +
      ' ' +
      clock(x.hour) +
      ' · ' +
      venues[x.v]?.name,
    e: x.date + ' · ' + venues[x.v]?.name,
    c: x.total + ' 人 · ' + x.sport,
    l: x.teacher + ' · ' + x.steps?.length + ' 节课',
  }[k];
  return (
    <button
      className={'card listing ' + (compact ? 'brief' : 'type-' + k) + (!view ? ' home-item' : '')}
      onClick={onClick || (() => go('info/' + x.id))}
    >
      <AppImage src={src(x.photo)} alt="" />
      <div className="grow">
        <div className="listing-head">
          <strong>{x.name}</strong>
          {!compact && badge && (view || !v) && (
            <em className={g && badge.startsWith('缺') ? '' : 'green'}>{badge}</em>
          )}
        </div>
        {!compact && v && (
          <small>
            <Star color="#ffa620" weight="fill" /> <b>{x.score}</b> · {distanceLabel(x.distance)}{' '}
            {view ? ' · 今日可约' : <em className="green">{badge}</em>}
          </small>
        )}
        {(view || !v) && <small>{sub || caption}</small>}
        {!compact && t && (
          <small>
            <Star color="#ffa620" weight="fill" /> <b>{x.score}</b> · 已授课 {x.total} 节
          </small>
        )}
        {!compact && (
          <div className="spread end">
            {g ? (
              <div className="line">
                <Faces count={Math.min(3, count)} />
                <small>
                  {count}/{x.max}人
                </small>
              </div>
            ) : c ? (
              <>
                <em className="green">本周 {x.id === 'c0' ? 3 : 2} 场</em>
                <small>{state.joined.includes(x.id) ? '已加入' : '开放加入'}</small>
              </>
            ) : e ? (
              <small>报名中</small>
            ) : l ? (
              <small>已学 {state.progress[x.id]?.length || 0} 节</small>
            ) : (
              <Price value={x.price} unit={t ? '/节' : x.sport === '游泳' ? '/次' : '/小时起'} />
            )}
            {c || l ? null : e ? (
              x.price ? (
                <Price value={x.price} unit="/人" />
              ) : (
                <b className="accent">免费</b>
              )
            ) : (
              <span className="mini">
                {action ||
                  (g ? (joined || x.host ? '查看' : '加入') : v ? (x.id === 'v3' ? '购票' : '预订') : '预约')}
              </span>
            )}
          </div>
        )}
      </div>
      {!compact && (c || l) && <CaretRight className="listing-arrow" />}
      {compact && (action || <CaretRight />)}
    </button>
  );
}
Card.propTypes = { x: P.object, compact: P.bool, onClick: P.func, action: P.node, sub: P.node };
