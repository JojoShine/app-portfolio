import { useState } from 'react';
import {
  Ticket,
  Heart,
  Stamp,
  Footprints,
  Clock,
  QrCode,
  Package,
  ArrowUUpLeft,
  Calendar,
  Path,
  Bell,
  Users,
  Headphones,
  Bookmark,
  ShareNetwork,
  ShoppingBag,
  Gift,
  Plus,
  User,
  Star,
  CheckCircle,
  MapPin,
  ChatCircle,
} from '@phosphor-icons/react';
import { useTour, tell } from './context';
import { periods, places, toggle, sights, routes, shops, shopsForPhase } from './model';
import { Pic, Header, MoreLink, Title, Row, Rows, Grid, Feature, Dock, Actions, Bar, Hint, Choices } from './UI';

export function Account() {
  const { s, page, go, update, back, args } = useTour();
  const nav = key => () => go(key);
  const [tab, pick] = useState(0);
  const services = [
    [<Calendar key="c" />, '活动与研学报名', 'regs'],
    [<Path key="p" />, '历史行程', 'history'],
    [<Bell key="b" />, '消息与提醒', 'messages'],
    [<Users key="u" />, '常用出行人', 'people'],
    [<Headphones key="h" />, '帮助与反馈', 'help'],
  ];
  if (page === 'me')
    return (
      <>
        <Header>我的</Header>
        <div className="ht-profile">
          <Pic id="water" />
          <span>
            <h2>海安漫游客</h2>
            <small>旅行手册 · 体验账号</small>
          </span>
        </div>
        <Actions
          items={[
            [<Ticket key="t" />, '票夹', nav('wallet')],
            [<Heart key="h" />, '收藏', nav('saved')],
            [<Stamp key="s" />, '印记', nav('stamps')],
            [<Footprints key="f" />, '足迹', nav('foot')],
          ]}
        />
        <Title link={['全部订单', nav('orders')]}>我的订单</Title>
        <section className="ht-card">
          <Actions
            items={[
              [<Clock key="p" />, '待支付', () => go('orders', { tab: '待支付' })],
              [<QrCode key="t" />, '待使用', () => go('orders', { tab: '待使用' })],
              [<Package key="b" />, '待收货', nav('goodsorder')],
              [<ArrowUUpLeft key="r" />, '退款售后', () => go('orders', { tab: '退款售后' })],
            ]}
          />
        </section>
        <Title>旅行服务</Title>
        <div className="ht-menu">
          {services.map(([icon, title, key]) => (
            <Row key={key} icon={icon} title={title} act={nav(key)} />
          ))}
        </div>
        <Dock />
      </>
    );
  if (page === 'more')
    return (
      <>
        <Header>更多服务</Header>
        <Title>旅行常用</Title>
        {[
          [<Bookmark key="k" />, '我的收藏', 'saved'],
          services[2],
          [<Ticket key="t" />, '票夹与预约', 'wallet'],
          [<ShoppingBag key="o" />, '我的订单', 'orders'],
          [<ShareNetwork key="s" />, '分享我的旅行计划', 'share'],
          services[4],
        ].map(([icon, title, key]) => (
          <Row key={key} icon={icon} title={title} act={nav(key)} />
        ))}
        <Title>切换时段</Title>
        <Choices value={s.phase} items={periods} change={phase => update({ phase })} />
        <Hint>本机体验，场景、地图、订单和凭证仅作示意。请勿填写真实隐私信息。</Hint>
        <Bar alt={['返回上一页', back]} main={['返回发现', nav('home')]} />
      </>
    );
  if (page === 'saved' || page === 'wish') {
    const wish = page === 'wish';
    const items = wish
      ? s.wish
      : s.saved.filter(
          k =>
            [true, [...sights, ...shops].includes(k), !!routes[k], ['past', 'read', 'readstudy', 'notice'].includes(k)][tab],
        );
    return (
      <>
        <Header>{wish ? '手信清单' : '我的收藏'}</Header>
        {!wish && <Choices value={tab} items={['全部', '地点', '线路', '游讯']} change={pick} />}
        {!items.length && <p>还没有收藏，去发现喜欢的{wish ? '海安好礼' : '内容'}吧。</p>}
        <Grid items={items.slice(0, 2)} />
        <Rows items={items.slice(2)} />
        {!wish && <Row title="手信清单" icon={<Gift />} sub="查看收藏的海安好礼" act={nav('wish')} />}
        <Bar main={wish ? ['去逛好礼', nav('goods')] : ['加入行程', nav('choose')]} />
      </>
    );
  }
  if (page === 'messages')
    return (
      <>
        <Header>消息与提醒</Header>
        {s.orders.map(o => (
          <Row key={o.id} id={o.item} sub={'订单 ' + o.id + ' · ' + o.status} act={() => go('order', { oid: o.id })} />
        ))}
        <Row id="notice" sub="开放时间与预约要求" act={nav('notice')} />
        <Bar main={['查看我的报名', nav('regs')]} />
      </>
    );
  if (page === 'history')
    return (
      <>
        <Header>行程档案</Header>
        {s.history.length === 0 && <p>完成旅行后，可在这里查看回忆。</p>}
        {s.history.map((trip, i) => (
          <Row
            key={i}
            id="water"
            title={trip.name}
            sub={trip.count + ' 人 · ' + trip.days.flat().length + ' 个地点'}
            act={() => go('memory', { archive: i })}
          />
        ))}
        <Row title="我的足迹" icon={<Footprints />} act={nav('foot')} />
        <Row title="研学印记" icon={<Stamp />} act={nav('stamps')} />
        <Bar main={['新建行程', nav('create')]} />
      </>
    );
  if (page === 'foot' || page === 'stamps') {
    const foot = page === 'foot',
      list = foot ? s.foot : Object.keys(s.notes),
      next = foot
        ? shopsForPhase(s.phase).filter(id => !s.foot.some(entry => entry.id === id)).slice(0, 2)
        : ['lesson', 'arch'];
    return (
      <>
        <Header>{foot ? '我的足迹' : '研学印记'}</Header>
        {args.saved && (
          <div className="ht-center">
            <CheckCircle />
            <h2>{foot ? '打卡完成' : args.id === 'arch' ? '青墩寻迹研学印记' : '华艺扎染研学印记'}</h2>
            <p>记录已保存在本机。</p>
          </div>
        )}
        {list.map(v => {
          const key = foot ? v.id : v;
          const note = foot ? v.note : s.notes[key];
          const sub = !foot ? '我的研学记录' : v.rating ? '★'.repeat(v.rating)
            : new Date(v.checkedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'short' }) + ' 打卡';
          return (
            <div className="ht-card" key={key}>
              <Row id={key} sub={sub} act={() => go(key)} />
              {note && <p>{note}</p>}
            </div>
          );
        })}
        {!list.length && <p>还没有{foot ? '打卡足迹' : '研学印记'}，去逛逛吧。</p>}
        {next.length > 0 && (
          <>
            <Title>下一站去哪里？</Title>
            <Grid items={next} />
          </>
        )}
        <Bar
          alt={foot ? ['继续探店', nav('shops')] : ['研学手册', nav('study')]}
          main={args.oid ? ['去评价', () => go('rate', { oid: args.oid })] : ['回到我的行程', nav('trip')]}
        />
      </>
    );
  }
  return (
    <>
      <Header>反馈记录</Header>
      {s.feedback.map((text, i) => (
        <Row key={i} title="已记录 · 仅本机" sub={text} icon={<ChatCircle />} />
      ))}
      {!s.feedback.length && <p>还没有反馈记录。</p>}
      <Bar main={['返回我的', nav('me')]} />
    </>
  );
}

export function People() {
  const { s, update, go, back, args } = useTour();
  const [list, choose] = useState(args.chosen || []),
    [adding, add] = useState(false),
    [name, set] = useState('');
  const limit = args.draft?.qty || 1;
  if (adding)
    return (
      <>
        <Header>添加同行人</Header>
        <Title>同行人昵称</Title>
        <input placeholder="请使用示例昵称" maxLength={16} value={name} onChange={e => set(e.target.value)} />
        <Hint>仅用于演示，请勿填写真实姓名与证件号码。</Hint>
        <Bar
          alt={['取消', () => add(false)]}
          main={[
            '保存同行人',
            () => {
              if (!name.trim() || s.people.includes(name.trim())) return tell('请输入未使用的昵称');
              update({ people: [...s.people, name.trim()] });
              set('');
              add(false);
            },
          ]}
        />
      </>
    );
  return (
    <>
      <Header>常用出行人</Header>
      <Title>选择同行伙伴</Title>
      <div className="ht-card">
        {s.people
          .filter(n => !args.select || n !== '小游客')
          .map(n => (
            <Row
              key={n}
              icon={<User />}
              title={n}
              selected={args.select ? list.includes(n) : undefined}
              sub={n === '小游客' ? '儿童 · 8 岁' : '示例出行人'}
              act={args.select ? () => choose(limit === 1 ? [n] : toggle(list, n).slice(0, limit)) : undefined}
            />
          ))}
      </div>
      <Title>信息管理</Title>
      <Row title="添加同行人" icon={<Plus />} sub="完善出行资料" act={() => add(true)} />
      <Hint>
        {args.select ? '请选择 ' + limit + ' 名出行人，仅用于本机演示。' : '请使用示例资料，不需提供真实身份信息。'}
      </Hint>
      <Bar
        main={
          args.select
            ? [
                '返回确认',
                () => {
                  if (list.length !== limit) return tell('请选择 ' + limit + ' 名出行人');
                  go(args.returnPage, { item: args.draft.item, draft: args.draft, chosen: list }, true);
                },
              ]
            : ['完成', back]
        }
      />
    </>
  );
}

export function Journal() {
  const { s, go, args, page, update } = useTour();
  const help = page === 'help',
    shop = page === 'checkin';
  const id = args.id || (shop ? 'cafe' : 'arch');
  const [note, set] = useState(s.notes[id] || ''),
    [rating, rate] = useState(5);
  function submit() {
    if (!note.trim() && !shop) return tell('请填写内容');
    if (help) {
      update({ feedback: [note, ...s.feedback] });
      go('feedback', {}, true);
      return;
    }
    if (shop) update({ foot: [{ id, note, rating }, ...s.foot.filter(v => v.id !== id)] });
    else
      update({
        notes: { ...s.notes, [id]: note },
        orders: s.orders.map(o => (o.id === args.oid && o.status === '研学中' ? { ...o, status: '已完成' } : o)),
      });
    go(shop ? 'foot' : 'stamps', { id, oid: args.oid, saved: true }, true);
  }
  return (
    <>
      <Header>{help ? '帮助与反馈' : shop ? '小店打卡' : '研学记录'}</Header>
      {help ? (
        <>
          <Title>常见问题</Title>
          <Row title="找不到门票？" icon={<Ticket />} act={() => go('wallet')} />
          <Row title="需要改期或退票？" icon={<Calendar />} act={() => go('rules')} />
          <Row title="收到的礼盒有问题？" icon={<Package />} act={() => go('goodsorder')} />
        </>
      ) : (
        <Feature
          id={id}
          short
          title={shop ? places[id][0] : id === 'arch' ? '我的青墩发现' : '我的第一朵蓝花'}
          sub={places[id][1]}
        />
      )}
      <Title>{help ? '意见反馈' : shop ? '这次体验怎么样？' : id === 'arch' ? '我的观察发现' : '我的扎染发现'}</Title>
      {shop && (
        <div className="ht-stars">
          {[1, 2, 3, 4, 5].map(i => (
            <button key={i} aria-label={i + ' 星'} onClick={() => rate(i)}>
              <Star weight={i <= rating ? 'fill' : 'regular'} />
            </button>
          ))}
        </div>
      )}
      <textarea
        aria-label="记录内容"
        value={note}
        maxLength={400}
        placeholder={help ? '描述遇到的问题…' : shop ? '记下喜欢的菜，或这家店的小发现…' : '写下这次的小发现…'}
        onChange={e => set(e.target.value)}
      />
      {shop && <Row title="确认地点" value={places[id][1]} icon={<MapPin />} act={() => go('planRoute', { id })} />}
      <Hint>{help ? '演示反馈只保存在本机，不会发送给商家或客服。' : '仅保存在本机，只有自己可见。'}</Hint>
      {help && (
        <MoreLink onClick={() => go('feedback')}>查看反馈记录</MoreLink>
      )}
      <Bar main={[help ? '提交反馈' : shop ? '保存到足迹' : '保存并点亮印章', submit]} />
    </>
  );
}
