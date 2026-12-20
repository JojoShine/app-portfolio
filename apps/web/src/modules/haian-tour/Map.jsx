import { useState } from 'react';
import { MapPin, MapPinLine, Train, CheckCircle, MagnifyingGlass } from '@phosphor-icons/react';
import { useTour } from './context';
import { places, shops, shopsByTime, sights, ended, done } from './model';
import { Header, MoreLink, Bar, Row, Choices, Hint, Dock, Title } from './UI';

function StreetMap() {
  const { s, args, page } = useTour();
  return (
    <div className="ht-map">
      <svg viewBox="0 0 380 280" preserveAspectRatio="none" aria-hidden="true">
        <g transform="rotate(-12 190 140)">
          {Array.from({ length: 11 }, (_, y) =>
            Array.from({ length: 11 }, (_, x) => (
              <rect
                key={x}
                x={x * 48 - 60}
                y={y * 38 - 50}
                width="44"
                height="34"
                rx="5"
                className={'block' + ((x * 31 + y * 7) % 9)}
              />
            )),
          ).map((row, i) => (
            <g key={i}>{row}</g>
          ))}
        </g>
        <path d="M-10 222 Q93 191 181 216 T394 160" fill="none" stroke="var(--water)" strokeWidth="24" />
        <path
          d="M-20 36 110 78 398 17 M60 -10 123 262 M275 -8 294 141 217 217 219 300 M-10 160 257 109 250 -10"
          stroke="var(--base)"
          strokeWidth="6"
          fill="none"
        />
        {page !== 'map' && (
          <path
            d={args.bus ? 'M106 168L119 209L222 193L217 82L285 66' : 'M106 168L209 148L193 85L285 66'}
            fill="none"
            stroke="var(--a)"
            strokeWidth="5"
            strokeDasharray={args.bus ? '9 3' : undefined}
          />
        )}
        <circle cx="106" cy="168" r="19" fill="#6bafff55" />
        <circle cx="106" cy="168" r="6" stroke="white" strokeWidth="2" fill="#4898f0" />
      </svg>
      <span>{page === 'map' ? '我的位置' : s.origin || '海安站'}</span>
      <small>示意图 · 非实时路线</small>
    </div>
  );
}

export default function MapView() {
  const { s, page, go, args, update, back } = useTour();
  const [tab, set] = useState(args.tab || 0),
    [q, query] = useState('');
  const id = args.id || 'park',
    name = places[id][0];
  const plan = key => go('planRoute', { id: key }),
    trip = () => go('choose', { id });
  const input = label => (
    <label className="ht-search">
      <MagnifyingGlass />
      <input type="search" placeholder={label} value={q} onChange={e => query(e.target.value)} />
    </label>
  );
  if (page === 'map') {
    const keys = [
      ['newm', 'han', ...sights.filter(key => !['newm', 'han'].includes(key))],
      shopsByTime(args.shopPhase ?? s.phase),
      ['event', 'market', 'lesson'],
      [...new Set(s.trip?.days.flat().map(v => v[0]) || [])],
    ][tab];
    const items = keys.filter(k => places[k].join('').includes(q.trim()));
    return (
      <>
        <Header>{tab === 1 ? '地图找小店' : '海安地图'}</Header>
        {input('搜索地点')}
        <Choices items={['景点', '小店', '活动', '行程']} value={tab} change={set} />
        <div className="ht-map-wrap">
          <StreetMap />
          {items.slice(0, tab === 1 ? 3 : 1).map((key, i) => (
            <button className={'ht-pin pin-' + i} key={key} onClick={() => plan(key)}>
              {places[key][0]}
            </button>
          ))}
        </div>
        {items.map(key => (
          <Row key={key} id={key} sub={places[key][1]} value="去这里" act={() => plan(key)} />
        ))}
        {!items.length && <p>暂无匹配地点</p>}
        <MoreLink onClick={() => go('location')}>手动选择起点</MoreLink>
        <Dock />
      </>
    );
  }
  if (page === 'location') {
    function choose(origin) {
      update({ origin });
      back();
    }
    return (
      <>
        <Header>定位与起点</Header>
        <div className="ht-center">
          <MapPinLine />
          <h2>选择出发位置</h2>
          <p>演示地图不读取设备定位</p>
        </div>
        {input('输入出发地')}
        <Title>常用起点</Title>
        {['海安站', places.newm[0], places.market[0]]
          .filter(v => v.includes(q))
          .map((key, i) => (
            <Row key={key} title={key} icon={i ? <MapPin /> : <Train />} act={() => choose(key)} />
          ))}
        <Bar main={['确定起点', () => choose(q.trim() || '海安站')]} />
      </>
    );
  }
  const arrived = page === 'arrive';
  const booked = s.orders.find(
    v =>
      (args.oid ? v.id === args.oid : v.item === id || (id === 'market' && ['sauce', 'event'].includes(v.item))) &&
      !ended.includes(v.status) &&
      !done.includes(v.status) &&
      !['待支付', '候补中', '待确认名额'].includes(v.status),
  );
  const check = shops.includes(id);
  return (
    <>
      <Header>{arrived ? '导航与到达' : args.bus ? '公交出行' : '路线规划'}</Header>
      {!arrived && (
        <>
          <div className="ht-card">
            <Row title="起点" value={s.origin || '海安站'} act={() => go('location')} />
            <Row title="终点" value={name} />
          </div>
          <Choices items={['驾车', '公交']} value={args.bus ? 1 : 0} change={i => go(page, { ...args, bus: !!i }, true)} />
        </>
      )}
      <div className="ht-map-wrap">
        <StreetMap />
        <button className="ht-pin pin-0" onClick={() => go(id)}>
          {name}
        </button>
      </div>
      {arrived && <Title>已模拟到达</Title>}
      <Row id={id} sub={places[id][1]} act={() => go(id)} />
      {arrived ? (
        <>
          <Row title="确认到达了吗？" icon={<CheckCircle />} sub="可查看附近体验或预约凭证" />
          <MoreLink onClick={() => plan(id)}>还没到，重新规划路线</MoreLink>
          <Bar
            alt={['回到行程', () => go('trip')]}
            main={
              check
                ? ['到店打卡', () => go('checkin', { id })]
                : booked
                  ? ['查看凭证', () => go('order', { oid: booked.id })]
                  : ['查看详情', () => go(id)]
            }
          />
        </>
      ) : (
        <>
          <Hint>仅演示{args.bus ? '公交' : '驾车'}流程，不提供真实导航。实际出行请使用地图应用。</Hint>
          <Bar alt={['加入行程', trip]} main={['模拟导航到达', () => go('arrive', args)]} />
        </>
      )}
    </>
  );
}
