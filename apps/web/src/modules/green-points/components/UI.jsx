import { useLayoutEffect, useRef, useState } from 'react';
import { Button, Checkbox, Popup, Radio } from 'antd-mobile';
import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bag, Ticket, Gift, Heart, SquaresFour, Headset, Truck, ShieldCheck, MagnifyingGlass, User, CalendarCheck, Clock, Tag, Receipt, Check, MapPin, CaretLeft, CaretRight, CaretDown, Headphones, Notebook, Question, Coffee, Tote, Copy } from '@phosphor-icons/react';
import { appConfig, resolveApiResourceUrl } from '../../../app/config/env';
const assetUrl = name => `${appConfig.apiBaseUrl}/green-points/assets/${encodeURIComponent(name)}`;
export function Art({
  name,
  src,
  className = ''
}) {
  return <img className={className} src={resolveApiResourceUrl(src) || assetUrl(name || 'cup')} alt="" />;
}
Art.propTypes = {
  name: PropTypes.string,
  src: PropTypes.string,
  className: PropTypes.string
};
export function ProductArt({ product, className = '' }) {
  return <img className={className} src={resolveApiResourceUrl(product.imageUrl) || assetUrl(product.image)} alt={product.name} />;
}
ProductArt.propTypes = { product: PropTypes.object.isRequired, className: PropTypes.string };
export function Icon({
  name = 'bag', active = false
}) {
  const icons = { bag: Tote, leaf: Bag, cup: Coffee, ticket: Ticket, heart: Heart, grid: SquaresFour, support: Headset, building: Truck, shield: ShieldCheck, palette: Gift, back: CaretLeft, search: MagnifyingGlass, user: User, calendar: CalendarCheck, clock: Clock, gift: Gift, tag: Tag, record: Receipt, check: Check, pin: MapPin, music: Headphones, book: Notebook, help: Question, copy: Copy };
  const Component = icons[name] || Bag;
  return <Component className={`gp-icon gp-icon--${name}`} weight={active ? 'fill' : ['bag','cup','gift','ticket'].includes(name) ? 'duotone' : 'regular'} aria-hidden="true" />;
}
Icon.propTypes = {
  name: PropTypes.string,
  active: PropTypes.bool
};
export function Arrow({ direction = 'right', className = '' }) {
  const Component = direction === 'left' ? CaretLeft : direction === 'down' ? CaretDown : CaretRight;
  return <Component className={`gp-arrow gp-arrow--${direction} ${className}`} aria-hidden="true" />;
}
Arrow.propTypes = { direction: PropTypes.oneOf(['right', 'left', 'down', 'forward', 'diagonal']), className: PropTypes.string };
export function FixedActions({ className, children }) {
  const ref = useRef(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const update = () => setHeight(ref.current?.getBoundingClientRect().height || 0);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <><div className="gp-action-spacer" aria-hidden="true" style={{ height }} /><div className={className} ref={ref}>{children}</div></>;
}
FixedActions.propTypes = { className: PropTypes.string.isRequired, children: PropTypes.node.isRequired };
export function Header({
  title,
  home = false
}) {
  const navigate = useNavigate();
  return <header className={`gp-header${home ? ' gp-header--home' : ''}`}>
{!home && <button className="gp-back" onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/green-points')} aria-label="返回上一页"><Arrow direction="left" /></button>}
{home && <Link className="gp-back" to="/" aria-label="返回应用主页"><Arrow direction="left" /></Link>}
<h1>{title}</h1></header>;
}
Header.propTypes = {
  title: PropTypes.string,
  home: PropTypes.bool
};
export function ProductCard({
  product
}) {
  return <Link className="gp-product" to={`/green-points/products/${product.id}`}>
<ProductArt product={product} />
<div>
<h3>{product.name}</h3>
<footer>
<strong>{product.price.toLocaleString()} <small>积分</small>
</strong>
</footer>
<p>{product.type === 'physical' ? '实物 · 配送 / 自提' : '虚拟 · 即时领取'}</p>
</div>
</Link>;
}
ProductCard.propTypes = {
  product: PropTypes.object.isRequired
};
export function Rows({
  items
}) {
  return <div className="gp-rows">{items.map(([key, value]) => <div className="gp-row" key={key}>
<span>{key}</span>
<span>{value}</span>
</div>)}</div>;
}
Rows.propTypes = {
  items: PropTypes.array.isRequired
};
export function Rules({
  items
}) {
  return <ol className="gp-rules">{items.map((item, i) => <li key={item}>
<span>{i + 1}</span>
<p>{item}</p>
</li>)}</ol>;
}
Rules.propTypes = {
  items: PropTypes.array.isRequired
};
export function Empty({
  text = '暂无记录',
  icon = 'leaf',
  children
}) {
  return <div className="gp-empty">
<Icon name={icon} />
<h3>{text}</h3>{children || <Link to="/green-points">去商城看看</Link>}</div>;
}
Empty.propTypes = {
  text: PropTypes.string,
  icon: PropTypes.string,
  children: PropTypes.node
};
export function Tabs({
  categories = false,
  items,
  value,
  onChange
}) {
  return <div className={categories ? 'gp-tabs gp-category-tabs' : 'gp-tabs'}>{items.map(item => <button key={item} className={value === item ? 'selected' : ''} aria-pressed={value === item} onClick={() => onChange(item)}>{item}</button>)}</div>;
}
Tabs.propTypes = {
  categories: PropTypes.bool,
  items: PropTypes.array.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired
};

export function BottomNav() {
  const { pathname } = useLocation();
  const section = pathname === '/green-points' || pathname === '/green-points/' ? '' : pathname.startsWith('/green-points/products') ? '/products' : pathname.startsWith('/green-points/activities') ? '/activities' : '/me';
  return <FixedActions className="gp-nav-dock"><nav className="gp-bottom-nav" aria-label="商城导航">{[['', 'bag', '商城'], ['/products', 'grid', '分类'], ['/activities', 'gift', '好礼'], ['/me', 'user', '我的']].map(([path, icon, label]) => <Link key={label} to={`/green-points${path}`} aria-current={section === path ? 'page' : undefined} className={section === path ? 'active' : ''}><Icon name={icon} active={section === path} /><span>{label}</span></Link>)}</nav></FixedActions>;
}

export function ProductFilters({ type, sort, only, onTypeChange, onSortChange, onOnlyChange }) {
  const [activeKey, setActiveKey] = useState(null);
  const filters = [
    { key: 'type', label: '商品类型', value: type, onChange: onTypeChange, options: ['全部类型', '实物', '虚拟'].map(value => ({ label: value, value })) },
    { key: 'sort', label: '积分排序', value: sort, onChange: onSortChange, options: [{ label: '默认排序', value: 'default' }, { label: '库存优先', value: 'stock' }, { label: '积分从低到高', value: 'asc' }, { label: '积分从高到低', value: 'desc' }] }
  ];
  const activeFilter = filters.find(filter => filter.key === activeKey);
  return <div className="gp-filters">
    <div className="gp-filter-triggers">
      {filters.map(filter => <Button key={filter.key} fill="none" size="small" data-filtered={filter.key === 'type' ? type !== '全部类型' : sort !== 'default'} aria-label={`${filter.label}：${filter.options.find(option => option.value === filter.value)?.label}`} aria-haspopup="dialog" aria-expanded={activeKey === filter.key} onClick={() => setActiveKey(filter.key)}><span className="gp-filter-label">{filter.options.find(option => option.value === filter.value)?.label}</span><Arrow direction="down" className="gp-filter-arrow" /></Button>)}
    </div>
    <Checkbox className="gp-filter-checkbox" checked={only} onChange={onOnlyChange}>可兑换</Checkbox>
    <Popup visible={Boolean(activeFilter)} position="bottom" closeOnMaskClick showCloseButton onClose={() => setActiveKey(null)} destroyOnClose bodyClassName="gp-filter-sheet" getContainer={() => document.querySelector('.gp-app')}>
      {activeFilter && <section role="dialog" aria-modal="true" aria-label={activeFilter.label}>
        <h2>{activeFilter.label}</h2>
        <div className="gp-filter-options">
          <Radio.Group value={activeFilter.value} onChange={value => { activeFilter.onChange(value); setActiveKey(null); }}>
            {activeFilter.options.map(option => <Radio key={option.value} value={option.value} block>{option.label}</Radio>)}
          </Radio.Group>
        </div>
        <div className="gp-sheet-footer"><Button block className="gp-sheet-cancel" onClick={() => setActiveKey(null)}>取消</Button></div>
      </section>}
    </Popup>
  </div>;
}
ProductFilters.propTypes = {
  type: PropTypes.string.isRequired,
  sort: PropTypes.string.isRequired,
  only: PropTypes.bool.isRequired,
  onTypeChange: PropTypes.func.isRequired,
  onSortChange: PropTypes.func.isRequired,
  onOnlyChange: PropTypes.func.isRequired
};
