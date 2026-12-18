import P from 'prop-types';
import { useState } from 'react';
import { Check, Head, Icon, Product, Line, Money, Photo, Bar, Hint } from './UI';
import { usePaw, tell } from './context';
import { shift, label, weekday, kinds, timespan, total, nights, endTime, conflict, units } from './model';
import { Journey } from './Explore';

const choices = {
  到店方式: ['自行到店', '自行送宠', '家人代送'],
  入户方式: ['物业交接钥匙', '当面交接', '家人开门'],
  日常主粮: ['自带主粮', '门店提供'],
  疫苗记录: ['到店出示', '已提交门店核验'],
  牵引装备: ['自备胸背及牵引绳', '服务方提供'],
  航空箱: ['自备航空箱', '车辆提供'],
  随行人: ['无人随行', '1 人随行'],
};
function Fields({ names }) {
  const { draft: d, setDraft, edit, choose } = usePaw();
  return names.map((key) => {
    const value = d.fields[key];
    const change = (v) => setDraft({ ...d, fields: { ...d.fields, [key]: v } });
    return (
      <Line
        key={key}
        label={key}
        onClick={() => (choices[key] ? choose(key, choices[key], value, change) : edit(key, value, change))}
      >
        {value}
      </Line>
    );
  });
}
function Schedule() {
  const { draft: d, setDraft, edit, state, choose } = usePaw();
  const { kind, day, time } = d;
  const s = kinds[kind];
  function date(key, title) {
    edit(
      title,
      d[key],
      (v) => {
        const patch = { [key]: v };
        if (key === 'day' && d.end <= v) patch.end = shift(1, v);
        setDraft({ ...d, ...patch });
      },
      { type: 'date', min: key === 'end' ? shift(1, day) : shift(0) },
    );
  }
  if (kind === 'board')
    return (
      <section className="panel stack">
        <h3>入住与离店</h3>
        <div className="between">
          {['day', 'end'].map((key, i) => (
            <button className="stack" key={key} onClick={() => date(key, i ? '离店日期' : '入住日期')}>
              <small>
                {i ? '离店' : '入住'} · {weekday(d[key])}
              </small>
              <strong>
                {label(d[key])} <Icon name="down" size={14} />
              </strong>
              <span className="green">{i ? '12:00' : '14:00'}</span>
            </button>
          ))}
          <span className="tag nights">共 {nights(d)} 晚</span>
        </div>
        <hr />
        <Fields names={['到店方式']} />
      </section>
    );
  const first = day > shift(4) ? day : shift(0);
  const slots = s.times.map((t) => ({ t, busy: !!conflict({ ...d, time: t }, state.orders) }));
  if (kind === 'ride')
    return (
      <section className="panel stack">
        <Journey fields={d.fields} change={(key, v) => setDraft({ ...d, fields: { ...d.fields, [key]: v } })} />
        <hr />
        <Line label="接宠日期" onClick={() => date('day', '接宠日期')}>
          {label(day)}
        </Line>
        <Line
          label="接宠时间"
          onClick={() => choose('接宠时间', s.times, time, (v) => setDraft({ ...d, time: v }))}
        >
          {time}
        </Line>
        <Line label={d.round ? '返回时间' : '送达时间'}>预计 {endTime(d)}</Line>
        <Line label="接送方式" onClick={() => setDraft({ ...d, round: !d.round })}>
          {d.round ? '往返接送' : '单程接送'}
        </Line>
      </section>
    );
  return (
    <section className="panel stack">
      <div className="between">
        <h3>{kind === 'groom' ? '到店时间' : '上门时间'}</h3>
        <button className="link" onClick={() => date('day', '选择日期')}>
          更多日期 <Icon name="next" size={14} />
        </button>
      </div>
      <div className="paw-dates">
        {Array.from({ length: 5 }, (_, i) => shift(i, first)).map((dt) => (
          <button
            key={dt}
            aria-pressed={dt === day}
            onClick={() => {
              const nextTime = [time, ...s.times].find(
                (t) => !conflict({ ...d, time: t, day: dt }, state.orders),
              );
              setDraft({ ...d, day: dt, time: nextTime || time });
            }}
          >
            {dt === shift(0) ? '今天' : dt === shift(1) ? '明天' : weekday(dt)}
            <b>{dt.slice(5).replace('-', '/')}</b>
          </button>
        ))}
      </div>
      <div className="paw-times">
        {slots.map(({ t, busy }) => (
          <button
            key={t}
            disabled={busy}
            aria-pressed={!busy && time === t}
            onClick={() => setDraft({ ...d, time: t })}
          >
            {t}
            {time === t && !busy && <Icon name="tick" size={14} />}
          </button>
        ))}
      </div>
      <small className="row estimate">
        <Icon name="clock" size={15} />
        {slots.some((slot) => slot.t === time && !slot.busy)
          ? '预计 ' + endTime(d) + (kind === 'walk' ? ' 送回' : ' 完成')
          : '请重新选择可预约时段'}
      </small>
    </section>
  );
}
function Paybar({ children, submit, disabled }) {
  const { draft } = usePaw();
  return (
    <Bar>
      <div className="row grow">
        合计 <Money amount={total(draft)} />
      </div>
      <button disabled={disabled} className="primary" onClick={submit}>
        {children}
      </button>
    </Bar>
  );
}
export function Configure() {
  const { draft: d, setDraft, go, choosePet, choose, state } = usePaw();
  const { kind, pet } = d,
    s = kinds[kind];
  const issue = conflict(d, state.orders);
  function change(p) {
    if (p.species !== pet.species && ['walk', 'groom', 'board'].includes(kind))
      return tell('请在服务列表选择对应的宠物类型');
    setDraft({ ...d, pet: p });
  }
  return (
    <>
      <Head>{s.config}</Head>
      <div className="content stack">
        <section className="panel stack">
          <Product order={d} />
          <hr />
          <Line label={<b>服务宠物</b>} onClick={() => choosePet(change, pet)}>
            <Photo id={pet.image} size={32} round />
            <b>{pet.name}</b>
            <small>{pet.breed}</small>
          </Line>
        </section>
        <Schedule />
        <section className="panel stack">
          {kind === 'board' && <h3>寄养准备</h3>}
          {kind === 'ride' && <h3>交接信息</h3>}
          {['walk', 'feed'].includes(kind) && (
            <Line
              label={kind === 'walk' ? '遛狗时长' : '服务时长'}
              onClick={() =>
                choose('服务时长', ['30 分钟', '60 分钟'], d.minutes + ' 分钟', (v) =>
                  setDraft({
                    ...d,
                    minutes: parseInt(v),
                    offer: { ...d.offer, title: d.offer.title.replace(/\d+ 分钟/, v) },
                  }),
                )
              }
            >
              {d.minutes} 分钟
            </Line>
          )}
          <Fields names={Object.keys(d.fields).slice(kind === 'board' ? 1 : kind === 'ride' ? 2 : 0)} />
        </section>
        {issue && <Hint>{issue}</Hint>}
      </div>
      <Paybar disabled={!!issue} submit={() => go('checkout')}>
        下一步，确认订单
      </Paybar>
    </>
  );
}
export function Checkout() {
  const { draft: d, state, update, open, go } = usePaw();
  const [agree, set] = useState(false);
  const { kind, pet, offer } = d,
    s = kinds[kind],
    old = state.orders.find((o) => o.id === d.id);
  function submit() {
    if (!agree) return tell('请先阅读并同意服务协议和取消规则');
    if (d.id && old?.status !== '待服务') return tell('订单状态已变化，请返回订单列表');
    const issue = conflict(d, state.orders);
    if (issue) return tell(issue);
    const code = String(Math.floor(10000000 + Math.random() * 90000000));
    update({
      ...d,
      id: d.id || crypto.randomUUID(),
      code:
        d.code ||
        (kind === 'walk' || kind === 'ride' ? code.slice(0, 4) : code.slice(0, 4) + ' ' + code.slice(4)),
      status: '待服务',
    });
  }
  const terms =
    '仅用于体验预约流程。所有支付、服务进度与退款均为模拟，不会实际扣款、派单或上门。请勿填写真实地址或联系方式。';
  return (
    <>
      <Head>确认订单</Head>
      <div className="content stack">
        <section className="panel stack">
          <Product order={d} />
          <hr />
          <Line label="服务宠物">
            {pet.name} · {pet.breed}
          </Line>
          <Line label="预约时间" onClick={() => go('configure', true)}>
            {timespan(d)}
          </Line>
          {['board', 'groom'].includes(kind) && <Line label="门店地址">{s.address}</Line>}
          {kind === 'board' && <Line label="寄养时长">{nights(d)} 晚</Line>}
          {kind === 'ride' && <Line label="接送方式">{d.round ? '往返接送' : '单程接送'}</Line>}
          {Object.entries(d.fields).map(([k, v]) => (
            <Line key={k} label={k}>
              {v}
            </Line>
          ))}
          {!d.fields.联系电话 && <Line label="联系电话">138 **** 5628</Line>}
        </section>
        <section className="panel stack">
          <h3>费用明细</h3>
          <Line label={offer.title}>
            ¥{offer.price} × {units(d)}
            {kind === 'board' ? ' 晚' : kind === 'ride' ? ' 程' : s.unit ? ' 份' : ''}
          </Line>
          <Line label="优惠券">暂无可用</Line>
          <hr />
          <Line label={<b>应付金额</b>}>
            <Money amount={total(d)} />
          </Line>
          {old && <Line label="改约差额">¥{total(d) - total(old)}（模拟多退少补）</Line>}
        </section>
        <div className="panel between">
          <b className="row">
            <Icon name="pay" size={22} />
            微信支付 · 模拟
          </b>
          <Check on />
        </div>
        <div className="row terms wrap">
          <button className="row" role="checkbox" aria-checked={agree} onClick={() => set(!agree)}>
            <Check on={agree} />
            已阅读并同意
          </button>
          <button onClick={() => open('服务协议', <p>{terms}</p>)}>《服务协议》</button>和
          <button
            onClick={() => open('取消规则', <p>服务开始前可取消预约，模拟全额原路退回。开始后不可取消。</p>)}
          >
            《取消规则》
          </button>
        </div>
        <small>仅供体验，不实际扣款或派单，请勿填写真实个人信息。</small>
      </div>
      <Paybar submit={submit}>{old ? '确认改约' : '确认支付'}</Paybar>
    </>
  );
}
Fields.propTypes = { names: P.arrayOf(P.string) };
Paybar.propTypes = { children: P.node, submit: P.func, disabled: P.bool };
