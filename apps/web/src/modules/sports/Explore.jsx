import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useRef, useState } from 'react';
import {
  Star,
  ChatCircleText,
  Export,
  UserCircle,
  Bell,
  Check,
  MagnifyingGlass,
  CaretDown,
  CaretRight,
  MapTrifold,
  Plus,
  Funnel,
  NavigationArrow,
  ClipboardText,
  MapPin,
  Phone,
} from '@phosphor-icons/react';
import { src, useSport, share } from './context';
import { Card, Favorite, Facilities, Faces, Foot, Hero, Promo, Strip, Tabs, Top, Price } from './UI';
import {
  sections,
  venues,
  catalog,
  when,
  clock,
  slotPrice,
  remainingFields,
  hoursFor,
  swimLabel,
  venueFields,
  unavailable,
  days,
  distanceLabel,
} from './model';
const kinds = { v: '场馆', g: '附近球局', t: '教练', e: '赛事', l: '课程', c: '社群' };
function HomeHeader() {
  const [slide, setSlide] = useState(0);
  const start = useRef(0);
  const { go, notice, state } = useSport();

  return (
    <>
      <div
        className="campaign"
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 48) setSlide((i) => (i + (dx < 0 ? 1 : 2)) % 3);
        }}
      >
        <div className="brand line">
          <AppImage src={src('logo')} alt="动场" />
          <button
            onClick={() =>
              notice(
                '当前城市',
                <>
                  <strong>
                    <MapPin weight="duotone" /> 海安
                  </strong>
                  <p>目前仅开放海安站</p>
                </>,
              )
            }
          >
            海安 <CaretDown weight="bold" />
          </button>
          <button aria-label="搜索" onClick={() => go('search')}>
            <MagnifyingGlass size={22} />
          </button>
          <button className={state.read ? '' : 'dot'} aria-label="消息中心" onClick={() => go('inbox')}>
            <Bell size={22} />
          </button>
        </div>
        {slide === 0 ? (
          <button className="featured" onClick={() => go('v')}>
            <AppImage src={src('banner')} alt="下班了，上场吧！立即订场" loading="eager" />
          </button>
        ) : slide === 1 ? (
          <Promo
            photo="club"
            tag="运动社群"
            title="找到一群同好"
            sub="一起约球，一起上场"
            onClick={() => go('c')}
          />
        ) : (
          <Promo
            photo="girl"
            tag="运动课程"
            title="从第一拍开始"
            sub="学习羽毛球基础动作"
            onClick={() => go('l')}
          />
        )}
        <div className="pager">
          {['立即订场', '运动社群', '运动课程'].map((label, i) => (
            <button
              key={label}
              aria-label={'切换到' + label}
              aria-pressed={i === slide}
              onClick={() => setSlide(i)}
            />
          ))}
        </div>
      </div>
      <div className="icons">
        {Object.entries(sections).map(([key, label], i) => (
          <button key={key} onClick={() => go(key)}>
            <AppImage src={src('i' + i)} alt="" />
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
export function Home() {
  const [tab, setTab] = useState('附近场馆');
  return (
    <>
      <HomeHeader />
      <Discover key={tab} homeTab={tab} setTab={setTab} />
    </>
  );
}
function Filter({ value, set, coach, sport, setSport }) {
  const [project, selectProject] = useState(sport);
  const { close } = useSport();
  const [list, change] = useState(value);
  const groups = coach
    ? { 课程费用: ['180 元以内', '180 元以上'], 课程类型: ['双打', '启蒙', '核心力量'] }
    : {
        距离范围: ['不限', '1 km 内', '3 km 内', '5 km 内'],
        运动项目: ['羽毛球', '篮球', '网球', '游泳'],
        场馆设施: ['停车场', '更衣室', '淋浴间'],
        预订条件: ['今日有空场', '支持惠券', '可取消'],
      };
  return (
    <>
      <div className="sheet-body filters">
        {Object.entries(groups).map(([k, opts]) => {
          const multiple = k === '场馆设施' || k === '预订条件';
          return (
            <div key={k}>
              <h3>
                {k}
                {multiple && <small>可多选</small>}
              </h3>
              <div className="choices">
                {opts.map((o) => (
                  <button
                    key={o}
                    aria-pressed={
                      k === '运动项目'
                        ? project === o
                        : o === '不限'
                          ? !opts.some((i) => list.includes(i))
                          : list.includes(o)
                    }
                    onClick={() => {
                      if (k === '运动项目') return selectProject(project === o ? '' : o);
                      if (o === '不限') return change(list.filter((i) => !opts.includes(i)));
                      change(
                        list.includes(o)
                          ? list.filter((i) => i !== o)
                          : [...list.filter((i) => multiple || !opts.includes(i)), o],
                      );
                    }}
                  >
                    {o}
                    <Check weight="bold" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="buttons">
        <button
          onClick={() => {
            change([]);
            selectProject('');
          }}
        >
          重置
        </button>
        <button
          onClick={() => {
            set(list);
            if (!coach) setSport(project);
            close();
          }}
        >
          {coach ? '查看教练' : '查看场馆'}
        </button>
      </div>
    </>
  );
}
Filter.propTypes = { value: P.array, set: P.func, coach: P.bool, sport: P.string, setSport: P.func };
export function Discover({ homeTab, setTab }) {
  const { view, go, open, choose, state, params } = useSport();
  const k = homeTab ? (homeTab === '附近场馆' ? 'v' : 'g') : view;
  const [sport, set] = useState(params.sport || '');
  const [filters, filter] = useState([]);
  const sorts = {
    v: ['距离优先', '评分优先', '价格最低'],
    t: ['评分优先', '价格最低', '授课最多'],
    g: ['时间优先', '费用最低', '只看免费', '今天', '明天'],
  }[k];
  const [sort, sortBy] = useState(homeTab ? '' : sorts?.[0]);
  const [mine, toggle] = useState(false);
  const featured = homeTab ? [0, 2, 1, 3].map((i) => catalog[k][i]) : catalog[k];
  const all = k === 'g' ? [...state.hosted, ...featured] : featured;
  const showFilter = () =>
    open(
      k === 't' ? '筛选教练' : '筛选场馆',
      <Filter value={filters} set={filter} coach={k === 't'} sport={sport} setSport={set} />,
    );
  const showSort = () => choose(k === 'g' ? '排序与时间' : '排序方式', sorts, sortBy, { value: sort });
  const opts = [
    { v: '全部', g: '全部', c: '附近', t: '推荐', l: '精选', e: '全部' }[k],
    ...new Set(all.map((x) => x.sport)),
  ];
  const promos = {
    t: ['l0', '新手入门', '练好第一拍', '按水平、项目和时间挑选教练'],
    l: ['girl', '新手推荐', '从第一拍开始', '6 节课掌握羽毛球基础'],
    e: ['event-poster', '报名中', '海安周末羽毛球挑战赛', '12月26日 · 奖杯等你来拿'],
    c: ['club-poster', '社群精选', '找到一群同好', '每周都有约，运动更容易坚持'],
  };
  const promo = promos[k];
  const list = all.filter(
    (x) =>
      (!sport || sport === opts[0] || x.sport === sport) &&
      (!mine || state.joined.includes(x.id)) &&
      (sort !== '只看免费' || !x.price) &&
      (sort !== '今天' || x.day === 18) &&
      (sort !== '明天' || x.day === 19) &&
      filters.every(
        (f) =>
          ({
            '180 元以内': x.price <= 180,
            '180 元以上': x.price > 180,
            '1 km 内': x.distance <= 1000,
            '3 km 内': x.distance <= 3000,
            '5 km 内': x.distance <= 5000,
            支持惠券: ['v0', 'v3'].includes(x.id),
            可取消: true,
            今日有空场: hoursFor(x.id).some((h) => remainingFields(state.orders, x.id, days[0], h) > 0),
          })[f] ?? (x.facilities || x.text).includes(f),
      ),
  );
  if (sort)
    list.sort(
      (a, b) =>
        ({
          距离优先: a.distance - b.distance,
          评分优先: b.score - a.score,
          授课最多: b.total - a.total,
          费用最低: a.price - b.price,
          价格最低: a.price - b.price,
          时间优先: a.day - b.day || a.hour - b.hour,
        })[sort] || 0,
    );
  if (homeTab) {
    const sports =
      k === 'v' ? ['全部', '羽毛球', '篮球', '游泳', '网球'] : ['全部', '羽毛球', '网球', '篮球', '跑步'];
    return (
      <>
        <div className="spread home-tabs">
          <Tabs options={['附近场馆', '附近约球']} value={homeTab} set={setTab} />
          {k === 'v' ? (
            <button className="dc-outline" onClick={() => go('map')}>
              <MapPin size={16} />
              地图找场
            </button>
          ) : (
            <button className="mini" onClick={() => go('host')}>
              <Plus weight="bold" />
              发起约球
            </button>
          )}
        </div>
        <div className="line home-filter">
          <Tabs style="chips" options={sports} value={sport || '全部'} set={set} />
          <button
            aria-label="筛选"
            onClick={k === 'v' ? showFilter : showSort}
            className={sort || filters.length ? 'accent' : ''}
          >
            <Funnel size={18} />
          </button>
        </div>
        {list.map((x) => (
          <Card key={x.id} x={x} />
        ))}
        {!list.length && <p className="empty">暂无符合条件的{kinds[k]}</p>}
      </>
    );
  }
  return (
    <>
      <Top
        home={!promo}
        title={
          promo ? sections[k] : <span className="circled">{k === 'v' ? '去哪运动？' : '一起上场吧！'}</span>
        }
      >
        {k === 'g' ? (
          <button className="mini" onClick={() => go('host')}>
            <Plus weight="bold" /> 发起约球
          </button>
        ) : k === 'l' || k === 'e' ? (
          <button aria-label="记录" onClick={() => go(k === 'l' ? 'history' : 'orders', { kind: k })}>
            <ClipboardText size={21} />
          </button>
        ) : (
          <button aria-label="搜索" onClick={() => go('search', { kind: k })}>
            <MagnifyingGlass size={22} />
          </button>
        )}
        {k === 'v' && (
          <button onClick={() => go('map')}>
            <MapTrifold size={18} /> 地图
          </button>
        )}
      </Top>
      {promo && (
        <Promo
          photo={promo[0]}
          tag={promo[1]}
          title={promo[2]}
          sub={promo[3]}
          onClick={() => go('info/' + k + '0')}
        />
      )}
      <Tabs style="chips" options={opts} value={sport || opts[0]} set={set} />
      <div className={sorts ? 'spread section sort-row' : 'spread section'}>
        <h3 className={sorts ? (k === 'g' ? 'location' : '') : 'stroke'}>
          {
            {
              v: '附近场馆',
              t: '附近教练',
              c: mine ? '我的社群' : '本地活跃社群',
              e: '近期赛事',
              l: '跟练课程',
              g: '海安 · 附近活动',
            }[k]
          }
        </h3>
        {sorts ? (
          <div className="line muted">
            <button onClick={showSort}>
              {sort} <CaretDown />
            </button>
            {k !== 'g' && (
              <button className={filters.length ? 'accent' : ''} onClick={showFilter}>
                筛选{filters.length || ''} <Funnel />
              </button>
            )}
          </div>
        ) : (
          <button
            className="accent"
            onClick={() => (k === 'c' ? toggle(!mine) : go(k === 'l' ? 'history' : 'orders', { kind: k }))}
          >
            {k === 'c' ? (mine ? '全部社群' : '我的社群') : k === 'l' ? '学习记录' : '我的报名'} <CaretRight />
          </button>
        )}
      </div>
      {!list.length && <p className="empty">暂无符合条件的{kinds[k]}</p>}
      {k === 'l' ? (
        <div className="tiles">
          {list.map((x) => (
            <button className="card" key={x.id} onClick={() => go('info/' + x.id)}>
              <AppImage src={src(x.photo)} alt="" />
              <strong>{x.name}</strong>
              <small className="spread">
                {x.teacher} · {x.steps.length} 节课 <em className="green">免费</em>
              </small>
            </button>
          ))}
        </div>
      ) : (
        list.map((x) => <Card key={x.id} x={x} />)
      )}
      {k === 'g' && <Strip green title="找长期搭子？" sub="加入同城运动社群" onClick={() => go('c')} />}
      {k === 'l' && <Strip title="想让教练当面指导？" sub="查看附近教练和可约时间" onClick={() => go('t')} />}
    </>
  );
}
Discover.propTypes = { homeTab: P.string, setTab: P.func };
export function Search() {
  const { state, go, params } = useSport(),
    [text, set] = useState(''),
    [kind, select] = useState(kinds[params.kind] || '综合');
  const sets = Object.entries(kinds)
    .filter(([, t]) => kind === t || kind === '综合')
    .map(([k, title]) => [
      k,
      title,
      [...(k === 'g' ? state.hosted : []), ...catalog[k]].filter((x) =>
        [x.name, x.sport, x.teacher, x.text, venues[x.v]?.name].join('').includes(text.trim()),
      ),
    ])
    .filter(([, , list]) => list.length);
  return (
    <>
      <Top title="搜索" />
      <form
        className="line"
        onSubmit={(e) => {
          e.preventDefault();
          document.activeElement.blur();
        }}
      >
        <label className="search">
          <MagnifyingGlass size={18} />
          <input
            autoFocus
            type="search"
            value={text}
            onChange={(e) => set(e.target.value)}
            placeholder="搜索场馆、球局或课程"
          />
        </label>
        <button className="accent">搜索</button>
      </form>
      <Tabs options={['综合', ...Object.values(kinds)]} value={kind} set={select} />
      {!sets.length && <p className="empty">换个关键词试试</p>}
      {sets.map(([k, title, list]) => (
        <section key={k}>
          <div className="spread section">
            <h3 className="stroke">{title}</h3>
            <button className="accent" onClick={() => go(k)}>
              更多 <CaretRight />
            </button>
          </div>
          {list.slice(0, kind === '综合' ? 1 : undefined).map((x) => (
            <Card key={x.id} x={x} />
          ))}
        </section>
      ))}
    </>
  );
}
const sessions = {
  v1: {
    place: '城东体育公园 · 南门',
    sub: '户外硬地 · 6 片场',
    tags: ['支持租拍', '晚间照明', '免费停车'],
    note: '硬地球场，建议穿网球鞋。租拍费用请在到场后另行支付。',
  },
  v2: {
    place: '人民路 · 体育公园西区',
    sub: '室内篮球 · 半场',
    tags: ['木地板', '淋浴间', '储物柜'],
    note: '半场最多容纳 6 人，场租包含照明和储物柜使用。',
  },
  v3: {
    place: '体育路 · 游泳馆 1 层',
    sub: '恒温泳池 · 单次票',
    tags: ['室内恒温', '标准泳道', '储物柜'],
    note: '成人单次票，入场后可使用泳池及公共淋浴区。',
  },
};
function VenueDetails() {
  const { x, go, notice, state } = useSport();
  const navigate = () => go('place/' + x.id);
  const contact = () =>
    notice(
      '联系场馆',
      <>
        <strong>{x.name}</strong>
        <p>
          <MapPin /> 海安市{x.address}
        </p>
        <p className="sheet-hint">示例场馆，请至场馆服务台咨询。</p>
      </>,
    );
  const [picked, pick] = useState();
  const session = sessions[x.id];
  if (session) {
    const swim = x.id === 'v3';
    const day = days[0];
    const slots = hoursFor(x.id).slice(0, 3);
    const available = (h) => remainingFields(state.orders, x.id, day, h) > 0;
    const hour = slots.includes(picked) && available(picked) ? picked : slots.find(available);

    const related = catalog.g.find((g) => venues[g.v].id === x.id);
    const enrolled = related && state.orders.some((o) => o.item === related.id && o.status !== '售后');
    const book = () => {
      const field = swim ? undefined : venueFields.find((n) => !unavailable(state.orders, x.id, day, hour, n));
      go('checkout/' + x.id, { draft: { item: x.id, day, hour, duration: 1, field }, total: x.price });
    };
    return (
      <>
        <section className="card venue-place">
          <div className="line">
            <button className="grow" onClick={navigate}>
              <strong>{session.place}</strong>
            </button>
            <button aria-label="联系场馆" onClick={contact}>
              <Phone size={18} />
            </button>
            <Favorite item={x} />
          </div>
          <div>
            {session.tags.map((t) => (
              <em key={t}>{t}</em>
            ))}
          </div>
        </section>
        <section className="card sessions">
          <div className="spread">
            <h3 className="stroke">今日可订</h3>
            <button className="accent" onClick={() => go('slots/' + x.id, { hour })}>
              全部时段 <CaretRight />
            </button>
          </div>
          <div className="times-preview">
            {slots.map((h) => (
              <button key={h} aria-pressed={h === hour} disabled={!available(h)} onClick={() => pick(h)}>
                <b>{swim ? swimLabel(h) : clock(h)}</b>
                <span>{available(h) ? '¥' + x.price : '已约满'}</span>
              </button>
            ))}
          </div>
          <small>
            {swim ? '早场 08:00、午场 13:00、晚场 18:00 入馆。' : '每个时段 1 小时，价格为单片场地使用费。'}
          </small>
        </section>
        {related && (
          <Card
            compact
            x={related}
            sub={
              (related.day === 19 ? '周六' : '周日') +
              ' ' +
              clock(related.hour) +
              ' 开场 · ' +
              (enrolled ? '已报名' : '还差 ' + (related.max - related.count) + ' 人')
            }
          />
        )}
        {swim && (
          <section className="card venue-note">
            <h3>入馆须知</h3>
            <p>持本人入场凭证，携带泳帽、泳衣和拖鞋。</p>
          </section>
        )}
        <section className="card venue-note">
          <h3>{swim ? '票种说明' : '预订说明'}</h3>
          <p>{session.note}</p>
        </section>
        <Foot>
          <Price value={x.price} unit={swim ? '/次' : '/小时'} />
          <button disabled={hour == null} onClick={book}>
            确认选择
          </button>
        </Foot>
      </>
    );
  }
  return (
    <>
      <section className="card venue-info">
        <div className="line">
          <button className="grow" onClick={navigate}>
            <strong>{x.id === 'v0' ? '海安运动中心 · 2 号馆' : '海安市' + x.address}</strong>
            <small>
              {x.id === 'v0' ? '海安市' + x.address + ' · 东门进入' : '距你 ' + distanceLabel(x.distance)}
            </small>
          </button>
          <button aria-label="联系场馆" onClick={contact}>
            <Phone size={20} />
          </button>
          <button aria-label="场馆导航" onClick={() => go('route/' + x.id)}>
            <NavigationArrow size={20} />
          </button>
        </div>
        <Facilities value={x.id === 'v0' ? '室内球场 淋浴间 储物柜 停车场' : x.facilities} />
      </section>
      {x.price > 0 && (
        <Foot>
          <button className="tool" onClick={contact}>
            <ChatCircleText size={21} />
            咨询
          </button>
          <button onClick={() => go('slots/' + x.id)}>选择场地和时段</button>
        </Foot>
      )}
      {x.price > 0 && (
        <section className="card">
          <div className="spread">
            <h3 className="stroke">今日可订</h3>
            <button className="accent" onClick={() => go('slots/' + x.id)}>
              全部时段 <CaretRight />
            </button>
          </div>
          <div className="spread">
            <b>{x.sport} · 标准场</b>
            <Price value={x.price} unit="/小时起" />
          </div>
          <div className="times-preview">
            {hoursFor(x.id)
              .slice(0, 4)
              .map((h) => {
                const left = remainingFields(state.orders, x.id, days[0], h);
                return (
                  <button key={h} disabled={!left} onClick={() => go('slots/' + x.id, { hour: h })}>
                    <b>{clock(h)}</b>
                    <span>¥{slotPrice(x, h)}</span>
                    <small>{left ? '余 ' + left + ' 场' : '已约满'}</small>
                  </button>
                );
              })}
          </div>
        </section>
      )}
    </>
  );
}

function ReviewRow({ name, avatar, rate, text, tags, photo }) {
  return (
    <div className="review-row">
      <div className="line">
        {avatar ? (
          <AppImage className="avatar" src={src(avatar)} alt="" />
        ) : (
          <UserCircle size={36} className="muted" />
        )}
        <b className="grow">{name}</b>
        <span aria-label={rate + '星'}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Star size={16} weight="fill" key={i} color={i <= rate ? '#ffa21a' : '#e4ebe7'} />
          ))}
        </span>
      </div>
      {text && <p>{text}</p>}
      {tags?.map((tag) => (
        <em key={tag}>{tag}</em>
      ))}
      {photo && <AppImage className="thumb" src={photo} alt="评价" />}
    </div>
  );
}
ReviewRow.propTypes = {
  name: P.string,
  avatar: P.string,
  rate: P.number,
  text: P.string,
  tags: P.arrayOf(P.string),
  photo: P.string,
};

export function Info() {
  const { x, go, state } = useSport();
  const k = x.id[0],
    v = k === 'v' ? x : venues[x.v],
    game = k === 'g',
    club = k === 'c',
    lesson = k === 'l',
    coach = k === 't',
    event = k === 'e';
  const existing = state.orders.find((o) => o.item === x.id && o.status !== '售后');
  const joined = state.joined.includes(x.id);
  const count = x.count + (existing ? 1 : 0);
  const title = {
    v: sessions[x.id] ? '营业中' : '营业中 08:00–22:00',
    g: x.sport + ' · ' + (count >= x.max ? '已满' : '报名中'),
    c: '欢迎新球友',
    e: '正在报名',
    l: '免费课程',
    t: '平台认证',
  }[k];
  const sub = {
    v:
      k === 'v' &&
      x.score +
        ' 分 · ' +
        (x.id === 'v0'
          ? '距你 ' + distanceLabel(x.distance) + ' · ' + x.text
          : distanceLabel(x.distance) + ' · ' + (sessions[x.id]?.sub || x.text)),
    g: game && when(x) + (count < x.max ? ' · 还差 ' + (x.max - count) + ' 人' : ' · 已满'),
    t: x.sport + '教练 · 6 年教学经验',
    c: '海安 · ' + x.sport,
    e: x.date + ' 09:00',
    l: x.teacher + ' · ' + x.steps?.length + ' 节课',
  }[k];
  const reviews = state.orders.filter((o) => o.item === x.id && o.review);
  const done = state.progress[x.id] || [];
  const url = {
    v: 'route',
    t: 'slots',
    g: x.host ? 'manage' : 'join',
    l: 'learn',
    c: joined ? 'feed' : 'apply',
    e: 'register',
  }[k];
  const booked = (event || game) && existing;
  return (
    <>
      <Hero item={x} tag={title} sub={sub} />
      {(coach || club) && (
        <section className="card">
          <div className="stats">
            {(coach
              ? [
                  [x.score, '学员评分'],
                  [x.total, '已授课时'],
                  ['99%', '好评率'],
                ]
              : [
                  [x.total + Number(joined), '社群成员'],
                  [36, '累计活动'],
                  [3, '本周活动'],
                ]
            ).map(([a, b]) => (
              <div key={b}>
                <h2>{a}</h2>
                <small>{b}</small>
              </div>
            ))}
          </div>
          <hr />
          {coach ? (
            <p>擅长{x.text}，先了解你的运动习惯，再一起安排练习。</p>
          ) : (
            <div className="spread">
              <span>
                <AppImage className="avatar" src={src('a0')} alt="" /> 阿杰 · 社群理事人
              </span>
              <Faces count={4} />
            </div>
          )}
        </section>
      )}
      {k === 'v' && <VenueDetails />}
      {v && k !== 'v' && !lesson && (
        <section className="card">
          {game && (
            <div className="spread">
              <div className="line">
                <em>{x.level}</em>
                {x.id === 'g0' && <em>双打轮换</em>}
              </div>
              {x.price ? <Price value={x.price} unit="/人" /> : <b className="accent">免费</b>}
            </div>
          )}
          {coach && <h3 className="stroke">可约课程</h3>}
          {coach && (
            <div className="line">
              <AppImage className="thumb" src={src('l' + [0, 2, 3][x.v])} alt="" />
              <strong className="grow">
                {x.sport}一对一私教<small>60 分钟 · 含场地</small>
              </strong>
              <Price value={x.price} />
            </div>
          )}
          <button className="line full venue-line" onClick={() => go('place/' + v.id)}>
            <MapPin className="accent" size={21} />
            <div className="grow">
              <strong>
                {v.name}
                {game && x.field ? ' · 0' + x.field + ' 号场' : ''}
              </strong>
              <small>海安市{v.address}</small>
            </div>
            <NavigationArrow size={19} className="accent" />
          </button>
          {game && (
            <>
              <hr />
              <div className="line">
                <AppImage className="avatar" src={src(x.host ? 'user' : 'a0')} alt="" />
                <div>
                  <b>{x.host ? state.profile.name : '阿杰'}</b>
                  <small>球局发起人</small>
                </div>
                {existing?.status === '待使用' && (
                  <button aria-label="球局群聊" className="chat-link" onClick={() => go('chat/' + existing.id)}>
                    <ChatCircleText size={22} />
                  </button>
                )}
              </div>
            </>
          )}
          {event && (
            <>
              <div className="line">
                {x.groups.map((a) => (
                  <em key={a}>{a}</em>
                ))}
              </div>
              <h3>已报名 {24 + Number(!!existing)}/32</h3>
              <progress value={24 + Number(!!existing)} max="32" />
            </>
          )}
        </section>
      )}
      {game && (
        <>
          <section className="card">
            <div className="spread">
              <h3>
                已加入 {count}/{x.max} 人
              </h3>
              <progress className="roster-progress" value={count} max={x.max} />
            </div>
            <div className="line roster">
              <Faces count={count} />
              <small>{count >= x.max ? '已满员' : '剩余 ' + (x.max - count) + ' 个名额'}</small>
            </div>
          </section>
          <section className="card">
            <h3 className="stroke">球局说明</h3>
            <p>{x.text}</p>
            <hr />
            <div className="spread">
              报名截止{' '}
              <span>
                12月{x.day}日 {clock(x.hour - (x.advance || 2))}
              </span>
            </div>
            <div className="spread">
              审核方式 <span>{x.approval ? '发起人审核' : '直接加入'}</span>
            </div>
          </section>
        </>
      )}
      {event && (
        <>
          <section className="card">
            <h3 className="stroke">赛程安排</h3>
            <div className="spread">
              现场检录<span>{x.date} 08:00–08:45</span>
            </div>
            <div className="spread">
              比赛开始<span>{x.date} 09:00</span>
            </div>
          </section>
          <section className="card">
            <h3>参赛说明</h3>面向成年运动爱好者开放。请携带参赛证，按组别提前到场检录，自备运动装备。
          </section>
        </>
      )}
      {club && (
        <>
          <section className="card">
            <h3>我们怎么运动</h3>每周在群内发布{x.sport}
            活动，按水平分组，自愿报名。请准时到场，临时有事提前告知。
          </section>
          <h3 className="section">本周活动</h3>
          <Card x={catalog.g.find((g) => g.id === x.game)} />
        </>
      )}
      {lesson && (
        <section className="card">
          <div className="line">
            <AppImage className="avatar" alt="" src={src(['t0', 'a5', 't1', 't2'][x.id[1]])} />
            <div className="grow">
              <h3>{x.teacher}</h3>
              <small>{x.sport} · 课程教练</small>
            </div>
            {x.v !== 4 && (
              <button className="dc-outline" onClick={() => go('info/t' + x.v)}>
                约私教
              </button>
            )}
          </div>
          <hr />
          <p>
            {
              [
                '从握拍、发力练到双打站位，适合刚开始接触羽毛球的朋友。',
                '跑步后的四组放松练习，跟随节奏慢慢舒展。',
                '从握拍到随挥，分解完整的正手击球动作。',
                '练习原地和行进间控球，逐步掌握变向节奏。',
              ][x.id[1]]
            }
          </p>
        </section>
      )}
      {lesson && (
        <section className="card">
          <div className="spread">
            <h3 className="stroke">课程目录</h3>
            <small>
              已学 {done.length}/{x.steps.length}
            </small>
          </div>
          <progress value={done.length} max={x.steps.length} />
          {x.steps.map((s, i) => (
            <button className="spread row" key={s} onClick={() => go('learn/' + x.id, { index: i })}>
              <b className="lesson-index">{String(i + 1).padStart(2, '0')}</b>
              <b className="grow">{s}</b>
              <span className="accent">
                {done.includes(i) ? state.practice?.[x.id + '-' + i] || '已完成' : '开始练习'} <CaretRight />
              </span>
            </button>
          ))}
        </section>
      )}
      {(coach || (k === 'v' && !sessions[x.id]) || reviews.length > 0) && (
        <section className="card">
          <h3 className="stroke">{coach ? '学员' : '球友'}评价</h3>
          {reviews.map(({ id, review }) => (
            <ReviewRow
              key={id}
              name={review.anonymous ? '匿名' : state.profile.name}
              avatar={review.anonymous ? null : 'user'}
              {...review}
            />
          ))}
          {!game && !sessions[x.id] && (
            <ReviewRow
              name="小满"
              avatar="a1"
              rate={5}
              text={
                coach
                  ? '讲解很清楚，课后还留了练习要点。'
                  : x.sport === '游泳'
                    ? '泳池水温很舒服，游完就能直接去淋浴间。'
                    : '场地干净，灯光也很舒服。'
              }
            />
          )}
        </section>
      )}
      {!(k === 'v' && x.price) && (
        <Foot>
          {coach ? (
            <button className="tool" onClick={() => go('chat/' + x.id)}>
              <ChatCircleText size={21} />
              咨询
            </button>
          ) : game ? (
            <>
              <Favorite item={x} label />
              <button className="tool" onClick={() => share('info/' + x.id)}>
                <Export size={20} />
                分享
              </button>
            </>
          ) : (
            x.price > 0 && <Price value={x.price} unit="/人" />
          )}
          <button
            disabled={game && !booked && !x.host && count >= x.max}
            onClick={() =>
              booked
                ? go('ticket/' + existing.id)
                : go(url + '/' + x.id, {
                    index: lesson
                      ? Math.max(
                          0,
                          x.steps.findIndex((_, i) => !done.includes(i)),
                        )
                      : 0,
                  })
            }
          >
            {booked
              ? '查看报名'
              : {
                  v: '路线规划',
                  g: x.host ? '管理球局' : x.approval ? '申请加入' : '报名参加',
                  e: '立即报名',
                  t: '预约课程',
                  c: joined ? '社群动态' : '申请加入社群',
                  l: done.length ? '继续学习' : '开始学习',
                }[k]}
            {game && !booked && !x.host && x.price > 0 && <span> ¥{x.price}</span>}
          </button>
        </Foot>
      )}
    </>
  );
}
