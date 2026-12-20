import { useState } from 'react';
import { Phone, NavigationArrow, Images, ThumbsUp } from '@phosphor-icons/react';
import { useFood } from './context';
import { gallery, distance, used } from './model';
import {
  Head,
  Pic,
  Price,
  Row,
  Title,
  Hint,
  Sheet,
  Fav,
  Address,
  Bar,
  Product,
  Polaroid,
  Stars,
  Tabs,
  Grid,
  Share,
} from './UI';

function Reviews() {
  const { s, shop, id, page, save, go } = useFood(),
    [tab, set] = useState(0);
  const own = s.orders
    .filter(o => o.shop === id && o.review)
    .map(o => ({ ...o.review, name: o.review.anonymous ? '匿名食客' : s.name, key: o.id }));
  const list = [
    ...own,
    {
      name: '沿街吃一圈',
      score: 5,
      text: shop.text,
      pics: gallery(id).slice(0, 3),
      reply: '谢谢喜欢，欢迎再来尝尝！',
      key: id + 'a',
    },
    { name: '小满吃海安', score: 4, text: shop.dish + '上桌很快，趁热吃正好。', pics: [], key: id + 'b' },
  ];
  const rows =
    page === 'reviews'
      ? tab === 1
        ? list.filter(r => r.pics.length)
        : tab === 2
          ? list.toReversed()
          : tab === 3
            ? own
            : list
      : list.slice(0, 1);
  return (
    <>
      {page === 'reviews' && (
        <>
          <Head>{shop.name} · 食客评价</Head>
          <section className="hf-card">
            <div className="hf-between">
              <strong className="hf-score">{shop.stars}</strong>
              <Stars score={Math.round(shop.stars)} />
              <small>到店评价</small>
            </div>
            <div className="hf-ratings">
              <span>口味 {shop.stars}</span>
              <span>环境 4.7</span>
              <span>服务 4.8</span>
            </div>
          </section>
          <Tabs chips value={tab} change={set} items={['全部', '有图', '最早', '只看自己']} />
        </>
      )}
      {!rows.length && <p className="hf-center">还没有评价</p>}
      {rows.map(r => (
        <article key={r.key} className="hf-card">
          <div className="hf-between">
            <b>{r.name}</b>
            <Stars score={r.score} />
          </div>
          <p>{r.text}</p>
          <div className="hf-pics">
            {r.pics.map((name, i) => (
              <Pic key={name + i} name={name} />
            ))}
          </div>
          <button className="hf-row" aria-pressed={s.helpful.includes(r.key)} onClick={() => save('helpful', r.key)}>
            有帮助 · {Number(s.helpful.includes(r.key)) + (own.includes(r) ? 0 : 12)}
            <ThumbsUp />
          </button>
          {r.reply && <p className="hf-reply">商家回复 · {r.reply}</p>}
        </article>
      ))}
      {page === 'reviews' && <Bar main={['返回门店', () => go('shop/' + id)]} />}
    </>
  );
}

export default function Store() {
  const { page, id, shop: t, go, s } = useFood(),
    [modal, set] = useState(''),
    [tab, select] = useState(0);
  const pics = gallery(id),
    deal = page === 'deal',
    buy = () => go('checkout/' + id);
  const favorite = <Fav val={id} field={deal ? 'deals' : 'saved'} />,
    share = <Share title={deal ? t.deal : t.name} pic={t.pic} />;
  const rules = (
    <>
      <Row label="有效期" value="购买后 30 天内" />
      <Row label="预约" value={t.reservation ? '需提前预约' : '无需预约，排队以现场为准'} />
      <Row label="用餐时段" value={t.weekdaysOnly ? '仅工作日营业时间内可用' : '营业时间内可用 · 周末通用'} />
      <Row label="适用人数" value={t.people + ' 人 · 仅限堂食'} />
      <Row label="其他优惠" value="不与店内优惠叠加" />
    </>
  );
  if (page === 'terms')
    return (
      <>
        <Head>团购使用须知</Head>
        <section className="hf-card">
          <Product id={id} />
        </section>
        <Title>使用门店</Title>
        <section className="hf-card">
          <Address id={id} />
        </section>
        <Title>到店前请留意</Title>
        <section className="hf-card">{rules}</section>
        <Hint>未使用的券可以从订单详情申请退款。退款处理中不能核销，过期未使用将自动原路退款。</Hint>
        <Bar alt={['返回套餐', () => go('deal/' + id)]} main={['确认下单', !t.closed && buy]} />
      </>
    );
  if (page === 'reviews') return <Reviews />;
  if (page === 'album') {
    const actual = s.orders.filter(o => o.shop === id && used.includes(o.status)).flatMap(o => o.review?.pics || []);
    const albums = [
      [...pics, ...actual],
      pics.filter(p => p !== t.cover || pics.length === 1),
      [t.cover],
      [t.pic, ...actual],
    ];
    return (
      <>
        <Head>{t.name} · 相册</Head>
        <Tabs items={['全部', '菜品', '环境', '食客实拍']} value={tab} change={select} />
        <div className="hf-album">
          {albums[tab].map((p, i) => (
            <button key={p + i} onClick={() => set(p)}>
              <Pic name={p} />
            </button>
          ))}
        </div>
        {modal && (
          <Sheet title={t.name} close={() => set('')}>
            <Pic name={modal} cls="hf-large" />
          </Sheet>
        )}
        <Bar main={['查看套餐', () => go('deal/' + id)]} />
      </>
    );
  }
  return (
    <>
      <div className="hf-cover">
        <Pic name={deal ? (id === 'mao' ? 'bowl' : t.pic) : t.cover} eager />
        <Head
          right={
            <div>
              {share}
              {favorite}
            </div>
          }
        >
          {deal ? '套餐详情' : '门店详情'}
        </Head>
        <button className="hf-tag" onClick={() => go('album/' + id)}>
          <Images /> 相册
        </button>
      </div>
      {deal ? (
        <>
          <section className="hf-card lift">
            <div className="hf-between">
              <Price value={t.price} />
              <em>{t.closed ? '已售罄' : '未使用可退'}</em>
            </div>
            <h2>{t.deal}</h2>
            <Row label={t.name} value={'已售 ' + t.sold + ' 份'} act={() => go('shop/' + id)} />
          </section>
          {t.closed ? (
            <>
              <Title>附近的其他套餐</Title>
              <Grid ids={['fen', 'cake']} />
              <Bar alt={['查看门店', () => go('shop/' + id)]} main={['查看其他团购', () => go('group')]} />
            </>
          ) : (
            <>
              <Title>这一餐有什么</Title>
              <section className="hf-card">
                {t.items.map(v => (
                  <Row key={v} label={v.split(' × ')[0]} value={'× ' + (v.split(' × ')[1] || 1)} />
                ))}
              </section>
              <Title link={['查看门店', () => go('shop/' + id)]}>到店使用</Title>
              <section className="hf-card">
                <Address id={id} />
                <Row label="使用期限" value="购买后 30 天内" />
                <Row label="适用时段" value={t.weekdaysOnly ? '仅工作日营业时间内可用' : '营业时间内 · 周末通用'} />
                <Row label="使用方式" value="堂食 · 向店员出示券码" />
                <Row label="退款规则" value="未使用随时退，过期自动退" />
                <Row label="团购使用须知" act={() => go('terms/' + id)} />
              </section>
              <Title link={['全部评价', () => go('reviews/' + id)]}>大家怎么说</Title>
              <Reviews />
              <Bar main={['立即团购', () => go('terms/' + id)]}>
                {favorite}
                <Price value={t.price} />
              </Bar>
            </>
          )}
        </>
      ) : (
        <>
          <section className="hf-card lift">
            <div className="hf-between">
              <h2>{t.name}</h2>
              <em>{t.kind}</em>
            </div>
            <Row
              label={
                <>
                  <Stars /> {t.stars}
                </>
              }
              act={() => go('reviews/' + id)}
              value="查看评价"
            />
            <Row label={t.area + ' · ' + t.addr} act={() => go('route/' + id)} value={distance(id)} />
            <Row label="营业时间" value={t.hours} />
            <div className="hf-between">
              <button onClick={() => set('call')}>
                <Phone /> 联系门店
              </button>
              <button onClick={() => go('route/' + id)}>
                <NavigationArrow /> 到这里
              </button>
              {favorite}
            </div>
          </section>
          <Tabs
            items={['到店团购', '招牌菜', '探店', '评价']}
            value={tab}
            change={i => {
              select(i);
              document.getElementById('hf-part-' + i)?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <section id="hf-part-0" className="hf-card hf-pass">
            <Product id={id} />
            <Row
              label={(t.reservation ? '需预约' : '免预约') + ' · 未使用可退'}
              act={() => go('deal/' + id)}
              value={<span className="hf-btn tiny">{t.closed ? '已售罄' : '立即团购'}</span>}
            />
          </section>
          <section id="hf-part-1">
            <Title link={['相册', () => go('album/' + id)]}>招牌必点</Title>
            <div className="hf-album">
              {[...new Set(id === 'mao' ? ['bowl', 'beef'] : [t.pic, ...pics.slice(-3)])].slice(0, 2).map(p => (
                <button key={p} onClick={() => go('album/' + id)}>
                  <Pic name={p} />
                  <span>{p === 'beef' ? '肴肉特写' : p === t.pic || p === 'bowl' ? t.dish : t.deal}</span>
                </button>
              ))}
            </div>
          </section>
          <section id="hf-part-2">
            <Title link={['全部笔记', () => go('notes')]}>街巷探店</Title>
            <Polaroid id={id} />
          </section>
          <section id="hf-part-3">
            <Title link={['全部评价', () => go('reviews/' + id)]}>食客评价</Title>
            <Reviews />
          </section>
          <Bar main={[t.closed ? '查看其他团购' : '¥' + t.price + ' 抢团购', () => go(t.closed ? 'group' : 'deal/' + id)]}>
            {favorite}
            {share}
          </Bar>
          {modal && (
            <Sheet title={t.name} close={() => set('')}>
              <Row label="营业时间" value={t.hours} />
              <Hint>示例商家暂无真实电话，团购问题可咨询平台。</Hint>
              <Bar main={['帮助与客服', () => go('help')]} />
            </Sheet>
          )}
        </>
      )}
    </>
  );
}
