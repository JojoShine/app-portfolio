import { useState } from 'react';
import { CaretLeft, Ticket } from '@phosphor-icons/react';
import { useFood } from './context';
import { shops, all, labels, rankNames, rankings, search, filtered, toggle, nearby } from './model';
import { Pic, Head, Bar, Dock, Title, Tabs, Search, List, Grid, Row, Sheet, Polaroid, Hint } from './UI';
import { Clock, Streets } from './Home';

function Find() {
  const { go, back, s, update, args } = useFood(),
    [q, set] = useState(args.q || ''),
    [tab, select] = useState(0),
    [start, roll] = useState(0);
  function run(word) {
    const w = word.trim();
    if (w) update({ recent: [w, ...s.recent.filter(x => x !== w)].slice(0, 8) });
    go(w ? 'results' : 'search', { q: w });
  }
  const ids = search(args.q || '');
  return (
    <>
      <div className="hf-find">
        <button aria-label="返回" onClick={back}>
          <CaretLeft />
        </button>
        <Search text={q} change={set} submit={() => run(q)} />
        <button onClick={() => run(q)}>搜索</button>
      </div>
      {args.q ? (
        <>
          <Tabs items={['全部', '门店', '团购', '探店']} value={tab} change={select} />
          {ids.length ? (
            <>
              <Row label={args.q + ' · ' + ids.length + ' 家门店'} value="地图模式" act={() => go('map', { q: args.q })} />
              {tab < 2 && <List ids={ids} />}
              {tab === 2 && <Grid ids={ids} />}
              {(tab === 0 || tab === 3) && (
                <>
                  <Title>相关手记</Title>
                  {ids.slice(0, tab ? ids.length : 1).map(id => (
                    <Polaroid key={id} id={id} />
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              <p className="hf-center">没有找到「{args.q}」，换个关键词试试</p>
              <Title>附近好店</Title>
              <List ids={nearby.slice(0, 4)} />
            </>
          )}
        </>
      ) : (
        <>
          {!!s.recent.length && (
            <>
              <Title link={['清空', () => update({ recent: [] })]}>最近搜过</Title>
              <Tabs chips items={s.recent} change={i => run(s.recent[i])} />
            </>
          )}
          <Title link={['换一批', () => roll((start + 5) % all.length)]}>大家都在找</Title>
          <section className="hf-card">
            {[...all, ...all].slice(start, start + 5).map((k, i) => (
              <Row
                key={k}
                label={
                  <>
                    <em>0{i + 1}</em> {shops[k].name}
                  </>
                }
                value={shops[k].dish}
                act={() => run(shops[k].name)}
              />
            ))}
          </section>
          <Title>按街区逛</Title>
          <Streets />
        </>
      )}
    </>
  );
}
function Rank() {
  const { go, page, args } = useFood(),
    [tab, set] = useState(args.tab || 0);
  const [top, ...others] = rankings[tab],
    t = shops[top];
  if (page === 'rules')
    return (
      <>
        <Head>榜单规则</Head>
        <section className="hf-card">
          <Title>海安美食口碑榜</Title>
          <p>每周一更新。按口味评价、到店人气和探店收藏综合排序，按品类分别展示。</p>
          <Title>入榜条件</Title>
          <p>门店正常营业，套餐信息完整，有近期到店评价。商业推广不参与排序。</p>
          <Hint>示例榜单，实际名次以正式上线数据为准。</Hint>
        </section>
      </>
    );
  return (
    <>
      <section className="hf-rank">
        <Head right={<button onClick={() => go('rules')}>榜单规则</button>} />
        <h1>✦ {rankNames[tab]} ✦</h1>
        <p>本 周 精 选 · 每 周 一 更 新</p>
        <Tabs chips items={labels} value={tab} change={set} />
      </section>
      <button className="hf-banner" onClick={() => go('shop/' + top)}>
        <Pic name={t.pic} />
        <span>
          01 | 本周榜首<b>{t.name}</b>
          {t.dish}
          <i className="hf-btn tiny">¥{t.price} 去团购</i>
        </span>
      </button>
      <List ids={others} rank />
      <Title link={['更多笔记', () => go('notes')]}>跟着榜单探店</Title>
      <Polaroid id={tab ? top : 'mao'} />
      <small className="hf-rank-note">示例榜单 · 排名以正式上线数据为准</small>
      <Dock />
    </>
  );
}
const options = [
  ['不限', '1 人', '2 人', '3 人及以上'],
  ['全城', '1 km', '3 km', '5 km'],
  ['不限', '20 元内', '20–50 元', '50 元以上'],
  ['免预约', '周末可用', '随时退'],
];
function isOpen(hours) {
  const now = new Date().toTimeString().slice(0, 5);
  return hours.split(/\u3000/).some(slot => {
    const [from, to] = slot.split(' – ');
    return from <= to ? from <= now && now <= to : now >= from || now <= to;
  });
}
const defaults = [0, 0, 0, []];
export default function Explore() {
  const { go, page, s, args } = useFood(),
    [tab, set] = useState(args.tab || 0),
    [sort, choose] = useState(0),
    [draft, edit] = useState(null),
    [area, change] = useState(args.area || '');
  if (page === 'search' || page === 'results') return <Find />;
  if (page === 'rules' || page === 'rank') return <Rank />;
  if (page === 'flash')
    return (
      <>
        <Head>限时好团</Head>
        <button className="hf-banner" onClick={() => go('deal/fen')}>
          <Pic name="dumpling" />
          <span>
            11:00 – 14:00 午市专场<b>这顿有好价</b>去看看 〉
          </span>
        </button>
        <Clock />
        <Tabs items={['限时抢', '下午茶', '晚市', '夜宵']} value={tab} change={set} />
        <Grid
          ids={
            [
              ['fen', 'fish', 'mao', 'tu'],
              ['coffee', 'bread', 'ice', 'cake'],
              ['tu', 'fish', 'fen', 'mao'],
              ['grill', 'oyster', 'spicy', 'xu'],
            ][tab]
          }
        />
        <Bar main={['查看我的团购券', () => go('tickets')]} />
      </>
    );
  const local = page === 'nearby',
    filters = args.filters || defaults;
  let ids = filtered(
    area ? search(area) : local || sort === 1 ? [...nearby].sort((a, b) => shops[a].meters - shops[b].meters) : all,
    filters,
  );
  if (local) ids = ids.filter(k => [shops[k].meters <= 1000, isOpen(shops[k].hours), !shops[k].closed][sort]);
  else if (tab) ids = ids.filter(k => Math.min(3, shops[k].people) === tab);
  if (sort === 2 && !local) ids.sort((a, b) => shops[a].price - shops[b].price);
  const open = () => edit(args.filters ? filters : [tab, 0, 0, []]);
  return (
    <>
      <Head
        right={
          local || args.filters ? undefined : (
            <button aria-label="我的团购券" onClick={() => go('tickets')}>
              <Ticket />
            </button>
          )
        }
      >
        {local ? '附近好店' : args.filters ? ['筛选结果', '一人食', '双人餐', '多人聚餐'][filters[0]] : '超值团购'}
      </Head>
      {local && (
        <Row
          label={'海安市 · ' + (area || s.area)}
          act={() => {
            change(area ? '' : '海光路');
            choose(area ? 0 : 2);
          }}
          value={area ? '返回附近' : '切至海光路'}
        />
      )}
      {args.filters ? (
        <>
          <div className="hf-chips">
            {filters
              .flatMap((v, i) => (i === 3 ? v.map(k => [i, k]) : v ? [[i, v]] : []))
              .map(([i, v]) => (
                <button
                  key={i + '-' + v}
                  onClick={() =>
                    go('group', { filters: filters.map((x, j) => (i !== j ? x : i === 3 ? toggle(x, v) : 0)) }, true)
                  }
                >
                  {options[i][v]} ×
                </button>
              ))}
          </div>
          <Row label={'符合条件的 ' + ids.length + ' 份套餐'} act={open} value="重新筛选" />
        </>
      ) : (
        <>
          <Search />
          {!local && (
            <>
              <Tabs items={['为你推荐', '一人食', '双人餐', '多人聚餐']} value={tab} change={set} />
              <button className="hf-banner" onClick={() => go('deal/tu')}>
                <Pic name="meal" />
                <span>
                  今日好团<b>土灶世家</b>红烧肉双人餐<i className="hf-btn tiny">¥98 立即团购</i>
                </span>
              </button>
            </>
          )}
          <Tabs
            chips
            items={local ? ['步行可达', '营业中', '有团购', '筛选'] : ['综合排序', '附近', '价格', '筛选']}
            value={sort}
            change={i => (i === 3 ? open() : choose(i))}
          />
        </>
      )}
      <List ids={ids} />
      {args.filters || local ? <Bar main={['在地图上查看', () => go('map', { ids })]} /> : <Dock />}
      {draft && (
        <Sheet title="筛选团购" close={() => edit(null)}>
          {['用餐人数', '附近范围', '套餐价格', '使用条件'].map((t, i) => (
            <section key={t}>
              <Title>{t}</Title>
              <Tabs
                chips
                items={options[i]}
                value={draft[i]}
                change={k => edit(draft.map((x, j) => (i !== j ? x : i === 3 ? toggle(x, k) : k)))}
              />
            </section>
          ))}
          <Bar alt={['重置', () => edit(defaults)]} main={['查看结果', () => go('group', { filters: draft })]} />
        </Sheet>
      )}
    </>
  );
}
