import { useState } from 'react';
import {
  MapPin,
  MapTrifold,
  Plus,
  NavigationArrow,
  ShareNetwork,
  Check,
  Trash,
  CalendarPlus,
  Heart,
  Warning,
  CaretRight,
} from '@phosphor-icons/react';
import { useTour, tell } from './context';
import { places, routes, schedule, scheduleClash, setVisit, sights, shops } from './model';
import { Header, Title, Feature, Row, Rows, Choices, Actions, Hint, Bar, Dock, Grid, Counter } from './UI';

const days = ['12.26 周六', '12.27 周日'];
export default function Trip() {
  const { page, args, go, s, update, back } = useTour();
  const trip = args.archive != null ? s.history[args.archive] : s.trip;
  const [day, pick] = useState(args.day || 0);
  const [name, setName] = useState('海安的两天一夜'),
    [count, setCount] = useState(2);
  const [time, when] = useState(args.time || '16:00'),
    [conflict, warn] = useState(null);
  const [draft, edit] = useState(trip?.days[day] || []);
  const [copied, copy] = useState(false);
  const id = args.id,
    route = routes[id];
  function saveTrip(next) {
    update({ trip: next });
    go('trip', { day }, true);
  }
  if (page === 'create')
    return (
      <>
        <Header>创建行程</Header>
        <b className="ht-ink">旅行计划</b>
        <Title>给这次旅行起个名字</Title>
        <label>
          <input aria-label="行程名" maxLength={25} value={name} onChange={e => setName(e.target.value)} />
        </label>
        <div className="ht-card">
          <Row title="同行人数" value={<Counter value={count} change={setCount} />} />
          <Row title="可见范围" value="仅自己可见" />
        </div>
        <Title>出发和返程</Title>
        <div className="ht-card">
          <Row title="12 月 26 日" value="周六 · 出发" />
          <Row title="12 月 27 日" value="周日 · 返程" />
        </div>
        <Title>选择起点</Title>
        <Row icon={<MapPin />} title={s.origin || '海安站'} sub="出发后开始旅行" act={() => go('location')} />
        <Hint>{s.trip ? '创建后当前行程将移入行程档案。' : '行程时间可修改，订单和报名需单独管理。'}</Hint>
        <Bar
          main={[
            '创建并添加地点',
            () => {
              if (!name.trim()) return tell('请填写行程名');
              update({
                trip: { name: name.trim(), count, days: [[], []] },
                history: s.trip ? [s.trip, ...s.history] : s.history,
              });
              go('choose', { id }, true);
            },
          ]}
        />
      </>
    );
  if (!trip)
    return (
      <>
        <Header>新建行程</Header>
        <div className="ht-center">
          <MapTrifold />
          <h2>想去哪儿走走？</h2>
          <p>从收藏里挑一个地点，或者使用推荐线路。</p>
        </div>
        <Title>从线路开始</Title>
        <Grid items={['culture', 'river']} />
        <Title>收藏地点</Title>
        <Rows items={s.saved.slice(0, 2)} act={key => go('create', { id: key })} />
        <Bar main={['新建一份行程', () => go('create', { id })]} />
      </>
    );
  const rows = trip.days[day];
  const banner = (
    <Feature
      id="water"
      title={trip.name}
      tag="周末计划"
      sub={'12 月 26 日 – 27 日 · ' + trip.count + ' 人出行'}
      short
      act={() => go('share', { day })}
    />
  );
  const tabs = <Choices items={days} value={day} change={pick} />;
  const timeline = (
    <div className="ht-timeline">
      {rows.map(([key, t]) => (
        <div key={key}>
          <small>{t}</small>
          <Row title={places[key][0]} sub={places[key][1]} act={() => go(key)} />
        </div>
      ))}
    </div>
  );
  if (page === 'delete')
    return (
      <>
        <Header>取消旅行计划</Header>
        {banner}
        <Hint>移除行程不会取消已有门票、研学或特产订单。</Hint>
        <Row title="查看已有订单" act={() => go('orders')} />
        <Bar alt={['保留行程', back]} main={['确认移除', () => saveTrip(null)]} />
      </>
    );
  if (page === 'choose') {
    const items = route || [id].filter(Boolean);
    return (
      <>
        <Header
          right={
            <button className="ht-ink" onClick={() => go('create', { id })}>
              新建
            </button>
          }
        >
          {route ? '添加整条线路' : '加入行程'}
        </Header>
        {banner}
        <Title>添加到哪一天？</Title>
        {tabs}
        {route ? (
          <>
            <Title>{places[id][0]}</Title>
            <Rows items={route} />
            {rows.length > 0 && <Hint>整条线路将替换当天的安排，不影响已购门票和订单。</Hint>}
          </>
        ) : (
          <>
            {id && <Row id={id} sub={places[id][1]} />}
            <Title>管理地点与时间</Title>
            <div className="ht-card">
              <Row icon={<CalendarPlus />} title="从订单添加" sub="查看已有预约" act={() => go('orders')} />
              <Row icon={<Heart />} title="从收藏添加" act={() => go('saved')} />
            </div>
            {!id && (
              <>
                <Title>选择地点</Title>
                <Rows items={[...sights, ...shops]} act={key => go('insert', { id: key, day })} />
              </>
            )}
          </>
        )}
        <Bar
          alt={['查看当天安排', () => go('trip', { day })]}
          main={
            route
              ? [
                  '确认加入线路',
                  () => {
                    const next = trip.days.slice();
                    next[day] = items.map((key, i) => [key, schedule[i]]);
                    saveTrip({ ...trip, days: next });
                    tell('线路已添加');
                  },
                ]
              : id
                ? ['设置游览时间', () => go('insert', { day, id, time: args.time })]
                : ['编辑当天行程', () => go('edit', { day })]
          }
        />
      </>
    );
  }
  if (page === 'insert' && places[id]) {
    function insert() {
      const bad = scheduleClash(rows, id, time);
      if (bad) return warn(bad);
      const next = trip.days.slice();
      next[day] = setVisit(rows, id, time);
      saveTrip({ ...trip, days: next });
      tell('已加入行程');
    }
    if (conflict)
      return (
        <>
          <Header>时间冲突</Header>
          <div className="ht-center">
            <Warning />
            <h2>两个安排的时间重叠了</h2>
          </div>
          <Row id={conflict[0]} value={conflict[1]} />
          <Row id={id} value={time} />
          <Hint>每个地点预留 90 分钟。调整行程不会改变已购票的时间。</Hint>
          <Bar alt={['查看行程', () => go('trip', { day })]} main={['调整时间', () => warn(null)]} />
        </>
      );
    return (
      <>
        <Header>添加景点</Header>
        <Row id={id} sub={days[day]} />
        <Title>计划游览时间</Title>
        <Choices
          box
          items={['14:30', '16:00', '17:00'].map(t => [t, scheduleClash(rows, id, t) ? '时间冲突' : '可选'])}
          value={time}
          change={when}
        />
        <input aria-label="自定义游览时间" type="time" value={time} onChange={e => when(e.target.value)} />
        <Title>相关安排</Title>
        {timeline}
        <Hint>每站预留 90 分钟，调整行程不会改变已购票时间。</Hint>
        <Bar alt={['选择其他日期', back]} main={['确认加入行程', time ? insert : null]} />
      </>
    );
  }
  if (page === 'edit')
    return (
      <>
        <Header>编辑行程</Header>
        <b className="ht-ink">{days[day]}</b>
        <Title>调整当天安排</Title>
        <p>修改游览时间，保存后将自动按时间排序。</p>
        {draft.map(([key, t], i) => (
          <div className="ht-edit" key={key}>
            <span>{places[key][0]}</span>
            <input
              aria-label={places[key][0] + '时间'}
              type="time"
              value={t}
              onChange={e => edit(draft.map((r, j) => (j === i ? [key, e.target.value] : r)))}
            />
            <button aria-label={'移除' + places[key][0]} onClick={() => edit(draft.filter(r => r[0] !== key))}>
              <Trash />
            </button>
          </div>
        ))}
        <Row title="添加地点" icon={<Plus />} act={() => go('choose', { day })} />
        <button className="ht-link" onClick={() => go('delete')}>
          移除旅行计划
        </button>
        <Bar
          alt={['放弃修改', back]}
          main={[
            '保存修改',
            () => {
              if (draft.some(([k, t]) => !t || scheduleClash(draft, k, t)))
                return tell('请补全时间并为每个地点预留 90 分钟');
              const next = trip.days.slice();
              next[day] = draft.slice().sort((a, b) => a[1].localeCompare(b[1]));
              saveTrip({ ...trip, days: next });
            },
          ]}
        />
      </>
    );
  const memory = page === 'memory';
  if (['share', 'poster', 'memory'].includes(page)) {
    const content = [
      trip.name,
      ...trip.days.map((list, i) => days[i] + '  ' + list.map(([k]) => places[k][0]).join(' → ')),
    ].join('\n');
    async function share() {
      try {
        await navigator.clipboard.writeText(content);
        tell('行程已复制');
      } catch {
        copy(true);
      }
    }
    return (
      <>
        <Header>{memory ? '旅行回忆' : page === 'share' ? '分享行程' : '行程分享卡'}</Header>
        {banner}
        <div className="ht-card">
          {trip.days.map((list, i) => (
            <Row key={i} title={days[i]} sub={list.map(([k]) => places[k][0]).join(' / ') || '自由安排'} />
          ))}
        </div>
        {memory ? (
          <>
            <Row title="我的足迹" act={() => go('foot')} />
            <Row title="研学印记" act={() => go('stamps')} />
          </>
        ) : (
          <Hint>分享内容仅含行程名称和地点，不包含个人信息与电子凭证。</Hint>
        )}
        {copied && <textarea aria-label="行程内容" readOnly value={content} onFocus={e => e.target.select()} />}
        <Bar
          alt={['返回行程', () => go('trip')]}
          main={page === 'share' ? ['生成分享卡', () => go('poster')] : ['复制行程', share]}
        />
      </>
    );
  }
  const onRoad = page === 'walking';
  function finish() {
    update({ trip: null, history: [trip, ...s.history] });
    go('memory', { archive: 0 }, true);
  }
  return (
    <>
      <Header
        right={
          <button aria-label="新建行程" onClick={() => go('create')}>
            <Plus />
          </button>
        }
      >
        {onRoad ? '行程进行中' : '我的行程'}
      </Header>
      {banner}
      <div className="ht-between">
        {tabs}
        <button className="ht-link" onClick={() => go('edit', { day })}>
          编辑 <CaretRight />
        </button>
      </div>
      {onRoad ? (
        <>
          <Title>按顺序游览</Title>
          {rows.map(([k, t]) => (
            <Row key={k} id={k} sub={t} value="去这里" act={() => go('planRoute', { id: k })} />
          ))}
        </>
      ) : (
        timeline
      )}
      {!rows.length && <p>还没有安排，先添加一个地点吧。</p>}
      <Actions
        items={[
          [
            <NavigationArrow key="go" />,
            onRoad ? '查看地图' : '开始出发',
            () => go(onRoad ? 'map' : rows.length ? 'walking' : 'choose', { day, tab: 3 }),
          ],
          [<Plus key="add" />, '添加地点', () => go('choose', { day })],
          [<ShareNetwork key="share" />, '分享行程', () => go('share')],
          [<Check key="ok" />, '完成旅行', finish],
        ]}
      />
      <Dock />
    </>
  );
}
