import AppImage from '../../shared/components/AppImage';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowClockwise, CaretDown, CaretRight, Info, Storefront, X } from '@phosphor-icons/react';
import QRCode from 'qrcode';
import { clock, date, end, money, root, scope, status, toast, useCity } from './model';
import { Header, OptionSheet, ShopLink } from './Shared';

function useTicket() {
  const { id } = useParams();
  const { tickets, offers, shops, now } = useCity();
  const t = tickets.find((t) => t.id === id);
  return { t, o: offers[t?.kind], s: shops[t?.shop], state: t && status(t, now) };
}

export function Detail() {
  const { t, o, state } = useTicket();
  if (!t) return <Navigate to={root + '/wallet'} replace />;
  const merchants = root + '/merchants?kind=' + t.kind;
  return (
    <div className="cc-detail">
      <Header title="消费券详情" />
      <section className="cc-big">
        <div className="cc-value">
          <span className="cc-state" data-state={state}>
            {state}
          </span>
          <h2>{o.category}消费券</h2>
          <strong>
            <span>¥</span>
            {o.value}
          </strong>
          <h3>满{o.minimum}元可用</h3>
          <p>有效期至 {end(t.expiresAt)} 23:59</p>
        </div>
        <div className="cc-stub">
          <Link to={merchants}>
            <b>适用范围</b>
            {scope(o)}
            <CaretRight />
          </Link>
          <div>
            <b>使用方式</b>到店出示券码
          </div>
        </div>
      </section>
      <section className="cc-paper">
        <h3>使用须知</h3>
        <ol>
          <li>
            单笔消费满{o.minimum}元可抵扣{o.value}元。
          </li>
          <li>每笔订单限用一张，不可叠加。</li>
          <li>请在有效期内使用，逾期失效。</li>
        </ol>
        <Link to={root + '/rules'}>
          查看活动规则
          <CaretRight />
        </Link>
      </section>
      <footer className="cc-bar">
        <Link className="cc-btn cc-outline" to={merchants}>
          适用商户
        </Link>
        {state === '待使用' ? (
          <Link className="cc-btn" to={root + '/code/' + t.id}>
            出示券码
          </Link>
        ) : (
          <Link className="cc-btn" to={t.usedAt ? root + '/result/' + t.id : root}>
            {t.usedAt ? '查看使用记录' : '去领新券'}
          </Link>
        )}
      </footer>
    </div>
  );
}

export function Code() {
  const { t, o, state } = useTicket();
  const { now, shops, save, busy } = useCity();
  const [params] = useSearchParams();
  const eligible = shops.filter((s) => s.kinds.includes(o?.id));
  const [shop, setShop] = useState(
    () => eligible.find((s) => String(s.id) === params.get('shop'))?.id ?? eligible[0]?.id,
  );
  const [pickingShop, setPickingShop] = useState(false);
  const selected = eligible.find((s) => s.id === shop);
  const [price, setPrice] = useState(() => String((o?.minimum || 0) + 18));
  const [qr, setQr] = useState('');
  const [start, setStart] = useState(now);
  const dialog = useRef(null);
  const [invalid, setInvalid] = useState('');
  const seconds = Math.max(0, 60 - Math.floor((now - start) / 1000));
  useEffect(() => {
    if (!seconds) setStart(now);
  }, [seconds, now]);
  useEffect(() => {
    let active = true;
    if (state === '待使用') {
      setQr('');
      QRCode.toDataURL('DEMO:CITY:' + o.id + ':' + start, {
        errorCorrectionLevel: 'H',
        margin: 2,
        width: 480,
      })
        .then((src) => {
          if (active) setQr(src);
        })
        .catch(() => {
          if (active) toast('生成失败，请点击刷新');
        });
    }
    return () => {
      active = false;
    };
  }, [o?.id, start, state]);
  if (!t) return <Navigate to={root + '/wallet'} replace />;
  if (t.usedAt) return <Navigate to={root + '/result/' + t.id} replace />;
  if (state !== '待使用') return <Navigate to={root + '/ticket/' + t.id} replace />;
  async function redeem(e) {
    e.preventDefault();
    const amount = Math.round(Number(price) * 100);
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(price) || amount < o.minimum * 100) {
      setInvalid('消费金额需满' + o.minimum + '元，最多保留两位小数');
      return;
    }
    dialog.current.close();
    await save('/' + t.id + '/simulate', { shop, amount });
  }
  return (
    <div className="cc-code">
      <Header title="出示券码" />
      <section className="cc-big">
        <div className="cc-value">
          <h2>{o.category}消费券</h2>
          <strong>
            <span>¥</span>
            {o.value}
          </strong>
          <h3>满{o.minimum}元可用</h3>
        </div>
        <div className="cc-stub">
          <div className="cc-qr">
            {qr && (
              <>
                <AppImage src={qr} alt="示意券码" />
                <b>券</b>
              </>
            )}
          </div>
          <p>示意券码 · 仅供展示</p>
          <button className="cc-refresh" onClick={() => setStart(now)}>
            <ArrowClockwise />
            {seconds}秒后自动刷新
          </button>
          <p className="cc-tip">请向收银员出示，请勿转发</p>
          <small>有效期至 {end(t.expiresAt)} 23:59</small>
        </div>
      </section>
      <ShopLink kind={o.id} />
      <button className="cc-sim" disabled={busy} onClick={() => dialog.current.showModal()}>
        模拟核销
      </button>
      <dialog ref={dialog} className="cc-dialog" aria-label="模拟核销">
        <form onSubmit={redeem}>
          <h2>
            模拟核销
            <button type="button" aria-label="关闭" onClick={() => dialog.current.close()}>
              <X />
            </button>
          </h2>
          <label id="cc-shop-label" htmlFor="cc-shop-picker">适用商户</label>
          <div className="cc-field">
            <Storefront aria-hidden="true" />
            <button
              id="cc-shop-picker"
              type="button"
              aria-haspopup="dialog"
              aria-labelledby="cc-shop-label cc-shop-picker"
              disabled={!eligible.length}
              onClick={() => setPickingShop(true)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  setPickingShop(true);
                }
              }}
            >
              {selected?.name}
            </button>
            <CaretDown aria-hidden="true" />
          </div>
          <label>
            消费金额（元）
            <span className="cc-field">
              <span aria-hidden="true">¥</span>
              <input
                value={price}
                inputMode="decimal"
                maxLength={9}
                aria-invalid={!!invalid}
                aria-describedby={invalid ? 'cc-price-error' : undefined}
                onChange={(e) => {
                  setInvalid('');
                  setPrice(e.target.value);
                }}
              />
            </span>
          </label>
          {invalid && <p id="cc-price-error" role="alert">{invalid}</p>}
          <p>
            满{o.minimum}减{o.value}，确认后此券将标为已使用。仅供体验，不产生实际扣款。
          </p>
          <button disabled={busy} className="cc-btn">
            确认模拟核销
          </button>
        </form>
      </dialog>
      {pickingShop && (
        <OptionSheet
          title="选择适用商户"
          options={eligible}
          value={shop}
          onSelect={setShop}
          onClose={() => setPickingShop(false)}
        />
      )}
    </div>
  );
}

export function Result() {
  const { t, o, s } = useTicket();
  if (!t?.usedAt || !s) return <Navigate to={root + '/wallet'} replace />;
  return (
    <div className="cc-result">
      <Header title="使用成功" />
      <div className="cc-icon medal" />
      <h2>核销成功</h2>
      <p className="cc-discount">本次已优惠</p>
      <strong>
        <span>¥</span>
        {o.value}.00
      </strong>
      <section className="cc-paper">
        <h3>{s.name}</h3>
        <p>
          消费金额<span>{money(t.amount)}</span>
        </p>
        <p>
          {o.category}消费券<span>−{money(o.value * 100)}</span>
        </p>
        <b>
          优惠后应付<span>{money(t.amount - o.value * 100)}</span>
        </b>
        <p>
          使用时间
          <span>
            {date(t.usedAt)} {clock(t.usedAt)}
          </span>
        </p>
      </section>
      <p className="cc-tip">
        <Info />
        本次为模拟核销，未发生真实扣款
      </p>
      <Link className="cc-btn cc-wide" to={root} replace>
        完成
      </Link>
      <Link className="cc-link" to={root + '/wallet?tab=已使用'} replace>
        查看使用记录
        <CaretRight />
      </Link>
    </div>
  );
}
