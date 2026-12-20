import { useState } from 'react';
import { Check, Clock, Scan } from '@phosphor-icons/react';
import { useFood, tell } from './context';
import { amount, code, stamp, deadline, expires, used, refundable, serviced, toggle } from './model';
import { Head, Bar, Sheet, Product, Address, Row, Title, Hint, Tabs, Price, Stars, Upload, Grid, Pic } from './UI';

function Steps() {
  const { order: o } = useFood();
  const refund = refundable.includes(o.status) || o.status === '已退款';
  const labels = refund
    ? ['已申请', '退款中', '已退款']
    : ['支付成功', '到店出示', '店员核销', o.review ? '已评价' : '用餐评价'];
  const completed = refund ? (o.status === '已退款' ? 3 : 1) : o.review ? 4 : o.used ? 3 : 1;
  return (
    <ol className="hf-steps">
      {labels.map((label, i) => (
        <li key={label} className={i < completed ? 'done' : undefined} aria-current={i === completed ? 'step' : undefined}>
          <i>{i < completed ? <Check weight="bold" /> : i + 1}</i>
          {label}
        </li>
      ))}
    </ol>
  );
}

function Info() {
  const { order: o, id, page } = useFood();
  return (
    <section className="hf-card">
      {o.status === '待使用' && page === 'order' ? <h2>订单信息</h2> : <Product id={id} qty={o.qty} />}
      <Row label="订单号" value={o.id} />
      <Row label="下单时间" value={stamp(o.created)} />
      {o.paid && <Row label="支付方式" value={o.method} />}
      <Row label={o.paid ? '实付金额' : '订单金额'} value={'¥' + amount(o)} />
      {o.used && <Row label="核销时间" value={stamp(o.used)} />}
    </section>
  );
}
function Checkout() {
  const { s, shop, id, go, update } = useFood(),
    [qty, set] = useState(1),
    [ok, check] = useState(false);
  const total = amount({ shop: id, qty });
  function submit() {
    if (!ok) return tell('请阅读并同意团购须知和退款规则');
    const created = Date.now(),
      o = { id: 'HA' + created, created, qty, status: '待付款', shop: id };
    update({ orders: [o, ...s.orders] });
    go('pay/' + o.id, {}, true);
  }
  if (shop.closed)
    return (
      <>
        <Head>已售罄</Head>
        <Grid ids={['fen', 'cake']} />
      </>
    );
  return (
    <>
      <Head>确认订单</Head>
      <section className="hf-card">
        <Address id={id} />
      </section>
      <section className="hf-card">
        <Product id={id} qty={qty} />
        <Row
          label="购买数量"
          value={
            <span className="hf-stepper">
              <button aria-label="减少" disabled={qty <= 1} onClick={() => set(qty - 1)}>
                −
              </button>
              {qty}
              <button aria-label="增加" disabled={qty >= 10} onClick={() => set(qty + 1)}>
                ＋
              </button>
            </span>
          }
        />
        <Row label="接收手机号" value="138 **** 0626" />
      </section>
      <section className="hf-card">
        <Row label="套餐金额" value={'¥' + total} />
        <Row label="优惠券" value="暂无可用优惠券" />
        <Row label="合计" value={<em>¥{total}</em>} />
      </section>
      <Hint>
        {shop.reservation ? '需提前预约' : '免预约'} · 未使用随时退 · 过期自动退
        <br />
        购买后 30 天内可用，多份套餐使用同一券码，一次核销。演示订单不会扣款。
      </Hint>
      <label>
        <input type="checkbox" checked={ok} onChange={e => check(e.target.checked)} /> 已阅读并同意
      </label>
      <button onClick={() => go('terms/' + id)}>《团购须知》和《退款规则》</button>
      <Bar main={['提交订单', submit]}>
        <Price value={total} />
        <small>共 {qty} 份</small>
      </Bar>
    </>
  );
}
function Payment() {
  const { order: o, go, move, page, args } = useFood(),
    [method, set] = useState(args.method || '微信支付'),
    [choices, show] = useState(false);
  const detail = () => go('order/' + o.id, {}, true),
    pay = () => move('待使用', { method }, 'success');
  const methods = (
    <section className="hf-card">
      {['微信支付', '支付宝', '银行卡'].map(m => (
        <label className="hf-row" key={m}>
          {m}
          <input type="radio" checked={method === m} onChange={() => set(m)} />
        </label>
      ))}
    </section>
  );
  if (page === 'pending')
    return (
      <>
        <Head>确认支付结果</Head>
        <div className="hf-center">
          <Clock />
          <h2>正在确认支付结果</h2>已收到模拟支付请求，请勿重复付款
        </div>
        <Info />
        <Row label="演示支付未完成" act={() => go('failed/' + o.id, { method }, true)} />
        <Bar alt={['查看订单', detail]} main={['刷新结果', pay]} />
      </>
    );
  if (page === 'failed')
    return (
      <>
        <Head>支付结果</Head>
        <div className="hf-center">
          <h2>支付未完成</h2>未扣款，订单已保留
        </div>
        <Info />
        <Title>重新选择支付方式</Title>
        {methods}
        <Bar alt={['查看订单', detail]} main={['重新支付', pay]} />
      </>
    );
  return (
    <>
      <Head>确认订单</Head>
      <Info />
      <Sheet title="收银台" close={detail}>
        <div className="hf-center">
          <Price value={amount(o)} />
          <p>演示支付，不会真实扣款</p>
        </div>
        {methods}
        <button onClick={() => show(!choices)}>演示其他支付结果</button>
        {choices && (
          <>
            <Row label="确认中" act={() => go('pending/' + o.id, { method }, true)} />
            <Row label="支付未完成" act={() => go('failed/' + o.id, { method }, true)} />
          </>
        )}
        <Bar main={[method + ' ¥' + amount(o), pay]} />
      </Sheet>
    </>
  );
}
function Ticket() {
  const { order: o, id, shop, go } = useFood(),
    [modal, set] = useState(false),
    [version, refresh] = useState(0);
  const scan = () => go('scan/' + o.id);
  return (
    <>
      <Head>到店出示</Head>
      <div className="hf-center">
        <h2>请让店员扫描下方券码</h2>核销前请核对店名、份数与套餐
      </div>
      <section className="hf-card hf-pass">
        <h2>
          {shop.name} · {shop.area}店
        </h2>
        <p>
          {shop.deal} × {o.qty}
        </p>
        <button className="hf-code" onClick={scan}>
          <i key={version} />
          {code(o)}
          <small>示意券码 · 点此模拟店员扫码</small>
        </button>
        <button
          className="hf-refresh"
          onClick={() => {
            refresh(version + 1);
            tell('已刷新券码状态');
          }}
        >
          刷新券码
        </button>
        <Row label="有效期至" value={stamp(expires(o))} />
      </section>
      <section className="hf-card">
        <Address id={id} />
      </section>
      <Hint>券码仅限本人到店使用。请勿转发或向陌生人提供。</Hint>
      <Row label="模拟商家核销" act={scan} />
      <Bar alt={['订单详情', () => go('order/' + o.id)]} main={['刷新核销状态', () => set(true)]} />
      {modal && (
        <Sheet title="未核销，券仍可用" close={() => set(false)}>
          <p>这张券还没有使用，请店员刷新后重新扫描。</p>
          <Address id={id} />
          <Bar alt={['联系客服', () => go('help/' + o.id)]} main={['模拟扫码', scan]} />
        </Sheet>
      )}
    </>
  );
}
function Service() {
  const { order: o, page, move, go, id, s, update } = useFood(),
    refund = page === 'refund',
    extra = page === 'supplement';
  const reasons = refund
    ? ['行程有变，暂时用不上', '买错套餐或门店', '门店无法接待', '其他原因']
    : ['核销有误', '实际套餐不符', '服务问题', '其他'];
  const [which, set] = useState(0),
    [text, type] = useState(''),
    [busy, setBusy] = useState(false),
    [pics, add] = useState([]),
    [confirm, show] = useState(false);
  function submit() {
    if (refund) return show(true);
    if (!text.trim()) return tell('请填写问题说明');
    const patch = { text: text.trim(), pics };
    if (extra) {
      update({ orders: s.orders.map(v => (v.id === o.id ? { ...v, extras: [patch, ...(v.extras || [])] } : v)) });
      return go('progress/' + o.id, {}, true);
    }
    move('售后中', { reason: reasons[which], issue: patch }, 'progress');
  }
  return (
    <>
      <Head>{refund ? '申请退款' : extra ? '补充材料' : '申请售后'}</Head>
      <Info />
      {!extra && (
        <>
          <Title>{refund ? '退款原因' : '遇到什么问题？'}</Title>
          <section className="hf-card">
            {reasons.map((name, i) => (
              <label key={name} className="hf-row">
                {name}
                <input type="radio" checked={which === i} onChange={() => set(i)} />
              </label>
            ))}
          </section>
        </>
      )}
      {refund ? (
        <Hint>
          提交后暂停使用全部 {o.qty} 份套餐。退款成功后券码失效，原路退回{o.method}。
        </Hint>
      ) : (
        <section className="hf-card">
          <textarea
            value={text}
            onChange={e => type(e.target.value)}
            placeholder={extra ? '补充说明' : '请描述遇到的问题'}
            maxLength={500}
          />
          <Upload busy={busy} setBusy={setBusy} pics={pics} change={add} />
          <Hint>请勿提交真实个人信息或敏感材料。</Hint>
        </section>
      )}
      <Bar main={[refund ? '提交申请' : extra ? '提交补充材料' : '提交售后申请', !busy && submit]}>
        {refund && <Price value={amount(o)} />}
      </Bar>
      {confirm && (
        <Sheet title="确认退掉这张券？" close={() => show(false)}>
          <Product id={id} qty={o.qty} />
          <Row label={'退回' + o.method} value={'¥' + amount(o)} />
          <Bar
            alt={['暂不退款', () => show(false)]}
            main={['确认退款', () => move('退款中', { reason: reasons[which] }, 'progress')]}
          />
        </Sheet>
      )}
    </>
  );
}
function Progress() {
  const { order: o, go, move } = useFood(),
    status = o.status,
    after = serviced.includes(status),
    done = status === '已退款' || status === '售后已解决';
  const detail = () => go('order/' + o.id),
    help = () => go('help/' + o.id);
  const title = {
    退款中: '退款处理中',
    退款异常: '原路退款未完成',
    过期退款中: '已过期，自动退款中',
    已退款: '¥' + amount(o) + ' 已原路退回',
    售后中: '平台正在核实',
    售后已解决: '售后已解决',
  }[status];
  return (
    <>
      <Head>{after ? '售后详情' : '退款详情'}</Head>
      <div className="hf-center">
        {done && <Check />}
        <h2>{title}</h2>
        {after ? '服务单 ' + o.id : '券码已停用'}
      </div>
      {!after && <Steps />}
      <Info />
      <section className="hf-card">
        <h2>处理记录</h2>
        <Row label={status} value={o.reason} />
        <Row label="申请已提交" value={stamp(o.requested)} />
        {[...(o.extras || []), o.issue].filter(Boolean).map(({ text, pics }, i) => (
          <div key={i}>
            <p>{text}</p>
            <div className="hf-pics">
              {pics.map((p, j) => (
                <Pic key={j} name={p} />
              ))}
            </div>
          </div>
        ))}
      </section>
      <Row label="联系平台客服" act={help} />
      {!done && <Hint>本机演示，刷新进度可模拟处理完成。{status === '退款异常' && '可联系客服核查退款渠道。'}</Hint>}
      {status === '退款中' && <Row label="演示退款异常" act={() => move('退款异常', {}, 'progress')} />}
      {done ? (
        <Bar alt={['查看订单', detail]} main={['回到首页', () => go('home')]} />
      ) : (
        <Bar
          alt={after ? ['补充材料', () => go('supplement/' + o.id)] : ['查看订单', detail]}
          main={['刷新进度', () => move(after ? '售后已解决' : '已退款', {}, 'progress')]}
        />
      )}
    </>
  );
}
function Review() {
  const { order: o, id, move } = useFood(),
    [ratings, set] = useState([5, 5, 5, 5]),
    [tags, pick] = useState([]),
    [text, type] = useState(''),
    [busy, setBusy] = useState(false),
    [pics, add] = useState([]),
    [anonymous, hide] = useState(false);
  const labels = ['口味好', '上菜快', '分量足', '服务好', '环境好'];
  function submit() {
    if (!text.trim() && !tags.length) return tell('请写下感受或选一个标签');
    move(
      '已完成',
      {
        review: {
          score: ratings[0],
          ratings,
          pics,
          anonymous,
          text: [tags.map(i => labels[i]).join(' · '), text.trim()].filter(Boolean).join(' '),
        },
      },
      'thanks',
    );
  }
  const stars = i => <Stars score={ratings[i]} change={k => set(ratings.map((x, j) => (i === j ? k : x)))} />;
  return (
    <>
      <Head>评价订单</Head>
      <section className="hf-card">
        <Product id={id} qty={o.qty} />
        <div className="hf-center">
          <h2>这次用餐怎么样？</h2>
          {stars(0)}
        </div>
        {['口味', '环境', '服务'].map((name, i) => (
          <Row key={name} label={name} value={stars(i + 1)} />
        ))}
      </section>
      <section className="hf-card">
        <Tabs chips items={labels} value={tags} change={i => pick(toggle(tags, i))} />
        <textarea placeholder="说说这次用餐体验…" value={text} onChange={e => type(e.target.value)} maxLength={500} />
        <Upload busy={busy} setBusy={setBusy} pics={pics} change={add} />
        <label>
          <input type="checkbox" checked={anonymous} onChange={() => hide(!anonymous)} /> 匿名评价
        </label>
      </section>
      <Bar main={['提交评价', !busy && submit]} />
    </>
  );
}
export default function Orders() {
  const { order: o, id, page, now, go, move } = useFood(),
    [cancel, show] = useState(false);
  if (page === 'checkout') return <Checkout />;
  if (!o)
    return (
      <>
        <Head>未找到订单</Head>
        <Bar main={['我的订单', () => go('orders')]} />
      </>
    );
  const status = o.status,
    pay = status === '待付款',
    valid = status === '待使用',
    rate = status === '待评价',
    service = refundable.includes(status) || serviced.includes(status) || status === '已退款';
  if (pay && ['pay', 'pending', 'failed'].includes(page)) return <Payment />;
  if (valid && page === 'ticket') return <Ticket />;
  if ((page === 'refund' && valid) || (rate && page === 'after') || (page === 'supplement' && status === '售后中'))
    return <Service />;
  if (page === 'progress' && service) return <Progress />;
  if (rate && page === 'review') return <Review />;
  const visit = path => () => go(path + '/' + o.id),
    again = () => go('checkout/' + id);
  if ((page === 'success' && valid) || (page === 'thanks' && o.review) || (page === 'redeemed' && rate))
    return (
      <>
        <Head>{page === 'success' ? '支付结果' : rate ? '到店核销' : '评价结果'}</Head>
        <div className="hf-center">
          <Check />
          <h2>{valid ? '支付成功' : rate ? '已核销，祝用餐愉快' : '评价已提交'}</h2>
          {valid ? '¥' + amount(o) + ' ' + o.method : rate ? '本次核销 ' + o.qty + ' 份' : '已保存到「我的评价」'}
        </div>
        <Info />
        <Steps />
        <section className="hf-card">
          {valid ? <Address id={id} /> : rate ? <h2>这顿饭合口味吗？</h2> : <p>{o.review.text}</p>}
        </section>
        <Bar
          alt={o.review ? ['查看评价', () => go('my-reviews')] : ['订单详情', visit('order')]}
          main={
            valid
              ? ['查看团购券', visit('ticket')]
              : rate
                ? ['去评价', visit('review')]
                : ['写探店手记', () => go('write', { shop: id })]
          }
        />
      </>
    );
  return (
    <>
      <Head>订单详情</Head>
      <div className="hf-between">
        <h2>{pay ? '等待付款' : valid ? '待到店使用' : rate ? '用餐完成，等你点评' : '订单' + status}</h2>
        <Pic name={used.includes(status) ? 'cup' : 'ticket'} cls="hf-icon" />
      </div>
      {pay && <p>请在 {new Date(deadline(o) - now).toISOString().slice(14, 19)} 内付款，超时自动关闭</p>}
      {valid && (
        <section className="hf-card hf-pass">
          <Product id={id} qty={o.qty} />
          <Row label="有效期至" value={stamp(expires(o))} />
          <button className="hf-btn" onClick={visit('ticket')}>
            <Scan /> 到店出示券码
          </button>
        </section>
      )}
      {(valid || pay) && (
        <section className="hf-card">
          <Address id={id} />
        </section>
      )}
      {(rate || o.review) && <Steps />}
      {o.review && (
        <section className="hf-card">
          <Row label="我的评价" act={() => go('my-reviews')} value={<Stars score={o.review.score} />} />
          <p>{o.review.text}</p>
        </section>
      )}
      <Info />
      {service && <Row label="退款 / 售后记录" value={status} act={visit('progress')} />}
      <Row label="在线客服" act={visit('help')} />
      {!o.paid && !pay && (
        <>
          <Title>其他好团</Title>
          <Grid ids={['fen', 'he']} />
        </>
      )}
      <Bar
        alt={
          pay
            ? ['取消订单', () => show(true)]
            : valid
              ? ['申请退款', visit('refund')]
              : rate
                ? ['申请售后', visit('after')]
                : service
                  ? ['查看进度', visit('progress')]
                  : ['查看门店', () => go('shop/' + id)]
        }
        main={
          pay
            ? ['支付 ¥' + amount(o), visit('pay')]
            : valid
              ? ['去使用', visit('ticket')]
              : rate
                ? ['去评价', visit('review')]
                : ['再来一单', again]
        }
      />
      {cancel && (
        <Sheet title="确认取消订单？" close={() => show(false)}>
          <p>取消后，套餐名额会释放，重新下单以当前库存为准。</p>
          <Bar alt={['确认取消', () => move('已取消')]} main={['继续支付', visit('pay')]} />
        </Sheet>
      )}
    </>
  );
}
