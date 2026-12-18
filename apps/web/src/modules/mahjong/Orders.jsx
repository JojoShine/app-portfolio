import AppImage from '../../shared/components/AppImage';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ActionSheet, Dialog, Toast } from 'antd-mobile';
import { CaretRight, ClockClockwise, Headset, LockSimpleOpen, NavigationArrow, Storefront, Timer } from '@phosphor-icons/react';
import { useMahjong } from './context';
import { HOUR, free, interval, remaining, status } from './time';
import { Agreement, Header, Nav, Photo, Price, StoreGuide, Support } from './UI';
import bird from './assets/door.webp';
import notebook from './assets/orders.webp';

const tabs = ['全部', '待使用', '使用中', '已完成', '已取消'];

export function Orders() {
  const { orders, now, rooms, stores } = useMahjong();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || '全部';
  const list = orders.filter(order => tab === '全部' || status(order, now) === tab);
  return <div className="mj-orders mj-with-nav">
    <Header title="我的订单"/>
    <div className="mj-order-tabs" role="group" aria-label="订单状态">{tabs.map(t =>
      <button key={t} aria-pressed={tab === t} onClick={() => setParams({ tab: t }, { replace: true })}>{t}</button>)}</div>
    {!list.length && <div className="mj-empty"><AppImage src={notebook} alt=""/>
      <h3>{tab === '使用中' ? '暂无使用中的包间' : tab === '全部' ? '还没有预约记录' : '暂无' + tab + '的订单'}</h3>
      <p>{tab === '使用中' ? '预约开始后，可在这里自助开门' : '挑个喜欢的包间，和朋友开一局'}</p>
      <Link className="mj-btn" to="/mahjong">预订包间</Link></div>}
    {list.map(order => {
      const room = rooms.find(r => r.id === order.roomId);
      const store = stores.find(s => s.id === room.store);
      const state = status(order, now);
      const hours = (order.end - order.start) / HOUR;
      return <Link className="mj-card mj-order" key={order.id} to={'/mahjong/orders/' + order.id}>
        <div className="mj-row"><b><Storefront weight="duotone"/>{store.name}</b><span className="mj-status" data-state={state}>{state}</span></div>
        <div className="mj-room-line"><Photo room={room}/>
          <div><h3>{room.name} · {room.type}</h3><p>{interval(order.start, order.end, now)}</p></div>
        </div>
        <div className="mj-row mj-order-bottom"><span>{hours}小时 <Price amount={order.rate * hours - (order.discount || 0)}/></span>
          {state === '使用中' ? <span className="mj-btn">自助开门</span> : <span className="mj-order-link">查看详情<CaretRight/></span>}
        </div>
      </Link>;
    })}
    <Nav/>
  </div>;
}

export function OrderDetail() {
  const { id } = useParams();
  const { orders, rooms, stores, now, busy, save, saving } = useMahjong();
  const order = orders.find(o => o.id === id);
  if (!order) return <><Header title="订单详情" back="/mahjong/orders"/><div className="mj-empty">未找到该订单</div></>;
  const room = rooms.find(r => r.id === order.roomId);
  const store = stores.find(s => s.id === room.store);
  const state = status(order, now);
  const active = state === '使用中';
  const waiting = state === '待使用';
  const path = '/' + id + '/';
  const hours = (order.end - order.start) / HOUR;
  async function cancel() {
    if (await Dialog.confirm({ className: 'mj-dialog', title: '确认取消本次预约？', content: '取消后将释放预订时段。模拟支付不涉及实际扣款。', confirmText: '取消预约', cancelText: '保留订单' })) {
      if (await save(path + 'cancel', {})) Toast.show('预约已取消');
    }
  }
  async function open() {
    if (await save(path + 'open', {})) Toast.show({ icon: 'success', content: '模拟开门成功' });
  }
  function extend() {
    ActionSheet.show({ popupClassName: 'mj-sheet', extra: '包间续时 · 模拟支付', cancelText: '取消', closeOnAction: true,
      actions: [1, 2, 3, 4].map(n => {
        const allowed = hours + n <= 24 && free(busy, room.id, order.end, n);
        return { key: String(n), text: n + '小时 ¥' + n * order.rate, disabled: !allowed,
          description: allowed ? interval(order.end, order.end + n * HOUR, now) : '后续时段不可用',
          onClick: async () => {
            if (await Dialog.confirm({ className: 'mj-dialog', title: '确认续时 ' + n + ' 小时？', content: '模拟支付 ¥' + (n * order.rate), confirmText: '确认续时' })) {
              if (await save(path + 'extend', { hours: n, endsAt: order.endsAt })) Toast.show('续时成功');
            }
          } };
      }),
    });
  }
  return <div className="mj-door">
    <Header title={active ? '自助开门' : '订单详情'} back="/mahjong/orders"/>
    <div className="mj-door-title">
      <AppImage src={bird} alt=""/>
      <b className="mj-status" data-state={state}>{state}</b>
      <h1>{room.name} · {room.type}</h1>
      <p><Storefront size={18}/>{store.name}</p>
    </div>
    <section className="mj-card mj-control">
      {(active || waiting) && <><p>{active ? '剩余时间' : '距离开始'}</p>
        <strong>{remaining((active ? order.end : order.start) - now)}</strong></>}
      <p>{interval(order.start, order.end, now)}</p>
      {active ? <>
        <button className="mj-unlock" disabled={saving} onClick={open}><LockSimpleOpen size={58} weight="fill"/>一键开门</button>
        <p className="mj-hint">{order.openedAt ? '已模拟开门，可再次点击' : '到店后点击，可重复开门（模拟）'}</p>
      </> : waiting ? <p className="mj-hint">预约开始后可自助开门</p> : <Link className="mj-btn" to={'/mahjong/rooms/' + room.id}>再次预订</Link>}
      <div className="mj-actions">
        {active && <button disabled={saving} onClick={extend}><ClockClockwise weight="duotone"/>包间续时</button>}
        <StoreGuide store={store}><NavigationArrow weight="duotone"/>门店导航</StoreGuide>
        <Support><Headset weight="duotone"/>联系客服</Support>
      </div>
    </section>
    <div className="mj-card mj-guide">
      <div className="mj-row"><h2>到店指引</h2><StoreGuide store={store}>查看详情<CaretRight/></StoreGuide></div>
      <div className="mj-room-line"><Photo room={room}/><div>{store.address}<p>{store.guide}</p></div></div>
    </div>
    <div className="mj-card mj-bill">
      {order.discount > 0 && <div className="mj-row">新人包间抵扣券<span className="mj-green">−¥{order.discount}</span></div>}
      <div className="mj-row">订单金额（模拟）<Price amount={hours * order.rate - (order.discount || 0)}/></div>
      <p className="mj-sub">订单编号 {order.id}</p>
      {waiting && (order.start - now >= HOUR / 2 ? <button disabled={saving} onClick={cancel}>取消预约</button> :
        <p className="mj-sub">距开始不足 30 分钟，无法取消</p>)}
    </div>
  </div>;
}

export function Account() {
  const { orders, now, store } = useMahjong();
  return <div className="mj-me mj-with-nav">
    <Header title="我的"/>
    <div className="mj-door-title"><AppImage src={notebook} alt=""/><h1>雀喜牌友</h1><p><Storefront size={18}/>{store.name}</p></div>
    <section className="mj-card">
      <Link className="mj-row" to="/mahjong/orders"><h2>我的订单</h2><span>全部订单<CaretRight/></span></Link>
      <div className="mj-stats">{tabs.slice(1).map(tab => {
        const count = orders.filter(o => status(o, now) === tab).length;
        return <Link className={tab === '使用中' && count ? 'is-active' : undefined} to={'/mahjong/orders?tab=' + tab} key={tab}>
          <b>{count}</b>{tab}
        </Link>;
      })}</div>
    </section>
    <section className="mj-card mj-menu">
      <Link to="/mahjong/orders?tab=使用中"><Timer weight="duotone"/>自助开门与续时<CaretRight/></Link>
      <StoreGuide store={store}><NavigationArrow weight="duotone"/>门店导航<CaretRight/></StoreGuide>
      <Support><Headset weight="duotone"/>联系客服<CaretRight/></Support>
      <Agreement menu/>
    </section>
    <Nav/>
  </div>;
}
