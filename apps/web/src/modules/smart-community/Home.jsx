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
  NavigationArrow,
  LockOpen,
  NotePencil,
  ThumbsUp,
  ChatCircle,
} from '@phosphor-icons/react';
import { Header, Inbox, Estate, EstateList, Grid, Search, Empty, Row, ChoiceList } from './Shared';
import { estates, homeServices, shortcuts } from './state';
import { art, background, events, labels, groups, useUnlock, useCommunity, postsFor, toast } from './model';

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
  const { opened, unlock } = useUnlock();
  const hour = new Date().getHours();
  const greeting = hour < 6 ? '夜深了' : hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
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
        <h1>{greeting}，{state.name}</h1>
        <div className="y-inline">
          <button className="y-pill" disabled={opened} aria-live="polite" onClick={unlock}>
            {opened ? <LockOpen weight="fill" /> : <LockKey weight="fill" />}
            {opened ? '已模拟开门' : '一键开门'}
            <CaretDoubleRight />
          </button>
          <button
            className="y-chip"
            aria-label={'选择门禁，当前' + data.gate}
            aria-haspopup="dialog"
            onClick={() =>
              open(
                '选择门禁',
                <>
                  <ChoiceList options={gates} value={data.gate} onChange={(gate) => save({ gate })} />
                  <Row label="门禁管理" icon="door" onClick={() => go('door')} />
                  <Row label="通行记录" icon="history" onClick={() => go('history')} />
                </>
              )
            }
          >
            {data.gate.length > 3 ? '单元门' : data.gate}
            <CaretDown className="y-caret" weight="bold" aria-hidden="true" />
          </button>
        </div>
      </header>
      <section className="y-card y-quick">
        <Grid items={homeServices(state.favorites)} />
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
const services = [...new Set([...shortcuts, 'door', ...groups.flatMap((group) => group[2])])];

function FavoriteEditor() {
  const { state, save, close } = useCommunity();
  const [favorites, setFavorites] = useState(state.favorites.filter((k) => services.includes(k)));
  function toggle(k) {
    if (favorites.includes(k)) setFavorites(favorites.filter((x) => x !== k));
    else if (favorites.length < 4) setFavorites([...favorites, k]);
  }
  function finish() {
    if (!save({}, { favorites })) return;
    close();
    toast('首页常用服务已更新');
  }
  return (
    <div className="y-favorite-editor">
      <p>已选 {favorites.length} / 4 · {favorites.length === 4 ? '先移除一项，再添加新服务' : '按选择顺序在首页优先展示'}</p>
      <div className="y-grid">
        {services.map((k) => {
          const order = favorites.indexOf(k);
          return (
            <button
              key={k}
              aria-pressed={order >= 0}
              disabled={order < 0 && favorites.length >= 4}
              onClick={() => toggle(k)}
            >
              <img src={art(k === 'bill' ? 'bills' : k)} alt="" />
              <span>{labels[k]}</span>
              {order >= 0 && <i aria-hidden="true">{order + 1}</i>}
            </button>
          );
        })}
      </div>
      <button className="y-primary" disabled={!favorites.length} onClick={finish}>保存到首页</button>
    </div>
  );
}

export function Services() {
  const { state, open, go } = useCommunity();
  const [query, setQuery] = useState('');
  const found = Object.keys(labels).filter((k) =>
    labels[k].includes(query.trim()) ||
    (k === 'repair' && '在线报修'.includes(query.trim())) ||
    (k === 'door' && '一键开门'.includes(query.trim()))
  );
  return (
    <>
      <Header title="全部服务" scene="serviceSky" action={<Inbox />} mode="main">
        <Search placeholder="搜索社区服务" value={query} onChange={setQuery} />
      </Header>
      {query.trim() ? (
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
              <h3>首页常用</h3>
              <button className="y-inline y-link" aria-haspopup="dialog"
                onClick={() => open('编辑常用服务', <FavoriteEditor />)}>
                <NotePencil /> 编辑
              </button>
            </div>
            <Grid items={state.favorites} />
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
      {mine.length > 0 && (
        <>
          <h3 className="y-estate-heading">我的小区</h3>
          <EstateList names={mine} value={estate} onChange={(name) => {
            if (name === estate || save({}, { estate: name })) go('', true);
          }} />
        </>
      )}
      {nearby.length > 0 && (
        <>
          <div className="y-estate-heading">
            <h3>附近小区</h3>
            <button className="y-inline y-link" onClick={() => {
              setQ('');
              toast('演示定位已更新 · 南京市');
            }}>
              <NavigationArrow /> 南京市 · 重新定位
            </button>
          </div>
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
          </section>
        </>
      )}
      {!mine.length && !nearby.length && <Empty>没有匹配的小区，换个关键词试试</Empty>}
      <button className="y-note" onClick={() => go('contact?from=switch')}>
        找不到我的小区？ 联系物业
      </button>
    </>
  );
}
