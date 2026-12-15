import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ActionSheet, Dialog } from 'antd-mobile';
import {
  CaretDown,
  CaretRight,
  List,
  MagnifyingGlass,
  MapPin,
  MapTrifold,
  NavigationArrow,
  Phone,
  Scan,
  Export,
  Ticket,
  Article,
} from '@phosphor-icons/react';
import { appConfig } from '../../app/config/env';
import { clock, distance, navigation, pad, root, status, toast, useCity } from './model';
import { Header, Card, Empty } from './Shared';

const areas = ['海安市', '海安街道', '中城街道', '高新区'];
const zones = [1, 2, 3, 1, 3];
const points = [
  [20, 44],
  [44, 26],
  [77, 40],
  [37, 81],
  [68, 72],
];
function open(s, now) {
  const h = Number(clock(now).slice(0, 2));
  return s.open <= h && h < s.close;
}
function choose(title, items, select) {
  ActionSheet.show({
    popupClassName: 'cc-sheet',
    extra: title,
    cancelText: '取消',
    closeOnAction: true,
    actions: items.map((text, key) => ({ key, text, onClick: () => select(text) })),
  });
}
function navigate(s) {
  Dialog.show({
    className: 'cc-sheet',
    title: s.name,
    content: (
      <div className="cc-guide">
        <p>海安市{s.address}</p>
        <small>示例门店，地图按地址搜索</small>
        <a href={navigation(s)} target="_blank" rel="noreferrer">
          在高德地图查看
        </a>
      </div>
    ),
    actions: [{ key: 'close', text: '关闭' }],
    closeOnAction: true,
  });
}

export function Merchants() {
  const { shops, offers, now } = useCity();
  const [params, setParams] = useSearchParams();
  const offer = offers.find((o) => String(o.id) === params.get('kind')) || offers[0];
  const area = params.get('area') || areas[0];
  const category = params.get('category') || '全部分类';
  const sort = params.get('sort') || '距离优先';
  const map = params.has('map');
  const [q, setQuery] = useState('');
  function set(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const eligible = shops.filter((s) => s.kinds.includes(offer.id));
  const list = eligible.filter(
    (s) =>
      (s.name + s.address).includes(q.trim()) &&
      (category === '全部分类' || category === s.category) &&
      (area === areas[0] || area === areas[zones[s.id]]),
  );
  list.sort((a, b) =>
    sort === '营业优先'
      ? Number(open(b, now)) - Number(open(a, now)) || a.distance - b.distance
      : a.distance - b.distance,
  );
  return (
    <div className="cc-merchants">
      <div className="cc-find">
        <Header
          title="适用商户"
          action={
            <button aria-pressed={map} onClick={() => set('map', map ? '' : '1')}>
              {map ? (
                <>
                  <List />
                  列表
                </>
              ) : (
                <>
                  <MapTrifold />
                  地图
                </>
              )}
            </button>
          }
        />
        <label className="cc-search">
          <MagnifyingGlass size={20} />
          <input
            type="search"
            aria-label="搜索商户名称或地址"
            placeholder="搜索商户名称或地址"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="cc-filters">
        <button
          className={area !== areas[0] ? 'is-filtered' : ''}
          onClick={() => choose('所在区域', areas, (s) => set('area', s))}
        >
          {area}
          <CaretDown />
        </button>
        <button
          className={category !== '全部分类' ? 'is-filtered' : ''}
          onClick={() =>
            choose('商户分类', ['全部分类', ...new Set(eligible.map((s) => s.category))], (s) =>
              set('category', s),
            )
          }
        >
          {category}
          <CaretDown />
        </button>
        <button
          className={sort !== '距离优先' ? 'is-filtered' : ''}
          onClick={() => choose('排序方式', ['距离优先', '营业优先'], (s) => set('sort', s))}
        >
          {sort}
          <CaretDown />
        </button>
      </div>
      <div className="cc-strip">
        <Ticket weight="fill" />
        <b>{offer.category}消费券</b>
        <span>
          满{offer.minimum}减{offer.value}
        </span>
        <small aria-live="polite">{list.length} 家适用</small>
      </div>
      {map && (
        <div className="cc-map">
          <small>商户分布示意</small>
          {list.map((s, i) => (
            <Link
              key={s.id}
              aria-label={s.name}
              to={root + '/store/' + s.id + '?kind=' + offer.id}
              style={{ left: points[s.id][0] + '%', top: points[s.id][1] + '%' }}
            >
              {i + 1}
            </Link>
          ))}
        </div>
      )}
      {list.map((s, i) => (
        <article className="cc-shop" key={s.id}>
          <Link to={root + '/store/' + s.id + '?kind=' + offer.id}>
            <div className="cc-photo" style={{ backgroundImage: 'url(' + appConfig.apiBaseUrl + '/city-coupon/assets/shop-' + s.id + ')' }} />
            <div>
              <h3>
                {map && i + 1 + '. '}
                {s.name}
              </h3>
              <p>
                {s.category}
                <i />
                距您 {distance(s)}
              </p>
              <p>
                <MapPin />
                {s.address}
              </p>
              <span>可用{offer.category}券</span>
            </div>
          </Link>
          <button aria-label={'导航至' + s.name} onClick={() => navigate(s)}>
            <NavigationArrow weight="fill" />
            导航
          </button>
        </article>
      ))}
      {!list.length && (
        <>
          <Empty text="未找到符合条件的商户" />
          <button
            className="cc-link"
            onClick={() => {
              setQuery('');
              setParams({ kind: offer.id }, { replace: true });
            }}
          >
            清除筛选
          </button>
        </>
      )}
    </div>
  );
}

export function Store() {
  const { shops, offers, tickets, now } = useCity();
  const { id } = useParams();
  const [params] = useSearchParams();
  const s = shops.find((shop) => String(shop.id) === id);
  if (!s) return <Navigate to={root + '/merchants'} replace />;
  const cards = tickets.filter((t) => s.kinds.includes(t.kind) && status(t, now) === '待使用');
  const preferred = params.get('kind');
  cards.sort(
    (a, b) =>
      Number(String(b.kind) === preferred) - Number(String(a.kind) === preferred) ||
      offers[b.kind].value - offers[a.kind].value,
  );
  const first = cards[0];
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: s.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast('商户链接已复制');
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast('请复制浏览器地址分享');
    }
  }
  return (
    <div className="cc-store">
      <Header
        title="商户详情"
        action={
          <button aria-label="分享商户" onClick={share}>
            <Export size={23} />
          </button>
        }
      />
      <div className="cc-photo" style={{ backgroundImage: 'url(' + appConfig.apiBaseUrl + '/city-coupon/assets/shop-' + s.id + ')' }} />
      <section className="cc-paper">
        <h2>{s.name}</h2>
        <div className="cc-hours">
          <span>{s.category}</span>
          <b className={open(s, now) ? 'is-open' : ''}>{open(s, now) ? '营业中' : '休息中'}</b>
          {pad(s.open)}:00 - {pad(s.close)}:00
        </div>
        <p>
          <MapPin weight="fill" />
          海安市{s.address}
          <span>{distance(s)}</span>
        </p>
        <div className="cc-pair">
          <button
            className="cc-btn cc-outline"
            onClick={() =>
              Dialog.alert({
                className: 'cc-sheet',
                title: '电话咨询',
                content:
                  '当前为示例门店，暂未提供联系电话。营业时间为 ' +
                  pad(s.open) +
                  ':00 至 ' +
                  pad(s.close) +
                  ':00。',
                confirmText: '知道了',
              })
            }
          >
            <Phone />
            电话咨询
          </button>
          <button className="cc-btn cc-outline" onClick={() => navigate(s)}>
            <NavigationArrow />
            到店导航
          </button>
        </div>
      </section>
      <section className="cc-paper">
        <h3>本店可用券</h3>
        {cards.length
          ? cards.map((t) => <Card key={t.id} offer={offers[t.kind]} ticket={t} shop={s.id} />)
          : s.kinds.map((k) => (
              <Card
                key={k}
                offer={offers[k]}
                action={
                  <Link className="cc-btn" to={root + (k ? '?category=' + offers[k].category : '')}>
                    去领券
                  </Link>
                }
              />
            ))}
      </section>
      <section className="cc-paper">
        <h3>用券提示</h3>请在收银台结账前出示消费券，确认优惠金额后再付款。
        <Link to={root + '/rules'}>
          <Article />
          查看使用规则
          <CaretRight />
        </Link>
      </section>
      <footer className="cc-bar">
        <Link className="cc-btn" to={first ? root + '/code/' + first.id + '?shop=' + s.id : root}>
          {first ? (
            <>
              <Scan />
              出示券码
            </>
          ) : (
            '去领券'
          )}
        </Link>
      </footer>
    </div>
  );
}
