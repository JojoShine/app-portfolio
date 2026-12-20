import { useState } from 'react';
import {
  CalendarPlus,
  Footprints,
  MapPin,
  Heart,
  MagnifyingGlass,
  Bank,
  Gift,
  GraduationCap,
  Ticket,
  Users,
  ShoppingBag,
  Storefront,
} from '@phosphor-icons/react';
import { useTour, tell } from './context';
import { places, sights, shops, shopDistance, shopGuides, shopsByTime, shopsForPhase, routes, periods, search } from './model';
import { Header, MoreLink, Pic, Title, SearchLink, Bar, Row, Rows, Choices, Hint, Actions, Feature, Grid } from './UI';
import RouteGuide from './RouteGuide';

const listInfo = {
  spots: ['景点门票', ['推荐', '免费开放', '园林', '文博'], '查看我的票夹', 'wallet'],
  routes: ['旅游线路', ['精选', '文博', '水乡', '夜游'], '查看我的行程', 'trip'],
  shops: ['小店打卡', ['全部', ...periods], '查看收藏', 'saved'],
  goods: ['海安好礼', ['全部', '风味特产', '手作好礼'], '我的特产订单', 'goodsorder'],
  events: ['活动日历', [], '我的报名', 'regs'],
  study: ['亲子研学', [], '我的研学报名', 'regs'],
  news: ['海安游讯', ['全部', '攻略', '研学', '回顾'], '活动日历', 'events'],
};

export function Find() {
  const { s, go, update, args } = useTour();
  const [q, set] = useState(args.q || ''),
    [tab, filter] = useState('综合');
  function submit(value) {
    const term = value.trim();
    if (!term) return tell('请输入搜索内容');
    update({ searches: [term, ...s.searches.filter(v => v !== term)].slice(0, 6) });
    go('find', { q: term });
  }
  const list = search(args.q || '').filter(
    k =>
      tab === '综合' ||
      { 研学: ['lesson', 'arch'], 特产: ['scarf', 'rice', 'sauce'], 游讯: ['read', 'readstudy', 'notice', 'past'] }[
        tab
      ].includes(k),
  );
  const target =
    tab === '研学' || ['lesson', 'arch'].includes(list[0])
      ? 'study'
      : tab === '特产' || ['rice', 'scarf', 'sauce'].includes(list[0])
        ? 'goods'
        : tab === '游讯' || articles[list[0]]
          ? 'news'
          : shops.includes(list[0])
            ? 'shops'
            : routes[list[0]]
              ? 'routes'
              : list[0] === 'event'
                ? 'events'
                : 'spots';
  return (
    <>
      <Header>{args.q ? '搜索结果' : '搜索'}</Header>
      <form
        className="ht-search"
        onSubmit={e => {
          e.preventDefault();
          submit(q);
        }}
      >
        <button aria-label="提交搜索">
          <MagnifyingGlass />
        </button>
        <input
          type="search"
          aria-label="搜索海安"
          placeholder="海安有什么好玩的？"
          value={q}
          onChange={e => set(e.target.value)}
        />
      </form>
      {!args.q ? (
        <>
          <Title>最近搜索</Title>
          <Choices items={s.searches} change={submit} />
          <Title>发现海安</Title>
          <Grid items={['river', 'evening']} />
          <Title>灵感清单</Title>
          <Row title="免费逛博物馆" sub="寻访江海文明" icon={<Bank />} act={() => go('museum')} />
          <Row title="值得带走的海安味道" sub="家乡鲜味和手作好礼" icon={<Gift />} act={() => go('goods')} />
          <Row title="周末亲子研学" sub="带孩子动手做一件作品" icon={<GraduationCap />} act={() => go('study')} />
        </>
      ) : (
        <>
          <Choices items={['综合', '研学', '特产', '游讯']} value={tab} change={filter} />
          {list.length ? (
            <>
              <Feature short id={list[0]} />
              <Title>相关内容</Title>
              <Rows items={list} />
            </>
          ) : (
            <Hint>没有找到合适的内容，换个关键词试试。</Hint>
          )}
        </>
      )}
      <Bar
        main={
          args.q && args.q === q
            ? list.length
              ? ['查看' + listInfo[target][0], () => go(target)]
              : ['重新搜索', () => go('find', {}, true)]
            : ['搜索「' + (q.trim() || '扎染') + '」', () => submit(q || '扎染')]
        }
      />
    </>
  );
}

export function Explore() {
  const { page, go, s } = useTour();
  const [title, filters, label, to] = listInfo[page],
    [tab, set] = useState(0),
    [day, date] = useState(2);
  const spotItems = [sights.slice(0, 4), ['museum', 'newm'], ['park'], ['museum', 'newm', 'han', 'church', 'plan']][tab];
  const shopItems = tab ? shopsForPhase(tab - 1) : shopsByTime(s.phase);
  const events = day === 2;
  return (
    <>
      <Header>{title}</Header>
      {['spots', 'shops'].includes(page) && <SearchLink label={page === 'shops' ? '找一家想去的小店' : undefined} />}
      {page === 'goods' && <Feature short id="sauce" pic="gift" title="把海安带回家" />}
      {!!filters.length && <Choices items={filters} value={tab} change={set} />}
      {page === 'spots' && (
        <>
          <Feature
            id={['park', 'museum', 'park', 'culture'][tab]}
            pic={tab === 0 || tab === 2 ? 'garden' : undefined}
            title={tab === 0 ? '走进江淮园林' : undefined}
            short
          />
          <Title link={['地图找景点', () => go('map')]}>来海安，别错过</Title>
          {spotItems.map(id => (
            <Row key={id} id={id} sub={places[id][1]} value={id === 'park' ? '查票价' : places[id][3]} act={() => go(id)} />
          ))}
        </>
      )}
      {page === 'routes' && (
        <>
          <Feature id={['culture', 'culture', 'river', 'evening'][tab]} />
          <Title>按兴趣出发</Title>
          <Grid items={['river', 'evening']} />
          <Title>时间有限，走这条</Title>
          <Row id="old" sub={places.old[2]} act={() => go('old')} />
        </>
      )}
      {page === 'shops' && (
        <>
          <Feature short id={shopItems[0]} />
          <Title link={['地图找小店', () => go('map', { tab: 1, shopPhase: tab ? tab - 1 : s.phase })]}>本地风味</Title>
          {shopItems.map(id => (
            <Row key={id} id={id} sub={shopDistance(id) + ' · ' + places[id][1]} act={() => go(id)} />
          ))}
          <Hint>距离为示例，推荐时段仅供参考，营业时间请以门店为准。</Hint>
        </>
      )}
      {page === 'events' && (
        <>
          <b className="ht-ink">2026 年 12 月</b>
          <h2>周末去哪里？</h2>
          <Choices
            box
            items={[
              ['25', '周五'],
              ['26', '周六'],
              ['27', '周日'],
              ['28', '周一'],
            ]}
            value={day}
            change={date}
          />
          <Title link={['往期回顾', () => go('past')]}>精选活动</Title>
          {events ? (
            <>
              <Feature id="event" title="一盏鱼灯，点亮冬夜" sub="12.27 18:30 · 花海里" tag="模拟招募" />
              <Row id="child" title="鱼灯工坊 · 亲子专场" sub="免费报名 · 小组体验" value="去报名" act={() => go('event')} />
            </>
          ) : (
            <Hint>当天暂无活动，12 月 27 日有鱼灯工坊。</Hint>
          )}
          <Row id="past" title="花海里非遗秀" sub="06.12 · 花海里" value="已结束" act={() => go('past')} />
          <Hint>以下场次与名额仅用于流程演示。</Hint>
        </>
      )}
      {page === 'study' && (
        <>
          <Feature id="lesson" title="让一块白布开出花" sub="从扎结到拆线，记录自己的第一件扎染" tag="非遗手作" />
          <Title link={['我的印记', () => go('stamps')]}>海安研学手册</Title>
          <Grid items={['lesson', 'arch']} />
          <Title>出发前读一读</Title>
          <Row id="readstudy" sub="两条亲子体验路线" act={() => go('readstudy')} />
          <Hint>课程安排与费用为演示，实际接待以场馆确认为准。</Hint>
        </>
      )}
      {page === 'goods' && (
        <>
          <Grid
            items={
              [
                ['sauce', 'rice', 'scarf', 'lesson'],
                ['sauce', 'rice'],
                ['scarf', 'lesson'],
              ][tab]
            }
          />
          <Hint>商品与标价用于演示，实际购买请咨询门店。</Hint>
        </>
      )}
      {page === 'news' && (
        <>
          <Feature id="read" short />
          <Rows items={[['notice', 'readstudy', 'past', 'read'], ['read', 'notice'], ['readstudy'], ['past']][tab]} />
        </>
      )}
      <Bar main={[label, () => go(to)]} alt={page === 'goods' ? ['手信清单', () => go('wish')] : undefined} />
    </>
  );
}
const articles = {
  read: [
    '从南莫镇青墩遗址博物馆出发，先在古陶器与骨器中寻找江海先民的生活痕迹，再回到市区，走进海安市博物馆新馆。',
    '新馆旁就是韩国钧故居。接下来可到苏北第一届参政会会址纪念馆，再到海安市城市规划展览馆，读完从远古到今天的海安。',
    '查看五站线路',
    'culture',
  ],
  readstudy: [
    '在华艺扎染博物馆，学生们观察纹样，亲手扎结一只帆布包。拆开线绳之前，每个人都在猜，布面会留下怎样的花。',
    '另一条线路通往青墩。透过古陶器和骨器，六千年前的耕作与生活仿佛就在眼前。',
    '查看研学手册',
    'study',
  ],
  notice: ['请在出发前核对场馆当日开放时间和参观要求。', '如遇临时闭馆，请及时调整行程。', '查看场馆', 'newm'],
};
export function Detail() {
  const { page: id, s, go, save } = useTour(),
    [late, set] = useState(0);
  const [name, addr, desc, , , tip] = places[id];
  const guide = shopGuides[id],
    isGoods = ['rice', 'sauce', 'scarf'].includes(id);
  const nav = () => go('planRoute', { id }),
    add = () => go('choose', { id });
  const favorite = [s.saved.includes(id) ? '已收藏' : '收藏', () => save(id)];
  const actions = [
    [<MapPin key="pin" />, '地图位置', nav],
    [<CalendarPlus key="add" />, '加入行程', add],
    [<Heart key="like" weight={s.saved.includes(id) ? 'fill' : 'regular'} />, ...favorite],
  ];
  const banner = (
    <Feature
      id={id}
      pic={id === 'park' ? 'garden' : id === 'sauce' ? 'gift' : undefined}
      sub={desc}
      act={() => go('gallery', { id })}
    />
  );
  if (articles[id]) {
    const [p1, p2, label, to] = articles[id];
    return (
      <>
        <Header>游讯详情</Header>
        <section className="ht-copy">
          <h2>{name}</h2>
          <small>{addr} · 内容摘编</small>
          <Pic id={id} />
          <p>{p1}</p>
          <p>{p2}</p>
        </section>
        <MoreLink onClick={() => go('news')}>浏览更多游讯</MoreLink>
        <Bar alt={favorite} main={[label, () => go(to)]} />
      </>
    );
  }
  if (routes[id])
    return (
      <>
        <Header>{name}</Header>
        <Feature id={id} sub={addr} short act={() => go('map')} />
        <RouteGuide />
        <Hint>请留意场馆开放时间，跨镇游览请预留交通时间。</Hint>
        {id === 'culture' && <Row title="五站漫游指南" act={() => go('read')} />}
        <MoreLink onClick={() => go('routes')}>浏览更多线路</MoreLink>
        <Bar alt={favorite} main={['整条加入行程', add]} />
      </>
    );
  if (id === 'park')
    return (
      <>
        <Header>景点详情</Header>
        {banner}
        <Actions items={actions} />
        <Title>入园门票</Title>
        <div className="ht-card">
          <Row title="成人票" sub="预约日期当天有效 · 未核销可申请退票" value="¥40 / 人" act={() => go('date')} />
          <Row title="优待政策" value="查看说明" act={() => go('policy')} />
        </div>
        <Hint>示例票价及政策，实际以景区当日公示为准。</Hint>
        <Title>游园提示</Title>
        <p>出发前查看开放公告。建议先沿湖散步，再到长廊看水面倒影。</p>
        <Bar alt={['票务须知', () => go('rules')]} main={['选择日期与票种', () => go('date')]} />
      </>
    );
  if (id === 'event')
    return (
      <>
        <Header>活动详情</Header>
        {banner}
        <Title>活动安排</Title>
        <div className="ht-card">
          <Row title="活动时间" value={late ? '12.27 19:00 – 20:30' : '12.27 18:30 – 20:00'} />
          <Row title="集合地点" value="花海里文创街区" act={() => go('market')} />
          <Row title="参与方式" value="免费 · 1 大 1 小为一组" />
        </div>
        <Title>选一个场次</Title>
        <Choices
          box
          items={[
            ['18:30 场', '可报名'],
            ['19:00 场', '候补中'],
          ]}
          value={late}
          change={set}
        />
        <Hint>亲子场请由成年人陪同，材料由现场提供。以上为演示。</Hint>
        <Bar alt={['加入行程', add]} main={late ? ['候补报名', () => go('waitlist')] : ['免费报名', () => go('signup')]} />
      </>
    );
  if (id === 'past')
    return (
      <>
        <Header>活动回顾</Header>
        {banner}
        <Title>跟着龙舞逛海安</Title>
        <p>灯笼亮起，舞龙队伍穿过街区。沿街从花灯、手作逛到特色小店，夜色里的海安热闹起来。</p>
        <Grid items={['market', 'lesson']} />
        <Hint>这是活动回顾。新的演出安排请查看活动日历。</Hint>
        <Bar alt={favorite} main={['查看活动日历', () => go('events')]} />
      </>
    );
  if (id === 'lesson' || id === 'arch') {
    const arch = id === 'arch';
    return (
      <>
        <Header>{arch ? name : '课程详情'}</Header>
        {banner}
        <Title>{arch ? '观察任务' : '走进华艺扎染博物馆'}</Title>
        {!arch && <Row title="1 大 1 小 · 约 90 分钟 · 含材料" value="¥98 / 组" />}
        <div className="ht-timeline">
          {(arch
            ? [
                ['先民吃什么？', '观察出土器物上的痕迹。'],
                ['陶器像什么？', '看看器形，猜猜它有什么用途。'],
                ['足迹留下的记号？', '找一找展板上的生活场景。'],
              ]
            : [
                ['看纹样', '辨认传统纹样、云纹和花纹。'],
                ['动手扎结', '用线绳固定，跟随老师观察染色。'],
                ['拆线看花', '展开布面，给独一无二的花纹起名。'],
              ]
          ).map(([title, sub], i) => (
            <div key={title}>
              <small>第 {i + 1} 步</small>
              <Row title={title} sub={sub} />
            </div>
          ))}
        </div>
        {arch && (
          <MoreLink onClick={() => go('museum')}>查看场馆</MoreLink>
        )}
        <Bar
          alt={arch ? ['加入行程', add] : favorite}
          main={arch ? ['记录观察成果', () => go('work', { id })] : ['选择场次', () => go('date', { item: id })]}
        />
      </>
    );
  }
  if (isGoods)
    return (
      <>
        <Header>{id === 'sauce' ? '特产详情' : name}</Header>
        {banner}
        {id === 'sauce' ? (
          <>
            <Title>双瓶装 · 示例商品</Title>
            <Row title="¥38 / 盒" value="支持自提和快递" />
            <div className="ht-card">
              <Row icon={<ShoppingBag />} title="选择规格与数量" sub="双瓶礼盒 × 1" act={() => go('sku')} />
              <Row title="配送方式" sub="到店自提或寄送到家" act={() => go('shipping')} />
            </div>
            <Title>风味故事</Title>
            <p>李堡麻虾酱，是海安人熟悉的佐餐风味。送给喜欢下厨的朋友，也给自己留一罐。</p>
          </>
        ) : (
          <>
            <Title>带回家之前</Title>
            <p>
              {id === 'rice'
                ? '给旅程留一份软糯甜香。选购时请确认当天供应和保存期限。'
                : '蓝白之间，每块方巾有不同的纹样，适合做手伴礼。'}
            </p>
            <Row icon={<Storefront />} title="好礼自提点" act={() => go('pickupshop')} />
          </>
        )}
        <Hint>商品与库存仅供演示，请以门店为准。</Hint>
        <Bar
          alt={[s.wish.includes(id) ? '已加入清单' : '加入清单', () => save(id, 'wish')]}
          main={id === 'sauce' ? ['选购礼盒', () => go('sku')] : ['查看门店', () => go('pickupshop')]}
        />
      </>
    );
  if (guide)
    return (
      <>
        <Header>{name}</Header>
        <div className="ht-feature ht-shop-banner">
          <Pic id={guide.cover} eager />
          <span>
            <b>{desc}</b>
            {addr} · 示例距离 {shopDistance(id)}
          </span>
        </div>
        <Title>进店试试</Title>
        <section className="ht-card ht-specialties">
          {guide.dishes.map(([pic, dish, note]) => (
            <Row key={dish} id={pic} title={dish} sub={note} />
          ))}
        </section>
        <p className="ht-shop-tip">{tip}</p>
        <MoreLink onClick={() => go('shops')}>浏览更多小店</MoreLink>
        <footer className="ht-bar" aria-label="小店操作">
          <Actions items={[...actions, [<Footprints key="foot" />, '到店打卡', () => go('checkin', { id })]]} />
        </footer>
      </>
    );
  return (
    <>
      <Header>{name}</Header>
      {banner}
      <Title>到访指南</Title>
      <div className="ht-card">
        <Row icon={<MapPin />} title={addr} sub="位置与出行方式" act={nav} />
        <Row icon={<CalendarPlus />} title="出发前确认" sub="开放、预约及接待以现场公告为准。" act={() => go('notice')} />
      </div>
      <Title>搭配游览建议</Title>
      <Rows items={[{ museum: 'arch', water: 'river', market: 'past', newm: 'old', han: 'old' }[id] || 'culture']} />
      <Bar alt={favorite} main={['加入行程', add]} />
    </>
  );
}

export function Guide() {
  const { page, args, go, back } = useTour();
  if (page === 'gallery')
    return (
      <>
        <Header>{places[args.id]?.[0] || '风景'}</Header>
        <div className="ht-copy">
          <Pic id={args.id === 'park' ? 'garden' : args.id || 'water'} />
        </div>
        <Hint>图片为创意示意，以实际场景为准。</Hint>
        <Bar main={['返回详情', back]} />
      </>
    );
  const rules = page === 'rules';
  return (
    <>
      <Header>{rules ? '购票须知' : '优待与证件'}</Header>
      <Feature id="park" short sub="入园前，请确认票种和游览日期" />
      <Title>票种说明</Title>
      <div className="ht-card">
        <Row title="成人票" sub="按预约日期入园，每张票可使用一次。" icon={<Ticket />} />
        <Row
          title="儿童、学生及长者"
          icon={<Users />}
          sub="可咨询适用优待条件，持有效证件入园。"
          act={rules ? () => go('policy') : undefined}
        />
      </div>
      <Title>退票与核销</Title>
      <p>本演示支持未核销的票在预约时段开始前申请退票。改期请先退票再重新选日。</p>
      <Hint>价格与政策为示例，实际以景区当日公示为准。</Hint>
      <Bar main={rules ? ['选日期', () => go('date')] : ['查看购票须知', () => go('rules')]} />
    </>
  );
}
