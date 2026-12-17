import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CalendarBlank, CaretDown, CheckCircle, Fan, Snowflake, Storefront, Users, WechatLogo, WifiHigh } from '@phosphor-icons/react';
import { useMahjong } from './context';
import { blockedReason, bookedPeriods, clock, date, dayName, durations, free, HOUR, interval, slots, weekday } from './time';
import { Agreement, DatePicker, Header, Price, RoomCover, RoomLine } from './UI';

export function Booking() {
  const { rooms, busy, now, days, day, setDay } = useMahjong();
  const { id } = useParams();
  const room = rooms.find(r => r.id === Number(id));
  const navigate = useNavigate();
  const { state } = useLocation();
  const [choice, setChoice] = useState(state?.selection || null);
  const [all, showAll] = useState(false);
  if (!room) return <Navigate to="/mahjong" replace/>;
  const times = slots(day, now);
  const periods = bookedPeriods(busy, room.id, day, now);
  const startOf = t => t === 'now' ? now : t;
  const canBook = (t, length) => free(busy, room.id, startOf(t), length);
  const first = times.find(t => canBook(t, durations[0]));
  const time = choice?.day === day ? choice.time : first;
  const hours = choice?.day === day ? choice.hours : (first != null && canBook(first, 4) ? 4 : durations[0]);
  const hasStart = times.includes(time) && canBook(time, durations[0]);
  const valid = hasStart && canBook(time, hours);
  const index = Math.max(times.indexOf(first) - 1, times.indexOf(time) - 7);
  const from = Math.max(0, Math.min(index, times.length - 8));
  const shown = all ? times : times.slice(from, from + 8);
  function selectDate(d) {
    setChoice(null);
    showAll(false);
    setDay(d);
  }
  function selectTime(t) {
    setChoice({ day, time: t, hours: canBook(t, hours) ? hours : durations[0] });
  }
  return <div className="mj-book">
    <Header title="包间预订"/>
    <RoomCover room={room}/>
    <section className="mj-card mj-room-info">
      <div className="mj-row"><h2>{room.name} · {room.type}</h2><Price hourly amount={room.rate}/></div>
      <div className="mj-facilities"><span><Users/>{room.seats}人间</span><span><Snowflake/>{room.feature}</span>
        <span><WifiHigh/>免费WiFi</span><span><Fan/>新风系统</span></div>
    </section>
    <section className="mj-card mj-picker">
      <div className="mj-row"><h3>选择日期</h3><DatePicker onChange={selectDate}><CalendarBlank size={21}/></DatePicker></div>
      <div className="mj-dates">
        {days.map(d => <button key={d} aria-pressed={d === day} onClick={() => selectDate(d)}>
          <span>{dayName(d, now)}</span>{date(d)}
        </button>)}
      </div>
      <div className="mj-row">
        <h3>开始时间</h3>
        {times.length > 8 && <button className="mj-more" aria-expanded={all} onClick={() => showAll(!all)}>
          {all ? '收起时段' : '全部时段'}<CaretDown/></button>}
      </div>
      {periods.length > 0 && <div className="mj-booked">
        <span>已订时段</span>
        <div>{periods.map(period => <span key={period}>{period}</span>)}</div>
      </div>}
      <div className="mj-options mj-starts">
        {shown.map(t => {
          const reason = blockedReason(busy, room.id, startOf(t));
          return <button key={t} disabled={!!reason} aria-pressed={time === t && !reason} onClick={() => selectTime(t)}>
            {t === 'now' ? '立即' : clock(t)}
            {reason && <small>{reason}</small>}
          </button>;
        })}
      </div>
      <h3>预订时长</h3>
      <div className="mj-options">
        {durations.map(n => <button key={n} disabled={!hasStart || !canBook(time, n)} aria-pressed={hours === n && valid}
          onClick={() => setChoice({ time, hours: n, day })}>{n}小时</button>)}
      </div>
    </section>
    <footer className="mj-fixed mj-pay mj-row">
      <div>{valid ? <><p>{interval(startOf(time), startOf(time) + hours * HOUR, now)}</p>合计 <Price amount={room.rate * hours}/></>
        : first == null ? '当天无空闲时段，请改期' : '时段已失效，请重新选择'}</div>
      <button className="mj-btn" disabled={!valid} onClick={() => navigate('/mahjong/confirm', {
        state: { roomId: room.id, startsAt: time, hours, day },
      })}>下一步</button>
    </footer>
  </div>;
}

export function Checkout() {
  const { rooms, stores, now, save, saving, busy, welcome } = useMahjong();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [agree, setAgree] = useState(false);
  const room = rooms.find(r => r.id === state?.roomId);
  if (!room || !durations.includes(state.hours)) return <Navigate to="/mahjong" replace/>;
  const { hours, startsAt } = state;
  const store = stores.find(s => s.id === room.store);
  const discount = welcome?.claimed && !welcome.used ? welcome.amount : 0;
  const amount = room.rate * hours - discount;
  const start = startsAt === 'now' ? now : startsAt;
  const end = start + hours * HOUR;
  const valid = start >= now && free(busy, room.id, start, hours);
  const back = '/mahjong/rooms/' + room.id;
  async function pay() {
    if (!valid) return navigate(back, { replace: true });
    const order = await save('', { roomId: room.id, startsAt, hours, useWelcomeCoupon: discount > 0 });
    if (order) navigate('/mahjong/orders/' + order.id, { replace: true });
  }
  return <div className="mj-checkout">
    <Header title="确认订单" back={back} backState={{ selection: { day: state.day, time: startsAt, hours } }}/>
    <section className="mj-card">
      <h3 className="mj-shop"><Storefront/>{store.name}</h3>
      <RoomLine room={room}/>
      <div className="mj-period">
        <div>{date(start)} {weekday(start)}<strong>{clock(start)}</strong></div>
        <span>{hours}小时</span>
        <div>{date(end)} {weekday(end)}<strong>{clock(end)}</strong></div>
      </div>
    </section>
    <section className="mj-card mj-bill">
      <h2>费用明细</h2>
      <div className="mj-row">包间费用<span>¥{room.rate} × {hours}小时</span></div>
      <div className="mj-row">{discount ? <>新人包间抵扣券<span className="mj-green">−¥{discount}</span></> :
        <>优惠券<span className="mj-sub">暂无可用</span></>}</div>
      <div className="mj-row">应付金额<Price amount={amount}/></div>
    </section>
    <div className="mj-card mj-row mj-method"><WechatLogo weight="fill" size={34}/>微信支付<span>模拟</span><CheckCircle weight="fill" size={25}/></div>
    <section className="mj-card mj-notes"><h2>预订须知</h2>
      <p>开始前至少 30 分钟可免费取消</p><p>到店后可在订单内自助开门</p>
    </section>
    <footer className="mj-fixed mj-pay">
      <div className="mj-agree"><label><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)}/>已阅读并同意</label><Agreement/></div>
      <div className="mj-row"><div>{valid ? <>实付 <Price amount={amount}/></> : '时段已失效'}</div>
        <button className="mj-btn" disabled={saving || (valid && !agree)} onClick={pay}>
          {saving ? '提交中…' : valid ? '确认支付' : '重新选时'}</button></div>
    </footer>
  </div>;
}
