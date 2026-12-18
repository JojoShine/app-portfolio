import AppImage from '../../shared/components/AppImage';
import { artworkUrl } from '../../shared/utils/image';
import { useEffect, useState, useRef } from 'react';
import P from 'prop-types';
import {
  MapTrifold,
  MapPin,
  CaretDown,
  CaretRight,
  MagnifyingGlass,
  Funnel,
  SlidersHorizontal,
  Trash,
  CaretLeft,
  Export,
  ChatCircleDots,
  NotePencil,
  ArrowsOut,
  Plus,
  Minus,
} from '@phosphor-icons/react';
import { useRental, art, tell } from './context';
import { blank, types, budgets, rooms, homes, homeById, findHomes, toggle, day, today, short } from './data';
import { Listing, Photo, HeartButton, Header, Foot, Tabs, Chips, Empty, Row, Shortcut } from './UI';

function Bar() {
  const { view, go, filters } = useRental();
  return (
    <div className="rt-bar">
      <button onClick={() => go('city')}>
        海安 <CaretDown size={17} weight="bold" />
      </button>
      <button className="rt-search" onClick={() => go('search')}>
        <MagnifyingGlass />
        {(view === 'list' && filters.q) || '输入小区、商圈或地址'}
      </button>
      <button aria-label="地图找房" onClick={() => go('map')}>
        <MapTrifold />
        {!view && '地图'}
      </button>
    </div>
  );
}
function Homes({ list, manage = false }) {
  const { setFilters, go } = useRental();
  return list.length ? (
    list.map((h) => <Listing key={h.id} home={h} manage={manage} />)
  ) : (
    <Empty>
      没有符合条件的房源
      <br />
      <button
        className="rt-link"
        onClick={() => {
          setFilters(blank);
          go('list', true);
        }}
      >
        查看全部房源
      </button>
    </Empty>
  );
}
Homes.propTypes = { list: P.array, manage: P.bool };
function Filter({ part }) {
  const { filters, view, setFilters, close, go } = useRental();
  const [f, set] = useState(view ? filters : blank);
  const field = (name, items, cols) => (
    <Chips
      cols={cols}
      items={items}
      value={f[name]}
      onChange={(v) => set({ ...f, [name]: v === f[name] ? '' : v })}
    />
  );
  const [error, setError] = useState('');
  return (
    <div className="rt-filter">
      {!part && (
        <>
          <h3>出租方式</h3>
          {field('type', types)}
        </>
      )}
      {(!part || part === '租金') && (
        <>
          <h3>月租预算（元）</h3>
          <Chips items={budgets} value={f.price} onChange={(price) => set({ ...f, price })} />
          {f.price === '自定义' && (
            <div className="rt-range">
              {['min', 'max'].map((k, i) => (
                <input
                  key={k}
                  inputMode="numeric"
                  placeholder={i ? '最高租金' : '最低租金'}
                  value={f[k]}
                  onChange={(e) => set({ ...f, [k]: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                />
              ))}
            </div>
          )}
        </>
      )}
      {(!part || part === '户型') && (
        <>
          <h3>户型</h3>
          {field('layout', rooms, 4)}
        </>
      )}
      {!part && (
        <>
          <h3>房屋特色</h3>
          <Chips
            items={['有阳台', '有电梯', '精装修', '可养宠物', '独立厨房', '可短租']}
            value={f.tags}
            onChange={(tag) => set({ ...f, tags: toggle(f.tags, tag) })}
          />
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="rt-actions">
        <button
          className="rt-btn soft"
          onClick={() => {
            setError('');
            set(!part ? blank : part === '租金' ? { ...f, price: '不限', min: '', max: '' } : { ...f, layout: '' });
          }}
        >
          重置
        </button>
        <button
          className="rt-btn"
          onClick={() => {
            if (f.price === '自定义' && ((!f.min && !f.max) || (f.max && Number(f.max) < Number(f.min))))
              return setError('请填写有效的租金范围');
            setFilters(f);
            close();
            if (!view) go('list');
          }}
        >
          查看房源
        </button>
      </div>
    </div>
  );
}
Filter.propTypes = { part: P.string };
function Swipe({ total, onChange, children }) {
  const start = useRef(null);
  return (
    <div
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current;
        if (Math.abs(dx) > 45) onChange(dx < 0 ? 1 : total - 1);
      }}
    >
      {children}
    </div>
  );
}
Swipe.propTypes = { total: P.number, onChange: P.func, children: P.node };
export function Home() {
  const { go, open, setFilters, active } = useRental();
  const [sort, set] = useState('为你推荐');
  const [slide, show] = useState(0);
  const list =
    sort === '最新上架'
      ? [...homes].reverse()
      : sort === '人气好房'
        ? [...homes.slice(2), ...homes.slice(0, 2)]
        : homes;
  const visit = (type = '') => {
    setFilters({ ...blank, type });
    go('list');
  };
  return (
    <main className="rt-white rt-discover">
      <Bar />
      <div className="rt-banner">
        <Swipe total={3} onChange={(v) => show((slide + v) % 3)}>
          <button onClick={() => (slide ? go('detail/' + slide) : visit())}>
            {slide ? (
              <>
                <Photo home={homeById(slide)} />
                <span>
                  {homes[slide - 1].name}
                  <small>{homes[slide - 1].layout} · 阳光好房</small>
                </span>
              </>
            ) : (
              <AppImage src={artworkUrl('rental-hero')} alt="在海安，安个家。精选好房，随时约看" loading="eager" />
            )}
          </button>
        </Swipe>
        <div className="rt-dots">
          {[0, 1, 2].map((i) => (
            <button key={i} aria-label={'第' + (i + 1) + '张'} aria-pressed={i === slide} onClick={() => show(i)} />
          ))}
        </div>
      </div>
      <div className="rt-types">
        {types.map((type, i) => (
          <button key={type} onClick={() => visit(type)}>
            <AppImage src={art(['whole', 'shared', 'flat'][i])} alt={type} />
          </button>
        ))}
      </div>
      <div className="rt-shortcuts">
        <Shortcut to="visits" icon="calendar">
          预约看房
        </Shortcut>
        <Shortcut to="contracts" icon="paper">
          在线签约
        </Shortcut>
        <Shortcut to={'bills/' + active.id} icon="wallet">
          租金账单
        </Shortcut>
        <Shortcut to={'repair/' + active.id} icon="tools">
          维修报事
        </Shortcut>
      </div>
      <Tabs
        items={['为你推荐', '最新上架', '人气好房']}
        value={sort}
        onChange={set}
        extra={
          <button className="rt-extra" onClick={() => open('筛选房源', <Filter />)}>
            筛选 <Funnel />
          </button>
        }
      />
      <Homes list={list} />
    </main>
  );
}
export function Search() {
  const { state, save, setFilters, go, prev } = useRental();
  const [q, set] = useState('');
  function search(v) {
    const term = v.trim();
    if (term) save({ recent: [term, ...state.recent.filter((x) => x !== term)].slice(0, 8) });
    setFilters({ ...blank, q: term });
    go('list', true);
  }
  return (
    <main className="rt-white rt-query">
      <form
        className="rt-bar"
        onSubmit={(e) => {
          e.preventDefault();
          search(q);
        }}
      >
        <button type="button" aria-label="返回" onClick={prev}>
          <CaretLeft />
        </button>
        <label className="rt-search">
          <MagnifyingGlass />
          <input
            type="search"
            placeholder="输入小区、商圈或地址"
            autoFocus
            value={q}
            maxLength={40}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button className="rt-link">搜索</button>
      </form>
      {q ? (
        <Homes list={findHomes({ ...blank, q })} />
      ) : (
        <>
          {[state.recent, ['近公园', '有阳台', '一室一厅', '可短租', '精装修']].map(
            (items, i) =>
              items.length > 0 && (
                <section key={i}>
                  <div className="rt-between">
                    <h2>{i ? '大家都在搜' : '最近搜索'}</h2>
                    {!i && (
                      <button aria-label="清空搜索记录" onClick={() => save({ recent: [] })}>
                        <Trash />
                      </button>
                    )}
                  </div>
                  <div className="rt-cloud">
                    {items.map((s) => (
                      <button key={s} onClick={() => search(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </section>
              )
          )}
          <div className="rt-between">
            <h2>最近浏览</h2>
            <button onClick={() => go('history')}>
              全部 <CaretRight />
            </button>
          </div>
          {state.history.length ? (
            <Homes list={state.history.slice(0, 2).map((x) => homeById(x.home))} />
          ) : (
            <Empty>暂无浏览记录</Empty>
          )}
        </>
      )}
    </main>
  );
}
export function City() {
  const { prev, info } = useRental();
  const [q, set] = useState('');
  return (
    <main className="rt-white rt-city">
      <Header title="选择城市" />
      <label className="rt-search">
        <MagnifyingGlass />
        <input placeholder="输入城市名或拼音" value={q} onChange={(e) => set(e.target.value)} />
      </label>
      <p>当前定位</p>
      <div className="rt-between">
        <h2>
          <MapPin color="var(--rt)" /> 海安
        </h2>
        <button className="rt-link" onClick={() => info('当前城市', '演示定位为海安，目前仅提供海安示例房源。')}>
          重新定位
        </button>
      </div>
      <hr />
      <h3>已开通城市</h3>
      {'海安haian'.includes(q.trim().toLowerCase()) ? (
        <Chips items={['海安']} value="海安" onChange={prev} />
      ) : (
        <Empty>暂未开通该城市</Empty>
      )}
      <div className="rt-hint">
        <AppImage alt="" src={art('house')} />
        <div>
          <h3>海安租房</h3>
          <p>整租、合租、公寓都可以在这里找。</p>
        </div>
      </div>
    </main>
  );
}
export function Results() {
  const { open, choose, filters: f, setFilters } = useRental();
  return (
    <main className="rt-white rt-results">
      <Bar />
      <div className="rt-sort">
        <button
          onClick={() =>
            choose('选择区域', ['全部区域', '海安街道', '高新区', '开发区'], f.district || '全部区域', (s) =>
              setFilters({ ...f, district: s === '全部区域' ? '' : s })
            )
          }
        >
          {f.district || '区域'}
          <CaretDown />
        </button>
        {['租金', '户型'].map((s, i) => (
          <button
            key={s}
            className={(i ? f.layout : f.price !== '不限') ? 'rt-link' : ''}
            onClick={() => open('选择' + s, <Filter part={s} />)}
          >
            {s}
            <CaretDown />
          </button>
        ))}
        <button onClick={() => open('筛选房源', <Filter />)}>
          筛选
          <SlidersHorizontal />
        </button>
      </div>
      <Chips
        items={['全部', ...types]}
        cols={4}
        value={f.type || '全部'}
        onChange={(s, i) => setFilters({ ...f, type: i ? s : '' })}
      />
      {(f.q || f.layout || f.tags.length > 0 || f.price !== '不限' || f.district) && (
        <button className="rt-clear" onClick={() => setFilters(blank)}>
          清除筛选 ×
        </button>
      )}
      <Homes list={findHomes(f)} />
    </main>
  );
}
export function MapPage() {
  const { id, filters, go, setFilters } = useRental();
  const [q, set] = useState(id ? '' : filters.q);
  const [chosen, select] = useState(Number(id));
  const [zoom, scale] = useState(1);
  const list = findHomes({ ...(id ? blank : filters), q });
  const item = list.find((x) => x.id === chosen) || list[0];
  return (
    <main className="rt-map">
      <Header
        title="地图找房"
        right={
          <button
            onClick={() => {
              setFilters({ ...(id ? blank : filters), q });
              go('list', true);
            }}
          >
            列表
          </button>
        }
      />
      <div className="rt-map-window">
        <div className="rt-map-canvas" style={{ width: zoom * 100 + '%', height: zoom * 100 + '%' }}>
          {list.map((h) => (
            <button
              key={h.id}
              style={{ left: h.x + '%', top: h.y + '%' }}
              aria-pressed={h === item}
              onClick={() => select(h.id)}
            >
              {h.name} · ¥{h.rent}
            </button>
          ))}
        </div>
      </div>
      <label className="rt-search">
        <MagnifyingGlass />
        <input placeholder="输入小区或商圈" value={q} onChange={(e) => set(e.target.value)} />
      </label>
      <div className="rt-zoom">
        <button aria-label="放大地图" onClick={() => scale(Math.min(2, zoom + 0.25))}>
          <Plus />
        </button>
        <button aria-label="缩小地图" onClick={() => scale(Math.max(1, zoom - 0.25))}>
          <Minus />
        </button>
      </div>
      <div className="rt-map-card">
        <small>示意地图 · 非实际位置</small>
        {item ? <Listing home={item} /> : <Empty>暂无匹配房源</Empty>}
      </div>
    </main>
  );
}
const amenities = [
  [
    '空调',
    'M4 13a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2ZM5 13v-3h14v3M17 7h2',
    'M8 16v1q0 2-2 2m6-3v5m4-5v1q0 2 2 2',
  ],
  ['冰箱', 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM5 10h14', 'M8 6v1m0 6v3'],
  [
    '洗衣机',
    'M6 2.5h12q2 0 2 2v15q0 2-2 2H6q-2 0-2-2v-15q0-2 2-2ZM4 8h16M7.5 14.5a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0ZM7 5.3h3',
    'M14 5.3h.1m2.9 0h.1M8 15q2-2 4 0t4 0',
  ],
  [
    '热水器',
    'M4 3.5h16q2 0 2 2v6q0 2-2 2H4q-2 0-2-2v-6q0-2 2-2ZM13 13.5v2q0 4 4 4h3M9 13.5v3.2m-3 2q3-4 6 0Z',
    'M16 8.5h2M6.5 21.5h.1m2.4 0h.1m2.4 0h.1',
  ],
  ['衣柜', 'M5 3h14q1.5 0 1.5 1.5v15H3.5v-15Q3.5 3 5 3Zm7 0v16.5M5 20v1.5M19 20v1.5', 'M9 10v3m6-3v3'],
  ['床', 'M2 20V10q0-2 2-2h16q2 0 2 2v10M2 17h20M5 8V4h14v4', 'M2 13h20'],
  ['窗帘', 'M2 3h20M4 3v18h5l-2-7q3-3 3-11m10 0v18h-5l2-7q-3-3-3-11', 'M4 14h3m10 0h3'],
  ['餐桌椅', 'M7 10h10m-5 0v10m-3 0h6M2 7v13m0-6h5v6M22 7v13m0-6h-5v6', 'M10 5h4l-1 2h-2Z'],
];

function Amenities({ all = false }) {
  return (
    <div className="rt-furniture">
      {amenities.slice(0, all ? amenities.length : 5).map(([label, shape, detail]) => (
        <div key={label}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d={shape} />
            <path d={detail} stroke="var(--rt)" />
          </svg>
          {label}
        </div>
      ))}
    </div>
  );
}
Amenities.propTypes = { all: P.bool };

export function Detail() {
  const { go, prev, home: h, open, info, contact, save, state } = useRental();
  const [i, set] = useState(0);
  useEffect(() => {
    if (state.history[0]?.home === h.id && state.history[0]?.date === today()) return;
    save({ history: [{ home: h.id, date: today() }, ...state.history.filter((x) => x.home !== h.id)] });
  }, [h.id, save, state.history]);
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      tell('房源链接已复制');
    } catch {
      info('分享房源', location.href);
    }
  }
  return (
    <main className="rt-white rt-detail">
      <div className="rt-hero">
        <Swipe total={h.album.length} onChange={(v) => set((i + v) % h.album.length)}>
          <button aria-label="房源相册" onClick={() => go('album/' + h.id + '/' + i)}>
            <Photo home={h} index={i} />
          </button>
        </Swipe>
        <div className="rt-hero-actions">
          <button aria-label="返回" onClick={prev}>
            <CaretLeft />
          </button>
          <HeartButton home={h} />
          <button aria-label="分享" onClick={share}>
            <Export />
          </button>
        </div>
        <span>{h.album[i]}</span>
        <span>
          {i + 1} / {h.album.length}
        </span>
      </div>
      <div className="rt-between">
        <h1>
          {h.name} <small>{h.type}</small>
        </h1>
        <div className="rt-price">
          <b>
            ¥<strong>{h.rent}</strong>
          </b>
          /月
        </div>
      </div>
      <Row
        label={
          <>
            <MapPin /> 海安市 · {h.district}
          </>
        }
        onClick={() => go('map/' + h.id)}
      >
        查看地图
      </Row>
      <div className="rt-facts">
        {[h.layout, h.area + ' m²', h.face].map((v, j) => (
          <div key={v}>
            <b>{v}</b>
            <p>{['户型', '面积', '朝向'][j]}</p>
          </div>
        ))}
      </div>
      <div className="rt-tags">
        {[...h.tags, '押一付三'].map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <hr />
      <div className="rt-between">
        <h2>房屋配置</h2>
        <button
          onClick={() =>
            open(
              '房屋配置',
              <>
                <Amenities all />
                <p>具体配置以实地看房为准。</p>
              </>
            )
          }
        >
          全部 <CaretRight />
        </button>
      </div>
      <Amenities />
      <button
        className="rt-document"
        onClick={() =>
          open(
            '签约流程',
            <ol className="rt-process">
              {[
                '选择租期，核对费用',
                '模拟身份核验',
                '核对合同，完成电子签名',
                '等待出租方签署',
                '模拟支付首期费用',
              ].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )
        }
      >
        <NotePencil weight="duotone" />
        <b>支持在线签约</b>
        <span>签约流程</span>
        <CaretRight />
      </button>
      <Foot>
        <button className="rt-consult" onClick={() => contact()}>
          <ChatCircleDots />
          咨询
        </button>
        <button className="rt-btn soft" onClick={() => go('book/' + h.id)}>
          预约看房
        </button>
        <button className="rt-btn" onClick={() => go('apply/' + h.id)}>
          申请签约
        </button>
      </Foot>
    </main>
  );
}
export function Album() {
  const { home: h, go, index, open } = useRental();
  const [i, set] = useState(h.album[index] ? index : 0);
  const [type, filter] = useState('全部');
  const shown = h.album.map((_, i) => i).filter((i) => type === '全部' || h.album[i] === type);
  return (
    <main className="rt-white rt-album">
      <Header title="房源相册" />
      <Tabs
        items={['全部', '客厅', '卧室', '厨房']}
        value={type}
        onChange={(v) => {
          filter(v);
          set(v === '全部' ? 0 : h.album.indexOf(v));
        }}
      />
      <Swipe total={shown.length} onChange={(v) => set(shown[(shown.indexOf(i) + v) % shown.length])}>
        <button className="rt-large" onClick={() => open(h.album[i], <Photo home={h} index={i} />)}>
          <Photo home={h} index={i} />
          <ArrowsOut />
        </button>
      </Swipe>
      <div className="rt-between">
        <b>{h.album[i]}</b>
        <span>
          {shown.indexOf(i) + 1} / {shown.length}
        </span>
      </div>
      <div className="rt-thumbs">
        {shown.map((j) => (
          <button key={j} aria-pressed={j === i} onClick={() => set(j)}>
            <Photo home={h} index={j} />
          </button>
        ))}
      </div>
      <p>
        {h.name} · {h.layout} · {h.area}㎡
      </p>
      <Foot>
        <button className="rt-btn" onClick={() => go('book/' + h.id)}>
          预约看房
        </button>
      </Foot>
    </main>
  );
}
export function Collections() {
  const { view, state, save, confirm } = useRental();
  const fav = view === 'favorites';
  const [tab, set] = useState('全部收藏');
  const [manage, edit] = useState(false);
  const list = state.favorites.map(homeById).filter((h) => h && (tab === '全部收藏' || h.type === tab));
  return (
    <main className="rt-white">
      <Header
        title={fav ? '我的收藏' : '浏览记录'}
        right={
          <button
            onClick={() =>
              fav
                ? edit(!manage)
                : confirm('清空浏览记录', '清空后将无法恢复。', () => save({ history: [] }), '清空')
            }
          >
            {fav ? (manage ? '完成' : '管理') : '清空'}
          </button>
        }
      />
      {fav ? (
        <>
          <Tabs items={['全部收藏', ...types]} value={tab} onChange={set} />
          {list.map((h) => (
            <Listing key={h.id} home={h} manage={manage} />
          ))}
          <Empty>{list.length ? '已显示全部收藏' : '暂无收藏'}</Empty>
        </>
      ) : state.history.length ? (
        [...new Set(state.history.map((x) => x.date))].map((d) => (
          <section className="rt-history" key={d}>
            <h3>{d === today() ? '今天' : d === day(-1) ? '昨天' : short(d)}</h3>
            {state.history
              .filter((x) => x.date === d)
              .map((x) => (
                <Listing key={x.home} home={homeById(x.home)} />
              ))}
          </section>
        ))
      ) : (
        <Empty>暂无浏览记录</Empty>
      )}
    </main>
  );
}
