import { useState } from 'react';
import { MagnifyingGlass, MapPin, CaretRight, PlayCircle, Timer } from '@phosphor-icons/react';
import { useFood } from './context';
import { shops, nearby } from './model';
import { Pic, Dock, Title, Price, List, Grid, Polaroid, Tabs } from './UI';

export function Clock() {
  const { now } = useFood();
  return (
    <div className="hf-between hf-clock">
      <b>
        <Timer /> 距本场结束
      </b>
      <strong>{new Date(7200000 - (now % 7200000)).toISOString().slice(11, 19).replaceAll(':', ' : ')}</strong>
    </div>
  );
}
export function Streets() {
  const { go } = useFood();
  return (
    <div className="hf-streets">
      {[
        ['中大街', 'dining', '米线 · 水饺'],
        ['宁海南路', 'lady', '早茶 · 烧饼'],
      ].map(([area, pic, t]) => (
        <button key={area} onClick={() => go('map', { q: area })}>
          <Pic name={pic} />
          <span>
            <b>{area}</b>
            {t}
          </span>
        </button>
      ))}
    </div>
  );
}
export default function Home() {
  const { go } = useFood(),
    [near, set] = useState(0);
  return (
    <>
      <section className="hf-hero">
        <Pic name="steam" cls="hf-steam" eager />
        <Pic name="hero" cls="hf-noodle" eager />
        <div className="hf-between">
          <h1>
            海安美食<em>海安</em>
          </h1>
          <div>
            <button aria-label="搜索" onClick={() => go('search')}>
              <MagnifyingGlass />
            </button>
            <button onClick={() => go('map')}>
              <MapPin /> 地图
            </button>
          </div>
        </div>
        <button className="hf-sign" onClick={() => go('shop/mao')}>
          <i>小吃榜 NO.1</i>
          <b>茅家米线</b>中大街 · 肴肉砂锅米线
        </button>
        <button className="hf-live" onClick={() => go('video/mao')}>
          <Pic name="author" />
          跟阿禾探店
          <CaretRight />
          <PlayCircle />
        </button>
      </section>
      <section className="hf-coupon">
        <div>
          <b>肴肉米线单人餐</b>
          <Price value={16.8} />
          <small> 含佐餐小菜</small>
        </div>
        <button className="hf-btn" onClick={() => go('deal/mao')}>
          立即团购
          <CaretRight />
        </button>
      </section>
      <nav className="hf-short">
        {[
          ['ticket', '超值团购', 'group'],
          ['cup', '口碑榜', 'rank'],
          ['camera', '探店手记', 'notes'],
          ['pin', '地图找店', 'map'],
        ].map(([pic, label, path]) => (
          <button key={pic} onClick={() => go(path)}>
            <Pic name={pic} eager />
            {label}
          </button>
        ))}
      </nav>
      <Title link={['全部榜单', () => go('rank')]}>
        <span className="hf-gold">海安风味榜</span>
      </Title>
      <div className="hf-top3">
        {['tu', 'he', 'si'].map((id, i) => {
          const t = shops[id];
          return (
            <button key={id} onClick={() => go('shop/' + id)}>
              <Pic name={t.pic} eager />
              <i>0{i + 1}</i>
              <span>
                <b>{t.name}</b>
                {id === 'tu' ? '招牌红烧肉' : t.dish}
              </span>
              <Price value={t.price} /> 团购价
            </button>
          );
        })}
      </div>
      <section className="hf-cloth">
        <Title brush link={['更多手记', () => go('notes')]}>
          街巷探店
        </Title>
        <Polaroid id="he" />
      </section>
      <Title link={['全部团购', () => go('flash')]}>限时好团</Title>
      <Clock />
      <Grid ids={['fen', 'fish']} />
      <Title link={['地图找店', () => go('map')]}>
        <button onClick={() => go('nearby')}>附近好店</button>
      </Title>
      <Tabs chips value={near} change={set} items={['步行可达', '人均 30 元内', '两人小聚']} />
      <List
        ids={
          near === 0
            ? ['cake', 'si', 'coffee']
            : nearby.filter(k => (near === 1 ? shops[k].price / shops[k].people <= 30 : shops[k].people === 2)).slice(0, 4)
        }
      />
      <button className="hf-banner night" onClick={() => go('map', { q: '烧烤' })}>
        <Pic name="street" />
        <span>
          20:00 / 夜食海安<b>灯亮了，开烤</b>海光路 · 新宁路 · 安达步行街
          <i className="hf-btn tiny">
            逛夜宵地图
            <CaretRight />
          </i>
        </span>
      </button>
      <List ids={['grill', 'oyster']} />
      <Title link={['街区地图', () => go('map')]}>下一站，吃哪条街？</Title>
      <Streets />
      <small className="hf-home-note">海安这一味 · 下次接着逛</small>
      <Dock />
    </>
  );
}
