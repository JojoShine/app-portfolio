import AppImage from '../../shared/components/AppImage';
import { imageBackground } from '../../shared/utils/image';
import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import {
  MagnifyingGlass,
  ChatDots,
  CaretDown,
  CaretRight,
  MapPin,
  NavigationArrow,
  Crosshair,
  List,
  MapTrifold,
  SlidersHorizontal,
  Clock,
  ArrowsClockwise,
  Heart,
  Star,
  Drop,
  Wrench,
  Sparkle,
  Tire,
} from '@phosphor-icons/react';
import { useAuto, pic, toggle, say } from './context';
import { available, jobs, stores, kinds, locations, routes, itemOf } from './model';
import { Top, Choices, Note, Row, Bar, Search, Thumb, Contact, Banner } from './UI';
const icons = [Drop, Wrench, Sparkle, Tire];
const sortOptions = ['距离优先', '等候最短', '价格从低到高', '评分从高到低'];
const distance = (m) => (m < 1000 ? m + ' m' : m / 1000 + ' km');
const wait = (n) => (n ? '等' + n + '分钟' : '免排队');
function Meta({ shop: a }) {
  return (
    <small className="meta">
      <b>
        <Star weight="fill" size={14} /> {a.rating}
      </b>
      <span>{distance(a.distance)}</span>
      <span>约 {Math.ceil(a.distance / 150)} 分钟到店</span>
    </small>
  );
}
Meta.propTypes = { shop: P.object };
export function Waits({ shop, compact = false }) {
  const [refresh, set] = useState(false);
  return (
    <div className={'waits' + (compact ? ' compact' : '')}>
      {!compact && (
        <div className="between">
          <b>
            <Clock size={17} /> 本店排队情况
          </b>
          <button
            onClick={() => {
              set(true);
              say('已刷新本机排队信息');
            }}
          >
            {refresh ? '已刷新' : '刚刚更新'} <ArrowsClockwise size={15} />
          </button>
        </div>
      )}
      <div>
        {shop.waits.map((v, i) => (
          <div key={i}>
            {kinds[i]}
            <b className={v ? 'orange' : 'green'}>{shop.open ? wait(v) : '休息中'}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
Waits.propTypes = { shop: P.object, compact: P.bool };
export function Shop({ shop: a, large = false }) {
  const { d, go, start } = useAuto(),
    k = d.kind;
  return (
    <section className={large ? 'shop-card featured' : 'shop-card shop-listing'}>
      <button
        className="shop-link"
        onClick={() => {
          start(k, a.id, 0, null);
          go('store');
        }}
      >
        <AppImage src={pic(a.img)} alt="" />
        <div>
          <h2>{a.name}</h2>
          <Meta shop={a} />
        </div>
      </button>
      <Waits shop={a} compact={!large} />
      <div className="between book-line">
        <b>
          {jobs[k][0].name}{' '}
          <span className="money">
            <span>¥</span>
            {a.prices[k]}
          </span>
          {k === 3 ? ' / 条' : ''}
        </b>
        <button disabled={!a.open} className="cta" onClick={() => start(k, a.id)}>
          {a.open ? '预约' : '休息中'}
        </button>
      </div>
    </section>
  );
}
Shop.propTypes = { shop: P.object, large: P.bool };
function Filter() {
  const { s, save, close } = useAuto(),
    [f, set] = useState(s.filter);
  const count = matches(f, s).length;
  return (
    <>
      <h3>排队情况</h3>
      <Choices list={['全部', '免排队', '15 分钟内']} value={f.wait} change={(wait) => set({ ...f, wait })} />
      <h3>距离范围</h3>
      <Choices
        list={['不限', '1 km', '3 km', '5 km']}
        value={f.range}
        change={(range) => set({ ...f, range })}
      />
      <h3>服务条件</h3>
      <Choices
        list={['营业中', '可预约', '有休息区', '可开发票']}
        value={f.options}
        change={(i) => set({ ...f, options: toggle(f.options, i) })}
      />
      <div className="actions">
        <button className="ac-outline" onClick={() => set({ wait: 0, range: 0, options: [] })}>
          重置
        </button>
        <button
          className="cta"
          onClick={() => {
            save({ filter: f });
            close();
          }}
        >
          查看 {count} 家门店
        </button>
      </div>
    </>
  );
}
function matches(f, s) {
  const k = s.d.kind;
  return stores.filter(
    (a) =>
      a.distance <= [Infinity, 1000, 3000, 5000][f.range] &&
      (!f.wait || (a.open && a.waits[k] <= (f.wait === 1 ? 0 : 15))) &&
      f.options.every(
        (i) =>
          [
            a.open,
            a.open && (k !== 3 || available(s.orders, { ...s.d, shop: a.id, item: 0 }) > 0),
            a.lounge,
            a.invoice,
          ][i],
      ),
  );
}
const pins = [
  [70, 55],
  [24, 54],
  [75, 78],
];
function CityMap({ shops, selected, choose }) {
  const { d, o } = useAuto();
  const kind = o?.kind ?? d.kind;
  const index = Math.max(
      0,
      shops.findIndex((a) => a.id === selected),
    ),
    [x, y] = pins[index];
  return (
    <div className="city-map image-background" style={imageBackground(pic('city'))}>
      {shops.length > 0 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {['white', '#04c7ac'].map((color, i) => (
            <path
              key={color}
              d={'M25 81 L49 72 L43 63 L' + x + ' ' + (y + 4) + ' V' + y}
              fill="none"
              stroke={color}
              strokeWidth={i ? 1.15 : 2.25}
              strokeLinejoin="round"
            />
          ))}
        </svg>
      )}
      <span className="here">
        <NavigationArrow size={19} weight="fill" />
      </span>
      {shops.map((a, i) => (
        <button
          key={a.id}
          style={{ left: pins[i][0] + '%', top: pins[i][1] + '%' }}
          className="marker"
          aria-pressed={index === i}
          onClick={() => choose(a.id)}
        >
          {index === i ? a.name.split(' · ')[0] : ''} ¥{a.prices[kind]}
          {kind === 3 ? '/条' : ''}
          {index === i ? <br /> : ' · '}
          {a.open ? wait(a.waits[kind]) : '休息中'}
        </button>
      ))}
    </div>
  );
}
CityMap.propTypes = { shops: P.array, selected: P.number, choose: P.func };
function Nearby() {
  const { s, d, edit, go, open, close, save, start, view } = useAuto(),
    map = !view,
    k = d.kind;
  const [expanded, set] = useState(false);
  const sheet = useRef(null);
  const filtered = !!(s.filter.wait || s.filter.range || s.filter.options.length);
  useEffect(() => {
    if (sheet.current.getBoundingClientRect().top < 0) sheet.current.scrollIntoView();
  }, [s.sort, s.filter]);
  const found = matches(s.filter, s).sort(
    (a, b) =>
      [a.distance - b.distance, a.waits[k] - b.waits[k], a.prices[k] - b.prices[k], b.rating - a.rating][
        s.sort
      ],
  );
  const listing = !map || expanded || !found.length;
  const featured = found.find((a) => a.id === d.shop) || found[0];
  const shops = found.slice(0, 3);
  if (featured && !shops.includes(featured)) shops[0] = featured;
  function move(delta) {
    if (found.length) edit({ shop: found[(found.indexOf(featured) + delta + found.length) % found.length].id });
  }
  const [touch, setTouch] = useState(null);
  return (
    <div className={expanded ? 'nearby expanded' : 'nearby'}>
      <div className="discovery">
        {map && <CityMap shops={shops} selected={featured?.id} choose={(shop) => edit({ shop })} />}
        <div className="brand-row">
          <AppImage src={pic('brand')} alt="洗车养护" />
          <button onClick={() => go('location')}>
            {['海安', '体育中心', '文化广场', '海安站'][s.location]} <CaretDown size={13} weight="bold" />
          </button>
          <button aria-label="搜索" onClick={() => go('search')}>
            <MagnifyingGlass size={24} />
          </button>
          <button aria-label="消息" className={s.read ? '' : 'unread'} onClick={() => go('messages')}>
            <ChatDots size={25} />
          </button>
        </div>
        <Choices
          mode="categories"
          list={kinds}
          value={k}
          change={(kind) => {
            start(kind, d.shop, 0, null);
            save({ sort: kind === 1 || kind === 2 ? 1 : 0 });
          }}
        />
        {map && (
          <button aria-label="重新定位" className="locate" onClick={() => go('location')}>
            <Crosshair size={24} weight="bold" />
          </button>
        )}
      </div>
      <div className={listing ? 'near-sheet listing' : 'near-sheet'} ref={sheet}>
        <div className="near-controls">
          {map && (
            <button
              className="grip"
              aria-expanded={expanded}
              aria-label={expanded ? '收起门店' : '展开门店'}
              onClick={() => {
                if (expanded && sheet.current.getBoundingClientRect().top < 0)
                  sheet.current.parentElement.scrollIntoView();
                set(!expanded);
              }}
            />
          )}
          <div className="between">
            <h1>附近 {found.length} 家</h1>
            <button className="map-switch" onClick={() => go(map ? 'shops' : '', null, {}, true)}>
              {map ? (
                <>
                  列表模式 <List />
                </>
              ) : (
                <>
                  <MapTrifold /> 地图模式
                </>
              )}
            </button>
          </div>
          {listing && (
            <div className="sort" role="group" aria-label="门店排序与筛选">
              <button
                aria-haspopup="dialog"
                aria-pressed={s.sort < 2}
                onClick={() =>
                  open(
                    '门店排序',
                    <Choices
                      mode="radios"
                      list={sortOptions}
                      value={s.sort}
                      change={(sort) => {
                        save({ sort });
                        close();
                      }}
                    />,
                  )
                }
              >
                {sortOptions[s.sort === 1 ? 1 : 0]} <CaretDown size={13} weight="bold" />
              </button>
              {['价格', '评分'].map((v, i) => (
                <button key={v} aria-pressed={s.sort === i + 2} onClick={() => save({ sort: i + 2 })}>
                  {v}
                </button>
              ))}
              <button
                aria-haspopup="dialog"
                className={filtered ? 'teal' : ''}
                onClick={() => open('筛选门店', <Filter />)}
              >
                <SlidersHorizontal size={16} /> 筛选
              </button>
            </div>
          )}
        </div>
        {!found.length ? (
          <Note>没有符合条件的门店，请调整筛选条件。</Note>
        ) : map && !expanded ? (
          <div
            className="carousel"
            onTouchStart={(e) => setTouch(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - touch;
              if (touch !== null && Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
              setTouch(null);
            }}
          >
            <Shop large shop={featured} />
          </div>
        ) : (
          found.map((a) => <Shop key={a.id} shop={a} />)
        )}
      </div>
    </div>
  );
}
function Reviews() {
  const { d, s, open } = useAuto(),
    [filter, set] = useState(0);
  const rows = [
    ...s.orders
      .filter((o) => o.shop === d.shop && o.review && !o.date)
      .map((o) => [
        o.review.anon ? '匿名车主' : s.profile,
        itemOf(o).name,
        o.review.text,
        o.review.images || [],
        o.review.stars[0],
      ]),
    ['林先生', '标准洗车', '刚到店就洗完，轮毂清得很干净。', ['wash', 'cloth', 'clean'].map(pic), 5],
    ['张女士', '小保养套餐', '配件和工时分开写，换下来的旧件也给我看了。', ['oil', 'tech'].map(pic), 5],
    ['陈先生', '车身打蜡', '漆面亮了不少，交车准时。', [pic('water')], 4],
  ];
  return (
    <>
      <section className="review-summary">
        <div>
          <h1>{stores[d.shop].rating}</h1>
          <Star weight="fill" size={16} /> 综合评分
        </div>
        <div>
          服务态度 4.9
          <br />
          环境设施 4.8
          <br />
          施工质量 4.9
        </div>
      </section>
      <Choices list={['全部 328', '有图 86', '近期评价']} value={filter} change={set} />
      {rows
        .filter((a, i) => (filter === 1 ? a[3].length : filter === 2 ? i < 2 : true))
        .map(([name, job, t, pics, rating], i) => (
          <section className="ac-review-card" key={i}>
            <div className="between">
              <strong>{name}</strong>
              <span aria-label={rating + '星'}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={16} weight={n <= rating ? 'fill' : 'regular'} />
                ))}
              </span>
            </div>
            <small>{job}</small>
            {t}
            <div className="photos">
              {pics.map((url) => (
                <button key={url} onClick={() => open('实拍照片', <AppImage className="preview" src={url} alt="照片预览" loading="eager" />)}>
                  <AppImage src={url} alt="照片预览" />
                </button>
              ))}
            </div>
          </section>
        ))}
    </>
  );
}
export default function Discover() {
  const { s, d, o, view, go, back, edit, save, start } = useAuto();
  const [q, type] = useState(''),
    [tab, set] = useState(0),
    [loc, select] = useState(s.location);
  const a = stores[view === 'location' ? [0, 2, 1, 4][loc] : (o?.shop ?? d.shop)],
    k = d.kind,
    liked = s.favorites.includes(a.id);
  if (!view || view === 'shops') return <Nearby />;
  if (view === 'favorites')
    return (
      <>
        <Top>我的收藏</Top>
        <h3>收藏的门店</h3>
        {s.favorites.map((id) => (
          <Shop key={id} shop={stores[id]} />
        ))}
        {!s.favorites.length && <Note>还没有收藏门店。</Note>}
        {s.liked.length > 0 && (
          <section>
            <h3>收藏的服务</h3>
            {s.liked.map((key) => {
              const [shop, kind, item] = key.split('-').map(Number);
              return (
                <Row key={key} label={jobs[kind][item].name} onClick={() => start(kind, shop, item, 'details')}>
                  {stores[shop].name}
                </Row>
              );
            })}
          </section>
        )}
        <Bar action="在地图上查看" run={() => go('')} />
      </>
    );
  if (view === 'location' || view === 'navigate') {
    const nav = view === 'navigate';
    return (
      <>
        <Top>{nav ? '到店导航' : '选择位置'}</Top>
        {!nav && <Search hint="查找街道或商圈" value={q} change={type} />}
        <div className="location-map">
          <CityMap
            shops={[a]}
            selected={a.id}
            choose={() => {
              start(o?.kind ?? k, a.id, 0, null);
              go('store');
            }}
          />
        </div>
        <section>
          <h2>{nav ? a.name : locations[loc]}</h2>
          <p>{nav ? a.address + ' · 预计 ' + Math.ceil(a.distance / 150) + ' 分钟到店' : '当前地图中心'}</p>
          {nav && <Contact shop={a.id} />}
        </section>
        {!nav && (
          <section>
            {locations.map(
              (x, i) =>
                x.includes(q) && (
                  <Row key={x} label={x} onClick={() => select(i)}>
                    {loc === i ? '已选' : ''}
                  </Row>
                ),
            )}
            {!locations.some((x) => x.includes(q)) && <Note>未找到匹配的位置</Note>}
          </section>
        )}
        <Note warn>演示地图仅展示模拟路线和距离。</Note>
        <Bar
          action={nav ? (o ? '返回订单' : '返回门店') : '在此位置找店'}
          run={() => {
            if (nav) return back();
            save({ location: loc, sort: 0 });
            start(k, [0, 2, 1, 4][loc], 0, null);
            go('');
          }}
        />
      </>
    );
  }
  if (view === 'search') {
    const list = stores.filter((a) => (a.name + a.address).includes(q.trim()));
    const matched = jobs.flatMap((items, i) =>
      items
        .map((j, n) => ({ j, n, i }))
        .filter(({ j, n }) => (q.trim() ? (kinds[i] + j.name + j.desc).includes(q.trim()) : !n)),
    );
    const search = (t) => {
      if (t) save({ history: [t, ...s.history.filter((h) => h !== t)].slice(0, 6) });
    };
    return (
      <>
        <Top>搜索</Top>
        <Search value={q} change={type} />
        <h3>匹配门店</h3>
        {list.slice(0, 3).map((a) => (
          <Shop key={a.id} shop={a} />
        ))}
        {!list.length && <p>未匹配到门店</p>}
        {matched.length > 0 && (
          <>
            <h3>相关服务</h3>
            <section>
              {matched.map(({ i, n, j }) => (
                <Row
                  label={j.name}
                  key={j.name}
                  icon={icons[i]}
                  onClick={() => {
                    search(q || j.name);
                    start(i, d.shop, n, n ? 'details' : routes[i]);
                  }}
                >
                  <b className="money">¥{n ? j.price : a.prices[i]}</b>
                </Row>
              ))}
            </section>
          </>
        )}
        {s.history.length > 0 && (
          <>
            <div className="between">
              <h3>最近搜索</h3>
              <button onClick={() => save({ history: [] })}>清空</button>
            </div>
            <div className="tags">
              {s.history.map((t) => (
                <button key={t} onClick={() => type(t)}>
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
        <Bar
          action="在地图查看"
          run={() => {
            search(q);
            if (list.length) edit({ shop: list[0].id });
            go('');
          }}
        />
      </>
    );
  }
  if (view === 'compare') {
    const choices = [a, ...stores.filter((b) => b.id !== a.id)].slice(0, 3);
    return (
      <>
        <Top>对比{kinds[k]}服务</Top>
        <Banner tag="海安 · 同项目" title={jobs[k][0].name} sub="按当前车型查看门店报价" />
        <section className="comparison">
          {choices.map((b) => (
            <div key={b.id}>
              <AppImage src={pic(b.img)} alt="" />
              <b>{b.name.split(' · ')[0]}</b>
              <strong className="money">¥{b.prices[k]}</strong>
              <small>预计等候</small>
              {wait(b.waits[k])}
              <small>到店距离</small>
              {distance(b.distance)}
              <small>休息区</small>
              {b.lounge ? '有' : '无'}
              <button className="ac-outline" onClick={() => start(k, b.id)}>
                选这家
              </button>
            </div>
          ))}
        </section>
        <Bar action="返回门店列表" run={() => go('shops')} />
      </>
    );
  }
  if (view === 'reviews')
    return (
      <>
        <Top>门店评价</Top>
        <Reviews />
        <Bar action="查看服务项目" run={back} />
      </>
    );
  return (
    <>
      <Top
        right={
          <button
            aria-label="收藏门店"
            aria-pressed={liked}
            className="teal"
            onClick={() => save({ favorites: toggle(s.favorites, a.id) })}
          >
            <Heart weight={liked ? 'fill' : 'regular'} size={23} />
          </button>
        }
      >
        门店详情
      </Top>
      <section className="shop-card">
        <AppImage className="cover" src={pic(a.img)} alt="门店照片" loading="eager" />
        <div className="between">
          <h2>{a.name}</h2>
          <em className={a.open ? '' : 'muted'}>{a.open ? '营业中' : '休息中'}</em>
        </div>
        <Meta shop={a} />
        <div className="store-address between">
          <div>
            <b>
              <MapPin size={16} /> 海安 · {a.address}
            </b>
            <small>08:00 – 19:00</small>
          </div>
          <Contact compact shop={a.id} />
          <button className="icon-action" aria-label="到店导航" onClick={() => go('navigate')}>
            <NavigationArrow size={18} />
          </button>
        </div>
        <Waits shop={a} />
      </section>
      <div className="between store-tabs">
        <Choices mode="tabs" value={tab} change={set} list={['服务项目', '用户评价', '门店信息']} />
        {tab === 0 && (
          <button className="teal" onClick={() => go('compare')}>
            {kinds[k]}比价 <CaretRight size={13} />
          </button>
        )}
      </div>
      {tab === 0 ? (
        <section className="store-services">
          {kinds.map((v, i) => (
            <Thumb
              key={v}
              name={jobs[i][0].name}
              img={jobs[i][0].img}
              sub={'约 ' + jobs[i][0].duration + ' 分钟'}
              right={<b className="money">¥{a.prices[i]}</b>}
              onClick={() => start(i, a.id)}
            />
          ))}
        </section>
      ) : tab === 1 ? (
        <Reviews />
      ) : (
        <section>
          <Row label="休息区">{a.lounge ? '有' : '无'}</Row>
          <Row label="发票">{a.invoice ? '可开票' : '暂不支持'}</Row>
          <Contact shop={a.id} />
        </section>
      )}
      <Bar disabled={!a.open} action="预约到店" run={() => start(k, a.id)}>
        <button className="ac-outline" disabled={!a.open} onClick={() => go('queue')}>
          立即排队
        </button>
      </Bar>
    </>
  );
}
