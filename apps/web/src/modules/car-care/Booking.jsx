import AppImage from '../../shared/components/AppImage';
import { Navigate } from 'react-router-dom';
import { useState } from 'react';
import { CalendarBlank, Clock, CheckCircle, Circle } from '@phosphor-icons/react';
import { useAuto, say, pic } from './context';
import {
  stores,
  kinds,
  slots,
  days,
  minutes,
  time,
  when,
  total,
  charges,
  conflict,
  createOrder,
  installing,
  positions,
  itemOf,
} from './model';
import { Top, Note, Bar, Row, Thumb, Product, Choices, Switch } from './UI';
import { Waits } from './Discover';
function ContactEdit() {
  const { edit, d, close } = useAuto(),
    [error, warn] = useState(false),
    [form, set] = useState({ contact: d.contact, phone: d.phone, note: d.note });
  const tags = ['仅洗外观', '请提前通知', '不要挪车物品', '保留旧件'];
  return (
    <>
      <label>
        姓名
        <input
          value={form.contact}
          maxLength={16}
          onChange={(e) => set({ ...form, contact: e.target.value })}
        />
      </label>
      <label>
        联系电话
        <input inputMode="tel" value={form.phone} onChange={(e) => set({ ...form, phone: e.target.value })} />
      </label>
      <h3>到店要求</h3>
      <Choices list={tags} value={tags.indexOf(form.note)} change={(i) => set({ ...form, note: tags[i] })} />
      <textarea
        placeholder="补充备注"
        value={form.note}
        maxLength={100}
        onChange={(e) => set({ ...form, note: e.target.value })}
      />
      {error && <Note warn>请填写姓名和 11 位手机号</Note>}
      <button
        className="cta"
        onClick={() => {
          if (!form.contact.trim() || (!/^1\d{10}$/.test(form.phone) && form.phone !== d.phone))
            return warn(true);
          edit(form);
          close();
        }}
      >
        保存备注
      </button>
    </>
  );
}
function Schedule() {
  const { s, d, o, go, edit, open, close, update } = useAuto();
  const original = o || d;
  const [date, set] = useState(original.day),
    [t, pick] = useState(original.time);
  const next = { ...original, day: date, time: t, queue: false };
  const list = slots(next);
  const problem = (x) =>
    conflict(s.orders, { ...next, time: x }) || (o && x === o.time && date === o.day ? '原预约' : '');
  const valid = list.filter((x) => !problem(x));
  function confirm(v) {
    const chosen = { ...next, time: v };
    if (problem(v)) return say(problem(v));
    if (o) {
      update({ ...chosen, before: when(o), until: Date.now() + 600000 });
      go('changed', o.id, {}, true);
    } else {
      edit(chosen);
      go('checkout');
    }
  }
  return (
    <>
      <Top>{o ? '更改预约' : '选择预约时间'}</Top>
      <section>
        <Thumb
          img={itemOf(next).img}
          name={itemOf(next).name}
          sub={stores[next.shop].name + ' · 约 ' + minutes(next) + ' 分钟'}
          right={<b className="money">¥{total(next)}</b>}
        />
      </section>
      {o && <Note warn>原预约 {when(o)}，确认后更换为新时段。</Note>}
      <div className="between">
        <h3>
          <CalendarBlank size={18} className="teal" /> 12 月
        </h3>
        <small>12 月 18 日至 22 日</small>
      </div>
      <Choices
        mode="dates"
        list={days.map((a, i) => (
          <span key={a}>
            {a}
            <strong>{18 + i}</strong>
          </span>
        ))}
        value={date}
        change={set}
      />
      <div className="between">
        <h3>可约时段</h3>
        <small>已约满时段不可选</small>
      </div>
      <div className="slots">
        {list.map((v) => (
          <button key={v} disabled={!!problem(v)} aria-pressed={!problem(v) && v === t} onClick={() => pick(v)}>
            <b>{time(v)}</b>
            <small>{problem(v) ? '已满' : t === v ? '已选' : '可约'}</small>
          </button>
        ))}
      </div>
      <Row
        label={
          <>
            <Clock size={17} className="teal" /> 预计完工
          </>
        }
      >
        <b className="teal">{valid.includes(t) ? time(t + minutes(next)) : '请选择时间'}</b>
      </Row>
      <Note>按所选时间到店，同一车辆不能重复预约重叠时段。</Note>
      <Bar
        action={o ? '确认改约' : '确认时间'}
        run={() => {
          if (valid.includes(t)) return confirm(t);
          open(
            '这个时段已约满',
            <>
              <p>请选择其他可用时间，原有订单不会变动。</p>
              <div className="tags">
                {valid.slice(0, 3).map((v) => (
                  <button key={v} onClick={() => confirm(v)}>
                    {time(v)}
                  </button>
                ))}
              </div>
              <button className="cta" onClick={close}>
                继续选其他时间
              </button>
            </>,
            true,
          );
        }}
      >
        <b>
          {days[date]} {valid.includes(t) ? time(t) : '未选'}
        </b>
      </Bar>
    </>
  );
}
function TakeNumber() {
  const { s, d, save, go } = useAuto(),
    a = stores[d.shop],
    wait = a.waits[d.kind],
    [notify, set] = useState(true);
  const data = { ...d, queue: true, notify };
  const reason = conflict(s.orders, data);
  function take() {
    if (reason) return;
    const o = { ...createOrder(data, s.orders), notify };
    save({ orders: [o, ...s.orders], read: false });
    go('ticket', o.id, {}, true);
  }
  return (
    <>
      <Product data={{ ...d, queue: true }} />
      <Row label="当前排队">前方 {Math.ceil(wait / 15)} 辆</Row>
      <Row label="预计等待">
        <b className="orange">{wait ? wait + ' 分钟' : '免排队'}</b>
      </Row>
      <Switch value={notify} label="叫号提醒" change={set} />
      <Note warn>{reason || '取号不扣款，到店签到后再确认支付。'}</Note>
      <button className="cta" disabled={!!reason} onClick={take}>
        确认取号
      </button>
    </>
  );
}
export default function Booking() {
  const { s, d, view, id, o, go, open, save, edit, start } = useAuto(),
    a = stores[d.shop],
    k = d.kind,
    item = itemOf(d);
  if (view === 'slots' && id && (!o || o.queue || !['待到店', '待支付'].includes(o.status)))
    return <Navigate replace to="/car-care/orders" />;
  if (view === 'slots') return <Schedule />;
  if (view === 'arrival')
    return (
      <>
        <Top>到店方式</Top>
        <section>
          <Thumb
            name={item.name}
            img={item.img}
            sub={d.car.plate}
            right={<b className="money">¥{total(d)}</b>}
          />
        </section>
        <section>
          <strong>{a.name}</strong>
          <small>
            {a.address} · {a.distance} m
          </small>
          <Waits shop={a} />
        </section>
        <h3>什么时候来？</h3>
        {['预约到店', '现在到店'].map((name, i) => (
          <button
            className="panel arrival"
            key={name}
            aria-pressed={d.queue === !!i}
            onClick={() => edit({ queue: !!i })}
          >
            <div className="between">
              <strong>
                {i ? <Clock /> : <CalendarBlank />} {name}
              </strong>
              {d.queue === !!i ? <CheckCircle weight="fill" size={22} /> : <Circle size={22} />}
            </div>
            <p>{i ? '先取号排队，叫号后签到付款。' : '选择时间到店，到店后核销。'}</p>
            <b>{i ? '当前等待 ' + a.waits[k] + ' 分钟' : when({ ...d, queue: false })}</b>
          </button>
        ))}
        <Note>同一订单只能选择一种到店方式。</Note>
        <Bar action={d.queue ? '查看队列并取号' : '选择预约时段'} run={() => go(d.queue ? 'queue' : 'slots')} />
      </>
    );
  if (view === 'queue')
    return (
      <>
        <Top>门店排队</Top>
        <section>
          <AppImage className="cover" src={pic(a.img)} alt="门店照片" loading="eager" />
          <h2>{a.name}</h2>
          <small>
            {a.address} · {a.distance} m
          </small>
        </section>
        <h3>各业务排队情况</h3>
        {kinds.map((name, i) => (
          <button
            className="panel between queue-option"
            key={name}
            aria-pressed={i === k}
            onClick={() => {
              if (i !== k) start(i, d.shop, 0, null);
            }}
          >
            <div>
              <strong>{name}</strong>
              <small>
                {Math.ceil(a.waits[i] / 15)} 个等候 · {i + 1} 号工位
              </small>
            </div>
            <b className={a.waits[i] ? 'orange' : 'green'}>
              {a.waits[i] ? '等' + a.waits[i] + '分钟' : '免排队'}
            </b>
            {k === i ? <CheckCircle weight="fill" /> : <Circle />}
          </button>
        ))}
        <Note warn>预计等候随门店进度变化。当前选择{item.name}。</Note>
        <Bar action="我要取号" run={() => open('确认加入排队队列', <TakeNumber />)}>
          <button
            className="ac-outline"
            onClick={() => {
              edit({ queue: false });
              go('slots');
            }}
          >
            改为预约
          </button>
        </Bar>
      </>
    );
  function submit() {
    const reason = conflict(s.orders, d);
    if (reason)
      return open(
        '这个时段不可用',
        <>
          <p>{reason}，请重新选择。</p>
          <button className="cta" onClick={() => go('slots')}>
            重选时间
          </button>
        </>,
        true,
      );
    const order = createOrder(d, s.orders);
    save({ orders: [order, ...s.orders], read: false });
    go('pay', order.id, { auto: true }, true);
  }
  return (
    <>
      <Top>确认订单</Top>
      <section>
        <div className="between">
          <strong>{a.name}</strong>
          <em className={a.waits[k] ? 'warn' : ''}>{a.waits[k] ? '等' + a.waits[k] + '分钟' : '免排队'}</em>
        </div>
        <small className="store-subtitle">{a.address}</small>
        <Row label="预约到店" onClick={() => go('slots')}>
          {when(d)}
        </Row>
        <Row label="服务车辆" onClick={() => go('garage', null, { pick: true })}>
          {d.car.plate}
        </Row>
      </section>
      <section>
        <Thumb img={item.img} name={item.name} sub={item.desc} right={<em>{kinds[k]}</em>} />
        {installing(d) && <Row label={d.car.spec}>{d.wheels.map((i) => positions[i]).join('、')}</Row>}
        {charges(d).map(([t, p]) => (
          <Row key={t} label={t}>
            {p ? '¥' + p : '已包含'}
          </Row>
        ))}
        <Row label={<b>合计金额</b>}>
          <b className="money">¥{total(d)}</b>
        </Row>
      </section>
      <section>
        <Row label="联系电话" onClick={() => open('联系信息与备注', <ContactEdit />)}>
          {d.phone}
        </Row>
        <Row label="订单备注" onClick={() => open('联系信息与备注', <ContactEdit />)}>
          {d.note || '填写备注'}
        </Row>
      </section>
      <Note>本机模拟预约与支付，请勿输入真实联系方式。</Note>
      <Bar action="提交并支付" run={submit}>
        <span>
          应付 <b className="money">¥{total(d)}</b>
        </span>
      </Bar>
    </>
  );
}
