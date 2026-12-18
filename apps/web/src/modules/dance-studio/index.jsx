import AppImage from '../../shared/components/AppImage';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import {
  House,
  CalendarDots,
  User,
  CaretLeft,
  CaretDown,
  Gear,
  CheckCircle,
  Phone,
  WechatLogo,
  MapPin,
} from '@phosphor-icons/react';
import useSessionStore from '../../shared/auth/sessionStore';
import { Dance, art, notify, copy } from './context';
import { init, restore, transition, venue } from './model';
import { Sheet, Row, Actions, StudioMark } from './Shared';
import { Home, Studio, Coaches, Course, Schedule, Lesson } from './Studio';
import { Confirm, Slots, Room, Rent, Reservations, Record, Orders, Order, Scan } from './Booking';
import { Me, Profile, PhoneForm, Children, Card, History, Rules, Messages, Settings } from './Account';
import { Membership, BuyCard } from './Pass';
import Splash from './Splash';
import './style.css';

const routes = {
  '': [Home, venue.name],
  schedule: [Schedule, '课程预约'],
  me: [Me, '我的'],
  map: [Studio, '到舞房'],
  film: [Studio, '舞房短片'],
  coaches: [Coaches, '教练团队'],
  coach: [Coaches, '教练主页'],
  course: [Course, '团课详情'],
  lesson: [Lesson, '私教课程详情'],
  confirm: [Confirm, '确认预约'],
  wait: [Confirm, '确认候补'],
  slots: [Slots, '选择时间'],
  private: [Confirm, '确认私教预约'],
  success: [Record, '预约成功'],
  record: [Record, '预约详情'],
  bookings: [Reservations, '我的预约'],
  scan: [Scan, '到店签到'],
  checked: [Record, '签到成功'],
  rent: [Rent, '租赁预约'],
  room: [Room, '场地详情'],
  hours: [Slots, '选择租赁时段'],
  hire: [Confirm, '确认租赁'],
  rentals: [Reservations, '我的租赁'],
  orders: [Orders, '我的订单'],
  order: [Order, '订单详情'],
  pay: [Order, '确认支付'],
  paid: [Order, '支付成功'],
  profile: [Profile, '个人资料'],
  phone: [PhoneForm, '更换手机号'],
  cards: [Card, '全部会员卡'],
  membership: [Membership, '会员卡'],
  'buy-card': [BuyCard, '购买会员卡'],
  card: [Card, '会员卡详情'],
  history: [History, '签到记录'],
  attendance: [Record, '签到详情'],
  children: [Children, '孩子资料'],
  child: [Profile, '添加孩子'],
  rules: [Rules, '协议与须知'],
  rule: [Rules, '协议详情'],
  messages: [Messages, '消息通知'],
  message: [Messages, '消息详情'],
  settings: [Settings, '通知设置'],
};
const nav = [
  ['', '场馆', House],
  ['schedule', '预约', CalendarDots],
  ['me', '我的', User],
];
const root = '/dance-studio';
export default function DanceStudio() {
  const key = 'dance-studio.v1.' + (useSessionStore((s) => s.user?.id) || 'demo');
  const [data, update] = useState(() => {
    try {
      return restore(JSON.parse(localStorage.getItem(key)));
    } catch {
      return init;
    }
  });
  const navigate = useNavigate();
  const location = useLocation();
  const [page, id, arg, extra] = useParams()['*'].split('/');
  const [menu, setMenu] = useState('');
  const [intro, setIntro] = useState(
    () => !page && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const item = data.records.find((r) => r.id === id);
  const save = useCallback(
    (changes) => {
      const next = { ...data, ...changes };
      try {
        localStorage.setItem(key, JSON.stringify(next));
        update(next);
        return true;
      } catch {
        notify('保存失败，请检查浏览器存储空间');
        return false;
      }
    },
    [key, data],
  );
  useEffect(() => {
    const pending = data.records
      .filter((r) => r.status === '待确认')
      .sort((a, b) => a.confirmAt - b.confirmAt)[0];
    if (!pending) return;
    const timer = setTimeout(
      () => save(transition(data, pending.id, '确认')),
      Math.max(0, pending.confirmAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [data, save]);
  useEffect(() => {
    const previous = document.title;
    document.title = venue.name;
    return () => { document.title = previous; };
  }, []);
  useEffect(() => setMenu(''), [location.key]);
  function go(path = '', replace = false) {
    const cardId = page === 'card' ? id : location.state?.cardId;
    const state = { from: location.pathname };
    if (cardId && ['schedule', 'course', 'confirm', 'wait'].includes(path.split('/')[0]))
      state.cardId = cardId;
    navigate(root + '/' + path, { replace, state });
  }
  function back() {
    if (location.state?.from) navigate(-1);
    else go('', true);
  }
  function create(result) {
    if (typeof result === 'string') return notify(result);
    const r = result.records[0];
    if (save(result))
      go((r.kind === 'rent' ? 'pay' : r.status === '已预约' ? 'success' : 'record') + '/' + r.id, true);
  }
  function act(action, path) {
    const next = transition(data, item.id, action);
    if (next !== data && save(next) && path) go(path, true);
  }
  const dated = ['course', 'confirm', 'wait', 'private', 'hire'].includes(page);
  const validDate =
    dated &&
    /^\d{4}-\d{2}-\d{2}$/.test(arg) &&
    Number.isFinite(Date.parse(arg)) &&
    new Date(arg).toISOString().startsWith(arg);
  if (
    !Object.hasOwn(routes, page) ||
    (dated && !validDate) ||
    (['lesson', 'coach', 'room', 'slots', 'hours', 'private', 'hire'].includes(page) &&
      !['0', '1'].includes(id)) ||
    (['course', 'confirm', 'wait'].includes(page) && !['0', '1', '2', '3'].includes(id)) ||
    (['private', 'hire'].includes(page) && !/^\d{2}-[1-9]$/.test(extra)) ||
    (page === 'rule' && !/^[0-5]$/.test(id)) ||
    (page === 'child' && id && !data.kids[id])
  )
    return <Navigate to={root} replace />;
  if (
    ['success', 'record', 'scan', 'checked', 'attendance', 'order', 'pay', 'paid'].includes(page) &&
    (!item || (item.kind === 'card' && !['order', 'pay', 'paid'].includes(page)))
  )
    return <Navigate to={root + '/me'} replace />;
  const [Screen, label] = routes[page];
  const main = nav.some(([path]) => path === page);
  const subTitle =
    page === 'paid' && item.kind === 'rent'
      ? '租赁成功'
      : page === 'coach'
        ? (id === '1' ? 'KIKI' : 'LIN') + ' 教练主页'
        : page === 'child' && id
          ? '编辑孩子'
          : page === 'record'
            ? item.kind === 'rent'
              ? '租赁详情'
              : { 候补中: '候补详情', 待确认: '等待教练确认', 已退出: '候补详情' }[item.status] || label
            : label;
  const close = () => setMenu('');
  return (
    <Dance.Provider
      value={{
        data,
        go,
        back,
        save,
        create,
        act,
        item,
        page,
        id,
        arg,
        extra,
        setMenu,
        preferredCardId: location.state?.cardId,
      }}
    >
      {intro && <Splash setVisible={setIntro} />}
      <div className={'ad-app ad-page-' + (page || 'home') + (main ? ' ad-main' : '')}>
        {main ? (
          <header className="ad-primary ad-between">
            {page === '' ? (
              <h1 className="ad-wordmark" aria-label={venue.name}>
                <StudioMark />
                <svg viewBox="0 0 145 36" aria-hidden="true">
                  <g transform="translate(8 0) skewX(-12)">
                    <text y="19" textLength="134" lengthAdjust="spacingAndGlyphs">{venue.name}</text>
                    <text y="33" textLength="134" lengthAdjust="spacingAndGlyphs">{venue.english}</text>
                  </g>
                </svg>
              </h1>
            ) : (
              <h1>{label}</h1>
            )}
            {page !== 'me' ? (
              <button className="ad-inline ad-branch" onClick={() => setMenu('选择场馆')}>
                <MapPin weight="fill" />
                {venue.city}
                <CaretDown weight="bold" />
              </button>
            ) : (
              <button className="ad-gear" aria-label="设置" onClick={() => setMenu('设置')}>
                <Gear />
              </button>
            )}
          </header>
        ) : (
          <header className="ad-bar">
            <button aria-label="返回" onClick={back}>
              <CaretLeft />
            </button>
            <h1>{subTitle}</h1>
            {page === 'messages' && (
              <button
                className="ad-read"
                onClick={() => {
                  if (save({ read: data.messages.map((_, i) => i + 1) })) notify('已全部标为已读');
                }}
              >
                全部已读
              </button>
            )}
          </header>
        )}
        <Screen key={page + '/' + id + '/' + arg + '/' + extra} />
        {main && (
          <nav>
            {nav.map(([path, name, Icon]) => (
              <button
                key={path}
                aria-current={page === path ? 'page' : undefined}
                onClick={() => {
                  if (page !== path) go(path, true);
                }}
              >
                <Icon weight={page === path ? 'fill' : 'regular'} />
                {name}
              </button>
            ))}
          </nav>
        )}
        {menu && (
          <Sheet title={menu} close={close}>
            {menu === '选择场馆' ? (
              <>
                <p>当前城市 · {venue.city}（演示）</p>
                <div className="ad-summary ad-venue">
                  <AppImage src={art('roomA')} alt="" />
                  <div>
                    <h3>{venue.name}</h3>
                    <p>{venue.branch}</p>
                    <p className="ad-inline">
                      <MapPin />
                      {venue.park}{venue.room}
                    </p>
                  </div>
                  <CheckCircle weight="fill" />
                </div>
                <Actions>
                  <button onClick={close}>确认选择</button>
                </Actions>
              </>
            ) : menu === '联系舞房' ? (
              <>
                <p>服务时间 10:00 – 22:00</p>
                <Row icon={Phone} label="拨打电话" onClick={() => setMenu('演示电话')}>
                  000-****0000
                </Row>
                <Row icon={WechatLogo} label="微信客服">
                  <button className="ad-btn ad-outline" onClick={() => copy('ZERO_BEAT_DEMO')}>
                    复制微信号
                  </button>
                </Row>
                <Actions>
                  <button className="ad-outline" onClick={close}>
                    取消
                  </button>
                </Actions>
              </>
            ) : menu === '演示电话' ? (
              <p>000-****0000 为演示号码，暂不支持拨打。</p>
            ) : (
              <>
                <Row label="切换场馆" onClick={() => setMenu('选择场馆')} />
                <Row label="联系舞房" onClick={() => setMenu('联系舞房')} />
                <Row label="消息通知" onClick={() => go('messages')} />
                <Row label="返回应用市场" onClick={() => navigate('/')} />
                <p className="ad-hint">体验日期 2026.11.29，所有预约、签到及支付均为本地演示。</p>
              </>
            )}
          </Sheet>
        )}
      </div>
    </Dance.Provider>
  );
}
