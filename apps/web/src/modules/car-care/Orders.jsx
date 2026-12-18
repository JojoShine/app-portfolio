import AppImage from '../../shared/components/AppImage';
import { useEffect, useState, useRef } from 'react';
import { MagnifyingGlass, Star, NavigationArrow, WechatLogo, Wallet, CreditCard } from '@phosphor-icons/react';
import { useAuto, pic, say } from './context';
import {
  when,
  minutes,
  stores,
  kinds,
  itemOf,
  total,
  charges,
  payTypes,
  addition,
  conflict,
  createOrder,
  positions,
  installing,
  destination,
} from './model';
import {
  Top,
  Row,
  Note,
  Bar,
  Product,
  Thumb,
  Choices,
  Steps,
  Code,
  Hero,
  Banner,
  Contact,
  Switch,
  Upload,
  Search,
} from './UI';
import { Shop, Waits } from './Discover';
const workStages = ['核对车辆', '开始施工', '待验收', '交车'];
const tabs = ['全部', '待支付', '待到店', '服务中', '售后'];
const after = (o) => ['退款中', '已退款', '售后中', '已返工'].includes(o.status);
const complete = (o) => ['已完成', '已返工'].includes(o.status);
function List() {
  const { s, params, go } = useAuto(),
    [q, type] = useState(''),
    [filter, set] = useState(params.filter || 0),
    [show, search] = useState(false);
  const rows = s.orders.filter(
    (o) =>
      (!filter ||
        [
          true,
          o.status === '待支付',
          o.status === '待到店' || o.status === '排队中',
          o.status === '服务中' || o.status === '待取车',
          after(o),
        ][filter]) &&
      (stores[o.shop].name + o.id + itemOf(o).name + o.car.plate).includes(q.trim()),
  );
  return (
    <>
      <Top
        right={
          <button
            aria-label="搜索"
            onClick={() => {
              search(!show);
              type('');
            }}
          >
            <MagnifyingGlass size={22} />
          </button>
        }
      >
        我的订单
      </Top>
      {show && <Search value={q} change={type} hint="搜索订单号、服务或车牌" />}
      <Choices mode="tabs wide" list={tabs} value={filter} change={set} />
      {rows.map((o) => (
        <section key={o.id} className="order-summary">
          <div className="between">
            <strong>{stores[o.shop].name}</strong>
            <b
              className={
                (complete(o) && o.review) || ['已退款', '已退出', '已取消'].includes(o.status)
                  ? 'muted'
                  : 'teal'
              }
            >
              {complete(o) && !o.review ? '待评价' : o.status}
            </b>
          </div>
          <Product compact data={o} onClick={() => go('order', o.id)} />
          <div className="order-buttons">
            <button className="ac-outline" onClick={() => go('order', o.id)}>
              详情
            </button>
            <button
              className="ac-outline"
              onClick={() => go(complete(o) && !o.review ? 'review' : destination(o), o.id)}
            >
              {complete(o)
                ? o.review
                  ? '服务记录'
                  : '去评价'
                : {
                    排队中: '排队号',
                    待支付: '继续付款',
                    待到店: '核销码',
                    服务中: '查看进度',
                    待取车: '取车凭证',
                  }[o.status] || '查看结果'}
            </button>
          </div>
        </section>
      ))}
      {!rows.length && <Note>暂无相关订单</Note>}
      <Row label="历史订单" onClick={() => go('history')}>
        按车辆筛选
      </Row>
    </>
  );
}
function Payment() {
  const { o, s, go, update, open, close } = useAuto(),
    [method, pick] = useState(0);
  function pay() {
    const reason = conflict(s.orders, o);
    if (o.queue && (o.until <= Date.now() || reason))
      return open(
        '无法继续支付',
        <>
          <Note warn>{reason || '付款已超时，请取消后重新取号'}</Note>
          <button className="cta" onClick={close}>
            返回订单
          </button>
        </>,
        true,
      );
    if (o.until <= Date.now() || reason)
      return open(
        '预约时间需更新',
        <>
          <p>时段已释放，请先重新选择预约时间。</p>
          <button className="cta" onClick={() => go('slots', o.id)}>
            重选时间
          </button>
        </>,
        true,
      );
    update({ ...o, paid: true, payment: method, status: o.queue ? '服务中' : '待到店', step: 0 });
    go(o.queue ? 'signed' : 'booked', o.id, {}, true);
  }
  return (
    <>
      <div className="pay-sum">
        {stores[o.shop].name} · {itemOf(o).name}
        <h1>¥{total(o)}.00</h1>
        <small>请在倒计时结束前完成付款</small>
      </div>
      <Choices
        mode="radios"
        list={[WechatLogo, Wallet, CreditCard].map((Icon, i) => (
          <span key={i}>
            <Icon size={23} className="payment-icon" weight="fill" /> {payTypes[i]}
          </span>
        ))}
        value={method}
        change={pick}
      />
      <Note>本次仅模拟支付，不会真实扣款。</Note>
      <button className="cta" onClick={pay}>
        支付 ¥{total(o)}.00
      </button>
      <button
        className="plain"
        onClick={() =>
          open(
            '支付未完成',
            <>
              <p>订单仍待付款，可重新选择支付方式。</p>
              <Row label="应付金额">¥{total(o)}</Row>
              <button className="cta" onClick={pay}>
                重新支付
              </button>
              <button className="plain" onClick={close}>
                稍后支付
              </button>
            </>,
            true,
          )
        }
      >
        模拟支付失败
      </button>
    </>
  );
}
function Cancel() {
  const { o, update, go, close } = useAuto(),
    [reason, set] = useState(0);
  const reasons = ['行程有变', '选错门店或项目', '需要更换车辆', '其他原因'];
  return (
    <>
      <p>确认后释放本次预约时段。{o.paid ? '已付款项将模拟原路退回。' : '不会产生费用。'}</p>
      <Choices mode="radios" list={reasons} value={reason} change={set} />
      <Row label="预计退款金额">
        <b className="money">¥{o.paid ? total(o) : 0}</b>
      </Row>
      <div className="actions">
        <button className="ac-outline" onClick={close}>
          保留预约
        </button>
        <button
          className="cta"
          onClick={() => {
            update({ ...o, status: o.paid ? '退款中' : '已取消', cancel: reasons[reason] });
            go(o.paid ? 'refund' : 'order', o.id, {}, true);
          }}
        >
          确认取消
        </button>
      </div>
    </>
  );
}
function Countdown() {
  const { o } = useAuto(),
    [now, set] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const sec = Math.ceil((o.until - now) / 1000);
  return sec > 0 ? '还剩 ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') : '时段已释放';
}
function Reservation() {
  const { o, view, go, open, update, params, rebook } = useAuto(),
    a = stores[o.shop],
    pending = o.status === '待支付',
    booked = o.status === '待到店';
  function pay() {
    open('确认支付', <Payment />);
  }
  const auto = useRef(params.auto);
  useEffect(() => {
    if (auto.current && pending) {
      auto.current = false;
      open('确认支付', <Payment />);
    }
  }, [open, pending]);
  const cancel = () => open('取消本次预约', <Cancel />);
  if (view === 'changed' && (pending || booked))
    return (
      <>
        <Top>改约成功</Top>
        <Banner title={'已改到 ' + when(o)} tag={a.name} sub={o.car.plate} />
        <section>
          <Row label="原预约时间">{o.before}</Row>
          <Row label="新预约时间">{when(o)}</Row>
          <Row label="费用变化">无新增费用</Row>
        </section>
        <Bar action={booked ? '查看核销码' : '继续付款'} run={() => go(destination(o), o.id)} />
      </>
    );
  if (view === 'booked' && booked)
    return (
      <>
        <Top>预约成功</Top>
        <Banner tag={'支付成功 · ' + kinds[o.kind]} title="预约已确认" sub={when(o)} />
        <section className="ticket">
          <div className="between">
            <h3>到店核销码</h3>
            <em>待到店</em>
          </div>
          <small>到店后向工作人员出示</small>
          <Code value={o.code} />
          <Row label={a.name} onClick={() => go('navigate', o.id)}>
            导航
          </Row>
          <button
            className="ac-outline full"
            onClick={() => {
              update({ ...o, status: '服务中', step: 0 });
              go('signed', o.id, {}, true);
            }}
          >
            模拟到店核销
          </button>
        </section>
        <section>
          <Product data={o} onClick={() => go('order', o.id)} />
        </section>
        <div className="between">
          <button onClick={cancel}>取消预约</button>
          <button className="ac-outline" onClick={() => go('slots', o.id)}>
            改约时间
          </button>
        </div>
        <Bar action="导航到店" run={() => go('navigate', o.id)}>
          <Contact shop={o.shop} />
        </Bar>
      </>
    );
  if (o.status === '退款中' || o.status === '已退款') {
    const done = o.status === '已退款';
    return (
      <>
        <Top>退款详情</Top>
        <Banner title={done ? '退款已到账' : '退款处理中'} tag={a.name} sub={o.cancel} />
        <Steps list={['提交申请', '退款中', '已到账']} index={done ? 2 : 1} />
        <section>
          <Row label="退款金额">
            <b className="money">¥{total(o)}.00</b>
          </Row>
          <Row label="退款去向">{payTypes[o.payment]}</Row>
          <Row label="退款编号">R{o.id}</Row>
        </section>
        <section>
          <Product data={o} />
        </section>
        <Note warn>演示退款不涉及真实资金。</Note>
        <Bar
          action={done ? '重新预约' : '刷新进度'}
          run={() => (done ? rebook(o) : update({ ...o, status: '已退款' }))}
        >
          <Contact shop={o.shop} />
        </Bar>
      </>
    );
  }

  return (
    <>
      <Top>{pending ? '待支付' : '订单详情'}</Top>
      <Banner title={pending ? <Countdown /> : o.status} tag={kinds[o.kind] + ' · ' + a.name} sub={when(o)} />
      <section>
        <Product data={o} />
        <Bill />
      </section>
      <section>
        <Row label="服务门店">{a.name}</Row>
        <Row label="订单编号">{o.id}</Row>
        <Row label="车牌号">{o.car.plate}</Row>
        <Row label="联系电话">{o.phone}</Row>
        <Row label="到店时间">{when(o)}</Row>
        {o.note && <Row label="订单备注">{o.note}</Row>}
        {o.paid && <Row label="支付方式">{payTypes[o.payment]}</Row>}
      </section>
      {booked && (
        <button className="plain" onClick={cancel}>
          取消预约
        </button>
      )}
      <Bar
        action={
          pending
            ? '继续支付 ¥' + total(o)
            : booked
              ? '查看核销码'
              : o.status === '已取消'
                ? '重新预约'
                : '查看进度'
        }
        run={() => (pending ? pay() : o.status === '已取消' ? rebook(o) : go(destination(o), o.id))}
      >
        {pending ? (
          <button className="ac-outline" onClick={cancel}>
            取消订单
          </button>
        ) : booked ? (
          <button className="ac-outline" onClick={() => go('slots', o.id)}>
            改约时间
          </button>
        ) : (
          <Contact shop={o.shop} />
        )}
      </Bar>
    </>
  );
}
function Bill() {
  const { o } = useAuto();
  return (
    <>
      {charges(o).map(([label, v]) => (
        <Row key={label} label={label}>
          {v ? '¥' + v : '已包含'}
        </Row>
      ))}
      <Row label={o.paid ? '实付金额' : '待支付'}>
        <b className="money">¥{total(o)}</b>
      </Row>
    </>
  );
}
function Queue() {
  const { o, s, view, update, save, go, open, close, rebook } = useAuto(),
    a = stores[o.shop],
    step = o.step;
  const steps = ['已取号', '等待中', '已叫号', '已过号'];
  const num = Math.max(1, Math.ceil(a.waits[o.kind] / 15) - step);
  if (o.status === '已退出')
    return (
      <>
        <Top>排队结果</Top>
        <Banner title="已退出排队" tag={a.name} sub="本次未产生费用" />
        <section>
          <Waits shop={a} />
        </section>
        <h3>其他可选门店</h3>
        <Shop shop={stores[(o.shop + 1) % 3]} />
        <Bar action="预约服务" run={() => rebook(o)}>
          <button className="ac-outline" onClick={() => go('')}>
            返回地图
          </button>
        </Bar>
      </>
    );
  if (view === 'checkin' && step === 2)
    return (
      <>
        <Top>出示签到码</Top>
        <section className="ticket">
          <h3>{a.name}</h3>
          <Code value={o.code} />
          <Row label="服务车辆">{o.car.plate}</Row>
          <Row label="服务项目">{itemOf(o).name}</Row>
        </section>
        <Staff />
        <Note>仅供本机演示，签到后再付款。</Note>
        <Bar
          action="模拟签到成功"
          run={() => {
            update({ ...o, status: '待支付', until: Date.now() + 600000 });
            go('pay', o.id, {}, true);
          }}
        />
      </>
    );
  function advance() {
    if (step === 3) {
      const reason = conflict(s.orders, o);
      if (reason) return say(reason);
      const next = createOrder({ ...o, id: undefined, queue: true }, s.orders);
      save({ orders: [next, ...s.orders.map((a) => (a.id === o.id ? { ...o, status: '已退出' } : a))] });
      go('ticket', next.id, {}, true);
    } else if (step === 2) go('checkin', o.id);
    else update({ ...o, step: step + 1 });
  }
  function leave() {
    open(
      '退出排队？',
      <>
        <p>排队号 {o.code} 将失效，尚未付款，不产生费用。</p>
        <button className="cta" onClick={close}>
          继续排队
        </button>
        <button
          className="plain"
          onClick={() => {
            update({ ...o, status: '已退出' });
            close();
          }}
        >
          确认退出
        </button>
      </>,
    );
  }
  return (
    <>
      <Top>排队详情</Top>
      <div className="between">
        <h3>{a.name}</h3>
        <button className="teal" onClick={() => go('navigate', o.id)}>
          <NavigationArrow />
          导航
        </button>
      </div>
      <section className="queue-card">
        <div className="between">
          <em>{kinds[o.kind]}</em>
          <b className={step === 3 ? 'orange' : 'teal'}>{['排队中', '即将叫号', '请签到', '已过号'][step]}</b>
        </div>
        <p>我的排队号</p>
        <h1>{o.code}</h1>
        {step < 2 ? (
          <div className="queue-stats">
            <div>
              <strong>{num} 辆</strong>
              <small>前方等待</small>
            </div>
            <div>
              <strong>约 {step ? 5 : a.waits[o.kind]} 分钟</strong>
              <small>预计等待</small>
            </div>
          </div>
        ) : (
          <h2>{step === 3 ? '本次排队号已失效' : '请在 10 分钟内签到'}</h2>
        )}
      </section>
      <Steps index={Math.min(step, 3)} list={steps} />
      <section>
        <Product data={o} />
        <Row label="门店地址" onClick={() => go('navigate', o.id)}>
          {a.address}
        </Row>
        <Switch label="叫号提醒" value={o.notify} change={(notify) => update({ ...o, notify })} />
      </section>
      {step === 2 ? (
        <button className="plain" onClick={() => update({ ...o, step: 3 })}>
          模拟超过签到时间
        </button>
      ) : (
        <Note>本机演示，可刷新进度模拟门店叫号。</Note>
      )}
      <Bar action={['刷新进度', '模拟叫号', '出示签到码', '重新取号'][step]} run={advance}>
        <button className="ac-outline" onClick={() => (step === 3 ? rebook(o) : leave())}>
          {step === 3 ? '改为预约' : '退出排队'}
        </button>
      </Bar>
    </>
  );
}
function Staff() {
  const { o } = useAuto();
  return (
    <section>
      <Thumb
        name="陈师傅"
        img="worker"
        sub={kinds[o.kind] + '技师 · ' + (o.kind + 1) + ' 号工位'}
        right={<Contact compact shop={o.shop} />}
      />
    </section>
  );
}
function Work() {
  const { o, go, view: requested, update, open, close, rebook } = useAuto();
  const finishedOrder = complete(o) || o.status === '待取车';
  const valid = finishedOrder ? ['report', 'work'] : ['signed', 'work', 'progress'];
  if (!finishedOrder && !o.declined) valid.push(o.extraPaid ? 'added' : 'quote');
  const view = valid.includes(requested) ? requested : complete(o) ? 'done' : destination(o);
  const a = stores[o.shop],
    k = o.kind,
    j = itemOf(o),
    paid = total(o),
    extra = addition(o),
    needs = [1, 2].includes(k) && !o.checked;
  function to(page) {
    go(page, o.id);
  }
  const contact = <Contact shop={o.shop} />;
  const photos = ['clean', j.img];
  const result = [
    ['车身清洁', '轮毂表面', '内饰吸尘'],
    ['配件复核', '本次里程', '保养记录'],
    ['施工部位', '护理项目', '原有划痕'],
    ['轮胎规格', '安装位置', '作业记录'],
  ][k];
  const values = [
    ['已完成', '已清洁', o.add.includes(0) || o.item === 1 ? '已完成' : '未选择'],
    ['已确认', o.car.km + ' km', '已保存'],
    [o.scope, j.name, o.marks.includes(0) ? '车主已核对' : '未标注'],
    [o.car.spec, installing(o) ? o.wheels.map((i) => positions[i]).join('、') : '仅检测', '已记录'],
  ][k];
  if (view === 'report')
    return (
      <>
        <Top>{kinds[k]}验收报告</Top>
        <h2>{j.name}已完成</h2>
        <p>
          {o.car.plate} · {when(o)}
        </p>
        <div className="photos">
          {[j.img, ['clean', 'filter', 'water', 'wheel'][k]].map((img) => (
            <button key={img} onClick={() => open('施工照片', <AppImage className="preview" src={pic(img)} alt="照片预览" loading="eager" />)}>
              <AppImage src={pic(img)} alt="施工照片" />
            </button>
          ))}
        </div>
        <section>
          <h3>项目记录</h3>
          {result.map((v, i) => (
            <Row key={v} label={v}>
              {values[i]}
            </Row>
          ))}
          <Row label="电子工单" onClick={() => to('work')}>
            查看
          </Row>
        </section>
        <section>
          <Row label="服务门店">{a.name}</Row>
          <Row label="实付金额">
            <strong className="money">¥{paid}</strong>
          </Row>
        </section>
        {k === 1 && (
          <Row label="下次保养提醒" onClick={() => to('reminder')}>
            设置
          </Row>
        )}
        <Bar action={complete(o) ? '查看订单' : '查看取车凭证'} run={() => to(destination(o))}>
          {contact}
        </Bar>
      </>
    );
  if (view === 'pickup') {
    function handover() {
      open(
        '已取回车辆吗？',
        <>
          <Product data={o} />
          <p>请核对服务项目和车内物品，确认已拿回车辆后再完成订单。</p>
          <button
            className="cta"
            onClick={() => {
              update({ ...o, status: '已完成', date: '今天' });
              go('done', o.id, {}, true);
            }}
          >
            确认取车
          </button>
          <button className="plain" onClick={close}>
            尚未取车
          </button>
        </>,
        true,
      );
    }
    return (
      <>
        <Top>取车凭证</Top>
        <Banner title="可以取车了" tag="服务已完成" sub={a.name} />
        <section className="ticket">
          <h3>交车码</h3>
          <Code value={o.pickup} />
          <Row label={o.car.plate}>{k + 1} 号工位</Row>
          <Row label="服务项目">{j.name}</Row>
          <Row label="验收记录" onClick={() => to('report')}>
            查看照片
          </Row>
        </section>
        <Note warn>核对车辆和服务项目后再确认取车。</Note>
        <Bar action="确认已取车" run={handover}>
          {contact}
        </Bar>
      </>
    );
  }
  if (view === 'done')
    return (
      <>
        <Top>订单完成</Top>
        <Hero
          img={['clean', 'tech', 'water', 'wheel'][k]}
          title="已取车 · 服务完成"
          sub={j.name + ' · ' + o.car.plate}
        />
        <section>
          <h3>{a.name}</h3>
          <Bill />
        </section>
        <section>
          <Row label="服务记录" onClick={() => to('report')}>
            查看验收报告
          </Row>
          <Row label="支付方式">{payTypes[o.payment]}</Row>
          <Row label="订单编号">{o.id}</Row>
          {k === 1 && (
            <Row label="下次保养提醒" onClick={() => to('reminder')}>
              设置
            </Row>
          )}
        </section>
        <div className="between">
          <button className="plain" onClick={() => to(o.issue ? 'support' : 'after')}>
            {o.issue ? '查看售后' : '申请售后'} ›
          </button>
          <button className="plain" onClick={() => to('invoice')}>
            {o.invoice ? '查看发票' : '申请开票'} ›
          </button>
        </div>
        <Bar action={o.review ? '查看评价' : '评价服务'} run={() => to('review')}>
          <button className="ac-outline" onClick={() => rebook(o)}>
            再约一次
          </button>
        </Bar>
      </>
    );
  if (view === 'quote') {
    function refuse() {
      open(
        '按原方案继续？',
        <>
          <p>不会增加费用，已预约的项目照常施工。</p>
          <Row label="已支付">¥{paid}</Row>
          <Row label="新增费用">¥0</Row>
          <button
            className="cta"
            onClick={() => {
              update({ ...o, declined: true });
              go('progress', o.id, {}, true);
            }}
          >
            确认原方案
          </button>
          <button className="plain" onClick={close}>
            返回查看
          </button>
        </>,
        true,
      );
    }
    function approve() {
      open(
        '支付增项费用',
        <>
          <div className="pay-sum">
            <h1>¥{extra[1]}.00</h1>
            {extra[0]}
          </div>
          <Row label="含原订单总额">¥{paid + extra[1]}</Row>
          <Row label="支付方式">{payTypes[o.payment]}</Row>
          <Note>仅模拟支付。确认后本次施工增加约 10 分钟。</Note>
          <button
            className="cta"
            onClick={() => {
              update({ ...o, extraPaid: true });
              go('added', o.id, {}, true);
            }}
          >
            支付 ¥{extra[1]}
          </button>
        </>,
      );
    }
    return (
      <>
        <Top>增项确认</Top>
        <Hero img={extra[2]} title={extra[0]} sub="门店建议 · 等待您确认" />
        <section>
          <h3>{extra[0]}</h3>
          <p>可选服务，拒绝后仍按原工单施工。</p>
          <Row label="原订单已付">¥{paid}</Row>
          <Row label="本次增项">¥{extra[1]}</Row>
          <Row label="增加时长">约 10 分钟</Row>
          <Row label="需补付">
            <b className="money">¥{extra[1]}</b>
          </Row>
        </section>
        <Note warn>未确认不施工，不产生额外费用。</Note>
        <Bar action="确认增项" run={approve}>
          <button className="ac-outline" onClick={refuse}>
            不需要
          </button>
        </Bar>
      </>
    );
  }
  if (view === 'added')
    return (
      <>
        <Top>增项结果</Top>
        <Banner title={'已补付 ¥' + extra[1]} tag="增项已生效" sub={a.name} />
        <section>
          <Bill />
        </section>
        <Bar action="查看最新进度" run={() => to('progress')} />
      </>
    );
  if (view === 'work')
    return (
      <>
        <Top>电子工单</Top>
        <section>
          <Product data={o} />
          <Row label="工单号">{o.code}</Row>
          <Row label="接待技师">陈师傅</Row>
          <Row label="服务工位">{k + 1} 号工位</Row>
          <Row label="服务车辆">{o.car.plate}</Row>
          <Row label="备注">{o.note || '无'}</Row>
          {k === 0 && <Row label="车辆情况">{o.preference}</Row>}
          {k === 1 && <Row label="旧件处理">{o.old}</Row>}
          {k === 2 && <Row label="护理范围">{o.scope}</Row>}
          {k === 3 && <Row label="轮胎规格">{o.car.spec}</Row>}
        </section>
        <h3>施工照片</h3>
        <div className="photos">
          {[...photos.map(pic), ...(o.photos || [])].map((url, i) => (
            <button key={i} onClick={() => open('查看照片', <AppImage className="preview" src={url} alt="照片预览" loading="eager" />)}>
              <AppImage src={url} alt="照片预览" />
            </button>
          ))}
        </div>
        <section>
          {j.work.map((label, i) => (
            <Row key={label} label={label}>
              {o.status !== '服务中' || i < o.step ? '已完成' : i === o.step ? '进行中' : '待施工'}
            </Row>
          ))}
          {o.extraPaid && <Row label={extra[0]}>已增项</Row>}
        </section>
        <Bar action="查看订单" run={() => to('order')}>
          {contact}
        </Bar>
      </>
    );
  if (view === 'signed')
    return (
      <>
        <Top>{o.queue ? '服务已受理' : '到店签到'}</Top>
        <Banner tag={a.name} title={o.queue ? '支付完成' : '已完成核销'} sub={o.code + ' · ' + o.car.plate} />
        <Steps list={workStages} index={0} />
        <Staff />
        <section>
          <Product data={o} />
          <Row label="预计用时">{minutes(o)} 分钟</Row>
          <Row label="订单状态">已付款</Row>
        </section>
        <Bar action={needs ? '施工前核对' : '查看服务进度'} run={() => to('progress')} />
      </>
    );
  if (needs)
    return (
      <>
        <Top>{k === 1 ? '施工前核对' : '漆面检查'}</Top>
        <Hero
          img={k === 1 ? 'tech' : 'scratch'}
          title={k === 1 ? '配件已备齐' : '施工前车况核对'}
          sub={a.name}
        />
        <section>
          <h3>{o.car.brand}</h3>
          {k === 1 ? (
            <>
              <Row label="车辆里程">{o.car.km} km</Row>
              <Row label="项目">{j.name}</Row>
            </>
          ) : (
            <>
              <Row label="护理范围">{o.scope}</Row>
              <Row label="漆面记录">{o.marks.includes(0) ? '原有划痕' : '请核对原有车况'}</Row>
            </>
          )}
          <Bill />
        </section>
        <Note>请确认以上记录，若有疑问请先联系门店。</Note>
        <Bar action="确认并继续" run={() => update({ ...o, checked: true })}>
          {contact}
        </Bar>
      </>
    );
  const finished = o.step >= j.work.length;
  return (
    <>
      <Top>服务进度</Top>
      <Hero
        img={j.img}
        title={finished ? '施工完成' : j.work[o.step]}
        sub={a.name + ' · ' + (k + 1) + ' 号工位'}
      />
      <Steps list={workStages} index={finished ? 2 : 1} />
      <Staff />
      <section>
        <Row label="当前进度">
          <em>{finished ? '待验收' : '施工中'}</em>
        </Row>
        {j.work.map((x, i) => (
          <Row key={x} label={x}>
            {i < o.step ? '已完成' : i === o.step ? '进行中' : '待施工'}
          </Row>
        ))}
        <Row label="电子工单" onClick={() => to('work')}>
          查看照片
        </Row>
        {!o.extraPaid && !o.declined && !finished && (
          <Row label="增项报价" onClick={() => to('quote')}>
            <b className="orange">{extra[0]}</b>
          </Row>
        )}
        <Row label="已支付">¥{paid}</Row>
      </section>
      <Note>本机演示，刷新进度模拟施工流程。</Note>
      <Bar
        action={finished ? '查看验收报告' : '刷新进度'}
        run={() => {
          if (finished) {
            update({ ...o, status: '待取车' });
            to('report');
          } else update({ ...o, step: o.step + 1 });
        }}
      >
        {contact}
      </Bar>
    </>
  );
}
function Feedback() {
  const { o, open, view, update, go } = useAuto();
  const [stars, rate] = useState([5, 5, 5]),
    [text, type] = useState(''),
    [anon, set] = useState(false),
    [images, photos] = useState([]),
    [idx, pick] = useState(0),
    [email, mail] = useState(''),
    [tax, setTax] = useState('');
  const issues = ['清洁不彻底', '费用有疑问', '车辆外观问题', '其他'];
  const invoice = view === 'invoice',
    review = view === 'review';
  if (view === 'support' || o.status === '售后中') {
    const done = o.status === '已返工';
    return (
      <>
        <Top>售后详情</Top>
        <Hero img="wipe" title={done ? '已完成返工' : '门店已受理'} sub={o.issue} />
        <Steps list={['提交申请', '门店处理', '已完成']} index={done ? 2 : 1} />
        <section>
          <h3>处理记录</h3>
          <p>{o.issueText}</p>
          <Row label="关联订单">{o.id}</Row>
          <Row label="处理方式">{o.issue === '费用有疑问' ? '费用复核' : '到店返工'}</Row>
          <Row label="额外费用">¥0</Row>
        </section>
        <Bar
          action={done ? '查看原订单' : '刷新进度'}
          run={() => (done ? go('done', o.id) : update({ ...o, status: '已返工' }))}
        >
          <Contact shop={o.shop} />
        </Bar>
      </>
    );
  }
  function submit() {
    if (invoice) {
      if (!text.trim() || !/^\S+@\S+\.\S+$/.test(email) || (idx && !/^[A-Z\d]{15,20}$/.test(tax)))
        return say('请核对抬头、税号和邮箱');
      update({ ...o, invoice: { title: text, email, tax: idx ? tax : '' } });
      say('模拟开票申请已保存');
      go('invoices');
    } else if (review) {
      update({ ...o, review: { text: text.trim(), stars, anon, images } });
      go('done', o.id, {}, true);
      say('评价已发布到本机');
    } else {
      if (!text.trim()) return say('请输入问题描述');
      update({ ...o, status: '售后中', issue: issues[idx], issueText: text, proof: images });
      go('support', o.id, {}, true);
    }
  }
  const existing = invoice ? o.invoice : review ? o.review : null;
  return (
    <>
      <Top>{invoice ? '申请开票' : review ? '评价服务' : '申请售后'}</Top>
      <section>
        <Product data={o} />
      </section>
      <section>
        {invoice ? (
          existing ? (
            <>
              <Row label="发票抬头">{existing.title}</Row>
              <Row label="电子邮箱">{existing.email}</Row>
              <Row label="申请状态">已提交</Row>
            </>
          ) : (
            <>
              <h3>抬头类型</h3>
              <Choices list={['个人', '单位']} value={idx} change={pick} />
              <input
                placeholder="发票抬头"
                maxLength={60}
                value={text}
                onChange={(e) => type(e.target.value)}
              />
              {!!idx && (
                <input
                  placeholder="纳税人识别号"
                  value={tax}
                  onChange={(e) => setTax(e.target.value.toUpperCase())}
                />
              )}
              <Row label="发票内容">{itemOf(o).name}</Row>
              <Row label="开票金额">¥{total(o)}</Row>
              <input placeholder="接收邮箱" value={email} onChange={(e) => mail(e.target.value)} />
            </>
          )
        ) : (
          <>
            {review ? (
              ['服务效果', '服务态度', '等待体验'].map((name, i) => (
                <Row key={name} label={name}>
                  <span className="stars">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        aria-label={name + n + '星'}
                        disabled={!!existing}
                        onClick={() => rate(stars.map((v, j) => (i === j ? n : v)))}
                      >
                        <Star weight={(existing?.stars || stars)[i] >= n ? 'fill' : 'regular'} />
                      </button>
                    ))}
                  </span>
                </Row>
              ))
            ) : (
              <>
                <h3>希望查看哪方面？</h3>
                <Choices list={issues} value={idx} change={pick} />
              </>
            )}
            {existing ? (
              <>
                <p>{existing.text}</p>
                <div className="photos">
                  {existing.images?.map((url) => (
                    <button key={url} onClick={() => open('照片', <AppImage className="preview" src={url} alt="照片预览" loading="eager" />)}>
                      <AppImage src={url} alt="照片预览" />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <textarea
                  value={text}
                  onChange={(e) => type(e.target.value)}
                  placeholder={review ? '分享服务体验' : '请描述遇到的问题'}
                  maxLength={300}
                />
                <Upload change={photos} />
                {review && <Switch label="匿名发布" value={anon} change={set} />}
              </>
            )}
          </>
        )}
      </section>
      <Note>仅保存在本机，请勿填写真实个人信息。</Note>
      <Bar
        action={existing ? '返回订单' : invoice ? '确认申请' : review ? '发布评价' : '提交售后申请'}
        run={existing ? () => go('done', o.id) : submit}
      />
    </>
  );
}
export default function Orders() {
  const { o, view } = useAuto();
  if (!o) return <List />;
  if (view === 'order' || ['待到店', '待支付', '已取消', '退款中', '已退款'].includes(o.status))
    return <Reservation />;
  if (['已退出', '排队中'].includes(o.status)) return <Queue />;
  if (o.status === '售后中' || (view === 'support' && o.issue)) return <Feedback />;
  if (complete(o) && ['invoice', 'review', 'after'].includes(view)) return <Feedback />;
  return <Work />;
}
