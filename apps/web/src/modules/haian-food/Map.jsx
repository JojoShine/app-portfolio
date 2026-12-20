import { useLayoutEffect, useRef, useState } from 'react';
import { CaretLeft, CaretRight, ListBullets, MapPin, NavigationArrow } from '@phosphor-icons/react';
import { useFood } from './context';
import { shops, search, nearby } from './model';
import { Head, Dock, Tabs, Bar, Sheet, Row, Price, Pic, Stars, Hint, Search, List } from './UI';

// 高德街区视野中心，仅用于取景，不作为示例门店的导航坐标。
const centers = {
  中大街: [120.459, 32.546],
  宁海南路: [120.469, 32.539],
  海光路: [120.472, 32.537],
  新宁路: [120.477, 32.54],
  黄海大道: [120.472, 32.53],
  星湖001: [120.4954, 32.5358],
  中坝南路: [120.461, 32.539],
  人民路: [120.465, 32.546],
};
const streets = Object.keys(centers);
const compensateDpr = navigator.userAgentData?.brands.some(item => item.brand === 'Chromium' && item.version === '159');

export default function MapView() {
  const { page, id, s, go, args, update } = useFood(),
    route = page === 'route',
    list = page === 'list';
  const [q, type] = useState(args.q || ''),
    [tab, set] = useState(args.tab || 0),
    [choice, pick] = useState(() => (route ? id : search(args.q || '', args.ids || nearby)[0])),
    [selecting, show] = useState(false),
    [area, choose] = useState(args.q || s.area),
    [mode, sort] = useState(0);
  const mapBox = useRef(null);
  const [sized, setSized] = useState(!compensateDpr);
  useLayoutEffect(() => {
    const box = mapBox.current;
    // Chromium 159 设备模拟会让跨站地图按实际与模拟像素的比值缩小，旧版无需补偿。
    if (!box || !compensateDpr) return;
    const observer = new ResizeObserver(([entry]) => {
      const pixels = entry.devicePixelContentBoxSize?.[0]?.inlineSize;
      const expected = entry.contentRect.width * window.devicePixelRatio;
      const scale = pixels && expected > pixels + 1 ? expected / pixels : 1;
      box.style.setProperty('--map-scale', scale);
      box.classList.toggle('is-scaled', scale > 1);
      setSized(true);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const ids = search(q, args.ids || nearby).filter(
    k =>
      [true, !shops[k].closed, shops[k].kind === '早茶早点', shops[k].kind === '烧烤夜宵', shops[k].kind === '甜品咖啡'][
        tab
      ],
  );
  if (list) {
    if (mode === 1) ids.sort((a, b) => shops[a].meters - shops[b].meters);
    if (mode === 2) ids.sort((a, b) => shops[b].stars - shops[a].stars);
    return (
      <>
        <Head>地图找店</Head>
        <Search text={q} change={type} />
        <Tabs
          chips
          items={['综合推荐', '附近', '口味', '筛选']}
          value={mode}
          change={i => (i === 3 ? go('group') : sort(i))}
        />
        <Row label={q || '海安市'} act={() => go('map', { ...args, q, tab })} value="回到地图" />
        <List ids={ids} />
        <Bar main={['在地图上看', () => go('map', { ...args, q, tab })]} />
      </>
    );
  }
  const current = route ? id : ids.includes(choice) ? choice : ids[0],
    t = shops[current];
  const index = ids.indexOf(current);
  // 分类只更新推荐门店，保留用户拖动、缩放后的地图视野。
  const district = shops[choice]?.area;
  const center = centers[district];
  const [lng, lat] = center || [120.467, 32.542];
  const map = new URLSearchParams({
    lng,
    lat,
    zoom: center ? 16 : 14,
    maptype: 'roadmap',
    platform: 'pc',
    src: 'haian-food',
  }).toString();
  const openList = () => go('list', { ...args, q, tab });
  function locate(street) {
    if (street) update({ area: street });
    go('map', { q: street }, true);
  }
  return (
    <>
      {route ? (
        <Head>门店位置</Head>
      ) : (
        <>
          <div className="hf-map-tools">
            <Search text={q} change={type} submit={openList} placeholder="搜索海安美食" />
            <Tabs chips items={['推荐', '有团购', '早茶', '夜宵', '甜品']} value={tab} change={set} />
          </div>
          <div className="hf-map-actions">
            <button onClick={() => show(true)} aria-label="切换街区">
              <MapPin /> 街区
            </button>
            <button onClick={openList}>
              <ListBullets /> 列表
            </button>
          </div>
        </>
      )}
      <div className="hf-map" ref={mapBox}>
        {sized && (
          <iframe
            key={map}
            title={'高德地图 · ' + (center ? district : '海安市')}
            src={'https://www.amap.com/ssr/embed/view?' + map}
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}
      </div>
      <section className="hf-panel">
        {route ? (
          <>
            <h2>{t.name}</h2>
            <Row label={t.area + ' · ' + t.addr} value="门店详情" act={() => go('shop/' + id)} />
            <Hint>示例门店仅展示街区，请在高德核对地址后规划路线。</Hint>
          </>
        ) : t ? (
          <>
            <div className="hf-between">
              <button className="hf-product" aria-label={'门店详情 · ' + t.name} onClick={() => go('shop/' + current)}>
                <Pic name={t.pic} />
                <span>
                  <b>{t.name}</b>
                  <span className="hf-rating">
                    <Stars />
                    <small>示例门店</small>
                  </span>
                  <small>{t.area} · {t.addr}</small>
                </span>
              </button>
              {ids.length > 1 && (
                <div className="hf-map-pager">
                  <button aria-label="上一家" onClick={() => pick(ids.at(index - 1))}>
                    <CaretLeft />
                  </button>
                  <small>{index + 1} / {ids.length}</small>
                  <button aria-label="下一家" onClick={() => pick(ids[(index + 1) % ids.length])}>
                    <CaretRight />
                  </button>
                </div>
              )}
            </div>
            <div className="hf-between hf-map-deal">
              <button onClick={() => go('deal/' + current)}>
                <Price value={t.price} /> <span>{t.deal}</span> <CaretRight />
              </button>
              <button className="hf-btn" onClick={() => go('route/' + current)}>
                <NavigationArrow weight="fill" /> 查看位置
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>附近没有符合条件的店</h2>
            <Bar
              alt={['清除条件', () => go('map', { ids: nearby }, true)]}
              main={['扩大到 3 公里', () => go('map', { ids: nearby.filter(k => shops[k].meters <= 3000) }, true)]}
            />
            <Row label="切换街区" act={() => show(true)} />
          </>
        )}
      </section>
      {route ? (
        <Bar>
          <button className="hf-outline" onClick={() => go('tickets')}>
            查看团购券
          </button>
          <a
            className="hf-btn"
            href={'https://uri.amap.com/search?view=map&city=320685&keyword=' + encodeURIComponent('海安市' + t.addr)}
            target="_blank"
            rel="noreferrer"
          >
            在高德查地址
          </a>
        </Bar>
      ) : (
        <Dock />
      )}
      {selecting && (
        <Sheet title="切换街区" close={() => show(false)}>
          <Search text={area} change={choose} submit={() => locate(area.trim())} placeholder="输入路名或附近地标" />
          <Tabs chips items={streets} value={streets.indexOf(area)} change={i => choose(streets[i])} />
          <Bar alt={['全部街区', () => locate('')]} main={['按街区找店', () => locate(area.trim())]} />
        </Sheet>
      )}
    </>
  );
}
