import AppImage from '../../shared/components/AppImage';
import { useEffect, useState } from 'react';
import P from 'prop-types';
import QRCode from 'qrcode';
import {
  User,
  Clock,
  MapPin,
  WechatLogo,
  CreditCard,
  Wallet,
  Star,
  CheckCircle,
  SpeakerHigh,
  MagnifyingGlass,
  Camera,
} from '@phosphor-icons/react';
import { useFood, pic, say, speak } from './context';
import { Bill, Meal, SearchField, Row, Options, Note, Top, Steps, Switch, Banner } from './UI';
import {
  outside,
  payments,
  methods,
  stores,
  uid,
  schedule,
  quote,
  statuses,
  active,
  returned,
  orderKey,
  discount,
  empty,
} from './model';
import { DateSheet, Contact } from './Menu';
const preferences = ['少油少盐', '不放辣', '米饭少装', '不放葱'];
function NoteEdit() {
  const { d, close, edit } = useFood(),
    [text, set] = useState(d.note);
  return (
    <>
      <Options grid list={preferences} value={preferences.indexOf(text)} change={(i) => set(preferences[i])} />
      <textarea maxLength={100} placeholder="其他口味要求" value={text} onChange={(e) => set(e.target.value)} />
      <Note warm>备注仅作参考，特殊需求请提前联系食堂。</Note>
      <button
        className="primary"
        onClick={() => {
          edit({ note: text.trim() });
          close();
        }}
      >
        保存备注
      </button>
    </>
  );
}
function Payment({ order }) {
  const { s, save, go, open, close } = useFood();
  const [method, pick] = useState(Math.max(0, payments.indexOf(order.payment)));
  const latest = quote(s, order);
  function pay() {
    if (method === 2 && latest.total > s.balance) return say('余额不足，请选择其他支付方式');
    const current = {
      ...order,
      discount: latest.discount,
      total: latest.total,
      status: '已付款',
      payment: payments[method],
    };
    if (!s.orders.some((a) => a.id === order.id && a.status === '待支付')) return say('订单状态已变更');
    save({
      orders: s.orders.map((a) => (a.id === order.id ? current : a)),
      balance: s.balance - (method === 2 ? current.total : 0),
    });
    go('paid/' + order.id, {}, true);
  }
  return (
    <>
      <div className="centered">
        <small>
          {stores[order.store][0]} · {methods[order.mode]}
        </small>
        <h1 className="red">¥{latest.total}.00</h1>
        <small>{latest.discount ? '已减免 ' + latest.discount + ' 元 · ' : ''}模拟支付，不会实际扣款</small>
      </div>
      <Options
        list={[WechatLogo, CreditCard, Wallet].map((Icon, i) => (
          <span key={payments[i]} className="line pay-method">
            <Icon weight="duotone" size={23} />
            {payments[i]}
            {i === 2 && ' ¥' + s.balance + '.00'}
          </span>
        ))}
        value={method}
        change={pick}
      />
      <button className="primary" onClick={pay}>
        确认支付 ¥{latest.total}.00
      </button>
      <button
        className="plain"
        onClick={() =>
          open(
            '付款没有完成',
            <>
              <p>本次支付已取消，未扣款。可在订单中继续支付。</p>
              <button className="primary" onClick={() => open('选择支付方式', <Payment order={order} />)}>
                重新支付
              </button>
              <button className="xf-outline" onClick={close}>
                稍后支付
              </button>
            </>,
            true,
          )
        }
      >
        稍后支付
      </button>
    </>
  );
}
Payment.propTypes = { order: P.object };
function People() {
  const { s, d, edit, open, close } = useFood(),
    [i, pick] = useState(d.person);
  const p = s.people[i],
    cut = discount(s, { ...d, person: i });
  function confirm() {
    edit({ person: i, address: p.address ?? d.address });
    close();
  }
  return (
    <>
      <Options list={s.people.map((a) => a.name + ' · ' + a.relation)} value={i} change={pick} />
      <Note>{cut ? '本单可减 ¥' + cut : '本餐次暂无可用补贴'}</Note>
      <button
        className="primary"
        onClick={() => {
          if (!cut && p.stage === '已通过')
            open(
              '本餐次补贴不可用',
              <>
                <p>该用餐人本餐次已使用优惠，不能重复抵扣。</p>
                <button className="primary" onClick={confirm}>
                  按原价继续
                </button>
                <button className="xf-outline" onClick={() => open('选择用餐人', <People />)}>
                  更换用餐人
                </button>
              </>,
            );
          else confirm();
        }}
      >
        确认用餐人
      </button>
    </>
  );
}
export function Checkout() {
  const { d, s, save, go, open, edit } = useFood(),
    order = quote(s, d),
    addr = order.addr;
  function submit() {
    if (d.mode === 2 && outside(d.store, addr)) {
      open(
        '暂时送不到这里',
        <>
          <Banner art="rider" tag="超出配送范围">
            请调整配送方式
          </Banner>
          <p>该地址不在当前食堂的配送范围内。</p>
          <button
            className="primary"
            onClick={() => {
              edit({ store: 1 });
              go('checkout', {}, true);
            }}
          >
            切换至邻里中心店
          </button>
          <button className="xf-outline" onClick={() => go('addresses', { pick: true })}>
            更换地址
          </button>
        </>,
        true,
      );
      return;
    }
    const id = uid();
    const next = {
      ...order,
      id,
      status: '待支付',
      code: 'ABC'[d.mode] + String(s.orders.length + 33).padStart(3, '0'),
    };
    save({ orders: [next, ...s.orders] });
    go('order/' + id, { pay: true, placed: true }, true);
  }
  return (
    <>
      <Top>确认订单</Top>
      <section className="xf-card xf-fulfillment">
        <Row
          icon={MapPin}
          label={
            <strong>{d.mode === 2 ? addr.place + ' ' + addr.door : ['到店堂食', '到店自提'][d.mode]}</strong>
          }
          onClick={() =>
            d.mode === 2
              ? go('addresses', { pick: true })
              : open(
                  '用餐方式',
                  <Options
                    list={methods}
                    value={d.mode}
                    change={(i) => {
                      edit({ mode: i, slot: i ? 2 : 3 });
                      go('checkout', {}, true);
                    }}
                  />,
                )
          }
        >
          <em>{methods[d.mode]}</em>
        </Row>
        <small>{d.mode === 2 ? addr.name + ' ' + addr.phone : stores[d.store][1]}</small>
        <Row
          icon={Clock}
          label={['就餐时间', '自提时间', '送达时间'][d.mode]}
          onClick={() => open('预约' + ['就餐', '自提', '送达'][d.mode] + '时间', <DateSheet time />)}
        >
          {schedule(d)}
        </Row>
        <Row icon={User} label="用餐人" onClick={() => open('选择用餐人', <People />)}>
          {order.recipient}
        </Row>
      </section>
      <Bill order={order}>
        <Row label="助老补贴" onClick={() => open('选择用餐人', <People />)}>
          <span className="green">{order.discount ? '已享优惠' : '查看资格'}</span>
        </Row>
      </Bill>
      <section className="xf-card">
        <Row label="餐具份数">{d.qty} 份</Row>
        <Row label="订单备注" onClick={() => open('订单备注', <NoteEdit />)}>
          {d.note || '口味偏好'}
        </Row>
      </section>
      <footer>
        <b>
          合计 <span className="price">¥{order.total}</span>
        </b>
        <button className="primary" onClick={submit}>
          {s.care ? '确认支付' : '提交订单'}
        </button>
      </footer>
    </>
  );
}
export function Orders() {
  const { s, params, go, open } = useFood(),
    [filter, set] = useState(params.filter || '全部'),
    [q, search] = useState(''),
    [show, toggle] = useState(false);
  const rows = s.orders.filter(
    (a) =>
      (filter === '全部' ||
        (filter === '待评价' && a.status === '已完成' && !a.review) ||
        orderKey(a) === filter) &&
      [a.id, a.recipient, stores[a.store][0], methods[a.mode], a.status].join(' ').includes(q.trim()),
  );
  return (
    <>
      <Top
        right={
          <button
            aria-label="搜索"
            onClick={() => {
              toggle(!show);
              search('');
            }}
          >
            <MagnifyingGlass size={20} />
          </button>
        }
      >
        我的订单
      </Top>
      {show && <SearchField placeholder="搜索食堂、订单号或用餐人" value={q} change={search} />}
      <div className="tabs">
        {['全部', '待支付', '进行中', '已完成', '待评价', '售后'].map((t) => (
          <button key={t} aria-pressed={filter === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {rows.map((a) => (
        <section className="xf-card xf-order" key={a.id}>
          <button className="full" onClick={() => go('order/' + a.id)}>
            <div className="spread">
              <strong>
                <em>{methods[a.mode]}</em> {stores[a.store][0]}
              </strong>
              <b className={['已完成', '已退款', '已解决'].includes(a.status) ? 'muted' : 'red'}>{a.status}</b>
            </div>
            <Meal order={a} />
            <div className="spread">
              <small>
                <Clock size={15} /> {schedule(a)}
              </small>
              <strong>¥{a.total}</strong>
            </div>
          </button>
          <div className="actions">
            <button className="xf-outline" onClick={() => go('order/' + a.id)}>
              订单详情
            </button>
            <button
              className="mini"
              onClick={() => {
                if (a.status === '已完成' || a.status === '已退款' || a.status === '已解决')
                  open('再来一单', <Again order={a} />);
                else go('order/' + a.id, { pay: a.status === '待支付' });
              }}
            >
              {a.status === '待支付'
                ? '继续支付'
                : active(a) || ['售后中', '退款中'].includes(a.status)
                  ? '查看进度'
                  : '再来一单'}
            </button>
          </div>
        </section>
      ))}
      {!rows.length && <Note>暂无相关订单</Note>}
    </>
  );
}
function Again({ order }) {
  const { edit, go } = useFood();
  return (
    <>
      <Meal order={order} />
      <p>{schedule(order)}</p>
      <Note>将按当前菜单重新核算金额与补贴。</Note>
      <button
        className="primary"
        onClick={() => {
          edit(Object.fromEntries(Object.keys(empty).map((k) => [k, order[k]])));
          go('cart');
        }}
      >
        加入餐盘，去确认
      </button>
    </>
  );
}
Again.propTypes = { order: P.object };
function Cancel() {
  const { o, close, update } = useFood(),
    [v, select] = useState(0);
  return (
    <>
      <p>取消后将释放本单补贴，已付款项原路退回。</p>
      <Options list={['计划有变', '送达时间不合适', '需要修改餐品', '其他原因']} value={v} change={select} />
      <Row label="预计退款">
        <b className="red">¥{o.status === '待支付' ? 0 : o.total}</b>
      </Row>
      <div className="line">
        <button className="xf-outline" onClick={close}>
          保留订单
        </button>
        <button
          className="primary"
          onClick={() => {
            update({ ...o, status: o.status === '待支付' ? '已取消' : '退款中', reason: v });
            close();
          }}
        >
          确认取消
        </button>
      </div>
    </>
  );
}
function Pass({ order }) {
  const [code, set] = useState('');
  useEffect(() => {
    QRCode.toDataURL('demo:meal:' + order.id + ':' + order.code, { margin: 1, width: 320 })
      .then(set)
      .catch(() => say('取餐码生成失败'));
  }, [order.id, order.code]);
  return code && <AppImage className="qr" src={code} alt="模拟取餐二维码" />;
}
Pass.propTypes = { order: P.object };
export function ReceiptPage() {
  const { s, o, go, params, open, close, view, update, info, edit } = useFood();
  const pending = o.status === '待支付',
    delivery = o.mode === 2,
    ready = ['待自提', '待取餐'].includes(o.status),
    done = o.status === '已完成',
    care = s.care;
  const [detail, toggle] = useState(false);
  const art = delivery ? 'rider' : o.mode ? 'box' : 'meal';
  const store = stores[o.store][0],
    track = statuses[o.mode],
    index = track.indexOf(o.status);
  const [payNow, setPay] = useState(pending && params.pay);
  useEffect(() => {
    if (payNow) {
      setPay(false);
      // Clear only after entering the receipt, so the empty-cart guard cannot intercept checkout.
      if (params.placed && s.draft.items[0]) edit({ ...empty, store: o.store, mode: o.mode, items: [null] });
      open(care ? '请核对付款金额' : '选择支付方式', <Payment order={o} />, care);
    }
  }, [payNow, care, open, o, edit, params.placed, s.draft.items]);
  if (view === 'paid' && !pending)
    return (
      <>
        <Top>支付结果</Top>
        <div className="centered">
          <AppImage className="illustration" src={pic(art)} alt="" />
          <h2>
            <CheckCircle weight="fill" className="red" /> 支付成功
          </h2>
          <h1 className="red">¥{o.total}.00</h1>
          <small>{store}</small>
        </div>
        <section className="xf-card">
          <Row label="用餐方式">{methods[o.mode]}</Row>
          <Row label="预约时间">{schedule(o)}</Row>
          <Row label={delivery ? '收餐地址' : '取餐号'}>
            <b className="red">{delivery ? o.addr.place + ' ' + o.addr.door : o.code}</b>
          </Row>
        </section>
        <Note>订单已保存，仅供模拟体验。</Note>
        <footer>
          <button className="xf-outline" onClick={() => go('', {}, true)}>
            回到首页
          </button>
          <button className="primary" onClick={() => go('order/' + o.id, {}, true)}>
            {['查看叫号', '查看自提订单', '跟踪订单'][o.mode]}
          </button>
        </footer>
      </>
    );
  if (returned(o)) {
    const refund = ['退款中', '已退款'].includes(o.status),
      finished = ['已退款', '已解决'].includes(o.status);
    return (
      <>
        <Top>{refund ? '退款详情' : '售后详情'}</Top>
        <Banner tag={methods[o.mode] + ' · ' + store} art={art}>
          {o.status}
        </Banner>
        <Steps
          steps={refund ? ['已提交', '退款中', '已到账'] : ['已提交', '处理中', '已解决']}
          index={finished ? 2 : 1}
        />
        <section className="xf-card">
          <h3>处理记录</h3>
          <Row label={refund ? '实付待退金额' : '问题类型'}>{refund ? '¥' + o.total : o.issue}</Row>
          {o.description && <p>{o.description}</p>}
          {o.discount > 0 && (
            <Row label="助老优惠">
              {refund ? (finished ? '已退回' : '待退回') : '已使用'} ¥{o.discount}
            </Row>
          )}
          <Row label="订单号">{o.id}</Row>
          <Row label="处理方式">{refund ? o.payment + '原路退回' : finished ? '食堂已补送' : '食堂核实中'}</Row>
        </section>
        <Note>本机模拟处理结果，不涉及真实款项。</Note>
        <footer>
          <button className="xf-outline" onClick={() => open('电话订餐', <Contact store={o.store} />)}>
            联系食堂
          </button>
          <button
            className="primary"
            onClick={() => {
              if (finished) go('orders', {}, true);
              else
                update(
                  { ...o, status: refund ? '已退款' : '已解决' },
                  { balance: s.balance + (refund && o.payment === payments[2] ? o.total : 0) },
                );
            }}
          >
            {finished ? '完成' : '刷新进度'}
          </button>
        </footer>
      </>
    );
  }
  const status = pending
    ? '请尽快付款'
    : done
      ? '用餐愉快'
      : ready
        ? '餐已备好，请取餐'
        : o.status === '已送达'
          ? '餐品已送达'
          : o.status;
  function advance() {
    if (o.status === '已送达')
      open(
        '已收到餐品吗？',
        <>
          <Meal order={o} />
          <button
            className="primary"
            onClick={() => {
              update({ ...o, status: '已完成' });
              close();
            }}
          >
            我已收到
          </button>
          <button className="xf-outline" onClick={() => go('after/' + o.id)}>
            还没收到
          </button>
        </>,
        true,
      );
    else if (active(o)) update({ ...o, status: track[index + 1] });
  }
  const bigPass = care && ready;
  return (
    <>
      <Top>{bigPass ? '取餐提醒' : done ? '订单完成' : delivery && active(o) ? '配送进度' : '订单详情'}</Top>
      {!bigPass && (
        <Banner
          art={!index || o.status === '备餐中' ? 'chef' : art}
          tag={methods[o.mode] + ' · ' + store}
          sub={schedule(o)}
        >
          {status}
        </Banner>
      )}
      {active(o) && !bigPass && <Steps steps={track} index={index} />}
      {active(o) && !delivery && (
        <section className={'xf-card pass' + (care ? ' big' : '')}>
          <div>
            <strong>{bigPass ? '餐已备好，请取餐' : o.mode ? '自提取餐码' : '堂食叫号'}</strong>
            <h1>{o.code}</h1>
            {o.mode ? '2 号自提窗口' : '1 号窗口'}
          </div>
          {ready && <Pass order={o} />}
          <small>
            {bigPass
              ? store + ' · 模拟取餐码'
              : ready
                ? '请到窗口出示模拟取餐码'
                : '前面还有 3 份 · 预计 6 分钟'}
          </small>
        </section>
      )}
      {active(o) && delivery && (
        <>
          <section className="xf-card">
            <strong>
              {o.addr.place} {o.addr.door}
            </strong>
            <small>
              {o.addr.name} {o.addr.phone}
            </small>
            <Row label="送餐员" onClick={() => info('联系送餐员', '配送为本机演示，暂无真实送餐员。')}>
              陈师傅
            </Row>
          </section>
          <section className="xf-card">
            <h3>配送动态</h3>
            <ol className="xf-timeline">
              {track
                .slice(0, index + 1)
                .reverse()
                .map((t, i) => (
                  <li key={t} aria-current={i === 0 ? 'step' : undefined}>
                    {t}
                  </li>
                ))}
            </ol>
          </section>
        </>
      )}
      {care && s.audio && active(o) && (
        <button
          className="xf-outline"
          onClick={() => speak(status + (delivery ? schedule(o) : o.code.split('').join('，')), s.speed)}
        >
          <SpeakerHigh />
          {bigPass ? '朗读取餐号' : delivery ? '朗读配送进度' : '朗读取餐进度'}
        </button>
      )}
      {active(o) && (
        <section className="xf-card">
          <Row label={store} onClick={() => toggle(!detail)}>
            {detail ? '收起' : '订单详情'}
          </Row>
          <Switch label="取餐提醒" checked={o.remind !== false} change={(remind) => update({ ...o, remind })} />
        </section>
      )}
      {(!active(o) || detail) && (
        <>
          <Bill order={o} />
          <section className="xf-card">
            <Row label="订单号">{o.id}</Row>
            <Row label="用餐人">{o.recipient}</Row>
            <Row label="预约时间">{schedule(o)}</Row>
            {delivery && (
              <Row label="收餐地址">
                {o.addr.place} {o.addr.door}
              </Row>
            )}
            {o.note && <Row label="备注">{o.note}</Row>}
            {!pending && <Row label="支付方式">{o.payment}</Row>}
          </section>
        </>
      )}
      {((index >= 0 && index <= 1) || pending) && (
        <button className="plain" onClick={() => open('取消订单', <Cancel />)}>
          取消订单
        </button>
      )}
      {done && (
        <button className="plain" onClick={() => go('after/' + o.id)}>
          申请售后
        </button>
      )}
      <footer>
        {done || o.status === '已取消' ? (
          <>
            <button className="xf-outline" onClick={() => open('再来一单', <Again order={o} />)}>
              再来一单
            </button>
            <button
              className="primary"
              onClick={() => go(done ? (o.review ? 'rated/' : 'review/') + o.id : 'orders')}
            >
              {done ? (o.review ? '查看评价' : '评价本次用餐') : '我的订单'}
            </button>
          </>
        ) : (
          <>
            <button className="xf-outline" onClick={() => open('电话订餐', <Contact store={o.store} />)}>
              联系食堂
            </button>
            <button className="primary" onClick={pending ? () => setPay(true) : advance}>
              {pending
                ? '继续支付 ¥' + o.total
                : ready
                  ? '确认已取餐'
                  : o.status === '已送达'
                    ? '确认收餐'
                    : '刷新进度'}
            </button>
          </>
        )}
      </footer>
    </>
  );
}
function Preview({ file }) {
  const [src, set] = useState('');
  useEffect(() => {
    const url = URL.createObjectURL(file);
    set(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return src ? <AppImage src={src} alt="附件预览" /> : null;
}
Preview.propTypes = { file: P.object.isRequired };
export function Feedback() {
  const { view, o, go, update } = useFood(),
    after = view === 'after';
  const [scores, rate] = useState([5, 5, 5]),
    [text, type] = useState(''),
    [anon, toggle] = useState(true),
    [reason, pick] = useState(0),
    [photos, set] = useState([]);
  const issues = ['餐品错漏', '餐品质量', '未收到餐', '其他问题'];
  if (!after && o.review)
    return (
      <>
        <Top>评价结果</Top>
        <div className="centered">
          <AppImage className="illustration" src={pic('chef')} alt="" />
          <h2>谢谢你的评价</h2>
          <p>你的反馈让这顿饭更美好</p>
        </div>
        <section className="xf-card">
          <Meal order={o} />
          <p className="stars">{'★'.repeat(o.review?.scores[0] || 0)}</p>
          {o.review?.text}
        </section>
        <footer>
          <button className="primary" onClick={() => go('orders')}>
            查看我的订单
          </button>
        </footer>
      </>
    );
  if (!['已完成', '已送达'].includes(o.status))
    return (
      <>
        <Top>订单状态已更新</Top>
        <button className="primary" onClick={() => go('order/' + o.id)}>
          查看订单
        </button>
      </>
    );
  return (
    <>
      <Top>{after ? '申请售后' : '评价订单'}</Top>
      <section className="xf-card">
        <Meal order={o} />
      </section>
      <section className="xf-card">
        {after ? (
          <>
            <h3>遇到了什么问题？</h3>
            <Options grid list={issues} value={reason} change={pick} />
          </>
        ) : (
          <>
            {['餐品口味', '份量搭配', '服务体验'].map((l, i) => (
              <Row key={l} label={l}>
                <span className="stars">
                  {[0, 1, 2, 3, 4].map((j) => (
                    <button
                      aria-pressed={scores[i] === j + 1}
                      aria-label={l + (j + 1) + '星'}
                      key={j}
                      onClick={() => rate(scores.map((v, k) => (k === i ? j + 1 : v)))}
                    >
                      <Star size={21} weight={scores[i] > j ? 'fill' : 'regular'} />
                    </button>
                  ))}
                </span>
              </Row>
            ))}
            <Options
              grid
              list={['味道好', '份量足', '包装好', '准时送达']}
              change={(i) =>
                type(
                  [text, ['味道好', '份量足', '包装好', '准时送达'][i]]
                    .filter(Boolean)
                    .join('，')
                    .slice(0, 200),
                )
              }
            />
          </>
        )}
        <textarea
          maxLength={200}
          placeholder={after ? '请描述遇到的问题' : '分享用餐感受'}
          value={text}
          onChange={(e) => type(e.target.value)}
        />
        <label className="xf-upload">
          <Camera size={21} /> 添加图片（仅本次预览）
          <input
            hidden
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files);
              e.target.value = '';
              if (files.length > 3 || files.some((f) => f.size > 3000000 || !f.type.startsWith('image/')))
                return say('最多 3 张图片，每张不超过 3MB');
              set(files);
            }}
          />
        </label>
        {photos.map((f) => (
          <p className="line" key={f.name + f.lastModified}>
            <Preview file={f} />
            {f.name}{' '}
            <button className="red" onClick={() => set(photos.filter((x) => x !== f))}>
              移除
            </button>
          </p>
        ))}
        {!after && <Switch label="匿名评价" checked={anon} change={toggle} />}
      </section>
      <footer>
        <button
          className="primary"
          onClick={() => {
            if (after && !text.trim()) return say('请填写问题描述');
            update(
              after
                ? { ...o, issue: issues[reason], description: text, status: '售后中' }
                : { ...o, review: { scores, text, anon } },
            );
            go((after ? 'order/' : 'rated/') + o.id, {}, true);
          }}
        >
          {after ? '提交申请' : '提交评价'}
        </button>
      </footer>
    </>
  );
}
