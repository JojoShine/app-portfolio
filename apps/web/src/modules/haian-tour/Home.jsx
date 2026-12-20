import {
  SunHorizon,
  Sun,
  MoonStars,
  MagnifyingGlass,
  CaretDown,
  ArrowUpRight,
  MapPin,
  NavigationArrow,
  Path,
  ArrowRight,
} from '@phosphor-icons/react';
import { phases, periods, places } from './model';
import { useTour } from './context';
import { Pic, Title, Dock } from './UI';

const shortcuts = [
  ['景点门票', 'spots'],
  ['精选线路', 'routes'],
  ['活动日历', 'events'],
  ['研学体验', 'study'],
  ['海安好礼', 'goods'],
];
const scenes = [
  ['water', '清晨  ·  水乡慢游', ['cake', 'cafe'], ['water', 'han']],
  ['park', '午后  ·  园林漫游', ['cafe', 'cake'], ['park', 'museum']],
  ['past', '活动回顾', ['bbq', 'cafe'], ['museum', 'park']],
];

function Ripple() {
  return (
    <svg className="ht-ripple" viewBox="0 0 32 16" aria-hidden="true">
      <circle cx="12" cy="6" r="3.3" fill="#e1a04f" />
      <path d="M1 9 Q6 7 12 9 T24 9 T31 9 M6 12 Q10 11 14 12 T26 11" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  );
}

export default function Home() {
  const { go, s, update } = useTour();
  const [id, tag, stores, sights] = scenes[s.phase],
    phase = phases[s.phase];
  const link = (name, key) => [name, () => go(key)];
  return (
    <>
      <div className="ht-sky">
        <div className="ht-landscape" key={phase}>
          <Pic id={phase} eager />
          <Pic id={phase + '-detail'} eager />
        </div>
        <div className="ht-brand">
          <h1>乐游海安</h1>
          <span>江海</span>
          <div>
            <button aria-label="搜索" onClick={() => go('find')}>
              <MagnifyingGlass />
            </button>
            <button onClick={() => go('map')}>
              海安市 <CaretDown />
            </button>
          </div>
        </div>
        <div className="ht-phase">
          <svg viewBox="0 0 414 61" preserveAspectRatio="none">
            <path d="M-1 61 Q207 -2 415 61" stroke="currentColor" fill="none" />
          </svg>
          {[SunHorizon, Sun, MoonStars].map((Icon, i) => (
            <button key={i} aria-pressed={s.phase === i} onClick={() => update({ phase: i })}>
              <Icon weight={i === 2 && s.phase === 2 ? 'fill' : 'regular'} />
              <i />
              {periods[i]}
            </button>
          ))}
        </div>
        <button className="ht-story" onClick={() => go(id)}>
          <em>{tag}</em>
          <b>{places[id][0].replace(' · ', '·')}</b>
          <span>{id === 'park' ? '柳荫下，慢赏一池日光' : places[id][2]}</span>
          <i>
            <ArrowUpRight />
          </i>
        </button>
      </div>
      <div className="ht-shortcuts">
        <Pic id={phase + '-icons'} eager />
        {shortcuts.map(([name, key]) => (
          <button key={key} onClick={() => go(key)}>
            {name}
          </button>
        ))}
      </div>
      <Title link={link('全部小店', 'shops')}>
        小店打卡 <Ripple />
      </Title>
      <div className="ht-grid ht-stores">
        {stores.map(key => {
          const [name, addr, desc, period] = places[key],
            Icon = [SunHorizon, Sun, MoonStars][periods.indexOf(period)];
          return (
            <div key={key}>
              <button onClick={() => go(key)}>
                <Pic id={key === 'cafe' ? 'coffee' : key} eager />
                <em>
                  <Icon />
                  {period}
                </em>
                <b>{name}</b>
                <small>{desc}</small>
              </button>
              <div>
                <span>
                  <MapPin />
                  {addr.split(' ')[0]}
                </span>
                <button onClick={() => go('planRoute', { id: key })}>
                  <NavigationArrow /> 导航
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <section className="ht-gifts">
        <Pic id={phase} />
        <Title link={link('特产手信', 'goods')}>把海安带回家</Title>
        <div>
          {['sauce', 'rice', 'scarf'].map(key => (
            <button key={key} onClick={() => go(key)}>
              <Pic id={key} />
              <b>{places[key][0]}</b>
              <small>{places[key][1]}</small>
            </button>
          ))}
        </div>
      </section>
      <Title link={link('更多线路', 'routes')}>
        精选线路 <Ripple />
      </Title>
      <button className="ht-route" onClick={() => go('culture')}>
        <Pic id="old" />
        <span>
          <Path /> 文博寻踪 · 共 5 站
        </span>
        <b>一日读懂海安</b>从青墩遗址，到老城深巷
        <div>
          <i />
          青墩 <i />
          市博物馆 <i />
          韩公馆{' '}
          <strong>
            看路线 <ArrowRight />
          </strong>
        </div>
      </button>
      <Title link={link('全部景点', 'spots')}>景点门票</Title>
      {sights.map(key => (
        <button key={key} className="ht-row" onClick={() => go(key)}>
          <Pic id={key} />
          <span>
            {places[key][0]}
            <small>{places[key][1]}</small>
          </span>
          <em>{key === 'park' ? '查票价' : places[key][3]}</em>
        </button>
      ))}
      <Title link={link('研学手册', 'study')}>
        跟着非遗去研学 <Ripple />
      </Title>
      <button className="ht-route ht-indigo" onClick={() => go('lesson')}>
        <Pic id="scarf" />
        <b>布里生花</b>亲手染一只帆布包
        <div>
          走进华艺扎染博物馆 <ArrowRight />
        </div>
      </button>
      <Title link={link('活动日历', 'events')}>
        <button onClick={() => go('news')}>海安游讯</button>
      </Title>
      {['read', 'readstudy', 'past'].map((key, i) => (
        <button className="ht-news" key={key} onClick={() => go(key)}>
          <em>{['攻略', '研学', '回顾'][i]}</em>
          {i === 2 ? '花海里非遗秀精彩回顾' : places[key][2]}
          <small>{['11/24', '11/11', '06/12'][i]}</small>
        </button>
      ))}
      <Dock />
    </>
  );
}
