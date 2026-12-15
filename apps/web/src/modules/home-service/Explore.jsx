import { useState } from 'react';
import P from 'prop-types';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CaretDown,
  CaretRight,
  ChatCircleDots,
  Clock,
  Funnel,
  Headset,
  IdentificationCard,
  MapPin,
  ShieldCheck,
  Star,
} from '@phosphor-icons/react';
import { date, info, local, pick, root, slots, time, useHome, week } from './model';
import {
  Assurance,
  BrandMark,
  Empty,
  Header,
  Messages,
  Nav,
  Options,
  Pic,
  Price,
  Score,
  Search,
  Verified,
} from './UI';

function Banner({ catalog = false }) {
  const { services, go } = useHome();
  const [slide, set] = useState(catalog ? 1 : 0);
  return (
    <div className={'hs-banner image-' + slide}>
      <button
        className="hs-banner-copy"
        onClick={() => go(slide === 0 ? '/services' : '/service/' + (slide === 1 ? 0 : 1))}
      >
        {slide === 0 ? (
          <>
            <b>
              <BrandMark />
              橙邻到家
            </b>
            <strong>
              好服务，<em>送到家</em>
            </strong>
            <Assurance />
          </>
        ) : (
          <>
            <strong>{slide === 1 ? '日常保洁' : '深度保洁'}</strong>
            <Price option={services[slide - 1].options[0]} />
            <span className="hs-btn">
              去预约
              <CaretRight />
            </span>
          </>
        )}
      </button>
      <div className="hs-dots">
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            aria-label={'第' + (i + 1) + '张'}
            aria-pressed={slide === i}
            onClick={() => set(i)}
          />
        ))}
      </div>
    </div>
  );
}
Banner.propTypes = { catalog: P.bool };

function People({ service, query = '', map = false }) {
  const ctx = useHome();
  const { workers, services, categories, go, selected, days } = ctx;
  const [sort, setSort] = useState(0);
  const [filter, setFilter] = useState(0);
  const list = workers
    .flatMap((worker) => {
      const s =
        service ||
        (query && services.find((v) => worker.groups.includes(v.category) && v.name.includes(query))) ||
        services[worker.primary];
      if (
        !worker.groups.includes(s.category) ||
        !(worker.name + s.name + categories[s.category]).includes(query)
      )
        return [];
      const next = slots(ctx, worker.id, selected, s.options[0].minutes).find((t) => t.available);
      if (
        (filter === 1 && !next) ||
        (filter === 2 && worker.distance > 2) ||
        (filter === 3 && s.options[0].price > 130)
      )
        return [];
      return [{ worker, s, next }];
    })
    .sort((a, b) =>
      sort === 1
        ? a.worker.distance - b.worker.distance
        : sort === 2
          ? b.worker.rating - a.worker.rating
          : sort === 3
            ? a.s.options[0].price - b.s.options[0].price
            : 0,
    );
  const filters = ['筛选', '当天可约', '2km内', '130元内'];
  return (
    <>
      {map && (
        <div className="hs-map">
          {list.map(({ worker: w }, i) => (
            <button
              className="hs-pin"
              key={w.id}
              style={{ left: 10 + (i % 3) * 31 + '%', top: 12 + Math.floor(i / 3) * 31 + '%' }}
              onClick={() => go('/worker/' + w.id)}
            >
              <Pic id={w.id} />
              {w.distance}km
            </button>
          ))}
          <small>附近人员示意图</small>
        </div>
      )}
      <div className="hs-sort">
        <button
          aria-pressed={sort === 0 || sort === 3}
          onClick={() => pick('选择排序', ['综合推荐', '价格从低到高'], (i) => setSort(i ? 3 : 0))}
        >
          {sort === 3 ? '价格优先' : '综合推荐'}
          <CaretDown />
        </button>
        {['距离最近', '好评优先'].map((t, i) => (
          <button key={t} aria-pressed={sort === i + 1} onClick={() => setSort(i + 1)}>
            {t}
          </button>
        ))}
        <button
          aria-pressed={!!filter}
          onClick={() => pick('筛选服务人员', ['不限', '当天可约', '2km内', '130元内'], setFilter)}
        >
          {filters[filter]}
          <Funnel />
        </button>
      </div>
      {!list.length && <Empty text="暂无符合条件的服务人员" />}
      {list.map(({ worker: w, s, next }) => {
        const detail = '/worker/' + w.id + '?s=' + s.id;
        return (
          <article className="hs-card hs-person" key={w.id}>
            <Link to={root + detail} aria-label={w.name + '的资料'}>
              <Pic id={w.id} />
            </Link>
            <div>
              <Link to={root + detail}>
                <div className="hs-row">
                  <h3>
                    {w.name}
                    <Verified />
                  </h3>
                  <small>
                    <MapPin weight="fill" />
                    {w.distance}km
                  </small>
                </div>
                <Score person={w} />
                <div className="hs-job">
                  {s.name}
                  <span className={next ? '' : 'full'}>
                    <Clock weight="bold" />
                    {next ? time(next.t) + ' 可约' : selected === days[0] ? '今日约满' : '当天约满'}
                  </span>
                </div>
              </Link>
              <div className="hs-row">
                <Price option={s.options[0]} />
                <Link className="hs-btn" to={root + '/schedule/' + w.id + '?s=' + s.id}>
                  {next ? (service ? '预约' : '立即预约') : '换日期'}
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
People.propTypes = { service: P.object, query: P.string, map: P.bool };

export function Home() {
  const { categories, go, days, selected } = useHome();
  const [q, set] = useState('');
  const [map, show] = useState(false);
  return (
    <div className="hs-home">
      <div className="hs-top">
        <button onClick={() => pick('当前服务城市 · 海安市', ['管理服务地址'], () => go('/addresses'))}>
          <MapPin weight="fill" />
          海安市
          <CaretDown />
        </button>
        <Search placeholder="搜索服务或人员" value={q} change={set} />
        <Messages />
      </div>
      {!q && (
        <>
          <Banner />
          <section className="hs-card hs-shortcuts">
            {[...categories.slice(0, 4), '全部服务'].map((name, i) => (
              <Link key={name} to={root + '/services?c=' + (i === 4 ? 0 : i)}>
                <Pic kind={i === 4 ? 'icons' : 'category'} id={i} />
                {name}
              </Link>
            ))}
          </section>
        </>
      )}
      <div className="hs-row hs-near">
        <h2>
          {q ? '搜索结果' : '附近服务人员'}
          {selected !== days[0] && <small> · {date(selected)}</small>}
        </h2>
        <button className="hs-orange" onClick={() => show(!map)}>
          <MapPin weight="fill" />
          {map ? '收起地图' : '地图找人'}
          <CaretRight />
        </button>
      </div>
      <People query={q.trim()} map={map} />
      <Nav />
    </div>
  );
}

export function Catalog() {
  const { categories, services } = useHome();
  const [params, setParams] = useSearchParams();
  const category = Number(params.get('c'));
  const c = categories[category] ? category : 0;
  const [query, set] = useState('');
  const groups = query
    ? [['搜索结果', services.filter((s) => (s.name + categories[s.category]).includes(query.trim()))]]
    : c === 0
      ? [
          ['日常清洁', services.slice(0, 3)],
          ['专项清洁', services.slice(3, 9)],
          ['周期保洁', services.slice(9, 12)],
        ]
      : [[categories[c], services.filter((s) => s.category === c)]];
  return (
    <>
      <Header large title="全部服务" />
      <Search placeholder="搜索服务项目" value={query} change={set} />
      {!query && <Banner catalog />}
      <div className="hs-catalog">
        <aside>
          {categories.map((name, i) => (
            <button
              key={name}
              aria-pressed={!query && c === i}
              onClick={() => {
                set('');
                setParams({ c: i }, { replace: true });
              }}
            >
              {name}
            </button>
          ))}
        </aside>
        <section>
          {groups.map(([title, items]) => (
            <div key={title}>
              <h3>{title}</h3>
              {!items.length && <p>暂无匹配服务</p>}
              <div className="hs-grid">
                {items.map((s) => (
                  <Link key={s.id} to={root + '/service/' + s.id}>
                    {s.id >= 9 && s.id <= 11 ? (
                      <span className="hs-cal">{[7, 30, 90][s.id - 9]}</span>
                    ) : (
                      <Pic kind="icon" id={s.id} />
                    )}
                    {s.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
      <Nav />
    </>
  );
}

export function Providers() {
  const { id } = useParams();
  const { services, selected, setDay, days, address, go } = useHome();
  const [map, show] = useState(false);
  if (!services[id]) return <Navigate to={root} replace />;
  return (
    <>
      <Header
        title={services[id].name}
        action={
          <button onClick={() => show(!map)}>
            <MapPin />
            {map ? '列表' : '地图'}
          </button>
        }
      />
      <button className="hs-address" onClick={() => go('/addresses?select=1')}>
        <MapPin weight="fill" />
        {address.title}
        <CaretDown />
      </button>
      <div className="hs-card hs-days">
        {days.slice(0, 5).map((d, i) => (
          <button key={d} aria-pressed={selected === d} onClick={() => setDay(d)}>
            {['今天', '明天'][i] || week(d)}
            <b>{local(d).getUTCDate()}</b>
          </button>
        ))}
      </div>
      <People service={services[id]} map={map} />
    </>
  );
}

export function Worker() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const ctx = useHome();
  const { workers, services, selected, setDay, days, go } = ctx;
  const w = workers[id];
  const [chosen, set] = useState(null);
  if (!w) return <Navigate to={root} replace />;
  const work = services.filter((s) => w.groups.includes(s.category));
  const s = work.find((v) => v.id === Number(params.get('s')) && params.has('s')) || services[w.primary];
  const times = slots(ctx, w.id, selected, s.options[0].minutes)
    .filter((t) => t.available)
    .slice(0, 4);
  const current = times.some((x) => x.t === chosen) ? chosen : times[0]?.t;
  const review = w.groups.includes(0)
    ? '很准时，厨房和客厅都打扫得很干净。'
    : '按时到达，服务细致，沟通很顺畅。';
  return (
    <>
      <Header title="人员详情" action={<Options />} />
      <div className="hs-bio">
        <Pic id={w.id} />
        <div>
          <h2>
            {w.name}
            <Verified />
          </h2>
          <p>从业{w.years}年 · 海安市</p>
          <Score person={w} />
        </div>
      </div>
      <section className="hs-card hs-cert">
        <span>
          <ShieldCheck />
          身份核验
        </span>
        <span>
          <IdentificationCard />
          健康证
        </span>
        <span>
          <ShieldCheck />
          平台保障
        </span>
      </section>
      <section className="hs-card">
        <h2>服务项目</h2>
        {[s, ...work.filter((v) => v !== s)].slice(0, 2).map((v) => (
          <Link className="hs-line" key={v.id} to={root + '/service/' + v.id + '?w=' + id}>
            <div className="hs-thumb">
              <Pic kind="service" id={v.id} />
            </div>
            <div>
              <h3>{v.name}</h3>
              <Price option={v.options[0]} />
            </div>
            <small>
              详情
              <CaretRight />
            </small>
          </Link>
        ))}
      </section>
      <section className="hs-card">
        <div className="hs-row">
          <h2>可约时间</h2>
          <button
            onClick={() =>
              pick(
                '选择日期',
                days.map((d) => date(d) + ' ' + week(d)),
                (i) => setDay(days[i]),
              )
            }
          >
            {date(selected)} {week(selected)}
            <CaretRight />
          </button>
        </div>
        <div className="hs-grid four hs-next">
          {times.map(({ t }) => (
            <button className="hs-choice" key={t} aria-pressed={current === t} onClick={() => set(t)}>
              {time(t)}
            </button>
          ))}
        </div>
        {!times.length && <p>当天已约满，试试其他日期</p>}
      </section>
      <section className="hs-card">
        <div className="hs-row">
          <h2>用户评价</h2>
          <button onClick={() => info('用户评价', review + '\n\n王先生 · 准备充分，服务很周到。')}>
            查看全部
            <CaretRight />
          </button>
        </div>
        <p className="hs-flex hs-reviewer">
          <Pic kind="reviewer" id={0} className="round" />
          李女士{' '}
          <span className="hs-stars">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star weight="fill" key={i} />
            ))}
          </span>
        </p>
        {review}
      </section>
      <footer className="hs-fixed">
        <button onClick={() => go('/chat/' + id)}>
          <ChatCircleDots />
          咨询
        </button>
        <button
          className="hs-btn"
          onClick={() => go('/schedule/' + id + '?s=' + s.id, { state: { time: current } })}
        >
          立即预约
        </button>
      </footer>
    </>
  );
}

export function Service() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { services, go, workers } = useHome();
  const s = services[id];
  if (!s) return <Navigate to={root} replace />;
  const worker = workers.find(
    (w) => w.id === Number(params.get('w')) && params.has('w') && w.groups.includes(s.category),
  );
  return (
    <>
      <div className="hs-service-hero">
        <Header title="服务详情" action={<Options />} />
        <div className="hs-cover" aria-hidden="true">
          <Pic kind={s.category === 0 ? 'cover' : 'service'} id={s.id} />
        </div>
      </div>
      <section className="hs-card hs-detail">
        <div className="hs-row">
          <h2>{s.name}</h2>
          <small>已售 {2386 - s.id * 73}</small>
        </div>
        <Price option={s.options[0]} />
        <p>1人上门 · 自带服务工具</p>
        <Assurance />
        {s.id < 3 && (
          <>
            <h3>服务范围</h3>
            <div className="hs-grid four">
              {['客厅', '卧室', '厨房', '卫生间'].map((x, i) => (
                <div key={x}>
                  <Pic kind="icons" id={[9, 14, 15, 7][i]} />
                  {x}
                </div>
              ))}
            </div>
          </>
        )}
        <h3>服务说明</h3>
        <ul>
          {s.content.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <button
        className="hs-card hs-row"
        onClick={() =>
          info('预约须知', '请确认上门地址、服务范围与时长，保持电话畅通。服务开始前可在订单详情取消。')
        }
      >
        <b>预约须知</b>
        <CaretRight />
      </button>
      <footer className="hs-fixed">
        <button onClick={() => go('/chat/support')}>
          <Headset />
          客服
        </button>
        <button
          className="hs-btn"
          onClick={() => go(worker ? '/schedule/' + worker.id + '?s=' + id : '/providers/' + id)}
        >
          {worker ? '预约' + worker.name : '选择服务人员'}
        </button>
      </footer>
    </>
  );
}

export function Saved() {
  const { type } = useParams();
  const { profile, workers, services } = useHome();
  const rows = type === 'saved' ? profile.saved : profile.records;
  return (
    <>
      <Header title={type === 'saved' ? '我的收藏' : '浏览记录'} />
      {!rows.length && <Empty />}
      {rows.map((path) => {
        const id = path.split('/').pop();
        const w = path.includes('/worker/') ? workers[id] : null;
        return (
          <Link className="hs-card hs-line" key={path} to={path}>
            <Pic kind={w ? 'worker' : 'service'} id={w?.id ?? services[id].id} />
            <div>
              <h3>{w?.name || services[id].name}</h3>
              {w ? <Score person={w} /> : <Price option={services[id].options[0]} />}
            </div>
            <CaretRight />
          </Link>
        );
      })}
    </>
  );
}
