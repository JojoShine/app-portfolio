import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useState } from 'react';
import { icons } from './icons';
import ProviderSort from './ProviderSort';
import { services } from './catalog';
import { age, kinds, optionsFor, petFor, shift, label, selectProviders, pickupPoint } from './model';
import { usePaw, tell, src, useSwipe } from './context';
import { Bar, Head, Icon, Photo, Money, Pet, Tabs, Steps, Hint, Gallery, Line } from './UI';

function Area() {
  const { state, save, edit } = usePaw();
  return (
    <button className="row paw-area" onClick={() => edit('服务区域', state.area, (area) => save({ area }))}>
      <Icon name="pin" size={16} />
      <span>{state.area}</span>
      <Icon name="down" size={14} />
    </button>
  );
}
function Mark({ index }) {
  return (
    <svg
      viewBox="0 0 56 46"
      width="50"
      height="42"
      fill="none"
      stroke="#095335"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {
        [
          <g key="bath">
            <path fill="#eff6c3" d="M8 25q1-6 7-5 3-10 12-4 10-10 16 5 5-1 5 5z" />
            <path d="M5 26h46M8 26q3 14 11 14h18q7 0 11-14M18 40l-2 3m22-3 2 3" />
            <circle cx="12" cy="12" r="3" />
            <circle cx="28" cy="6" r="3.5" />
            <circle cx="46" cy="8" r="2" />
          </g>,
          <g key="bowl">
            <path d="M11 21q0-7 7-6 3-10 11-4 7-6 10 4 6-1 6 6" fill="#edf4bc" />
            <path d="M9 21q19-4 38 0l5 16q-24 8-48 0z" />
            <path d={icons.paw} transform="translate(20 22) scale(.68)" fill="#f5df9c" />
          </g>,
          <g key="house">
            <path d="M4 23 28 4l24 19h-6v17H10V23z" fill="#fcffec" />
            <path d="M19 31v-9l5 4h8l5-4v10q-2 10-11 7t-7-8M23 31h.5m9 0h.5m-6 4h2" />
          </g>,
          <g key="dog">
            <path d="M15 25h15l4-11 8-6 4 4h6q1 8-9 9l-3 10v11h-4l-2-9H20l-2 9h-4l-1-12q-11-5-7-12 3 6 9 7z" />
            <path d="M41 9q-4-7-10 2t6 6z" fill="#ebf2c4" />
            <path d="m32 20 10 3M44 13h.5" />
          </g>,
          <g key="van">
            <path d="M12 32V14q0-4 4-4h22l12 13v10h-5m-9 0H24m-10 0h-2" fill="#f6fada" />
            <circle cx="19" cy="34" r="4" />
            <circle cx="40" cy="34" r="4" />
            <path d="M34 11v11h14M2 20h6m-8 6h8m-4 6h4" />
            <path d={icons.paw} transform="translate(17 13) scale(.58)" />
          </g>,
        ][index]
      }
    </svg>
  );
}

function BathMark({ dog }) {
  return (
    <svg
      className="paw-bath"
      viewBox="0 0 110 88"
      stroke="#254f3d"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g fill="#fff" stroke="#8cb7a8" strokeWidth="1.2">
        <circle cx="14" cy="32" r="4" />
        <circle cx="22" cy="19" r="2.4" />
        <circle cx="87" cy="14" r="5.5" />
        <circle cx="97" cy="26" r="2.5" />
      </g>
      <path fill="#fff" d="M15 55q-5-9 5-11 1-9 13-4h44q9-6 12 5 11-2 7 11Z" />
      {dog ? (
        <>
          <path fill="#efb76b" d="M29 36Q26 17 54 20Q80 16 80 37Q85 56 55 57Q23 57 29 36Z" />
          <path fill="#fff8e6" stroke="none" d="M51 24h7l2 13q12 4 8 14H41q-4-10 8-14Z" />
          <path
            fill="#bd7846"
            d="M36 20Q27 14 21 34Q20 46 29 42Q35 38 36 20ZM73 20Q81 14 88 34Q89 46 80 42Q74 38 73 20Z"
          />
          <ellipse cx="55" cy="40" rx="3" ry="2" fill="#254f3d" />
        </>
      ) : (
        <>
          <path
            fill="#fffcf3"
            d="M29 38Q25 27 29 16Q31 10 45 22Q55 20 64 22Q79 9 80 17L80 36Q88 57 55 57Q20 57 29 38Z"
          />
          <path
            fill="#e4ae74"
            stroke="none"
            d="M30 32Q28 23 31 16Q33 14 44 24L50 23Q45 34 30 32M62 23L65 23Q77 12 79 18L79 33Q67 31 62 23"
          />
        </>
      )}
      <path
        fill="#fff"
        stroke="#90b5ac"
        strokeWidth="1.3"
        d="M41 25Q36 17 44 16Q41 7 51 9Q58 3 63 14Q72 15 69 23Q66 27 59 24Q54 30 47 25Z"
      />
      <path fill="none" strokeWidth="2.3" d="M38 37q4 5 8 0M62 37q4 5 8 0M50 43q2 4 5 0q2 4 5 0" />
      <path d="m53 41 2 2 2-2Z" />
      <path stroke="#efad91" strokeWidth="4" d="M37 43h4m27 0h4" />
      <path fill="#84c5a8" d="M15 56Q19 79 34 79H75Q90 79 94 56Z" />
      <path fill="none" stroke="#d2efda" strokeWidth="3" d="M23 64q3 8 10 9" />
      <rect x="12" y="53" width="85" height="8" rx="4" fill="#def2d8" />
      <path fill="#fffcf3" d="M33 56q-1-8 7-8t7 8c0 8-14 7-14 0M63 56q-1-8 7-8t7 8c0 8-14 7-14 0" />
      <path strokeWidth="1.2" d="M38 58v3m4-3v3m26-3v3m4-3v3" />
      <path
        fill="#ffce67"
        stroke="#895e2b"
        strokeWidth="1.5"
        d="M81 68q4-4 8-2q-4-11 6-10q6 0 5 6l4 2-5 2q-1 11-14 10q-9 0-10-10Z"
      />
      <circle cx="97" cy="61" r=".8" />
    </svg>
  );
}

export function Home() {
  const { pet, choosePet, go, state, open } = usePaw();
  const [slide, set] = useState(0);
  const heroes = [pet.image, pet.species === '猫' ? '35' : '44', pet.species === '猫' ? '25' : '41'];
  const swipe = useSwipe(heroes.length, set);
  const recs = pet.species === '猫' ? ['groom', 'board', 'feed', 'ride'] : ['walk', 'groom', 'feed', 'ride'];
  const latest = state.orders.find(
    (o) => o.kind === 'groom' && o.pet.id === pet.id && ['已评价', '待评价'].includes(o.status),
  );
  const reminder = state.reminders
    .filter((r) => r.petId === pet.id && r.day >= shift(0))
    .sort((a, b) => a.day.localeCompare(b.day))[0];
  return (
    <>
      <div className="paw-cover" {...swipe}>
        {heroes.map((h, i) => (
          <AppImage className="paw-scene" src={src(h)} key={h} alt="" aria-hidden={i !== slide} />
        ))}
        <div className="between">
          <strong className="row">
            <Icon name="paw" fill size={25} />
            爪邻
          </strong>
          <div className="row gap">
            <Area />
            <button
              className="paw-bell"
              aria-label="通知"
              onClick={() =>
                open(
                  '照护通知',
                  <>
                    {state.reminders.map((r) => (
                      <p key={r.id}>
                        {label(r.day)} · {r.title}
                      </p>
                    ))}
                    {state.orders.map((o) => (
                      <button key={o.id} className="option between" onClick={() => go('order/' + o.id)}>
                        {o.pet.name} · {o.offer.title}
                        <span>{o.status}</span>
                      </button>
                    ))}
                  </>,
                )
              }
            >
              <Icon name="bell" size={22} />
            </button>
          </div>
        </div>
        <div className="paw-name">
          <button className="row" onClick={() => choosePet()}>
            {pet.name}
            <Icon name="down" />
          </button>
          <p>
            {pet.breed} · {age(pet.birth)}
          </p>
          <button className="file" onClick={() => go('profile')}>
            宠物档案 <Icon name="next" size={13} />
          </button>
        </div>
        <div className="dots">
          {heroes.map((h, i) => (
            <button key={h} aria-label={'照片' + (i + 1)} aria-pressed={slide === i} onClick={() => set(i)} />
          ))}
        </div>
      </div>
      <div className="paw-paper stack">
        <div className="between">
          <h2>今日照护</h2>
          <button className="link" onClick={() => go('calendar')}>
            <Icon name="cal" size={16} />
            照护日历
            <Icon name="next" size={13} />
          </button>
        </div>
        <button
          className="paw-banner"
          onClick={() =>
            go(reminder ? 'calendar' : latest ? 'order/' + latest.id : 'list/groom', false, {
              day: reminder?.day,
            })
          }
        >
          <div>
            <h3>{reminder?.title || (latest ? '本次洗护已完成' : '该给' + pet.name + '洗澡啦')}</h3>
            <small>
              {reminder
                ? label(reminder.day) + ' · 照护提醒'
                : latest
                  ? '查看' + pet.name + '的洗护报告'
                  : '定期洗护，毛发更柔顺'}
            </small>
            <span className="primary compact">
              {reminder || latest ? '去查看' : '去预约'}
              <Icon name="next" size={13} />
            </span>
          </div>
          <svg className="paw-waves" viewBox="0 0 220 108" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#d4ecd9" d="M0 108C86 98 55 23 136 24Q197 25 220 0V108Z" />
            <path fill="#b7dfcc" d="M56 108C99 70 171 102 220 66V108Z" />
            <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" d="M65 84q7-4 14-3m103 13q8-3 14-7" />
          </svg>
          <BathMark dog={pet.species === '狗'} />
        </button>
        <div className="paw-shortcuts">
          {services.map((s, i) => (
            <button key={s.key} onClick={() => go('list/' + s.key)}>
              <Mark index={i} />
              {s.name}
            </button>
          ))}
        </div>
        <div className="between">
          <h2>为{pet.name}推荐</h2>
          <button className="link" onClick={() => go('services')}>
            更多
            <Icon name="next" size={14} />
          </button>
        </div>
        <div className="paw-recs">
          {recs.map((kind) => {
            const s = kinds[kind],
              offer = optionsFor(kind, pet, 0)[0];
            return (
              <button key={kind} onClick={() => go('detail/' + offer.id, false, { kind, offer })}>
                <Photo id={kind === 'groom' && pet.species === '狗' ? '40' : s.hero} />
                <small>
                  <Icon name="pin" size={11} />
                  {offer.distance}
                </small>
                <h3>{offer.title}</h3>
                <div className="between">
                  <Money amount={offer.price} unit={s.unit || ' 起'} />
                  <span className="row">
                    <Icon name="star" size={14} />
                    {offer.score}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
export function Services() {
  const { pet, go } = usePaw();
  return (
    <div className="stack content">
      <div className="between">
        <h1>全部服务</h1>
        <Area />
      </div>
      <Pet pet={pet} />
      <h2>选择服务</h2>
      {services.map((s) => (
        <button className="panel row gap paw-service" key={s.key} onClick={() => go('list/' + s.key)}>
          <Photo id={s.key === 'groom' ? '15' : s.hero} />
          <div className="grow">
            <h3>{s.name}</h3>
            <p className="muted">{s.blurb}</p>
          </div>
          <Icon name="next" />
        </button>
      ))}
    </div>
  );
}
function Rate({ offer, sort }) {
  return (
    <small className="row">
      <Icon name="star" size={14} />
      <span className={sort === 'rating' ? 'sort-emphasis' : ''}>{offer.score}</span> · {offer.count} ·{' '}
      <span className={sort === 'near' ? 'sort-emphasis' : ''}>{offer.distance}</span>
    </small>
  );
}
export function Journey({ fields, change }) {
  const { edit } = usePaw();
  return (
    <div className="journey">
      {['出发地点', '送达地点'].map((key, i) => (
        <Line key={key} label={i ? '终' : '起'} onClick={() => edit(key, fields[key], (v) => change(key, v))}>
          {fields[key]}
        </Line>
      ))}
    </div>
  );
}
export function List() {
  const { id: kind, state, go, save, choosePet, choose, open, edit, params, changeList } = usePaw();
  const s = kinds[kind],
    pet = petFor(kind, state);
  const {
    tab = ['groom', 'board'].includes(kind) && pet.species === '狗' ? 1 : 0,
    sort = 'recommended',
    filters = {},
  } = params;
  const setTab = (tab) => changeList({ tab });
  const [ride, setRide] = useState({
    from: pickupPoint(state),
    to: '小森林宠物生活馆',
    day: shift(1),
    time: '09:20',
  });
  const rideInfo = kind === 'ride' ? { ...ride, round: tab === 1 } : undefined;
  function select(p, added = false) {
    if (kind === 'walk' && p.species !== '狗') return tell('请选择狗狗档案');
    if (!added) save({ current: p.id });
    if (['groom', 'board'].includes(kind)) setTab(p.species === '狗' ? 1 : 0);
  }
  function switchTab(i) {
    if (i < 2 && ['groom', 'board'].includes(kind)) {
      const p = state.pets.find((x) => x.species === (i ? '狗' : '猫'));
      if (!p) return tell('请先添加宠物档案');
      if (p.species !== pet.species) save({ current: p.id });
    }
    setTab(i);
  }
  const providers = optionsFor(kind, pet, tab);
  const price = s.providers[0].price;
  const choices = selectProviders(providers, sort, filters, price);
  const link = (p) => go('detail/' + p.id, false, { kind, offer: p, ride: rideInfo });
  const tabs = <Tabs items={s.tabs.split(' ')} value={tab} select={switchTab} />;
  return (
    <>
      <Head
        right={
          kind === 'ride' ? (
            <button className="link" onClick={() => go('orders', false, { kind })}>
              <Icon name="order" />
              记录
            </button>
          ) : (
            <button
              className="link"
              onClick={() =>
                open(
                  '附近服务 · ' + state.area,
                  <>
                    <RouteMap />
                    {choices.map((o) => (
                      <Line key={o.id} label={o.store} onClick={() => link(o)}>
                        {o.distance}
                      </Line>
                    ))}
                  </>,
                )
              }
            >
              <Icon name="map" />
              地图
            </button>
          )
        }
      >
        {s.name}
      </Head>
      <div className="content stack">
        <Pet pet={pet} change={() => choosePet(select, pet)} />
        {rideInfo ? (
          <>
            <div className="panel stack">
              {tabs}
              <Journey
                fields={{ 出发地点: ride.from, 送达地点: ride.to }}
                change={(key, v) => setRide({ ...ride, [key === '出发地点' ? 'from' : 'to']: v })}
              />
              <Line
                label="出发日期"
                onClick={() =>
                  edit('出发日期', ride.day, (day) => setRide({ ...ride, day }), {
                    type: 'date',
                    min: shift(0),
                  })
                }
              >
                {label(ride.day)}
              </Line>
              <Line
                label="出发时间"
                onClick={() => choose('出发时间', s.times, ride.time, (time) => setRide({ ...ride, time }))}
              >
                {ride.time}
              </Line>
            </div>
            <h2>选择车型</h2>
          </>
        ) : (
          <>
            {tabs}
            <ProviderSort
              sort={sort}
              filters={filters}
              providers={providers}
              price={price}
              change={changeList}
            />
          </>
        )}
        {choices.map((p) => (
          <button className="panel stack provider" key={p.id} onClick={() => link(p)}>
            <div className="row gap">
              <Photo id={p.id} />
              <div className="grow stack">
                <h3>{p.store}</h3>
                <Rate offer={p} sort={sort} />
                <div className="row wrap">
                  {p.tags.split(' ').map((t) => (
                    <span className="tag" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <hr />
            <div className="row">
              <b className="grow">{p.title}</b>
              <Money amount={p.price} unit={s.unit} />
              <span className="primary compact">预约</span>
            </div>
          </button>
        ))}
        {!choices.length && (
          <div className="empty">
            <Icon name="filter" size={32} />
            <h3>暂无符合条件的服务</h3>
            <button className="paw-outline compact" onClick={() => changeList({ filters: {} })}>
              清除筛选
            </button>
          </div>
        )}
      </div>
    </>
  );
}
export function RouteMap({ walk = false }) {
  return (
    <div className="route-map">
      <svg viewBox="0 0 332 160" width="100%" aria-label="模拟路线">
        <rect width="332" height="160" fill="#eeede1" />
        <path fill="#c7e1b9" d="M32 8h127v93H32zM193 25h114v56H193zM230 101h83v40h-83z" />
        <path d="M155 -2q-14 80 175 160" fill="none" stroke="#afe0e6" strokeWidth="13" />
        <g stroke="white" strokeWidth="6">
          <path d="M14 0v160M90 0v160M180 0v160M268 0v160M0 20h332M0 81h332M0 120h332M0 143h332" />
        </g>
        <g fill="#506354">
          <text x="41" y="54">
            社区公园
          </text>
          <text x="202" y="55">
            文景路
          </text>
          <text x="100" y="139">
            万达华府
          </text>
        </g>
        <path
          d={walk ? 'M90 120h90V20H14v61h76z' : 'M90 120h90V81h88V20h42'}
          stroke="#006444"
          strokeWidth="4"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="90" cy="120" r="6" fill="#074f32" />
        <circle cx={walk ? 14 : 310} cy="20" r="8" fill="#12865b" stroke="white" strokeWidth="3" />
      </svg>
      <small>示意地图</small>
    </div>
  );
}
export function Detail() {
  const {
    params: { offer, kind, ride },
    state,
    prev,
    share,
    open,
    contact,
    book,
    save,
  } = usePaw();
  const s = kinds[kind],
    saved = state.favorites.some((f) => f.offer.id === offer.id);
  const wash = kind === 'groom';
  const selected = petFor(kind, state);
  const dog = selected.species === '狗';
  const hero = dog && ['groom', 'board', 'feed'].includes(kind) ? '40' : s.hero;
  const comment = (
    <div className="stack">
      <div className="row">
        <Photo id="10" size={34} round />
        <b>团子妈</b>
        <span className="gold">★★★★★</span>
      </div>
      <p>{s.comment}</p>
    </div>
  );
  return (
    <>
      <div className="paw-hero">
        <Gallery images={[...new Set([hero, offer.id, dog ? '45' : s.finish, s.person, selected.image])]} />
        <div className="between">
          <button aria-label="返回" onClick={prev}>
            <Icon name="back" />
          </button>
          <div className="row">
            <button
              aria-label="收藏"
              aria-pressed={saved}
              onClick={() =>
                save({
                  favorites: saved
                    ? state.favorites.filter((f) => f.offer.id !== offer.id)
                    : [...state.favorites, { offer, kind }],
                })
              }
            >
              <Icon name="heart" fill={saved} />
            </button>
            <button aria-label="分享" onClick={() => share(offer.title)}>
              <Icon name="share" />
            </button>
          </div>
        </div>
      </div>
      <div className="paw-paper stack spacious">
        <div className="between">
          <h1>{offer.title}</h1>
          <Money amount={offer.price} unit={s.unit} />
        </div>
        <span className="row muted">
          <Icon name="clock" size={16} />
          {kind === 'board' && dog ? '独立房间 · 1 只狗' : s.duration} · {wash ? '到店服务' : s.name}
        </span>
        <hr />
        <div className="row gap">
          <Photo id={offer.id} size={54} round={['feed', 'walk'].includes(kind)} />
          <div className="grow">
            <h3>{offer.store}</h3>
            <Rate offer={offer} />
          </div>
          <button aria-label="咨询服务方" onClick={() => contact(offer.store)}>
            <Icon name="chat" size={23} />
          </button>
          <button aria-label="联系服务方" onClick={() => contact(offer.store)}>
            <Icon name="call" size={22} />
          </button>
        </div>
        <hr />
        <h2>服务内容</h2>
        <Steps service={s} />
        {!wash && <Hint>{s.guide}</Hint>}
        <hr />
        <div className="between">
          <h2>铲屎官评价</h2>
          <button
            className="link"
            onClick={() =>
              open(
                '全部评价',
                <>
                  {comment}
                  {state.orders
                    .filter((o) => o.review && o.offer.id === offer.id)
                    .map((o) => (
                      <p key={o.id}>
                        {o.review.anonymous ? '匿名用户' : '我的评价'} · {'★'.repeat(o.review.stars)}{' '}
                        {o.review.text}
                      </p>
                    ))}
                </>,
              )
            }
          >
            查看全部
            <Icon name="next" size={14} />
          </button>
        </div>
        {comment}
      </div>
      <Bar>
        <button className="consult" onClick={() => contact(offer.store)}>
          <Icon name="chat" />
          咨询
        </button>
        <button className="primary grow" onClick={() => book(kind, offer, ride)}>
          {kind === 'feed' || kind === 'walk' ? '预约' + offer.store : '立即预约'}
        </button>
      </Bar>
    </>
  );
}
Mark.propTypes = { index: P.number };
BathMark.propTypes = { dog: P.bool.isRequired };
Rate.propTypes = { offer: P.object, sort: P.string };
Journey.propTypes = { fields: P.object, change: P.func };
RouteMap.propTypes = { walk: P.bool };
