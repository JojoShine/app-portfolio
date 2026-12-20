import { useState } from 'react';
import { CheckCircle, Clock, ArrowUUpLeft, NavigationArrow, Path, Calendar, Star, Hourglass } from '@phosphor-icons/react';
import { useTour, tell } from './context';
import { business, done, ended, total, places, dayName, toggle } from './model';
import { Header, Title, Row, Bar, Actions, Choices, Hint, Feature } from './UI';

const groups = {
  orders: ['全部订单', ['全部', '待支付', '待使用', '退款售后', '待评价']],
  wallet: ['我的票夹', ['待使用', '已使用', '已退改']],
  regs: ['我的报名', ['进行中', '候补中', '已结束']],
  goodsorder: ['特产订单', ['全部', '待取货', '寄送中', '售后']],
};
const describe = o => business[o.item].unit + ' × ' + o.qty + ' · ' + (total(o) ? '¥' + total(o) : '免费');
export function Orders() {
  const { s, page, args, go } = useTour();
  const [title, filters] = groups[page];
  const [tab, set] = useState(args.tab || filters[0]);
  const list = s.orders.filter(o => {
    const { item, status } = o;
    const complete = done.includes(status),
      closed = ended.includes(status),
      service = ['退款中', '售后中'].includes(status) || closed;
    if (page === 'regs' && !['event', 'lesson'].includes(item)) return false;
    if (page === 'wallet' && item === 'sauce') return false;
    if (page === 'goodsorder' && item !== 'sauce') return false;
    if (tab === '待使用') return ['待使用', '已预约', '已报名', '已改期', '研学中', '待取货', '待备货'].includes(status);
    if (tab === '待评价') return complete && !o.review;
    if (tab === '进行中') return !complete && !service && !['候补中', '待确认名额'].includes(status);
    if (tab === '候补中') return ['候补中', '待确认名额'].includes(status);
    if (tab === '已使用') return complete;
    if (tab === '已结束') return complete || closed;
    if (tab === '待取货') return ['待备货', '待取货'].includes(status);
    if (tab === '寄送中') return status === '已发货';
    if (['售后', '已退改', '退款售后'].includes(tab)) return service;
    return tab === '全部' || tab === status;
  });
  const dest = { orders: 'home', regs: 'events', goodsorder: 'goods', wallet: 'trip' }[page];
  return (
    <>
      <Header>{title}</Header>
      <Choices items={filters} value={tab} change={set} />
      <Title>12 月</Title>
      {list.map(o => (
        <Row
          key={o.id}
          id={o.item}
          sub={describe(o)}
          value={o.review ? '已评价' : o.status}
          act={() => go('order', { oid: o.id })}
        />
      ))}
      {!list.length && <p>暂无相关记录</p>}
      <Bar
        main={[
          { orders: '返回发现', regs: '查看活动日历', goodsorder: '继续逛好礼', wallet: '查看行程' }[page],
          () => go(dest),
        ]}
      />
    </>
  );
}

const stageNames = {
  待使用: '电子门票',
  已报名: '活动签到',
  已预约: '研学预约成功',
  已改期: '改期成功',
  待取货: '到店取货',
  待备货: '已支付 · 待备货',
  已发货: '包裹追踪',
  待支付: '待支付订单',
  退款中: '退款进度',
  售后中: '售后进度',
  待确认名额: '名额已释放',
  已签到: '现场签到',
  已使用: '门票已使用',
  已取货: '自提完成',
  已完成: '研学印记',
};
const finish = { park: '已使用', lesson: '研学中', event: '已签到', sauce: '已取货' };
const withdraw = {
  park: ['退票与改期', '提交退票申请', '退款中'],
  event: ['确认取消报名', '确认取消报名', '已取消'],
  lesson: ['申请退课', '确认退课', '已退课'],
  sauce: ['申请售后', '提交售后申请', '售后中'],
};

export function Order() {
  const { page, args, s, go, back, update } = useTour();
  const o = s.orders.find(x => x.id === args.oid);
  const [day, setDay] = useState(o?.day === 27 ? 28 : 27);
  const [note, set] = useState(''),
    [rating, rate] = useState(5);
  if (!o)
    return (
      <>
        <Header>订单详情</Header>
        <Bar main={['查看全部订单', () => go('orders')]} />
      </>
    );
  const { item, id, status, qty } = o,
    info = business[item],
    cost = total(o);
  const ticket = item === 'park',
    lesson = item === 'lesson',
    gift = item === 'sauce',
    event = item === 'event';
  const header = <Row id={item} title={gift ? '李堡麻虾酱 · 双瓶礼盒' : undefined} sub={describe(o)} act={() => go(item)} />;
  const list = gift ? 'goodsorder' : ticket ? 'wallet' : 'regs';
  const open = key => go(key, { oid: id });
  const detail = () => go('order', { oid: id }, true);
  const nav = () => go('planRoute', { id: info.place, oid: id }),
    trip = () => go('choose', { id: gift ? 'market' : item, day: o.day === 27 ? 1 : 0, time: o.slot.slice(0, 5) });
  const details = (
    <>
      <Row title="日期" value={dayName(o.day)} />
      <Row title="时间" value={o.slot} />
      {o.people?.length > 0 && <Row title="参与人" value={o.people.join('、')} />}
      <Row title="订单编号" value={id} />
    </>
  );
  function change(status, changes = {}) {
    update({ orders: s.orders.map(x => (x.id === id ? { ...o, status, ...changes } : x)) });
    detail();
  }
  const complete = done.includes(status);
  if (page === 'rate' && complete && !o.review)
    return (
      <>
        <Header>发表评价</Header>
        {header}
        <div className="ht-center">
          <h2>这次体验怎么样？</h2>
          <div className="ht-stars">
            {[1, 2, 3, 4, 5].map(v => (
              <button key={v} aria-label={v + '星'} onClick={() => rate(v)}>
                <Star weight={rating >= v ? 'fill' : 'regular'} />
              </button>
            ))}
          </div>
          {['不满意', '一般', '还不错', '满意', '非常满意'][rating - 1]}
        </div>
        <textarea
          aria-label="评价内容"
          placeholder="分享这次的体验…"
          maxLength={300}
          value={note}
          onChange={e => set(e.target.value)}
        />
        <Hint>评价仅保存在本机，请勿填写个人隐私信息。</Hint>
        <Bar
          alt={['稍后评价', back]}
          main={[
            '发布评价',
            () => {
              if (!note.trim()) return tell('请填写评价');
              change(status, { review: { rating, note } });
            },
          ]}
        />
      </>
    );
  if (page === 'change' && lesson && ['已预约', '已改期'].includes(status))
    return (
      <>
        <Header>申请改期</Header>
        {header}
        <Row title="原场次" value={dayName(o.day) + ' ' + o.slot} />
        <Title>更换上课日期</Title>
        <Choices
          box
          items={[26, 27, 28].map(d => ['12.' + d, info.slot, d === o.day])}
          value={'12.' + day}
          change={v => setDay(+v.slice(3))}
        />
        <Hint>改期只更新预约，已加入行程的安排请自行核对。</Hint>
        <Bar alt={['取消', back]} main={['确认改期', () => change('已改期', { day })]} />
      </>
    );
  if (page === 'withdraw' && [info.ready, '已发货', '已收货', '待取货', '已改期'].includes(status)) {
    const [name, act, result] = withdraw[item];
    return (
      <>
        <Header>{name}</Header>
        <div className="ht-card">
          {header}
          {details}
        </div>
        {cost > 0 && <Row title="退还金额" value={'¥' + cost} />}
        <textarea
          value={note}
          aria-label="申请原因"
          placeholder="请填写申请原因（选填）"
          maxLength={200}
          onChange={e => set(e.target.value)}
        />
        <Hint>{event ? '取消后原签到凭证失效。' : '提交后原凭证将失效。退款为演示，不涉及真实资金。'}</Hint>
        <Bar
          alt={lesson ? ['申请改期', () => open('change')] : ['暂不取消', back]}
          main={[act, () => change(result, { reason: note })]}
        />
      </>
    );
  }
  const title = stageNames[status] || status;
  if (complete || ended.includes(status)) {
    const later = () => go(gift ? 'goods' : ticket ? 'date' : event ? 'events' : 'study');
    return (
      <>
        <Header>{o.review ? '评价完成' : title}</Header>
        <div className="ht-center">
          <CheckCircle />
          <h2>{o.review ? '感谢你的评价' : title}</h2>
          <p>{complete ? '这次体验已记录在「我的」中。' : '原订单已结束，相关凭证已失效。'}</p>
        </div>
        <div className="ht-card">
          {header}
          <Row title="订单编号" value={id} />
          {o.review && <Row title={'★'.repeat(o.review.rating)} sub={o.review.note} />}
        </div>
        {status === '已收货' && (
          <button className="ht-link" onClick={() => open('withdraw')}>
            申请售后
          </button>
        )}
        <Bar
          alt={['全部订单', () => go('orders')]}
          main={
            complete && !o.review
              ? ['去评价', () => open('rate')]
              : o.review
                ? ['返回发现', () => go('home')]
                : [ticket ? '重新购票' : '继续逛逛', later]
          }
        />
      </>
    );
  }
  if (status === '待支付')
    return (
      <>
        <Header>{title}</Header>
        <div className="ht-center">
          <Clock />
          <h2>等待支付 ¥{cost}</h2>
          <p>请在下单后 15 分钟内支付</p>
        </div>
        <div className="ht-card">
          {header}
          {details}
        </div>
        <button className="ht-link" onClick={() => change('已超时')}>
          模拟支付超时
        </button>
        <Bar alt={['取消订单', () => change('已取消')]} main={['继续支付', () => open('pay')]} />
      </>
    );
  if (status === '退款中' || status === '售后中')
    return (
      <>
        <Header>{title}</Header>
        <div className="ht-center">
          <Clock />
          <h2>{gift ? '售后处理中' : '退款处理中'}</h2>
          <p>¥{cost} 将原路退回（演示）</p>
        </div>
        {header}
        <div className="ht-card">
          <Row title="申请已提交" sub={o.reason || '已收到申请'} />
          <Row title="审核通过" sub="等待模拟返回结果" />
        </div>
        <Bar main={[gift ? '查看售后结果' : '查看到账结果', () => change(gift ? '售后完成' : '已退款')]} />
      </>
    );
  if (['待确认名额', '候补中'].includes(status)) {
    const waiting = status === '候补中';
    return (
      <>
        <Header>{title}</Header>
        <div className="ht-center">
          <Hourglass />
          <h2>{waiting ? '等待空余名额' : '名额已释放'}</h2>
          <p>{waiting ? '有名额释放时将在站内通知你。' : '请确认是否参加本场活动。'}</p>
        </div>
        <div className="ht-card">
          {header}
          {details}
        </div>
        <Bar
          alt={['退出候补', () => change('已退出候补')]}
          main={waiting ? ['模拟释放名额', () => change('待确认名额')] : ['确认参加', () => change('已报名')]}
        />
      </>
    );
  }
  if (status === '研学中')
    return (
      <>
        <Header>研学进行中</Header>
        <Feature short id="lesson" title="签到成功，准备开染" sub="华艺扎染博物馆 · 老师带领" />
        <Title>我的任务</Title>
        <div className="ht-card">
          {['认识三种纹样', '完成扎结与染色', '拆开线绳'].map(t => (
            <Row
              selected={o.tasks?.includes(t) || false}
              key={t}
              title={t}
              act={() => change(status, { tasks: toggle(o.tasks || [], t) })}
            />
          ))}
        </div>
        <Title>最后一个问题</Title>
        <p>展开帆布包，找找看，哪里留下了白花？试着说说为什么。</p>
        <Bar main={['记录我的作品', () => go('work', { id: item, oid: id })]} />
      </>
    );
  if (status === '已发货')
    return (
      <>
        <Header>{title}</Header>
        <h2>包裹已送达</h2>
        <p>模拟物流 · {o.address?.address}</p>
        {header}
        <div className="ht-card ht-timeline">
          {['包裹已签收', '正在派送', '运输途中', '商家已发货'].map((v, i) => (
            <div key={v}>
              <small>
                {i < 2 ? '12.28' : '12.27'} · {['14:20', '08:15', '21:00', '19:15'][i]}
              </small>
              <Row title={v} />
            </div>
          ))}
        </div>
        <Bar alt={['申请售后', () => open('withdraw')]} main={['确认收货', () => change('已收货')]} />
      </>
    );
  if (status === '待备货' || (args.success && status === info.ready)) {
    const msg = gift ? '自提订单已提交' : ticket ? qty + ' 张门票已入票夹' : lesson ? '研学预约成功' : '报名成功';
    return (
      <>
        <Header>{ticket ? '购票成功' : msg}</Header>
        <div className="ht-center">
          <CheckCircle />
          <h2>{msg}</h2>
          <p>{gift ? '备货完成后，凭取货码到店自提。' : '请在「我的」里查看凭证。'}</p>
        </div>
        <div className="ht-card">
          {header}
          {details}
        </div>
        <Row title={gift ? '查看门店' : '留出交通时间'} sub={gift ? '花海里好礼自提点' : '查看位置和出行方式'} act={nav} />
        <Bar
          alt={gift ? ['特产订单', () => go('goodsorder')] : ['加入行程', trip]}
          main={
            gift
              ? ['模拟备货完成', () => change('待取货')]
              : [ticket ? '查看电子票' : lesson ? '查看研学凭证' : '查看签到凭证', detail]
          }
        />
      </>
    );
  }
  return (
    <>
      <Header>{title}</Header>
      <div className="ht-pass">
        {header}
        <div className="ht-code">
          <div />
          {ticket ? 'HA' : gift ? 'TH' : event ? 'HD' : 'YX'} {id}
          <small>演示凭证 · 不可核销</small>
        </div>
        {details}
        <Row
          title={gift ? '取货门店' : '使用地点'}
          value={gift ? '花海里好礼自提点' : lesson ? '华艺扎染博物馆' : places[info.place][0]}
          act={nav}
        />
      </div>
      <Actions
        items={[
          [<NavigationArrow key="nav" />, '去这里', nav],
          [<Path key="trip" />, '加入行程', trip],
          ...(lesson ? [[<Calendar key="cal" />, '申请改期', () => open('change')]] : []),
          [
            <ArrowUUpLeft key="undo" />,
            gift ? '申请售后' : ticket ? '退票改期' : lesson ? '申请退课' : '取消报名',
            () => open('withdraw'),
          ],
        ]}
      />
      <Hint>演示凭证仅供体验，模拟完成后不可再次使用。</Hint>
      <Bar
        alt={['返回列表', () => go(list)]}
        main={[
          ticket ? '模拟核销' : event ? '模拟签到' : lesson ? '签到并开始体验' : '模拟取货',
          () => change(finish[item]),
        ]}
      />
    </>
  );
}
