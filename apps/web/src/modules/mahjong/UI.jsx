import AppImage from '../../shared/components/AppImage';
import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, NavLink } from 'react-router-dom';
import { ActionSheet, Dialog, ImageViewer } from 'antd-mobile';
import { ArrowsOutSimple, CaretLeft, CaretRight, Check, ClipboardText, FileText, House, User, X } from '@phosphor-icons/react';
import { catalogSlotUrl } from '../../shared/utils/image';
import { useMahjong } from './context';
import { date, dayName } from './time';

export function Header({ title, back = '/mahjong', backState }) {
  return <header className="mj-head">
    <Link aria-label="返回" to={back} state={backState} replace><CaretLeft size={24}/></Link><h1>{title}</h1>
  </header>;
}
Header.propTypes = { title: PropTypes.string, back: PropTypes.string, backState: PropTypes.object };

export function Nav() {
  return <nav className="mj-nav mj-fixed">
    {[[House,'首页',''], [ClipboardText,'订单','/orders'], [User,'我的','/me']].map(([Icon,label,path]) =>
      <NavLink key={label} to={'/mahjong' + path} end replace>
        {({ isActive }) => <><Icon size={25} weight={isActive ? 'fill' : 'regular'}/>{label}</>}
      </NavLink>)}
  </nav>;
}

function roomPhotoUrl(room) {
  return catalogSlotUrl('mahjong', 'room-' + room.id);
}

export function Photo({ room, children }) {
  const src = roomPhotoUrl(room);
  return <div className="mj-photo">
    <AppImage className="image-cover" src={src} alt={room.name + '包间环境'} />{children}
  </div>;
}
Photo.propTypes = { room: PropTypes.object.isRequired, children: PropTypes.node };

export function RoomCover({ room }) {
  const [visible, setVisible] = useState(false);
  const cover = useRef(null);
  const close = () => setVisible(false);
  return <>
    <button ref={cover} className="mj-cover" aria-label="查看包间大图" onClick={() => setVisible(true)}>
      <Photo room={room}><ArrowsOutSimple weight="bold"/></Photo>
    </button>
    <ImageViewer image={roomPhotoUrl(room)} visible={visible} onClose={close}
      getContainer={document.body} classNames={{ mask: 'mj-viewer' }}
      afterClose={() => cover.current?.focus({ preventScroll: true })}
      imageRender={(src, { ref }) => <AppImage ref={ref} src={src} alt={room.name + '包间环境'} draggable={false} loading="eager"/>}
      renderFooter={() => <button className="mj-viewer-close" aria-label="关闭大图" autoFocus
        onClick={close} onKeyDown={e => { if (e.key === 'Escape') close(); }}><X size={24}/></button>}
    />
  </>;
}
RoomCover.propTypes = { room: PropTypes.object.isRequired };

export function Price({ amount, hourly }) {
  return <span className="mj-price">¥<b>{amount}</b>{hourly && '/小时'}</span>;
}
Price.propTypes = { amount: PropTypes.number, hourly: PropTypes.bool };

export function RoomLine({ room }) {
  return <div className="mj-room-line"><Photo room={room}/>
    <div><h3>{room.name} · {room.type}</h3><p className="mj-amenities">{room.seats}人间<span>{room.feature}</span></p></div>
  </div>;
}
RoomLine.propTypes = Photo.propTypes;

export function DatePicker({ children, onChange }) {
  const { now, day, days, setDay } = useMahjong();
  return <button className="mj-date-button" aria-label="切换日期" onClick={() => ActionSheet.show({
    popupClassName: 'mj-sheet', extra: '选择预订日期', cancelText: '取消', closeOnAction: true,
    actions: days.map(d => ({ key: String(d), text: <span className={day === d ? 'mj-current' : undefined}>
      {date(d)} {dayName(d, now)}{day === d && <Check weight="bold"/>}</span>,
      onClick: () => { setDay(d); onChange?.(d); } })),
  })}>{children}</button>;
}
DatePicker.propTypes = { children: PropTypes.node, onChange: PropTypes.func };

export function StoreGuide({ store, children }) {
  return <button onClick={() => Dialog.alert({
    className: 'mj-dialog', title: store.name, content: <div className="mj-guide-dialog">
      <p>{store.address}</p><p>{store.guide}</p>
      <a href={'https://uri.amap.com/search?keyword=' + encodeURIComponent(store.address.split(' ')[0])} target="_blank" rel="noreferrer">在高德地图查看地址</a>
      <p>演示门店，请勿实际前往。</p></div>, confirmText: '知道了',
  })}>{children}</button>;
}
StoreGuide.propTypes = { store: PropTypes.object.isRequired, children: PropTypes.node };

export function Support({ children }) {
  return <button onClick={() => ActionSheet.show({ popupClassName: 'mj-sheet', extra: '雀喜客服 · 自助帮助', cancelText: '关闭', closeOnAction: true,
    actions: [
      ['如何开门？', '预约开始后，打开「订单」选择使用中的包间，点击「一键开门」。当前为模拟体验，不会操作真实门锁。'],
      ['如何取消预约？', '提前至少 30 分钟，在「订单」中打开待使用的预约，即可免费取消。模拟支付不发生扣款。'],
      ['如何续时？', '在使用中的订单里点击「包间续时」，选择空闲时长。单次预约含续时最长 24 小时。'],
    ].map(([text, content]) => ({ text, key: text, onClick: () => Dialog.alert({ className: 'mj-dialog', title: text, content, confirmText: '知道了' }) })),
  })}>{children}</button>;
}
Support.propTypes = { children: PropTypes.node };

export function Agreement({ menu = false }) {
  return <button className={menu ? undefined : 'mj-green'} onClick={() => Dialog.alert({ className: 'mj-dialog', title: '预订协议', confirmText: '知道了',
    content: '预订按北京时间计算。开始前至少 30 分钟可免费取消，开始后请按时离场。如需延长，请在结束前办理续时。包间仅供休闲娱乐，严禁赌博。当前为演示门店，支付和开门均为模拟操作。',
  })}>{menu ? <><FileText/>预订协议<CaretRight/></> : '《预订协议》'}</button>;
}
Agreement.propTypes = { menu: PropTypes.bool };
