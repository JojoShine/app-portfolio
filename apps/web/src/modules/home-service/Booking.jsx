import { useState } from 'react';
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  Alarm,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Circle,
  CreditCard,
  ClipboardText,
  ChatCircleDots,
  Clock,
  User,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  WechatLogo,
} from '@phosphor-icons/react';
import {
  amount,
  date,
  duration,
  info,
  local,
  minute,
  money,
  pick,
  root,
  slots,
  time,
  today,
  timer,
  toast,
  used,
  useHome,
  week,
  when,
} from './model';
import { Empty, Header, Pic, Price, WorkerLine } from './UI';

export function Schedule() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const ctx = useHome();
  const { services, workers, days, selected, setDay, go, setDraft, draft } = ctx;
  const w = workers[id],
    s = services[params.get('s')];
  const { state } = useLocation();
  const [offset, shift] = useState(days.indexOf(selected) >= 7 ? 7 : 0);
  const [option, choose] = useState(state?.option || 0);
  const [start, setStart] = useState(state?.time);
  if (!w || !s || !w.groups.includes(s.category)) return <Navigate to={root} replace />;
  const pack = s.options[option];
  const times = slots(ctx, w.id, selected, pack.minutes);
  const t = times.find((x) => x.t === start && x.available)?.t ?? times.find((x) => x.available)?.t;
  const dt = local(selected);
  function proceed() {
    const previous = state?.edit && draft?.serviceId === s.id && draft?.workerId === w.id ? draft : null;
    setDraft({
      serviceId: s.id,
      workerId: w.id,
      startsAt: t,
      option,
      quantity: previous?.quantity || 1,
      remark: previous?.remark || '',
      coupon: previous?.coupon,
      agree: false,
    });
    go('/confirm', { replace: !!state?.edit });
  }
  return (
    <>
      <Header title="预约时间" />
      <section className="hs-card">
        <WorkerLine person={w}>
          <h2>{w.name}</h2>
          {s.name}
          <div>
            <Price option={pack} />
          </div>
        </WorkerLine>
      </section>
      <section className="hs-card hs-calendar">
        <div className="hs-row">
          <button
            disabled={!offset}
            aria-label="上一周"
            onClick={() => {
              shift(0);
              setDay(days[0]);
            }}
          >
            <CaretLeft />
          </button>
          <h3>
            {dt.getUTCFullYear()}年{dt.getUTCMonth() + 1}月
          </h3>
          <button
            disabled={!!offset}
            aria-label="下一周"
            onClick={() => {
              shift(7);
              setDay(days[7]);
            }}
          >
            <CaretRight />
          </button>
        </div>
        <div>
          {days.slice(offset, offset + 7).map((d) => (
            <button key={d} aria-pressed={d === selected} onClick={() => setDay(d)}>
              {week(d)}
              <b>{local(d).getUTCDate()}</b>
            </button>
          ))}
        </div>
      </section>
      <section className="hs-card">
        <div className="hs-row">
          <h2>选择上门时间</h2>
          <small className="hs-legend">不可约</small>
        </div>
        <div className="hs-grid four hs-times">
          {times.map((x) => (
            <button
              className="hs-choice"
              disabled={!x.available}
              aria-label={time(x.t) + (x.available ? '' : x.t <= ctx.now ? ' 已过' : ' 不可约')}
              key={x.t}
              aria-pressed={x.t === t}
              onClick={() => setStart(x.t)}
            >
              {time(x.t)}
            </button>
          ))}
        </div>
        {!t && <p>当天暂无可约时段，请更换日期</p>}
      </section>
      <section className="hs-card">
        <h2>服务时长</h2>
        <div className="hs-packs">
          {s.options.map((v, i) => (
            <button key={i} className="hs-choice" aria-pressed={i === option} onClick={() => choose(i)}>
              {duration(v.minutes)} <b>{money(v.price).slice(0, -3)}</b>
              {option === i ? <CheckCircle weight="fill" /> : <Circle />}
            </button>
          ))}
        </div>
      </section>
      <footer className="hs-fixed">
        <strong className="hs-range">
          {t ? (
            <>
              <small>
                <Clock />
                {date(t)} {week(t)}
              </small>
              {time(t)} – {time(t + pack.minutes * minute)}
            </>
          ) : (
            '请选择时间'
          )}
        </strong>
        <button className="hs-btn" disabled={!t} onClick={proceed}>
          确定
        </button>
      </footer>
    </>
  );
}

export function Checkout() {
  const ctx = useHome();
  const { draft, setDraft, workers, services, coupons, orders, address, save, saving, go, setDay } = ctx;
  if (!draft) return <Navigate to={root} replace />;
  if (draft.submitted) return <Navigate to={root + '/pay/' + draft.submitted} replace />;
  const { serviceId, workerId, option, quantity, startsAt, remark, agree } = draft;
  const s = services[serviceId],
    w = workers[workerId],
    pack = s.options[option];
  const fee = pack.price * quantity;
  const choices = coupons.filter(
    (c) =>
      (!c.code || c.code === ctx.profile.gift) &&
      !used(orders, c.id) &&
      c.minimum <= fee &&
      (c.category === null || c.category === s.category),
  );
  const coupon = draft.coupon === null ? null : choices.find((c) => c.id === draft.coupon) || choices[0];
  const price = money(fee - (coupon?.value || 0));
  const valid = slots(ctx, workerId, today(startsAt), pack.minutes * quantity).some(
    (x) => x.t === startsAt && x.available,
  );
  function edit() {
    setDay(today(startsAt));
    go('/schedule/' + w.id + '?s=' + s.id, { state: { time: startsAt, option, edit: true } });
  }
  async function submit() {
    const o = await save('', {
      serviceId,
      workerId,
      quantity,
      startsAt,
      remark: remark.trim(),
      minutes: pack.minutes,
      coupon: coupon?.id ?? null,
      code: coupon?.code,
      address,
    });
    if (o) setDraft({ submitted: o.id });
  }
  return (
    <>
      <Header title="确认订单" />
      <button className="hs-card hs-line hs-destination" onClick={() => go('/addresses?select=1')}>
        <MapPin weight="fill" className="hs-orange" />
        <div>
          <h3>{address.title}</h3>
          <p>{address.area}</p>
          {address.name} {address.phone}
        </div>
        <CaretRight />
      </button>
      <section className="hs-card">
        <div className="hs-line">
          <Pic id={w.id} />
          <div>
            <h3>{s.name}</h3>
            {w.name} · {duration(pack.minutes)}
          </div>
          <b className="hs-orange">¥{pack.price}</b>
        </div>
        <button className="hs-field" onClick={edit}>
          上门时间
          <span>
            {when(startsAt)}
            <CaretRight />
          </span>
        </button>
        <div className="hs-field">
          服务数量
          <div className="hs-step">
            <button
              aria-label="减少"
              disabled={quantity <= 1}
              onClick={() => setDraft({ ...draft, quantity: quantity - 1 })}
            >
              <Minus />
            </button>
            {quantity}
            <button
              aria-label="增加"
              disabled={quantity >= 3}
              onClick={() => setDraft({ ...draft, quantity: quantity + 1 })}
            >
              <Plus />
            </button>
          </div>
        </div>
        <label className="hs-field">
          订单备注
          <input
            placeholder="请填写特殊要求"
            maxLength={200}
            value={remark}
            onChange={(e) => setDraft({ ...draft, remark: e.target.value })}
          />
        </label>
        {!valid && <p className="hs-tip">该时段无法安排，请调整时间或数量</p>}
      </section>
      <section className="hs-card hs-bill">
        <h2>费用明细</h2>
        <p>
          服务费用<span>{money(fee)}</span>
        </p>
        <button
          className="hs-row"
          onClick={() =>
            pick('选择优惠券', [...choices.map((c) => c.name + ' −¥' + c.value), '不使用优惠券'], (i) =>
              setDraft({ ...draft, coupon: choices[i]?.id ?? null }),
            )
          }
        >
          优惠券
          <span className="hs-orange">
            {coupon ? '−' + money(coupon.value) : '未使用'}
            <CaretRight />
          </span>
        </button>
        <p>
          上门费<span>¥0.00</span>
        </p>
        <p>
          合计<strong>{price}</strong>
        </p>
      </section>
      <div className="hs-agree">
        <label>
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setDraft({ ...draft, agree: e.target.checked })}
          />
          已阅读并同意
        </label>
        <button
          onClick={() =>
            info(
              '上门服务协议',
              '请确认上门时间、地址与服务范围。此为体验订单，不会实际派单或扣款。请使用示例资料。',
            )
          }
        >
          《上门服务协议》
        </button>
      </div>
      <footer className="hs-fixed">
        <b>
          实付 <strong className="hs-orange">{price}</strong>
        </b>
        <button className="hs-btn" disabled={saving || !valid || !agree} onClick={submit}>
          {saving ? '提交中…' : '提交订单'}
        </button>
      </footer>
    </>
  );
}

export function Pay() {
  const { id } = useParams();
  const { orders, now, workers, services, save, saving } = useHome();
  const o = orders.find((v) => v.id === id);
  const [payment, set] = useState('微信支付');
  if (!o) return <Empty />;
  if (o.status !== 'pending')
    return <Navigate to={root + (o.status === 'paid' ? '/success/' : '/order/') + id} replace />;
  const price = money(amount(o));
  return (
    <>
      <Header title="收银台" />
      <div className="hs-center hs-cash">
        <span>
          <Alarm /> 支付剩余时间 <b>{timer(Date.parse(o.expiresAt) - now).slice(3)}</b>
        </span>
        <strong>
          <small>¥</small>
          {price.slice(1)}
        </strong>
        {services[o.serviceId].name} · {workers[o.workerId].name}
      </div>
      <section className="hs-card hs-payment-info">
        <h2>订单信息</h2>
        <p>
          <CalendarBlank />
          服务时间<span>{when(o.start)}</span>
        </p>
        <p>
          <MapPin />
          服务地址<span>{o.details.address.title}</span>
        </p>
        <p>
          <ClipboardText />
          订单编号<span>{o.id.slice(0, 12)}</span>
        </p>
      </section>
      <section className="hs-card">
        <h2>选择支付方式</h2>
        {['微信支付', '支付宝', '银行卡支付'].map((name, i) => (
          <button
            key={name}
            className="hs-field hs-paytype"
            aria-pressed={name === payment}
            onClick={() => set(name)}
          >
            <span>
              <i>{i === 0 ? <WechatLogo weight="fill" /> : i === 1 ? '支' : <CreditCard />}</i>
              {name}
            </span>
            {payment === name ? <CheckCircle weight="fill" /> : <Circle />}
          </button>
        ))}
      </section>
      <p className="hs-center hs-muted">
        <ShieldCheck /> 模拟支付，不会真实扣款
      </p>
      <footer className="hs-fixed">
        <button className="hs-btn" disabled={saving} onClick={() => save('/' + id + '/pay', { payment })}>
          {saving ? '支付中…' : '确认支付 ' + price}
        </button>
      </footer>
    </>
  );
}

export function Success() {
  const { id } = useParams();
  const { orders, workers, services, go } = useHome();
  const o = orders.find((v) => v.id === id);
  if (!o) return <Empty />;
  if (o.status !== 'paid') return <Navigate to={root + '/order/' + id} replace />;
  const w = workers[o.workerId],
    s = services[o.serviceId],
    a = o.details.address;
  function calendar() {
    const stamp = (t) => new Date(t).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const file = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Orange//CN',
      'BEGIN:VEVENT',
      'UID:' + id,
      'DTSTAMP:' + stamp(Date.now()),
      'DTSTART:' + stamp(o.start),
      'DTEND:' + stamp(o.end),
      'SUMMARY:' + s.name + ' · ' + w.name,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const el = document.createElement('a');
    el.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
    el.download = '橙邻到家.ics';
    el.click();
    setTimeout(() => URL.revokeObjectURL(el.href), 1000);
    toast('已生成日历文件');
  }
  return (
    <>
      <Header
        title="预约成功"
        home
        action={
          <button className="hs-orange" onClick={() => go('')}>
            完成
          </button>
        }
      />
      <div className="hs-center hs-success">
        <Pic kind="tools" id={13} />
        <h1>预约成功</h1>已支付 <b className="hs-orange">{money(amount(o))}</b>
      </div>
      <section className="hs-card">
        <div className="hs-line">
          <Pic id={w.id} />
          <div>
            <h2>{w.name}</h2>
            {s.name} · {duration(o.details.minutes * o.quantity)}
          </div>
          <button className="hs-outline" onClick={() => go('/chat/' + w.id + '?order=' + id)}>
            <ChatCircleDots />
            消息
          </button>
        </div>
        <h3 className="hs-flex">
          <CalendarBlank />
          {date(o.start)} {week(o.start)} {time(o.start)}
        </h3>
        <p className="hs-flex">
          <MapPin />
          {a.title}
        </p>
        <p className="hs-flex">
          <User />
          {a.name} {a.phone}
        </p>
      </section>
      <button className="hs-card hs-row hs-add-date" onClick={calendar}>
        <Alarm />
        添加到日历
        <Plus />
      </button>
      <p className="hs-tip">
        <ShieldCheck /> 请保持电话畅通，方便服务人员联系您
      </p>
      <button className="hs-btn wide" onClick={() => go('/order/' + id, { replace: true })}>
        查看订单
      </button>
      <button className="hs-outline wide" onClick={() => go('')}>
        返回首页
      </button>
    </>
  );
}
