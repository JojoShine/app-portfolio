import { useState } from 'react';
import { Wallet, CreditCard, CheckCircle, Circle, Truck, Storefront, Hourglass, Package } from '@phosphor-icons/react';
import { useTour, tell } from './context';
import { booking, business, dayName, places, total } from './model';
import { Bar, Header, Row, Choices, Counter, Hint, Title } from './UI';

const store = '花海里好礼自提点';

export function Booking() {
  const { page, args, s, go, back, update } = useTour();
  const item =
    args.item ||
    (page === 'signup' || page === 'waitlist'
      ? 'event'
      : ['sku', 'shipping', 'pickupshop'].includes(page)
        ? 'sauce'
        : 'park');
  const ticket = item === 'park',
    event = item === 'event',
    lesson = item === 'lesson',
    gift = item === 'sauce';
  const [o, set] = useState(() => booking(item, { mail: page === 'shipping', ...args.draft }));
  const [agree, agreeTo] = useState(true),
    [method, payBy] = useState(0);
  const patch = changes => set({ ...o, ...changes });
  const info = business[item];
  const next = (page, changes = {}) => go(page, { item, draft: { ...o, ...changes } });
  const amount = total(o);
  const wait = page === 'waitlist';
  const chosen = args.chosen || o.people || s.people.filter(n => n !== '小游客').slice(0, o.qty);
  function submit() {
    if (!agree) return tell('请先阅读并同意相关说明');
    if (o.mail && !s.address) return go('addr', { draft: o });
    if (!gift && chosen.length !== o.qty) return tell('请按数量选择 ' + o.qty + ' 名出行人');
    const id = String(Date.now()).slice(-9);
    const newOrder = {
      ...o,
      id,
      people: gift ? [] : chosen,
      address: o.mail ? s.address : null,
      status: wait ? '候补中' : event ? '已报名' : '待支付',
      slot: wait ? '19:00 – 20:30' : o.slot,
      expires: Date.now() + 15 * 60000,
    };
    update({ orders: [newOrder, ...s.orders] });
    go(event ? 'order' : 'pay', { oid: id, success: event }, true);
  }
  if (page === 'pay') {
    const found = s.orders.find(v => v.id === args.oid);
    if (!found || found.status !== '待支付')
      return (
        <>
          <Header>确认支付</Header>
          <Hint>订单状态已变更，请查看最新状态。</Hint>
          <Bar main={['查看订单', () => go('orders')]} />
        </>
      );
    const { item, qty, id } = found,
      cost = total(found);
    function pay() {
      const expired = found.expires <= Date.now();
      const status = expired ? '已超时' : found.mail ? '已发货' : business[item].ready;
      update({ orders: s.orders.map(v => (v.id === id ? { ...v, status, payBy: method ? '银行卡' : '微信支付' } : v)) });
      go('order', { oid: id, success: !expired }, true);
    }
    return (
      <>
        <Header>确认支付</Header>
        <div className="ht-center">
          <small>演示订单 · 待支付</small>
          <strong className="ht-money">¥{cost}.00</strong>
          <p>本页仅展示支付流程</p>
        </div>
        <div className="ht-card">
          <Row id={item} sub={business[item].unit + ' × ' + qty} />
          <Row title="应付金额" value={'¥' + cost + '.00'} />
        </div>
        <Title>支付方式</Title>
        <div className="ht-card">
          <Row icon={<Wallet />} title="微信支付" selected={!method} act={() => payBy(0)} />
          <Row icon={<CreditCard />} title="银行卡" selected={!!method} act={() => payBy(1)} />
        </div>
        <Hint>模拟支付不会产生真实扣款。支付后请在「我的」中查看订单。</Hint>
        <Bar alt={['暂不支付', () => go('order', { oid: id }, true)]} main={['模拟支付 ¥' + cost, pay]} />
      </>
    );
  }
  const intro = (
    <Row
      id={item}
      title={gift ? '李堡麻虾酱 · 双瓶礼盒' : places[item][0]}
      sub={
        gift ? '¥38 / 盒' : page === 'date' ? (ticket ? '示例场次 · 电子票' : '亲子套票 · 示例') : info.unit + ' × ' + o.qty
      }
    />
  );
  const counter = <Counter value={o.qty} change={qty => patch({ qty })} />;
  const days = [
    ['12.25', '周五 · 约满', true],
    ['12.26', '周六'],
    ['12.27', '周日'],
    ['更多', '查看日历'],
  ];
  const delivery = <Choices items={['到店自提', '快递寄送']} value={Number(o.mail)} change={i => patch({ mail: !!i })} />;
  if (page === 'calendar')
    return (
      <>
        <Header>{ticket ? '入园日历' : '研学日历'}</Header>
        <Title>2026 年 12 月</Title>
        <div className="ht-cal">
          {Array.from('一二三四五六日').map(v => (
            <b key={v}>{v}</b>
          ))}
          <span />
          {Array.from({ length: 31 }, (_, i) => (
            <button key={i} aria-pressed={i + 1 === o.day} disabled={i < 25 || i > 27} onClick={() => patch({ day: i + 1 })}>
              {i + 1}
            </button>
          ))}
        </div>
        <Hint>示例开放日为 12 月 26 日至 28 日。</Hint>
        <Bar main={['确认日期', () => go('date', { item, draft: o }, true)]} />
      </>
    );
  if (page === 'date')
    return (
      <>
        <Header>{ticket ? '选择门票' : '选择研学场次'}</Header>
        {ticket && (
          <div className="ht-steps">
            {['选票', '确认', '支付', '取票'].map((v, i) => (
              <span key={v}>
                <b>{i + 1}</b>
                {v}
              </span>
            ))}
          </div>
        )}
        <div className="ht-card">{intro}</div>
        <Title>{ticket ? '游览日期' : '日期'}</Title>
        <Choices
          box
          items={o.day === 28 ? [...days.slice(1, 3), ['12.28', '周一'], days[3]] : days}
          value={'12.' + o.day}
          change={v => (v === '更多' ? next('calendar') : patch({ day: Number(v.slice(3)) }))}
        />
        <Title>{ticket ? '入园时段' : '上课时间'}</Title>
        <Choices
          box
          items={
            ticket
              ? [
                  [info.slot, '有余票'],
                  ['18:00 – 20:00', '已售罄', true],
                ]
              : [
                  ['09:30 – 11:00', '已约满', true],
                  [info.slot, '可选'],
                ]
          }
          value={o.slot}
          change={slot => patch({ slot })}
        />
        <Title link={ticket ? ['优待政策', () => go('policy')] : undefined}>{ticket ? '票种与数量' : '报名人数'}</Title>
        <div className="ht-card">
          <Row title={info.unit} value={counter} />
          <Row title={ticket ? '单价' : '每组人数'} value={ticket ? '¥40 / 人' : '1 位成人 · 1 位儿童'} />
          <Row title={ticket ? '小计' : '包含内容'} value={ticket ? '¥' + amount : '教学与帆布包材料'} />
        </div>
        <Hint>{ticket ? '示例票价及政策，实际以景区当日公示为准。' : '一名成人全程陪同，请穿适合手工体验的衣物。'}</Hint>
        <Bar total={amount} main={[ticket ? '下一步' : '填写报名信息', () => next('confirm')]} />
      </>
    );
  if (page === 'pickupshop')
    return (
      <>
        <Header>自提门店</Header>
        <div className="ht-card">
          <Row icon={<Storefront />} title={store} sub="花海里文创街区 · 示例门店" act={() => go('market')} />
          <Row title="自提时段" value="17:00 – 19:00" />
        </div>
        <Hint>实物与营业时间以实际门店为准。</Hint>
        <Bar alt={['返回', back]} main={['查看位置', () => go('planRoute', { id: 'market' })]} />
      </>
    );
  if (page === 'sku')
    return (
      <>
        <Header>规格与数量</Header>
        {intro}
        <Title>礼盒规格</Title>
        <Choices
          box
          items={[
            [info.unit, '175g × 2'],
            ['四瓶装', '暂时缺货', true],
          ]}
          value={0}
          change={() => {}}
        />
        <Title>数量</Title>
        <div className="ht-card">
          <Row title="购买数量" value={counter} />
        </div>
        <Title>履约方式</Title>
        <div className="ht-card">
          <Row
            icon={<Storefront />}
            title="到店自提"
            sub="无需运费 · 凭码取货"
            act={() => patch({ mail: false })}
            selected={!o.mail}
          />
          <Row icon={<Truck />} title="快递寄送" sub="演示运费 ¥6" act={() => patch({ mail: true })} selected={o.mail} />
        </div>
        <Hint>本页为选购演示，不涉及真实库存和交易。</Hint>
        <Bar total={amount} main={['下一步', () => next('shipping')]} />
      </>
    );
  if (page === 'addr') return <Address />;
  if (wait)
    return (
      <>
        <Header>候补报名</Header>
        <div className="ht-center">
          <Hourglass />
          <h2>19:00 场已满</h2>
          <p>如有名额释放会通过站内消息通知。</p>
        </div>
        <div className="ht-card">
          {intro}
          <Row title="候补数量" value="1 组" />
          <Row title="费用" value="免费" />
          <Row title="通知渠道" value="站内消息" />
        </div>
        <Hint>收到通知后需确认名额，候补不代表报名成功。</Hint>
        <Bar alt={['选 18:30 场', () => go('signup')]} main={['加入候补', submit]} />
      </>
    );
  return (
    <>
      <Header>{gift ? (o.mail ? '寄送确认' : '自提确认') : ticket ? '确认购票' : event ? '确认报名' : '研学报名'}</Header>
      {gift && (
        <>
          {delivery}
          <div className="ht-card">
            {o.mail ? (
              <Row
                icon={<Package />}
                title={s.address?.name || '填写收货信息'}
                sub={s.address?.address || '使用示例地址'}
                act={() => go('addr', { draft: o })}
              />
            ) : (
              <Row icon={<Storefront />} title={store} sub="12.26 17:00 – 19:00 · 示例门店" act={() => go('pickupshop')} />
            )}
          </div>
        </>
      )}
      <div className="ht-card">
        {intro}
        {gift ? (
          <>
            <Row title="商品金额" value={'¥' + o.qty * 38} />
            <Row title="运费" value={'¥' + (o.mail ? 6 : 0)} />
            <Row title="应付金额" value={'¥' + amount} />
          </>
        ) : (
          <>
            <Row title="日期" value={dayName(o.day)} act={event ? undefined : () => next('date')} />
            <Row title="时间" value={o.slot} />
            <Row
              title={ticket ? '入园方式' : '集合地点'}
              value={ticket ? '电子凭证核销' : event ? '花海里文创街区' : '华艺扎染博物馆'}
            />
          </>
        )}
      </div>
      {!gift && (
        <>
          <Title>{ticket ? '出行信息' : '参与人'}</Title>
          <div className="ht-card">
            <Row
              title={ticket ? '出行人' : '成人'}
              value={chosen.join('、') || '选择出行人'}
              act={() => go('people', { select: true, chosen, returnPage: page, draft: o })}
            />
            {!ticket && <Row title="儿童" value={o.qty > 1 ? o.qty + ' 名儿童' : '小游客 · 8 岁'} />}
            <Row title="通知方式" value="站内消息" />
          </div>
          {amount > 0 && (
            <>
              <Title>费用明细</Title>
              <Row title={info.unit + ' × ' + o.qty} value={'¥' + amount} />
            </>
          )}
        </>
      )}
      <Hint>
        {gift
          ? '请核对商品与配送方式。此为模拟订单。'
          : event
            ? '报名成功后可在我的报名查看签到凭证。'
            : '本次为演示，凭证不可实际使用。开场前可申请取消。'}
      </Hint>
      <button className="ht-check" aria-pressed={agree} onClick={() => agreeTo(!agree)}>
        {agree ? <CheckCircle weight="fill" /> : <Circle />}我已阅读相关须知与退改规则
      </button>
      <Bar total={amount || undefined} main={[event || lesson ? '确认报名' : '提交订单', submit]} />
    </>
  );
}

function Address() {
  const { s, update, go, args } = useTour();
  const [a, set] = useState(s.address || { name: '海安游客', address: '海安市示例路 8 号', phone: '13800000000' });
  return (
    <>
      <Header>收货信息</Header>
      <Hint>仅为寄送演示，请勿填写真实地址或联系方式。</Hint>
      {Object.entries({ name: '收货人', phone: '联系电话', address: '收货地址' }).map(([key, label]) => (
        <label key={key}>
          <h3>{label}</h3>
          <input value={a[key]} maxLength={key === 'phone' ? 11 : 60} onChange={e => set({ ...a, [key]: e.target.value })} />
        </label>
      ))}
      <Bar
        main={[
          '保存并返回',
          () => {
            if (!a.name.trim() || !a.address.trim() || !/^1\d{10}$/.test(a.phone)) return tell('请检查收货信息');
            update({ address: a });
            go('shipping', { draft: args.draft }, true);
          },
        ]}
      />
    </>
  );
}
