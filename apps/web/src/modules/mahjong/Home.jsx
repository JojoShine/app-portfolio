import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ActionSheet } from 'antd-mobile';
import { CalendarBlank, CaretDown, Check, Headset, LockSimple, MapPin, NavigationArrow } from '@phosphor-icons/react';
import { useMahjong } from './context';
import { date, dayName, free, slots, status } from './time';
import { DatePicker, Nav, Photo, Price, StoreGuide, Support } from './UI';
import hero from './assets/hero.webp';

export default function Home() {
  const { stores, store, setStore, rooms, now, orders, day, busy } = useMahjong();
  const [type, setType] = useState('全部');
  const navigate = useNavigate();
  const today = dayName(day, now);
  const active = orders.filter(o => status(o, now) === '使用中');
  const available = rooms.filter(r => r.store === store.id && (type === '全部' || r.type === type));
  function chooseStore() {
    ActionSheet.show({ popupClassName: 'mj-sheet', extra: '选择门店', cancelText: '取消', closeOnAction: true,
      actions: stores.map(s => ({ key: String(s.id), text: s.id === store.id ? <span className="mj-current">{s.name}<Check weight="bold"/></span> : s.name,
        description: s.address, onClick: () => setStore(s.id) })),
    });
  }
  return <div className="mj-home mj-with-nav">
    <h1 className="mj-brand"><i aria-hidden="true">發</i>雀喜自助麻将</h1>
    <img className="mj-hero" src={hero} alt="好手气，开一局！"/>
    <section className="mj-card mj-store">
      <div className="mj-row">
        <button onClick={chooseStore}>{store.name}<CaretDown size={16} weight="bold"/></button>
        <span>24小时营业</span>
      </div>
      <p><MapPin size={17} weight="fill"/>{store.address}</p>
      <div className="mj-actions">
        <StoreGuide store={store}><NavigationArrow weight="duotone"/>门店导航</StoreGuide>
        <button onClick={() => navigate(active.length === 1 ? '/mahjong/orders/' + active[0].id : '/mahjong/orders?tab=使用中')}>
          <LockSimple weight="duotone"/>一键开门</button>
        <Support><Headset weight="duotone"/>联系客服</Support>
      </div>
    </section>
    <section className="mj-list">
      <div className="mj-row">
        <h2>包间预订</h2>
        <DatePicker><CalendarBlank size={18}/>{today} {date(day)}<CaretDown size={14}/></DatePicker>
      </div>
      <div className="mj-tabs">
        {['全部','标准间','舒适间','豪华间'].map(t => <button key={t} aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}
      </div>
      {available.map(room => {
        const full = !slots(day, now).some(t => free(busy, room.id, t === 'now' ? now : t, 2));
        const occupied = busy.some(b => b.roomId === room.id && b.start <= now && now < b.end);
        const tag = full ? '已订满' : today !== '今天' ? '可预订' : occupied ? '使用中' : '空闲中';
        return <Link key={room.id} className="mj-card mj-room" to={'/mahjong/rooms/' + room.id}>
          <Photo room={room}><span className={full || tag === '使用中' ? 'mj-tag taken' : 'mj-tag'}>{tag}</span></Photo>
          <div className="mj-room-copy">
            <h3>{room.name} · {room.type}</h3>
            <p><span>{room.seats}人</span><span>{room.feature}</span></p>
            <div className="mj-row"><Price hourly amount={room.rate}/><b className="mj-btn">{full ? '改期' : '预订'}</b></div>
          </div>
        </Link>;
      })}
    </section>
    <Nav/>
  </div>;
}
