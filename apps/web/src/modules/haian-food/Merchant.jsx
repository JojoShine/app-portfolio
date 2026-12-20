import { useState } from 'react';
import { Check, WarningCircle, Storefront } from '@phosphor-icons/react';
import { useFood, tell } from './context';
import { shops, all, code, canUse, stamp, expires, day } from './model';
import { Head, Bar, Row, Hint, Product, Pic, Sheet, List, Tabs, Search } from './UI';

export default function Merchant() {
  const { s, order: o, id, page, now, go, move, args, shop } = useFood();
  const [store, choose] = useState(args.store || id),
    [q, type] = useState(o ? code(o) : ''),
    [modal, set] = useState(false),
    [tab, filter] = useState(0),
    [date, pick] = useState(''),
    [lit, light] = useState(false);
  const target = o || s.orders.find(v => v.shop === store && v.status === '待使用') || s.orders.find(v => v.shop === store);
  const scan = () => go('scan', { store }),
    records = () => go('records', { store });
  const verified = page === 'verified' && o?.used && o.shop === store;
  const error = verified ? '' : canUse(o, store, now);
  const title = page === 'scan' ? '到店核销' : page === 'records' ? '核销记录' : error || verified ? '核销结果' : '确认核销';
  function query() {
    const key = q.toUpperCase().replace(/\s/g, '');
    const matches = s.orders.filter(v => v.id === key || code(v).replace(/\s/g, '') === key || v.id.slice(-6) === key);
    if (matches.length > 1) return tell('券码重复，请输入完整订单号');
    const [match] = matches;
    if (match) go('verify/' + match.id, { store });
    else tell('未找到此券，请核对完整券码');
  }
  const today = stamp(now).slice(0, 10);
  const history = s.orders
    .filter(
      v =>
        v.used &&
        v.shop === store &&
        (v.id + code(v)).includes(q.trim()) &&
        [
          stamp(v.used).startsWith(today),
          stamp(v.used).startsWith(stamp(now - day).slice(0, 10)),
          v.used >= now - 7 * day,
          date && stamp(v.used).startsWith(date),
        ][tab],
    )
    .sort((a, b) => b.used - a.used);
  return (
    <>
      <section className="hf-green">
        <Head right={<button onClick={() => go('me')}>用户端</button>}>{title}</Head>
        <Row
          label={
            <>
              <Storefront /> {shops[store].name} · {shops[store].area}店
            </>
          }
          value="当班店员"
          act={['scan', 'records'].includes(page) ? () => set(true) : null}
        />
      </section>
      {page === 'scan' ? (
        <>
          <h2 className="hf-center">扫描顾客出示的团购券</h2>
          <button
            className={'hf-scanner' + (lit ? ' light' : '')}
            onClick={() => (target ? go('verify/' + target.id, { store }) : tell('当前门店暂无演示券'))}
          >
            <Pic name="dining" />
            {target && (
              <span className="hf-code">
                <i />
                {code(target)}
              </span>
            )}
          </button>
          <div className="hf-center">
            点击上方模拟扫码 <button onClick={() => light(!lit)}>{lit ? '关闭' : '开启'}补光</button>
          </div>
          <section className="hf-card">
            <h2>手动输入券码</h2>
            <Search text={q} change={type} submit={query} placeholder="输入顾客出示的券码" />
          </section>
          <Hint>演示核销仅更新本机订单。请核对使用门店和套餐份数。</Hint>
          <Bar alt={['核销记录', records]} main={['查询券码', query]} />
        </>
      ) : page === 'records' ? (
        <>
          <Search text={q} change={type} placeholder="搜订单编号或核销记录" />
          <Tabs chips items={['今天', '昨天', '近一周', '选择日期']} value={tab} change={filter} />
          {tab === 3 && <input type="date" value={date} onChange={e => pick(e.target.value)} />}
          <Row label="核销记录" value={history.length + ' 张'} />
          {history.map(v => (
            <section key={v.id} className="hf-card">
              <Product id={v.shop} qty={v.qty} />
              <Row label={v.id} value={stamp(v.used)} act={() => go('verify/' + v.id, { store })} />
            </section>
          ))}
          <Bar main={['返回扫码', scan]} />
        </>
      ) : (
        <>
          <div className="hf-center">
            {error ? <WarningCircle className="hf-warning" /> : <Check />}
            <h2>{error || (verified ? '核销成功' : '券码有效')}</h2>
            {error ? '本次未核销，请核对订单状态' : verified ? '已通知顾客，剩余可用 0 张' : '仅限本店 · 未使用'}
          </div>
          {o && (
            <section className="hf-card">
              <Product id={id} qty={o.qty} />
              <Row label="订单号" value={o.id} />
              <Row label="使用门店" value={shop.name} />
              <Row label="券状态" value={o.used ? '已核销' : o.status} />
              {o.used ? <Row label="核销时间" value={stamp(o.used)} /> : <Row label="有效期至" value={stamp(expires(o))} />}
            </section>
          )}
          {!verified && !error && (
            <section className="hf-card">
              <h2>请核对餐品</h2>
              {shop.items.map(n => (
                <Row key={n} label={n} value={o.qty + ' 份'} />
              ))}
            </section>
          )}
          {verified && <Row label="返回用户端查看" act={() => go('redeemed/' + o.id)} />}
          <Bar
            alt={error || verified ? ['查看记录', records] : ['取消', scan]}
            main={
              error || verified ? ['继续扫码', scan] : ['确认核销 ' + o.qty + ' 张', () => move('待评价', {}, 'verified')]
            }
          />
        </>
      )}
      {modal && (
        <Sheet title="切换演示门店" close={() => set(false)}>
          <List
            ids={all}
            open={k => {
              choose(k);
              set(false);
              type('');
            }}
          />
        </Sheet>
      )}
    </>
  );
}
