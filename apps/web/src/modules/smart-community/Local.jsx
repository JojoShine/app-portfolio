import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NavigationArrow, Phone, Package, MagnifyingGlass, Clock, Copy, MapPin, Plus, Star } from '@phosphor-icons/react';
import { Header, Grid, Search, Tabs, Empty, Estate, Prompt, Choice, Row } from './Shared';
import { art, useCommunity, toast, now } from './model';

export function Parcel() {
  const { data, save } = useCommunity();
  const code = '3-16-082';
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      toast('取件码已复制');
    } catch {
      toast('请长按取件码复制');
    }
  }
  return (
    <div className="y-parcel">
      <Header title="快递服务" scene="lostSky">
        <Estate />
      </Header>
      <section className="y-card">
        <div className="y-between">
          <h2>
            <img src={art('parcel')} alt="" />
            我的包裹
          </h2>
          <em className={data.picked ? '' : 'pending'}>{data.picked ? '已取件' : '1 件待取'}</em>
        </div>
        <div className="y-parcel-code" aria-live="polite">
          {data.picked ? (
            <h3>暂无待取包裹</h3>
          ) : (
            <>
              <div className="y-flex">
                取件码
                <button type="button" aria-label="复制取件码" onClick={copyCode}>
                  <Copy /> 复制
                </button>
              </div>
              <strong>{code}</strong>
            </>
          )}
        </div>
        <button
          className={data.picked ? 'y-outline' : 'y-primary'}
          onClick={() => save({ picked: !data.picked })}
        >
          {data.picked ? '撤销取件标记' : '确认已取件'}
        </button>
      </section>
      <section className="y-card">
        <h2>驿站信息</h2>
        <Row icon={<MapPin />} label="取件地点">
          南门快递驿站
        </Row>
        <Row icon={<Clock />} label="营业时间">
          08:00–21:00
        </Row>
      </section>
    </div>
  );
}

const stores = [
  ['麦香面包房', 'bakery', '美食', '手作烘焙', 4.9, 180, '南门右侧 12 号', '07:00–21:00'],
  ['拾光花店', 'flower', '更多', '鲜花绿植', 4.8, 320, '云栖路 25 号', '09:00–20:00'],
  ['净享家政', 'maid', '家政', '家政保洁 家电清洗', 4.9, 450, '北门商业街 8 号', '08:00–19:00'],
  ['鲜果邻里', 'fruit', '生鲜', '当季水果', 4.7, 580, '云栖路 60 号', '07:30–22:00'],
  ['洁净洗护', 'wash', '洗护', '衣物干洗', 4.8, 260, '南门商业街 6 号', '09:00–18:00'],
];
const categories = ['美食', '生鲜', '洗护', '家政', '更多'];
export function Shops() {
  const { open } = useCommunity();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [type, setType] = useState(params.get('type') || '');
  const [sort, setSort] = useState('综合排序');
  const time = new Date().toTimeString().slice(0, 5);
  const list = stores.filter(([name, , cat, service, , , , hours]) => {
    const [start, end] = hours.split('–');
    return (
      (!type || cat === type) &&
      (name + service).includes(q.trim()) &&
      (sort !== '营业中' || (time >= start && time < end))
    );
  });
  if (sort === '距离最近') list.sort((a, b) => a[5] - b[5]);
  return (
    <>
      <Header title="周边商户" mode="tall" scene="storeSky">
        <Estate />
        <Search placeholder="搜索店铺或服务" value={q} onChange={setQ} />
      </Header>
      <section className="y-card">
        <Grid
          items={['food', 'fresh', 'wash', 'housework', 'services']}
          names={categories}
          columns={5}
          onChoose={(_, i) => {
            setType(type === categories[i] ? '' : categories[i]);
            setQ('');
          }}
          selected={['food', 'fresh', 'wash', 'housework', 'services'][categories.indexOf(type)]}
        />
      </section>
      <Tabs items={['综合排序', '距离最近', '营业中']} value={sort} onChange={setSort} mode="chips" />
      <section className="y-card y-shops">
        {list.map(([name, img, , service, score, dist, address, hours]) => (
          <button
            key={name}
            className="y-listing"
            onClick={() =>
              open(
                name,
                <>
                  <div className="y-shop-detail">
                    <img src={art(img)} alt="" />
                    <div>
                      <b>{service}</b>
                      <p>{address} · 距小区 {dist}m</p>
                      <p>营业时间 {hours}</p>
                    </div>
                  </div>
                  <small>演示商户，暂不提供真实电话或地图导航。</small>
                </>
              )
            }
          >
            <img src={art(img)} alt="" />
            <div>
              <h3>{name}</h3>
              <small className="y-shop-meta">
                <b className="y-rating"><Star weight="fill" />{score}分</b>
                <span>{dist}m</span>
              </small>
              <small>{service}</small>
            </div>
            {dist < 400 ? <NavigationArrow weight="fill" /> : <Phone weight="fill" />}
          </button>
        ))}
        {!list.length && <Empty>未找到符合条件的商户</Empty>}
      </section>
    </>
  );
}

const goods = [
  ['原木小边几', 65, 'table', '家居', '阿梨', 'ali'],
  ['儿童平衡车', 120, 'bike', '母婴', '周小满', 'zhou'],
  ['九成新台灯', 35, 'lamp', '家居', '林静', 'ali'],
  ['绘本套装', 48, 'books', '书籍', '陈墨', 'lin'],
];
const kinds = ['全部', '家居', '数码', '母婴', '书籍'];
export function Sale() {
  const { data, state, save, open, close } = useCommunity();
  const [q, setQ] = useState('');
  const [type, setType] = useState('全部');
  const [mine, setMine] = useState(false);
  const list = [...data.sales, ...(mine ? [] : goods)].filter(
    ([name, , , cat]) => name.includes(q.trim()) && (type === '全部' || type === cat)
  );
  function publish() {
    open(
      '发布闲置',
      <Prompt
        submit="发布"
        fields={[
          ['name', '物品名称'],
          ['type', '物品分类', kinds.slice(1)],
          ['price', '价格（元）', { type: 'number', min: 0, step: 0.01 }],
          ['place', '自提地点'],
        ]}
        onSave={({ name, type, price, place }) => {
          const row = [name, price, 'parcel', type, state.name, 'lin', place];
          if (!save({ sales: [row, ...data.sales] })) return false;
          setQ('');
          setType('全部');
          setMine(true);
        }}
      />
    );
  }
  return (
    <>
      <Header
        title="闲置交易"
        scene="saleSky"
        action={
          <button className="y-chip" onClick={publish}>
            <Plus weight="bold" />发布
          </button>
        }
      />
      <Search placeholder="搜索小区闲置" value={q} onChange={setQ} />
      <section className="y-card y-categories">
        {['services', 'furniture', 'computer', 'baby', 'reading'].map((icon, i) => (
          <button key={i} aria-pressed={type === kinds[i]} className={type === kinds[i] ? 'active' : ''} onClick={() => setType(kinds[i])}>
            <img src={art(icon)} alt="" />
            {kinds[i]}
          </button>
        ))}
      </section>
      <div className="y-goods">
        {list.map((row, i) => {
          const [name, price, img, cat, author, avatar, place] = row;
          return (
            <button
              key={i}
              className="y-card"
              onClick={() =>
                open(
                  name,
                  <>
                    <img src={art(img)} alt="" className="y-cover" />
                    <h2 className="y-orange">¥ {price}</h2>
                    <p>
                      {cat} · {author} · {place || '小区南门'}自提
                    </p>
                    {place ? (
                      <button
                        className="y-outline"
                        onClick={() => {
                          if (save({ sales: data.sales.filter((x) => x !== row) })) close();
                        }}
                      >
                        下架闲置
                      </button>
                    ) : (
                      <p>请在邻里圈留言联系发布人。</p>
                    )}
                  </>
                )
              }
            >
              <img src={art(img)} alt="" />
              <b>{name}</b>
              <h3 className="y-orange">¥ {price}</h3>
              <small className="y-inline">
                <img src={art(avatar)} alt="" />
                {author}
                <span>自提</span>
              </small>
            </button>
          );
        })}
      </div>
      {!list.length && <Empty>暂无闲置</Empty>}
      <button
        className="y-pill y-float"
        onClick={() => {
          setMine(!mine);
          setQ('');
          setType('全部');
        }}
      >
        {mine ? '全部闲置' : '我的闲置'}
      </button>
    </>
  );
}
const found = [
  { name: '带绿色挂件的钥匙', image: 'keyring', place: '南门', time: '10分钟前' },
  { name: '米色折叠伞', image: 'umbrella', place: '3栋大厅', time: '昨天' },
  { name: '蓝色儿童水杯', image: 'cup', place: '中央草坪', time: '12月13日', done: true },
  { name: '黑色打气筒', image: 'pump', place: '北门', time: '昨天', kind: '寻物启事' },
];
export function Lost() {
  const { data, open, save, close } = useCommunity();
  const [q, setQ] = useState('');
  const [mine, setMine] = useState(false);
  const [tab, setTab] = useState('招领启事');
  const [place, setPlace] = useState('全部地点');
  const [order, setOrder] = useState('最新发布');
  const all = [...data.lost, ...found];
  const list = all.filter(
    (x) =>
      (!mine || x.mine) &&
      (x.kind || '招领启事') === tab &&
      (place === '全部地点' || place === x.place) &&
      x.name.includes(q.trim())
  );
  if (order === '最早发布') list.reverse();
  function publish() {
    open(
      '发布启事',
      <Prompt
        submit="发布"
        fields={[
          ['kind', '类型', [tab, tab === '招领启事' ? '寻物启事' : '招领启事']],
          ['name', '物品名称'],
          ['place', '地点'],
          ['desc', '物品特征'],
        ]}
        onSave={(v) => {
          if (!save({ lost: [{ ...v, image: 'parcel', mine: true, time: now() }, ...data.lost] })) return false;
          setTab(v.kind);
          setPlace('全部地点');
          setQ('');
          setOrder('最新发布');
          toast('已发布');
        }}
      />
    );
  }
  return (
    <>
      <Header
        title="失物招领"
        scene="lostSky"
        action={
          <button className="y-chip" onClick={() => setMine(!mine)}>
            {mine ? '全部启事' : '我的发布'}
          </button>
        }
      />
      <Search placeholder="搜索物品关键词，如“钥匙”“水杯”" value={q} onChange={setQ} />
      <div className="y-flex y-lost">
        {['招领启事', '寻物启事'].map((k, i) => (
          <button key={k} aria-pressed={tab === k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>
            {i ? <MagnifyingGlass /> : <Package />}
            {k}
          </button>
        ))}
      </div>
      <div className="y-flex y-filter">
        <Choice
          label="地点"
          value={place}
          options={['全部地点', ...new Set(all.map((x) => x.place))]}
          onChange={setPlace}
        />
        <Choice label="排序" value={order} options={['最新发布', '最早发布']} onChange={setOrder} />
      </div>
      {list.map((x, i) => (
        <button
          key={i}
          className="y-card y-listing"
          onClick={() =>
            open(
              x.name,
              <>
                <img className="y-cover" src={art(x.image)} alt="" />
                <p>
                  {x.place} · {x.time}
                </p>
                <p>{x.desc || '请前往物业服务中心说明物品特征。'}</p>
                {x.mine && !x.done && (
                  <button
                    className="y-primary"
                    onClick={() => {
                      if (save({ lost: data.lost.map((v) => (v === x ? { ...v, done: true } : v)) })) close();
                    }}
                  >
                    标记已解决
                  </button>
                )}
              </>
            )
          }
        >
          <img src={art(x.image)} alt="" />
          <div>
            <b>{x.name}</b> <em>{x.done ? '已认领' : x.kind === '寻物启事' ? '寻找中' : '待认领'}</em>
            <small>
              {x.place} | {x.time}
            </small>
            <small>{x.desc || (x.kind ? '请联系物业' : '已交物业服务中心')}</small>
          </div>
        </button>
      ))}
      {!list.length && <Empty>暂无启事</Empty>}
      <p className="y-center">认领时请说明物品特征。</p>
      <button className="y-primary" onClick={publish}>
        <Plus weight="bold" />发布启事
      </button>
    </>
  );
}
