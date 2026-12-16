import { useState } from 'react';
import {
  LockKey,
  Sun,
  CaretDown,
  CaretRight,
  CaretDoubleRight,
  ArrowUpRight,
  Plus,
  MapPin,
  Check,
  NotePencil,
  ThumbsUp,
  ChatCircle,
  NavigationArrow,
} from '@phosphor-icons/react';
import { Header, Inbox, Estate, Grid, Search, Empty, Row, ChoiceList } from './Shared';
import { initial, estates } from './state';
import { art, background, events, labels, groups, shortcuts, useCommunity, postsFor, toast } from './model';

function pendingTasks({ paid, repairs }) {
  const tasks = [];
  if (!paid) {
    tasks.push({
      path: 'bills',
      title: '12月物业费',
      amount: '¥ 268.00',
      detail: '12月31日截止',
      action: '去缴费',
    });
  }
  for (const repair of repairs) {
    if (repair.status === '已取消') continue;
    tasks.push({
      path: 'progress/' + repair.id,
      title: repair.title,
      status: repair.status,
      detail: repair.created,
      action: '查看进度',
    });
  }
  return tasks;
}
export function Todos() {
  const { data, go } = useCommunity();
  const tasks = pendingTasks(data);
  return (
    <>
      <Header title="我的待办" />
      {tasks.length ? (
        <ul className="y-card y-todo-list">
          {tasks.map(({ path, title, amount, status, detail, action }) => (
            <li key={path}>
              <Row
                icon={amount ? 'bills' : 'repair'}
                label={
                  <>
                    <b>{title}</b>
                    <small>{amount || status} · {detail}</small>
                  </>
                }
                onClick={() => go(path)}
              >
                <span className="y-link">{action}</span>
              </Row>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>待办已全部完成</Empty>
      )}
    </>
  );
}
export function Home() {
  const { state, data, save, go, open, gates } = useCommunity();
  const [index, setIndex] = useState(0);
  const event = events[index];
  const tasks = pendingTasks(data);

  return (
    <div className="y-home">
      <header className="y-hero">
        <div className="y-garden" aria-hidden="true" />
        <div className="y-between">
          <Estate />
          <div className="y-inline">
            <Sun weight="fill" size={27} color="#ffb400" />
            26° 晴 <Inbox />
          </div>
        </div>
        <h1>早安，{state.name}</h1>
        <div className="y-inline">
          <button className="y-pill" onClick={() => go('door')}>
            <LockKey weight="fill" />
            一键开门
            <CaretDoubleRight />
          </button>
          <button
            className="y-chip"
            aria-haspopup="dialog"
            onClick={() =>
              open(
                '选择门禁',
                <ChoiceList options={gates} value={data.gate} onChange={(gate) => save({ gate })} />
              )
            }
          >
            {data.gate.length > 3 ? '单元门' : data.gate}
            <CaretDown className="y-caret" weight="bold" aria-hidden="true" />
          </button>
        </div>
      </header>
      <section className="y-card y-quick">
        <Grid items={shortcuts} />
        <button className="y-notice" onClick={() => go('notices')}>
          <img src={art('megaphone')} alt="" />
          <b>公告</b>
          <span className="y-line">周五上午园区绿化养护通知</span>
          <CaretRight />
        </button>
      </section>
      <div className="y-heading">
        <h2>
          我的待办 <i>{tasks.length}</i>
        </h2>
        <button onClick={() => go('todos')}>
          全部
          <CaretRight />
        </button>
      </div>
      <div className="y-tasks">
        {tasks.map(({ path, title, amount, status, action }) => (
          <button key={path} style={background(amount ? 'invoice' : 'tools')} onClick={() => go(path)}>
            <b className="y-line">{title}</b>
            {amount ? <strong>{amount}</strong> : <small>{status}</small>}
            <span className="y-chip">
              {action} <CaretRight weight="bold" />
            </span>
          </button>
        ))}
        {!tasks.length && <Empty>待办已全部完成</Empty>}
      </div>
      <div className="y-heading">
        <h2>社区活动</h2>
        <button onClick={() => go('events')}>
          更多
          <CaretRight />
        </button>
      </div>
      <button
        className={index ? 'y-banner' : 'y-banner y-market'}
        onClick={() => go('event/' + index)}
        style={background(index ? event.image : 'marketScene')}
      >
        <h2>{event.name}</h2>
        <p>
          {event.day.slice(-2)} {event.start} · {event.place}
        </p>
        <span className="y-pill">
          {event.ended ? '查看详情' : data.joined.includes(index) ? '已报名' : '去报名'}
          <ArrowUpRight weight="bold" />
        </span>
      </button>
      <div className="y-dots">
        {events.map((e, i) => (
          <button
            key={i}
            aria-label={e.name}
            aria-pressed={index === i}
            className={index === i ? 'active' : ''}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      <div className="y-heading">
        <button onClick={() => go('circle')}>
          <h2>邻里圈</h2>
        </button>
        <button className="y-chip" onClick={() => go('publish')}>
          <Plus weight="bold" /> 发布
        </button>
      </div>
      <section className="y-card">
        {postsFor(data)
          .slice(0, 2)
          .map((p) => (
            <button className="y-preview" key={p.id} onClick={() => go('circle?post=' + p.id)}>
              <img className="y-avatar" src={art(p.avatar)} alt="" />
              <div>
                <b>{p.author}</b>
                <small>{p.time}</small>
                <p>
                  <em>{p.topic}</em> {p.text}
                </p>
                <small className="y-inline">
                  <ThumbsUp weight={data.liked.includes(p.id) ? 'fill' : 'regular'} />
                  {p.likes + Number(data.liked.includes(p.id))}
                  <ChatCircle />
                  {p.replies + (data.comments[p.id]?.length || 0)}
                </small>
              </div>
              {p.images[0] && <img className="y-thumb" src={art(p.preview || p.images[0])} alt="" />}
            </button>
          ))}
      </section>
      <div className="y-heading">
        <h2>便民生活</h2>
        <button onClick={() => go('shops')}>
          更多
          <CaretRight />
        </button>
      </div>
      <div className="y-flex y-convenience">
        {['家政保洁', '家电清洗'].map((v, i) => (
          <button key={v} style={background(i ? 'air' : 'clean')} onClick={() => go('shops?type=家政&q=' + v)}>
            {v}
            <CaretRight />
          </button>
        ))}
      </div>
    </div>
  );
}
export function Services() {
  const { state, save, go } = useCommunity();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [favorites, setFavorites] = useState(state.favorites);
  const found = Object.keys(labels).filter(
    (k) => labels[k].includes(query.trim()) || ('在线报修'.includes(query.trim()) && k === 'repair')
  );
  function toggle(k) {
    if (favorites.includes(k)) setFavorites(favorites.filter((x) => x !== k));
    else if (favorites.length < 4) setFavorites([...favorites, k]);
    else toast('最多选择 4 项，请先移除一项');
  }
  return (
    <>
      <Header title="全部服务" scene="serviceSky" action={<Inbox />} mode="main">
        <Search placeholder="搜索社区服务" value={query} onChange={setQuery} />
      </Header>
      {query ? (
        <section className="y-card">
          {found.map((k) => (
            <Row key={k} label={labels[k]} onClick={() => go(k)} />
          ))}
          {!found.length && <Empty>未找到服务</Empty>}
        </section>
      ) : (
        <>
          <section className="y-card y-service">
            <div className="y-between">
              <h3>常用服务</h3>
              <button
                className="y-inline y-link"
                onClick={() => {
                  if (editing && (!favorites.length || !save({}, { favorites }))) return toast('请至少保留一项');
                  setEditing(!editing);
                }}
              >
                <NotePencil />
                {editing ? '完成' : '编辑'}
              </button>
            </div>
            <Grid items={favorites} onChoose={editing ? toggle : undefined} />
            {editing && (
              <>
                <small>点选上方服务移除，或从下方添加</small>
                <Grid
                  items={[...new Set([...initial.favorites, ...shortcuts, ...groups.flatMap((g) => g[2])])].filter(
                    (k) => !favorites.includes(k)
                  )}
                  onChoose={toggle}
                />
              </>
            )}
          </section>
          {groups.map(([name, img, items]) => (
            <section className="y-card y-service" key={name}>
              <h3 style={background(img)}>{name}</h3>
              <Grid items={items} />
            </section>
          ))}
        </>
      )}
    </>
  );
}
export function Switch() {
  const { state, save, go, estate } = useCommunity();
  const [q, setQ] = useState('');
  const mine = Object.keys(state.homes).filter((k) => k.includes(q.trim()));
  const nearby = estates.filter((k) => !state.homes[k] && k.includes(q.trim()));
  return (
    <>
      <Header title="切换小区" scene="switchSky" mode="short" />
      <Search placeholder="输入小区名称" value={q} onChange={setQ} />
      <div className="y-between y-location">
        <b className="y-inline">
          <MapPin weight="fill" />
          南京市
        </b>
        <button
          className="y-chip"
          onClick={() => {
            setQ('');
            toast('演示定位已更新 · 南京市');
          }}
        >
          <NavigationArrow />
          重新定位
        </button>
      </div>
      <h3>我的小区</h3>
      {mine.map((k) => (
        <button
          className={'y-estate ' + (k === estate ? 'active' : '')}
          key={k}
          style={background('estate')}
          onClick={() => {
            if (save({}, { estate: k })) go('', true);
          }}
        >
          <h2>{k}</h2>
          <p>{state.homes[k]}</p>
          <em>已认证</em>
          {k === estate && <Check />}
        </button>
      ))}
      {!mine.length && <Empty>没有匹配的房屋</Empty>}
      <h3>附近小区</h3>
      <section className="y-card">
        {nearby.map((k) => (
          <Row
            key={k}
            icon={<MapPin />}
            label={
              <>
                <b>{k}</b>
                <small>{['560m', '820m', '1.2km'][estates.indexOf(k) - 2]}</small>
              </>
            }
          >
            <button className="y-pill" onClick={() => go('house?estate=' + k)}>
              加入
            </button>
          </Row>
        ))}
        {!nearby.length && <Empty>没有更多小区</Empty>}
      </section>
      <button className="y-note" onClick={() => go('contact?from=switch')}>
        找不到我的小区？ 联系物业
      </button>
    </>
  );
}
