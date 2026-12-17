import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { Link, useNavigate } from 'react-router-dom';
import { CaretLeft, CaretRight, Check, Ticket, Storefront, MapPin, X } from '@phosphor-icons/react';
import { root, useCity, scope, end, date, clock, status } from './model';

export function Header({ title, home = false, action }) {
  const go = useNavigate();
  return (
    <header className="cc-header">
      {!home && (
        <button
          className="cc-back"
          aria-label="返回"
          onClick={() => (window.history.state?.idx > 0 ? go(-1) : go(root, { replace: true }))}
        >
          <CaretLeft size={24} />
        </button>
      )}
      <h1>{title}</h1>
      {action}
    </header>
  );
}
Header.propTypes = { title: P.string.isRequired, home: P.bool, action: P.node };

export function Banner({ children, mode = 'center' }) {
  const home = mode === 'center';
  return (
    <div className={'cc-hero cc-' + mode}>
      <Header
        home={home}
        title={home ? '消费券' : mode === 'wallet' ? '我的券包' : '活动规则'}
        action={
          mode !== 'rules' && (
            <Link to={home ? root + '/wallet' : root}>
              <Ticket />
              {home ? '我的券包' : '领券中心'}
            </Link>
          )
        }
      />
      {children}
    </div>
  );
}
Banner.propTypes = { children: P.node, mode: P.string };

export function Card({ offer: o, ticket: t, action, remaining, footer, shop }) {
  const { now, shops } = useCity();
  const state = t && status(t, now);
  const merchant = shops[t?.shop];
  const taken = remaining == null ? null : Math.max(0, o.quota - remaining);
  const history = state && state !== '待使用';
  const subtitle = !t
    ? scope(o)
    : t.usedAt
      ? date(t.usedAt).slice(5) + ' ' + clock(t.usedAt) + ' 使用'
      : history
        ? end(t.expiresAt) + ' 到期'
        : '有效期至 ' + end(t.expiresAt);
  const detail = t && !t.sample ? root + '/ticket/' + t.id : root + '/merchants?kind=' + o.id;
  return (
    <article className="cc-card" data-kind={o.category}>
      {footer && (
        <svg className="cc-foil" viewBox="0 0 360 154" preserveAspectRatio="none" aria-hidden="true">
          <path fill="var(--ticket-bg)" fillRule="evenodd" strokeWidth=".8"
            d="M-2 -2H362V156H-2Z M12 1H110a10 10 0 0 0 20 0H348Q349 11 359 12V142Q349 143 348 153H130a10 10 0 0 0-20 0H12Q11 143 1 142V12Q11 11 12 1Z"/>
          <path fill="none" strokeWidth=".5" opacity=".85"
            d="M15 4H107a13.5 13.5 0 0 0 26 0H345Q347 13 356 15V139Q347 141 345 150H133a13.5 13.5 0 0 0-26 0H15Q13 141 4 139V15Q13 13 15 4Z"/>
          <path d="M120 16V119" strokeDasharray="3 3" strokeWidth=".7"/>
        </svg>
      )}
      <div className="cc-row">
        <Link className="cc-face" to={detail}>
          <strong>
            <span>¥</span>
            {o.value}
          </strong>
          <span>满{o.minimum}可用</span>
        </Link>
        <Link className="cc-copy" to={detail}>
          <h3>{o.category}消费券</h3>
          <span>{subtitle}</span>
          {taken != null && (
            <>
              <progress max={o.quota} value={taken} aria-label={'已抢' + taken + '张'} />
              {taken ? <small>已抢 <b>{Math.floor(taken * 100 / o.quota) || '<1'}%</b></small>
                : <small>限量 <b>{o.quota}</b> 张</small>}
            </>
          )}
        </Link>
        {history ? (
          <Link
            to={t.usedAt && !t.sample ? root + '/result/' + t.id : detail}
            className={'cc-stamp' + (t.usedAt ? '' : ' faded')}
          >
            <span>{state}</span>
          </Link>
        ) : (
          action ||
          (t && (
            <Link className="cc-btn" to={root + '/code/' + t.id + (shop != null ? '?shop=' + shop : '')}>
              去使用
            </Link>
          ))
        )}
      </div>
      {footer && (
        <Link
          className="cc-foot"
          to={merchant ? root + '/store/' + merchant.id : root + '/merchants?kind=' + o.id}
        >
          {merchant ? (
            <>
              <Storefront />
              {merchant.name}
            </>
          ) : (
            <><MapPin weight="fill" />适用商户</>
          )}
          <CaretRight />
        </Link>
      )}
    </article>
  );
}
Card.propTypes = {
  offer: P.object.isRequired,
  ticket: P.object,
  action: P.node,
  remaining: P.number,
  footer: P.bool,
  shop: P.number,
};

export function ShopLink({ kind }) {
  return (
    <Link className="cc-link" to={root + '/merchants' + (kind != null ? '?kind=' + kind : '')}>
      <MapPin />
      查看适用商户
      <CaretRight />
    </Link>
  );
}
ShopLink.propTypes = { kind: P.number };

export function Empty({ text }) {
  return (
    <div className="cc-empty">
      <Ticket size={40} />
      <p>{text}</p>
    </div>
  );
}
Empty.propTypes = { text: P.string.isRequired };

export function OptionSheet({ title, options, value, onSelect, onClose }) {
  const picker = useRef(null);
  const list = useRef(null);
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((item) => item.id === value)));
  useEffect(() => {
    picker.current.showModal();
    list.current.focus();
  }, []);
  useEffect(() => {
    list.current.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  function closeSheet() {
    picker.current.close();
    onClose();
  }
  function choose(id) {
    closeSheet();
    onSelect(id);
  }
  function handleKey(e) {
    const count = options.length;
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'Home') setActive(0);
      else if (e.key === 'End') setActive(count - 1);
      else setActive((active + (e.key === 'ArrowDown' ? 1 : -1) + count) % count);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(options[active].id);
    }
  }

  return (
    <dialog
      ref={picker}
      className="cc-shop-sheet"
      aria-labelledby="cc-picker-title"
      onCancel={(e) => {
        e.preventDefault();
        closeSheet();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSheet();
      }}
    >
      <div>
        <h2>
          <span id="cc-picker-title">{title}</span>
          <button type="button" aria-label="关闭" onClick={closeSheet}>
            <X />
          </button>
        </h2>
        <ul
          ref={list}
          className="cc-options"
          role="listbox"
          tabIndex={0}
          aria-labelledby="cc-picker-title"
          aria-activedescendant={'cc-shop-option-' + active}
          onKeyDown={handleKey}
        >
          {options.map(({ id, name }, index) => (
            <li
              key={id}
              id={'cc-shop-option-' + index}
              role="option"
              aria-selected={id === value}
              data-active={index === active}
              onClick={() => choose(id)}
            >
              {name}
              {id === value && <Check weight="bold" aria-hidden="true" />}
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
const optionId = P.oneOfType([P.number, P.string]).isRequired;
OptionSheet.propTypes = {
  title: P.string.isRequired,
  options: P.arrayOf(P.shape({ id: optionId, name: P.string.isRequired })).isRequired,
  value: optionId,
  onSelect: P.func.isRequired,
  onClose: P.func.isRequired,
};
