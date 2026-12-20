import { useState } from 'react';
import {
  Bell,
  Gear,
  Wallet,
  Ticket,
  Star,
  ArrowUUpLeft,
  Bookmark,
  Camera,
  Clock,
  Question,
  Storefront,
} from '@phosphor-icons/react';
import { useFood } from './context';
import { shops, refundable, serviced, used, amount, stamp, expires, deadline } from './model';
import { Head, Bar, Dock, Pic, Row, Product, Stars, Hint, Sheet, Search, Tabs, List, Grid, Polaroid, Title } from './UI';

function Profile() {
  const { s, update, go } = useFood(),
    [modal, set] = useState(false),
    [name, type] = useState(s.name);
  const vouchers = s.orders.filter(o => o.status === '待使用').length,
    reviews = s.orders.filter(o => o.review).length;
  return (
    <>
      <Head
        right={
          <div>
            <button aria-label="消息中心" onClick={() => go('messages')}>
              <Bell />
            </button>
            <button aria-label="设置" onClick={() => set(true)}>
              <Gear />
            </button>
          </div>
        }
      >
        我的
      </Head>
      <div className="hf-product">
        <Pic name="portrait" cls="hf-avatar" />
        <span>
          <h2>{s.name}</h2>
          <small>海安 · 食客手记</small>
        </span>
        <button className="hf-outline tiny" onClick={() => set(true)}>
          编辑资料
        </button>
      </div>
      <div className="hf-between hf-count">
        {[
          [s.saved.length, '收藏', 'favorites'],
          [s.posts.length, '篇笔记', 'posts'],
          [reviews, '条评价', 'my-reviews'],
          [vouchers, '张待用', 'tickets'],
        ].map(([n, t, path]) => (
          <button key={t} onClick={() => go(path)}>
            <strong>{n}</strong> {t}
          </button>
        ))}
      </div>
      <section className="hf-card hf-pass">
        <div className="hf-between">
          <Pic name="ticket" cls="hf-icon" />
          <div>
            <b>我的团购券</b>
            <small>{vouchers} 张待使用</small>
          </div>
          <button className="hf-btn tiny" onClick={() => go('tickets')}>
            去用券
          </button>
        </div>
      </section>
      <section className="hf-card">
        <Title link={['全部订单', () => go('orders')]}>我的订单</Title>
        <div className="hf-count">
          {[
            ['待付款', Wallet],
            ['待使用', Ticket],
            ['待评价', Star],
            ['退款售后', ArrowUUpLeft],
          ].map(([t, I], i) => (
            <button key={i} onClick={() => go(i === 3 ? 'refunds' : 'orders', { tab: i === 3 ? 0 : i + 1 })}>
              <I />
              {t}
            </button>
          ))}
        </div>
      </section>
      <section className="hf-card hf-profile-menu">
        {[
          ['收藏的店', 'favorites', Bookmark, s.saved.length + ' 家'],
          ['我的探店', 'posts', Camera, s.posts.length + ' 篇'],
          ['我的评价', 'my-reviews', Star, reviews + ' 条'],
          ['浏览记录', 'history', Clock],
          ['帮助与客服', 'help', Question],
          ['商家核销端', 'scan', Storefront],
        ].map(([t, path, I, count]) => (
          <button key={path} onClick={() => go(path)}>
            <I />
            <span>{t}</span>
            {count && <small>{count}</small>}
          </button>
        ))}
      </section>
      <Dock />
      {modal && (
        <Sheet title="编辑资料" close={() => set(false)}>
          <input aria-label="昵称" value={name} maxLength={14} onChange={e => type(e.target.value)} />
          <Bar
            main={[
              '保存',
              name.trim() &&
                (() => {
                  update({ name: name.trim() });
                  set(false);
                }),
            ]}
          />
        </Sheet>
      )}
    </>
  );
}
const questions = [
  ['扫码失败怎么办？', '确认门店名称和券状态，请店员输入完整券码。已经核销的券请勿重复使用。'],
  ['支付后没找到团购券', '在我的订单里查看支付结果。待使用订单中可以直接出示券码。'],
  ['退款没有到账怎么办？', '在退款 / 售后中查看进度，原路退回后请核对支付账户。'],
  ['使用后如何申请售后？', '在待评价订单详情选择申请售后，并补充问题描述和凭证。'],
];
function Help() {
  const { s, order, go } = useFood(),
    [o, select] = useState(order || s.orders[0]),
    [q, type] = useState(''),
    [active, set] = useState(0),
    [modal, open] = useState('');
  return (
    <>
      <Head>帮助与客服</Head>
      <Search text={q} change={type} placeholder="搜问题，例如券码失效" />
      <Title>选择要咨询的订单</Title>
      <section className="hf-card">
        <Product id={o.shop} qty={o.qty} />
        <Row label={o.status} act={() => open('orders')} value="更换订单" />
      </section>
      <Title>常见问题</Title>
      <section className="hf-card">
        {questions
          .filter(pair => pair.join('').includes(q))
          .map(([t, a], i) => (
            <div key={t}>
              <Row label={t} act={() => set(i === active ? -1 : i)} />
              {active === i && <p>{a}</p>}
            </div>
          ))}
      </section>
      <Hint>客服不会向你索要支付密码或完整团购券码。</Hint>
      <Bar main={['转人工客服', () => open('help')]} />
      {modal === 'orders' && (
        <Sheet title="切换订单" close={() => open('')}>
          {s.orders.map(v => (
            <Row
              key={v.id}
              label={shops[v.shop].name + ' · ' + v.status}
              value={v.id}
              act={() => {
                select(v);
                open('');
              }}
            />
          ))}
        </Sheet>
      )}
      {modal === 'help' && (
        <Sheet title="演示客服" close={() => open('')}>
          <p>该订单当前状态为「{o.status}」。演示环境没有人工坐席，可在订单内继续处理。</p>
          <Bar main={['查看订单', () => go('order/' + o.id)]} />
        </Sheet>
      )}
    </>
  );
}
function Messages() {
  const { go, s } = useFood(),
    [tab, set] = useState(0);
  const rows = [
    ...s.orders
      .filter(o => o.paid)
      .map(o => [
        o.requested ? 2 : 1,
        shops[o.shop].name + ' · ' + o.status,
        shops[o.shop].deal + ' × ' + o.qty + ' · ¥' + amount(o),
        (o.requested ? 'progress/' : 'order/') + o.id,
      ]),
    ...s.posts.map(p => [3, '手记状态更新', p.title, 'posts', { tab: p.status }]),
    ...s.orders.filter(o => o.review?.reply).map(o => [3, '商家回复了你的评价', o.review.reply, 'my-reviews']),
  ];
  return (
    <>
      <Head>消息中心</Head>
      <Tabs items={['全部', '订单', '退款', '互动']} value={tab} change={set} />
      {rows
        .filter(([k]) => !tab || tab === k)
        .map(([kind, title, body, path, args], i) => {
          const Icon = [null, Ticket, ArrowUUpLeft, Bell][kind];
          return (
            <section key={i} className="hf-card">
              <h2>
                <Icon />
                {title}
              </h2>
              <Row label={body} value={kind === 2 ? '查看进度' : '查看'} act={() => go(path, args)} />
            </section>
          );
        })}
    </>
  );
}
export default function Account() {
  const { s, page, args, now, go } = useFood(),
    [tab, set] = useState(args.tab || 0),
    [q, type] = useState('');
  if (page === 'me') return <Profile />;
  if (page === 'help') return <Help />;
  if (page === 'messages') return <Messages />;
  if (page === 'favorites' || page === 'history') {
    const history = page === 'history',
      ids = history ? s.history : [s.saved, s.bookmarks, s.deals][tab];
    return (
      <>
        <Head>{history ? '浏览记录' : '我的收藏'}</Head>
        {!history && <Tabs items={['门店', '探店手记', '团购']} value={tab} change={set} />}
        {!ids.length ? (
          <div className="hf-empty">
            {history ? <Clock /> : <Bookmark />}
            {history ? '暂无浏览记录' : '还没有收藏' + ['门店', '探店手记', '团购'][tab]}
          </div>
        ) : tab === 1 ? (
          ids.map(k => <Polaroid key={k} id={k} />)
        ) : tab === 2 ? (
          <Grid ids={ids} />
        ) : (
          <List ids={ids} />
        )}
        <Bar
          main={
            ids.length ? ['在地图上查看', () => go('map', { ids })] : ['去逛逛', () => go(tab === 1 ? 'notes' : 'group')]
          }
        />
      </>
    );
  }
  const tickets = page === 'tickets',
    refunds = page === 'refunds',
    reviews = page === 'my-reviews';
  const labels = tickets
    ? ['待使用', '已使用', '已失效']
    : refunds
      ? ['全部', '处理中', '已完成']
      : reviews
        ? ['全部评价', '有图', '收到回复']
        : ['全部', '待付款', '待使用', '待评价', '退款售后'];
  const rows = s.orders.filter(o => {
    const t = o.status,
      after = serviced.includes(t) || refundable.includes(t) || t === '已退款';
    if (tickets) return o.paid && [t === '待使用', used.includes(t), after && !o.used][tab];
    if (refunds) return after && [true, refundable.includes(t) || t === '售后中', ['已退款', '售后已解决'].includes(t)][tab];
    if (reviews) return o.review && [true, o.review.pics.length, o.review.reply][tab];
    return (
      (o.id + shops[o.shop].name + shops[o.shop].deal).includes(q.trim()) &&
      (!tab || (tab === 4 ? after : t === labels[tab]))
    );
  });
  return (
    <>
      <Head>{tickets ? '我的团购券' : refunds ? '退款 / 售后' : reviews ? '我的评价' : '我的订单'}</Head>
      <Tabs items={labels} value={tab} change={set} />
      {page === 'orders' && <Search text={q} change={type} placeholder="搜订单号、门店或套餐" />}
      {!rows.length && <p className="hf-center">这里暂时没有记录</p>}
      {rows.map(o => {
        const t = o.status,
          active = t === '待使用',
          visit = path => () => go(path + '/' + o.id),
          detail = visit('order');
        const action =
          t === '待付款'
            ? ['继续支付', visit('pay')]
            : active
              ? [tickets ? '出示券码' : '去使用', visit('ticket')]
              : t === '待评价'
                ? ['去评价', visit('review')]
                : o.requested
                  ? ['查看进度', visit('progress')]
                  : ['再来一单', () => go('checkout/' + o.shop)];
        return (
          <section key={o.id} className={'hf-card hf-order' + (active && tickets ? ' hf-pass' : '')}>
            {reviews ? (
              <>
                <div className="hf-between">
                  <b>{o.review.anonymous ? '匿名食客' : s.name}</b>
                  <Stars score={o.review.score} />
                </div>
                <p>{o.review.text}</p>
                <div className="hf-pics">
                  {o.review.pics.map((k, i) => (
                    <Pic key={i} name={k} />
                  ))}
                </div>
                {o.review.reply && <p className="hf-reply">商家回复 · {o.review.reply}</p>}
              </>
            ) : (
              <>
                <Row label={shops[o.shop].name} value={<em>{t}</em>} act={detail} />
                <Product id={o.shop} qty={o.qty} compact />
              </>
            )}
            <div className="hf-between">
              <button onClick={detail}>
                {active
                  ? '有效期至 ' + stamp(expires(o)).slice(0, 10)
                  : t === '待付款'
                    ? '还剩 ' + new Date(deadline(o) - now).toISOString().slice(14, 19)
                    : '订单详情 · ¥' + amount(o)}
              </button>
              <button className="hf-btn tiny" onClick={action[1]}>
                {action[0]}
              </button>
            </div>
          </section>
        );
      })}
      {tickets && (
        <>
          <Title>附近还有好团</Title>
          <Grid ids={['fen', 'fish']} />
        </>
      )}
      {page !== 'orders' && <Bar main={refunds ? ['联系平台客服', () => go('help')] : ['继续逛团购', () => go('group')]} />}
    </>
  );
}
