import AppImage from '../../shared/components/AppImage';
import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CaretDown,
  CaretRight,
  Clock,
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
  X,
} from '@phosphor-icons/react';
import { catalogSlotUrl } from '../../shared/utils/image';
import { clock, distance, navigation, pad, root, status, toast, useCity } from './model';
import { Header, Card, Empty, OptionSheet } from './Shared';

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

function MerchantDialog({ shop, phone = false, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="cc-dialog cc-guide"
      aria-labelledby="cc-guide-title"
      onClose={onClose}
    >
      <h2>
        <span id="cc-guide-title">{phone ? '电话咨询' : '到店导航'}</span>
        <button aria-label="关闭" onClick={() => dialog.current.close()}>
          <X />
        </button>
      </h2>
      <div className="cc-guide-shop">
        <AppImage className="cc-photo" src={catalogSlotUrl('city-coupon', 'shop-' + shop.id)} alt={shop.name + '门店照片'} />
        <div>
          <h3>{shop.name}</h3>
          {phone ? (
            <span><Clock />营业时间 {pad(shop.open)}:00 – {pad(shop.close)}:00</span>
          ) : (
            <span><MapPin weight="fill" />海安市{shop.address}</span>
          )}
        </div>
      </div>
      {phone ? (
        <>
          <p>示例门店暂未提供联系电话。</p>
          <button className="cc-btn" onClick={() => dialog.current.close()}>知道了</button>
        </>
      ) : (
        <>
          <p>这是示例门店，地图将按地址搜索。</p>
          <a className="cc-btn" href={navigation(shop)} target="_blank" rel="noreferrer">
            <NavigationArrow weight="fill" />
            在高德地图查看
          </a>
        </>
      )}
    </dialog>
  );
}
MerchantDialog.propTypes = {
  shop: P.shape({
    id: P.number.isRequired,
    name: P.string.isRequired,
    address: P.string.isRequired,
    open: P.number.isRequired,
    close: P.number.isRequired,
  }).isRequired,
  phone: P.bool,
  onClose: P.func.isRequired,
};

export function Merchants() {
  const { shops, offers, now } = useCity();
  const [params, setParams] = useSearchParams();
  const offer = offers.find((o) => String(o.id) === params.get('kind')) || offers[0];
  const area = params.get('area') || areas[0];
  const category = params.get('category') || '全部分类';
  const sort = params.get('sort') || '距离优先';
  const map = params.has('map');
  const [q, setQuery] = useState('');
  const [filter, setFilter] = useState(null);
  const [destination, setDestination] = useState(null);
  function set(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const eligible = shops.filter((s) => s.kinds.includes(offer.id));
  const filters = [
    { key: 'area', title: '所在区域', value: area, items: areas },
    {
      key: 'category',
      title: '商户分类',
      value: category,
      items: ['全部分类', ...new Set(eligible.map((s) => s.category))],
    },
    { key: 'sort', title: '排序方式', value: sort, items: ['距离优先', '营业优先'] },
  ];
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
        {filters.map((item) => (
          <button
            key={item.key}
            className={item.value !== item.items[0] ? 'is-filtered' : ''}
            aria-haspopup="dialog"
            onClick={() => setFilter(item)}
          >
            {item.value}
            <CaretDown />
          </button>
        ))}
      </div>
      {filter && (
        <OptionSheet
          title={filter.title}
          options={filter.items.map((name) => ({ id: name, name }))}
          value={filter.value}
          onSelect={(value) => set(filter.key, value)}
          onClose={() => setFilter(null)}
        />
      )}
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
            <AppImage className="cc-photo" src={catalogSlotUrl('city-coupon', 'shop-' + s.id)} alt={s.name + '门店照片'} />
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
          <button aria-label={'导航至' + s.name} onClick={() => setDestination(s)}>
            <NavigationArrow weight="fill" />
            导航
          </button>
        </article>
      ))}
      {destination && <MerchantDialog shop={destination} onClose={() => setDestination(null)} />}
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
  const [guide, setGuide] = useState(null);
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
      <AppImage className="cc-photo" src={catalogSlotUrl('city-coupon', 'shop-' + s.id)} alt={s.name + '门店照片'} loading="eager" />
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
          <button className="cc-btn cc-outline" onClick={() => setGuide('phone')}>
            <Phone />
            电话咨询
          </button>
          <button className="cc-btn cc-outline" onClick={() => setGuide('map')}>
            <NavigationArrow />
            到店导航
          </button>
        </div>
      </section>
      {guide && <MerchantDialog shop={s} phone={guide === 'phone'} onClose={() => setGuide(null)} />}
      <section className="cc-store-tickets">
        <h3>本店可用券</h3>
        <div className="cc-list">
          {cards.length
            ? cards.map((t) => <Card key={t.id} offer={offers[t.kind]} ticket={t} shop={s.id} footer />)
            : s.kinds.map((k) => (
                <Card
                  key={k}
                  offer={offers[k]}
                  footer
                  action={
                    <Link className="cc-btn" to={root + (k ? '?category=' + offers[k].category : '')}>
                      去领券
                    </Link>
                  }
                />
              ))}
        </div>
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
