import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import { Star, Plus, Check, CaretRight, Trophy, CreditCard, NavigationArrow } from '@phosphor-icons/react';
import { useSport, tell, src } from './context';
import { Card, Top, Tabs, Foot, CheckBox, Result, Promo, Strip, Price } from './UI';
import {
  eligible,
  clock,
  days,
  venueFields,
  hoursFor,
  swimLabel,
  slotPrice,
  unavailable,
  when,
  period,
  createOrder,
  venues,
  items,
  money,
} from './model';
export function Slots() {
  const { state, x, go, params } = useSport(),
    coach = x.id[0] === 't',
    swim = x.id === 'v3';
  const [day, setDay] = useState(days[coach ? 1 : 0]),
    [field, setField] = useState(),
    [hours, set] = useState([]),
    [level, levelSet] = useState('初级'),
    [goal, goalSet] = useState('基础动作');
  const total = hours.reduce((n, h) => n + slotPrice(x, h), 0);
  function pick(h, n) {
    if (coach || swim || field !== n || !hours.length) {
      setField(n);
      set([h]);
      return;
    }
    if (hours.includes(h)) {
      if (h !== hours[0] && h !== hours.at(-1)) return tell('请从两端缩短时段');
      set(hours.filter((i) => i !== h));
    } else if (h === hours[0] - 1 || h === hours.at(-1) + 1) set([...hours, h].sort((a, b) => a - b));
    else {
      set([h]);
      tell('已切换时段，请连续选择');
    }
  }
  const draft = {
    item: x.id,
    day,
    hour: hours[0],
    duration: hours.length,
    ...(coach ? { level, goal } : { field }),
  };
  return (
    <>
      <Top title={coach ? '预约课程' : swim ? '选择场次' : '选择场地'} />
      <Card
        x={x}
        compact
        sub={coach ? x.sport + '一对一 · 60 分钟' : swim ? '恒温泳池 · 成人单次票' : x.sport + ' · 1 小时起订'}
      />
      <div className="days">
        {days.map((d, i) => (
          <button
            key={d}
            aria-pressed={day === d}
            onClick={() => {
              setDay(d);
              set([]);
            }}
          >
            {['今天', '明天', '周日', '周一', '周二', '周三'][i]}
            <b>12/{d}</b>
          </button>
        ))}
      </div>
      <section className="card slot-panel">
        <div className="spread">
          <h3>{coach ? '上课时段' : '选择时段'}</h3>
          <small className="legend">
            <span>可订</span>
            <span className="accent">已选</span>
            <span>已订</span>
          </small>
        </div>
        {coach || swim ? (
          <div className="choices">
            {(swim ? hoursFor(x.id) : [9, 10, 11, 14, 15, 16, 17, 18, 19]).map((h) => (
              <button
                disabled={unavailable(state.orders, x.id, day, h)}
                key={h}
                aria-pressed={hours.includes(h)}
                onClick={() => pick(h)}
              >
                {swim && swimLabel(h) + ' '}
                {clock(h)}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid">
            <b>时段</b>
            {venueFields.map((n) => (
              <b key={n}>0{n} 场</b>
            ))}
            {hoursFor(x.id).map((h) => (
              <div className="slot" key={h}>
                <small className={day === days[0] && !hours.length && params.hour === h ? 'target-hour' : ''}>
                  {clock(h)}
                </small>
                {venueFields.map((n) => {
                  const busy = unavailable(state.orders, x.id, day, h, n),
                    active = field === n && hours.includes(h);
                  return (
                    <button
                      aria-label={clock(h) + ' ' + n + '号场'}
                      aria-pressed={active}
                      key={n}
                      disabled={busy}
                      onClick={() => pick(h, n)}
                    >
                      {busy ? (
                        '已订'
                      ) : (
                        <>
                          {active && <Check />}¥{slotPrice(x, h)}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
        <small>
          {coach
            ? '每节课 60 分钟，含场地费'
            : swim
              ? '单次票限所选场次入馆，确认订单时可选票数。'
              : '每格 1 小时，同一场地可连续选择。'}
        </small>
      </section>
      {coach && (
        <section className="card">
          <h3>当前水平</h3>
          <Tabs options={['零基础', '初级', '中级']} style="choices" value={level} set={levelSet} />
          <h3>想重点提升什么？</h3>
          <Tabs options={['基础动作', ...x.text.split(' / ')]} style="choices" value={goal} set={goalSet} />
        </section>
      )}
      {hours.length > 0 && (
        <div className="strip spread selected-slot">
          <div>
            <strong>
              {field ? '0' + field + ' 号场 · ' : ''}
              {swim ? swimLabel(draft.hour) + ' ' + clock(draft.hour) + ' 入场' : period(draft)}
            </strong>
            <small>
              12月{day}日 · {swim ? '成人单次票' : '连续 ' + hours.length + ' 小时'}
            </small>
          </div>
          <Price value={total} />
        </div>
      )}
      <Foot>
        <strong>
          合计 <Price value={total} />
        </strong>
        <button disabled={!hours.length} onClick={() => go('checkout/' + x.id, { draft, total })}>
          确认{coach ? '预约' : '选择'}
        </button>
      </Foot>
    </>
  );
}
export function Register() {
  const { x, state, go } = useSport();
  const [group, set] = useState(x.groups[0]),
    [who, select] = useState(state.profile.name);
  const [ok, tick] = useState(false);
  return (
    <>
      <Top title="填写报名信息" />
      <Card x={x} compact />
      <section className="card">
        <h3>选择组别</h3>
        <Tabs style="choices" options={x.groups} value={group} set={set} />
        <hr />
        <h3>参赛人</h3>
        <Tabs style="choices" options={[state.profile.name, '小满']} value={who} set={select} />
        <div className="spread">
          姓名<b>{who}</b>
        </div>
        <div className="spread">
          证件号码<span>3206 ********** {who === '小满' ? '0216' : '0826'}</span>
        </div>
        <div className="spread">
          联系电话<span>138 **** {who === '小满' ? '6702' : '5628'}</span>
        </div>
      </section>
      <section className="card">
        <h3>紧急联系人</h3>
        <div className="spread">
          林女士<span>139 **** 9062</span>
        </div>
        <small>报名仅使用示例资料，模拟比赛，不提供真实参赛资格。</small>
      </section>
      <CheckBox checked={ok} onChange={tick}>
        已阅读参赛说明，同意按所选组别参赛
      </CheckBox>
      <Foot>
        <strong>
          合计 <Price value={x.price} />
        </strong>
        <button
          disabled={!ok}
          onClick={() => go('checkout/' + x.id, { draft: { item: x.id, group, who }, total: x.price })}
        >
          核对信息
        </button>
      </Foot>
    </>
  );
}
export function Checkout() {
  const { x, go, state, params, notice, save } = useSport();
  const { draft } = params;
  const swim = x.id === 'v3';
  const [quantity, setQuantity] = useState(1);
  const total = swim ? quantity * x.price : params.total;
  const opts = eligible(state, x.id, total);
  const [coupon, set] = useState(opts[0]?.id),
    [ok, tick] = useState(false);
  if (!draft || draft.item !== x.id)
    return (
      <>
        <Top title="确认订单" />
        <Card x={x} />
      </>
    );
  function submit() {
    try {
      const o = createOrder(state, swim ? { ...draft, quantity } : draft, coupon);
      if (save({ orders: [o, ...state.orders], read: false })) go('success/' + o.id, {}, true);
    } catch (e) {
      tell(e.message);
    }
  }
  const net = total - (items[coupon]?.price || 0);
  return (
    <>
      <Top title={coupon ? '使用惠券' : '确认订单'} />
      <Card x={x} compact sub={swim ? '成人单次票' : draft.group || when(draft)} />
      <section className="card">
        <h3>订单信息</h3>
        <div className="spread">
          {draft.group ? '参赛组别' : '预约时间'}
          <b>{draft.group || when(draft)}</b>
        </div>
        {swim && (
          <div className="spread">
            购票数量
            <div className="line">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  className="ticket-qty"
                  aria-pressed={quantity === n}
                  onClick={() => {
                    setQuantity(n);
                    set(eligible(state, x.id, n * x.price)[0]?.id);
                  }}
                >
                  {n} 张
                </button>
              ))}
            </div>
          </div>
        )}
        {draft.field && (
          <div className="spread">
            预订场地
            <b>
              0{draft.field} 号场 · {draft.duration} 小时
            </b>
          </div>
        )}
        {draft.goal && (
          <div className="spread">
            练习重点
            <b>
              {draft.level} · {draft.goal}
            </b>
          </div>
        )}
        <div className="spread">
          联系人
          <span>
            {draft.who || state.profile.name} · 138 **** {draft.who === '小满' ? '6702' : '5628'}
          </span>
        </div>
      </section>
      <section className="card">
        <h3>费用明细</h3>
        <div className="spread">
          服务费用<b>¥{total}</b>
        </div>
        {opts.length ? (
          <>
            {opts.map((q) => (
              <CheckBox key={q.id} checked={coupon === q.id} onChange={(on) => set(on ? q.id : undefined)}>
                {q.name} · 满 {q.min} 减 {q.price}
              </CheckBox>
            ))}
            <div className="spread">
              惠券抵扣<b className="accent">− ¥{total - net}</b>
            </div>
          </>
        ) : (
          <button className="spread full" onClick={() => go('coupons')}>
            体育惠券{' '}
            <span className="muted">
              暂无可用 · 去领券 <CaretRight size={14} />
            </span>
          </button>
        )}
        <hr />
        <div className="spread">
          实付金额
          <Price value={net} />
        </div>
      </section>
      <section className="card spread">
        <span className="line">
          <CreditCard className="accent" size={21} />
          微信支付（模拟）
        </span>
        <Check className="accent" />
      </section>
      <CheckBox checked={ok} onChange={tick}>
        我已阅读并同意
        <button
          className="accent"
          onClick={(e) => {
            e.preventDefault();
            notice(
              '预订须知与退改规则',
              <ul>
                <li>未核销前可取消，原惠券将退回。</li>
                <li>已关联球局的场次需先解散球局。</li>
                <li>使用惠券的场地仅限个人使用。</li>
                <li>本次体验不产生实际扣款。</li>
              </ul>,
            );
          }}
        >
          《预订须知与退改规则》
        </button>
      </CheckBox>
      <Foot>
        <strong>
          合计 <Price value={net} />
        </strong>
        <button onClick={submit} disabled={!ok}>
          {net ? '确认支付' : '确认报名'}
        </button>
      </Foot>
    </>
  );
}
const labels = { v: '查看凭证', g: '查看球局', e: '参赛证', t: '上课凭证' };
export function Orders() {
  const { go, state, params, find } = useSport();
  const [tab, set] = useState('全部');
  const list = state.orders.filter(
    (o) => (!params.kind || o.item[0] === params.kind) && (tab === '全部' || o.status === tab),
  );
  return (
    <>
      <Top title="我的订单" />
      <Tabs options={['全部', '待审核', '待付款', '待使用', '已完成', '售后']} value={tab} set={set} />
      {params.kind === 'g' &&
        state.hosted.map((g) => <Card key={g.id} x={g} action="管理" onClick={() => go('manage/' + g.id)} />)}
      {list.map((o) => (
        <section className="card order-item" key={o.id}>
          <Card
            compact
            x={find(o.item)}
            sub={o.group ? o.group + ' · ' + find(o.item).date : when(o)}
            action={
              <em className={o.status === '已完成' ? 'green' : ''}>
                {o.status === '待使用'
                  ? { v: '待入场', g: '已报名', e: '待参赛', t: '待上课' }[o.item[0]]
                  : o.status}
              </em>
            }
            onClick={() => go('ticket/' + o.id)}
          />
          <hr />
          <div className="spread">
            <Price value={o.total} />
            <button
              className={o.status === '待付款' ? 'mini' : 'dc-outline'}
              onClick={() => go('ticket/' + o.id)}
            >
              {o.status === '待使用' ? labels[o.item[0]] : o.status === '待付款' ? '去付款' : '查看详情'}
            </button>
          </div>
        </section>
      ))}
      {!list.length && <p className="empty">暂无相关订单</p>}
    </>
  );
}
export function Ticket() {
  const { order: o, x, state, view, go, update, choose, notice } = useSport();
  const k = x.id[0],
    v = k === 'v',
    g = k === 'g',
    e = k === 'e',
    coach = k === 't',
    venue = v ? x : venues[x.v];
  const linked = state.hosted.find((a) => a.booking === o.id);
  const success = view === 'success' && o.status === '待使用';
  function cancel() {
    const refund = o.status === '待使用' ? o.total : 0;
    choose(
      '取消原因',
      ['时间有变', '计划调整', '其他原因'],
      (reason) => {
        if (update({ status: '售后', reason, refund })) go('refund/' + o.id, {}, true);
      },
      {
        hint:
          refund > 0 ? (
            <>
              选择原因后将立即取消，原路退回 <b>¥{money(refund)}</b>
            </>
          ) : (
            '选择原因后将立即取消订单。'
          ),
      },
    );
  }
  if (o.status === '售后')
    return (
      <>
        <Top title="售后详情" />
        <Result title="已取消" sub={'模拟退款 ¥' + money(o.refund)} />
        <section className="card">
          <h3>{x.name}</h3>
          <p>取消原因 · {o.reason}</p>
          <hr />
          <p>✓ 已提交取消申请</p>
          <p>✓ 订单已关闭{o.coupon ? '，惠券已退回' : ''}</p>
          <p>✓ 退款完成</p>
        </section>
        <Foot>
          <button onClick={() => go('orders')}>查看订单</button>
        </Foot>
      </>
    );
  if (g)
    return (
      <>
        <Top title="我的约球" />
        <Card x={x} />
        <Strip title={o.status} sub={when(o)} onClick={() => go('info/' + x.id)} />
        <section className="card">
          <h3>报名信息</h3>
          {o.level} {o.note}
          <div className="spread">
            参加费用<b>¥{o.total}</b>
          </div>
          {o.status === '待使用' && (
            <button className="soft" onClick={() => go('chat/' + o.id)}>
              进入球局群聊
            </button>
          )}
        </section>
        <Foot>
          {o.status !== '已完成' && <button onClick={cancel}>取消报名</button>}
          <button
            onClick={() =>
              go(
                { 待审核: 'waiting', 待付款: 'pay', 待使用: 'checkin', 已完成: 'recap' }[o.status] + '/' + o.id,
              )
            }
          >
            {{ 待审核: '查看审核', 待付款: '去付款', 待使用: '去签到', 已完成: '球局回顾' }[o.status]}
          </button>
        </Foot>
      </>
    );
  const done = o.status === '已完成';
  const book = () => go('info/' + x.id);
  const host = () => go(linked ? 'manage/' + linked.id : 'host', { booking: o.id });
  const canHost = v && !o.coupon && x.sport !== '游泳';
  return (
    <>
      <Top title={success ? '支付成功' : e ? '参赛证' : coach ? '私教预约' : '我的预订'} />
      {success ? (
        <Result
          title={
            e
              ? '报名成功'
              : coach
                ? '预约成功'
                : x.id === 'v3'
                  ? o.coupon
                    ? '购票成功，已省 ¥' + items[o.coupon].price
                    : '购票成功'
                  : o.coupon
                    ? '订场成功，已省 ¥' + items[o.coupon].price
                    : '场地订好啦！'
          }
          sub="订单已保存，可在我的订单中查看"
        />
      ) : done ? (
        <Promo
          photo={x.cover || x.photo}
          tag="已核销"
          title={coach ? '训练完成' : '运动完成'}
          sub={x.name}
          onClick={book}
        />
      ) : (
        <Strip title={e ? '待参赛' : coach ? '待上课' : '待入场'} sub="请提前 10 分钟到场" onClick={book} />
      )}
      {(!success || o.coupon) && !done && (
        <div className="card stub">
          <b>{e ? '参赛编号' : '入场核销码'}</b>
          <h1>
            {o.code.slice(0, 4)} {o.code.slice(4)}
          </h1>
          <small>仅用于本机演示</small>
        </div>
      )}
      <section className="card">
        <Card compact x={x} sub={venue.address} />
        <hr />
        <div className="spread">
          {e ? '组别' : '使用时间'}
          <span>{o.group || when(o)}</span>
        </div>
        {o.field && (
          <div className="spread">
            场地<b>0{o.field} 号场</b>
          </div>
        )}
        {o.goal && (
          <p>
            {o.level} · {o.goal}
          </p>
        )}
        <div className="spread">
          实付金额
          <Price value={o.total} />
        </div>
      </section>
      <section className="card order-meta">
        <div className="spread">
          订单编号<span>DC{o.code}</span>
        </div>
        <div className="spread">
          联系人<span>{o.who || state.profile.name}</span>
        </div>
        {!success && !done && (
          <button className="spread full" onClick={() => go('route/' + venue.id)}>
            导航到场馆
            <span className="accent">
              <NavigationArrow size={18} />
            </span>
          </button>
        )}
      </section>
      {canHost &&
        !done &&
        (success ? (
          <Promo
            photo="club"
            tag="一键带入场地信息"
            title="还差几个搭子？"
            sub="把场地分享给附近球友"
            onClick={host}
          />
        ) : (
          <Strip
            title={linked?.name || '发起约球'}
            sub={linked ? '管理球局' : '一键带入场地信息'}
            onClick={host}
          />
        ))}
      {done && coach && (
        <section className="card">
          <h3>训练反馈</h3>下次练习注意放松手臂，先慢速分解动作，再逐渐加快节奏。
          <Card compact x={items['l' + [0, 2, 3][x.v]]} />
        </section>
      )}
      {!success && !done && !e && (
        <button
          className="soft full"
          onClick={() =>
            notice(
              '模拟核销',
              <>
                <strong>{x.name}</strong>
                <p>核销后订单将标记为已完成。</p>
              </>,
              { label: '确认完成' + (coach ? '训练' : '运动'), run: () => update({ status: '已完成' }) },
            )
          }
        >
          模拟核销
        </button>
      )}
      <Foot>
        {success ? (
          <>
            <button onClick={() => go('ticket/' + o.id, {}, true)}>{labels[k]}</button>
            <button onClick={canHost ? host : () => go(o.coupon ? 'wallet' : 'orders')}>
              {canHost ? '发起约球' : o.coupon ? '查看惠券' : '我的订单'}
            </button>
          </>
        ) : done && !e ? (
          <>
            {!o.review && <button onClick={() => go('review/' + o.id)}>去评价</button>}
            <button onClick={book}>再次预订</button>
          </>
        ) : (
          <>
            {!done && !linked && <button onClick={cancel}>取消预订</button>}
            <button onClick={() => go(e ? 'schedule/' + o.id : 'route/' + venue.id)}>
              {e ? '查看赛程' : '导航到场馆'}
            </button>
          </>
        )}
      </Foot>
    </>
  );
}
export function Review() {
  const { x, order, go, update } = useSport(),
    [rate, set] = useState(5),
    [tags, change] = useState([]),
    [text, edit] = useState(''),
    [anonymous, tick] = useState(false),
    [photo, attach] = useState('');
  if (order.status !== '已完成' || order.review)
    return (
      <>
        <Top title="评价" />
        <Result title={order.review ? '评价成功' : '请先完成运动'} />
        <Card x={x} />
        <Foot>
          <button onClick={() => go('')}>返回首页</button>
        </Foot>
      </>
    );
  const options = {
    t: ['讲解清晰', '耐心细致', '动作专业'],
    v: ['场地整洁', '灯光舒适', '设施齐全'],
    g: ['氛围很好', '准时守约', '下次再约'],
  }[x.id[0]] || ['组织周到'];
  return (
    <>
      <Top title="发表评价" />
      <Card compact x={x} />
      <section className="card">
        <h3>这次运动怎么样？</h3>
        <div className="stars" aria-label="运动评分">
          {[1, 2, 3, 4, 5].map((n) => (
            <button aria-label={n + '星'} aria-pressed={n === rate} key={n} onClick={() => set(n)}>
              <Star size={32} weight={n <= rate ? 'fill' : 'regular'} />
            </button>
          ))}
        </div>
        <div className="chips">
          {options.map((t) => (
            <button
              aria-pressed={tags.includes(t)}
              key={t}
              onClick={() => change(tags.includes(t) ? tags.filter((a) => a !== t) : [...tags, t])}
            >
              {t}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => edit(e.target.value)}
          maxLength={300}
          placeholder="分享这次运动体验"
        />
        {photo ? (
          <button onClick={() => attach('')}>
            <AppImage className="thumb" src={photo} alt="移除图片" /> 移除
          </button>
        ) : (
          <label className="soft">
            <Plus /> 添加照片
            <input
              hidden
              type="file"
              accept="image/jpeg,image/webp,image/png"
              onChange={(e) => {
                const f = e.target.files[0];
                if (!f) return;
                if (f.size > 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(f.type))
                  return tell('请选择 1MB 以内的 JPG、PNG 或 WebP');
                const reader = new FileReader();
                reader.onload = () => attach(reader.result);
                reader.onerror = () => tell('图片读取失败');
                reader.readAsDataURL(f);
              }}
            />
          </label>
        )}
        <CheckBox checked={anonymous} onChange={tick}>
          匿名评价
        </CheckBox>
      </section>
      <Foot>
        <button
          onClick={() => {
            if (update({ review: { text, rate, tags, anonymous, photo } })) go('rated/' + order.id, {}, true);
          }}
        >
          提交评价
        </button>
      </Foot>
    </>
  );
}
export function EventPass() {
  const { x, view, go, order: o, update, state } = useSport(),
    [tab, set] = useState('我的赛程');
  if (!o.group || o.status === '售后') return <Top title="暂无赛程" />;
  const schedule = view === 'schedule',
    cert = view === 'certificate';
  const name = o.who || state.profile.name;
  function download() {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 1260;
    const c = canvas.getContext('2d');
    c.fillStyle = '#f4f8f5';
    c.fillRect(0, 0, 960, 1260);
    c.strokeStyle = '#16593b';
    c.lineWidth = 6;
    c.strokeRect(35, 35, 890, 1190);
    c.textAlign = 'center';
    [
      '动场  DONGCHANG',
      '完赛证书',
      name,
      x.name,
      o.group + ' · 顺利完赛',
      x.date + '   DC' + o.code,
      '模拟赛事纪念',
    ].forEach((s, i) => {
      c.font = 'bold ' + (i === 1 ? 100 : 42) + 'px sans-serif';
      c.fillStyle = i < 2 ? '#005431' : '#0d261d';
      c.fillText(s, 480, 180 + 150 * i, 840);
    });
    const a = document.createElement('a');
    a.download = '动场完赛证书.png';
    a.href = canvas.toDataURL();
    a.click();
  }
  return (
    <>
      <Top title={schedule ? '赛事日程' : cert ? '完赛证书' : '赛事成绩'} />
      {cert ? (
        <div className="certificate card">
          <div className="event-cover">
            <AppImage src={src(x.cover)} alt="" />
            <mark>动场 · {x.sport}</mark>
            <h2>{x.name}</h2>
          </div>
          <Trophy size={44} weight="duotone" className="accent" />
          <h1>完赛证书</h1>
          <h2>{name}</h2>
          <strong className="accent">{o.group} · 顺利完赛</strong>
          <hr />
          <small>
            {x.date} · DC{o.code}
          </small>
          <small>模拟赛事纪念</small>
        </div>
      ) : (
        <>
          <Strip
            title={o.group + ' · ' + name}
            sub={x.name + ' · ' + x.date}
            onClick={() => go('info/' + x.id)}
          />
          {schedule ? (
            <>
              <Tabs value={tab} set={set} options={['我的赛程', '全部赛程']} />
              {(tab === '我的赛程' ? [o.group] : x.groups).map((group) => (
                <section className="card" key={group}>
                  <h3>{group}</h3>
                  <ol className="agenda">
                    <li>
                      <time>08:00</time>现场检录
                    </li>
                    <li>
                      <time>09:00</time>比赛开始
                    </li>
                    <li>
                      <time>11:30</time>颁奖 · {venues[x.v].name}
                    </li>
                  </ol>
                </section>
              ))}
            </>
          ) : (
            <>
              <section className="card certificate">
                <div className="event-cover">
                  <AppImage src={src(x.cover)} alt="" />
                  <mark>模拟成绩</mark>
                  <h2>{x.name}</h2>
                </div>
                <Trophy size={44} weight="duotone" className="accent" />
                <h1>{o.group} · 第 3 名</h1>
                <strong>{name}</strong>
                <small>{venues[x.v].name}</small>
              </section>
            </>
          )}
        </>
      )}
      <Foot>
        <button
          onClick={() => {
            if (cert) return download();
            if (!schedule || update({ status: '已完成' })) go((schedule ? 'scores/' : 'certificate/') + o.id);
          }}
        >
          {schedule ? '查看成绩（模拟完赛）' : cert ? '保存证书' : '查看完赛证书'}
        </button>
      </Foot>
    </>
  );
}
