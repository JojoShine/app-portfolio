import P from 'prop-types';
import { useState, useEffect } from 'react';
import { usePaw, src, tell } from './context';
import { kinds, stages, timespan, clock, total, nights, endTime, nextStage, shift, label } from './model';
import { Head, Photo, Icon, Bar, Product, Check, Steps, Hint, Line, Tabs, Money, Gallery } from './UI';
import { RouteMap } from './Explore';

const actions = {
  待服务: '查看凭证',
  进行中: '查看进度',
  交接中: '确认交接',
  待评价: '去评价',
  已评价: '查看评价',
  售后: '退款进度',
};
export function Orders() {
  const { state, go, params, changeList } = usePaw();
  const tabs = ['全部', '待服务', '进行中', '待评价', '售后'];
  const tab = params.tab || 0;
  const filtered = state.orders.filter(
    (o) =>
      (!params.kind || o.kind === params.kind) &&
      (!tab || tabs[tab] === o.status || (tab === 2 && o.status === '交接中')),
  );
  return (
    <div className="content stack">
      <div className="between">
        <h1>{params.kind ? '接送记录' : '我的订单'}</h1>
        {params.kind && (
          <button className="link" onClick={() => go('orders', true)}>
            全部订单
          </button>
        )}
      </div>
      <Tabs items={tabs} value={tab} select={(tab) => changeList({ tab })} />
      {filtered.map((o) => (
        <section key={o.id} className="panel stack">
          <div className="between">
            <button className="row" onClick={() => go('detail/' + o.offer.id)}>
              <b>{o.offer.store}</b>
              <Icon name="next" size={13} />
            </button>
            <span className="paw-status">{o.status === '待服务' ? kinds[o.kind].pending : o.status}</span>
          </div>
          <button className="between" onClick={() => go('order/' + o.id)}>
            <Product order={o} caption={timespan(o)} price={false} />
            <Money amount={total(o)} />
          </button>
          <div className="row wrap order-actions">
            <small className="grow">服务宠物 · {o.pet.name}</small>
            <button className="paw-outline compact" onClick={() => go('order/' + o.id)}>
              查看详情
            </button>
            <button
              className="primary compact"
              onClick={() =>
                go(
                  (o.status === '待评价' ? 'review' : o.status === '已评价' ? 'success' : 'order') + '/' + o.id,
                )
              }
            >
              {o.status === '待服务' && o.kind === 'groom' ? '核销码' : actions[o.status]}
            </button>
          </div>
        </section>
      ))}
      {!filtered.length && (
        <div className="empty">
          <Icon name="order" size={42} />
          <p>暂无相关订单</p>
          <button className="paw-outline" onClick={() => go('services')}>
            去看看服务
          </button>
        </div>
      )}
    </div>
  );
}

function Cancel() {
  const { order: o, close, update } = usePaw();
  const [reason, set] = useState('行程有变');
  return (
    <>
      <div className="between">
        <Product order={o} price={false} caption={timespan(o)} />
        <Money amount={total(o)} />
      </div>
      <hr />
      <h3>请选择取消原因</h3>
      {['行程有变', '选错时间或门店', '暂时不需要', '其他原因'].map((r) => (
        <button className="between option" key={r} aria-pressed={r === reason} onClick={() => set(r)}>
          {r}
          <Check on={r === reason} />
        </button>
      ))}
      <Hint>本次可全额退款，¥{total(o)} 将模拟原路退回。</Hint>
      <div className="paw-sheet-actions">
        <button className="paw-outline grow" onClick={close}>
          保留预约
        </button>
        <button
          className="primary grow"
          onClick={() => update({ ...o, status: '售后', reason, cancelledAt: Date.now() })}
        >
          确认取消
        </button>
      </div>
    </>
  );
}

function Person({ sub }) {
  const { order: o, contact } = usePaw();
  const s = kinds[o.kind];
  const individual = ['feed', 'walk'].includes(o.kind);
  const name = s.staff + (individual ? o.offer.store : '');
  return (
    <div className="row gap">
      <Photo id={individual ? o.offer.id : s.person} round size={44} />
      <div className="grow">
        <h3>{name}</h3>
        <small>{sub}</small>
      </div>
      <button aria-label="咨询" onClick={() => contact(name)}>
        <Icon name="chat" size={21} />
      </button>
      <button aria-label="电话联系" onClick={() => contact(name)}>
        <Icon name="call" size={21} />
      </button>
    </div>
  );
}
function Pending() {
  const { order: o, open, go, setDraft, contact, update } = usePaw();
  const s = kinds[o.kind],
    wash = o.kind === 'groom' && o.pet.species === '猫';
  return (
    <>
      <div className={wash ? 'paw-wait' : 'nature'}>
        <Head
          back={() => go('orders', true)}
          right={
            <button aria-label="客服" onClick={() => contact()}>
              <Icon name="chat" size={22} />
            </button>
          }
        >
          订单详情
        </Head>
        <div className="row gap intro">
          {!wash && <Photo id={o.pet.image} size={62} round />}
          <div>
            <h1>{s.pending}</h1>
            <p>{timespan(o)} · 已支付</p>
          </div>
        </div>
      </div>
      <div className="content stack">
        <section className="panel ticket">
          <h3>{s.code}</h3>
          <strong className={o.kind === 'feed' ? 'method' : ''}>{o.fields.入户方式 || o.code}</strong>
          <small>
            {o.fields.入户方式 === '物业交接钥匙'
              ? s.notice
              : o.kind === 'feed'
                ? '请按约定安排入户'
                : s.notice}
          </small>
          <button className="simulate" onClick={() => update({ ...o, status: nextStage[o.status] })}>
            模拟开始服务 <Icon name="next" size={15} />
          </button>
        </section>
        <section className="panel stack">
          {['board', 'groom'].includes(o.kind) ? (
            <>
              <h3>{o.offer.store}</h3>
              <span className="row muted">
                <Icon name="pin" size={16} />
                {s.address} · {o.offer.distance}
              </span>
              <hr />
              <div className="between">
                <button className="link grow" onClick={() => contact(o.offer.store)}>
                  <Icon name="call" />
                  联系门店
                </button>
                <button
                  className="link grow"
                  onClick={() =>
                    open(
                      '门店位置',
                      <>
                        <RouteMap />
                        <h3>{o.offer.store}</h3>
                        <p>{s.address}</p>
                      </>,
                    )
                  }
                >
                  <Icon name="nav" />
                  导航到店
                </button>
              </div>
            </>
          ) : (
            <>
              <Person sub={o.kind === 'ride' ? '苏 A·36K82 · 白色专车' : '已接单 · ' + o.time} />
              <hr />
              <span className="row">
                <Icon name="pin" />
                {o.fields.出发地点 || o.fields.服务地址 || o.fields.交接地点}
              </span>
              {o.kind === 'ride' && (
                <span className="row">
                  <Icon name="nav" />
                  {o.fields.送达地点}
                </span>
              )}
            </>
          )}
        </section>
        <section className="panel stack">
          <Product order={o} />
          <hr />
          <Line label="服务宠物">{o.pet.name}</Line>
          <Line label="预约时间">{timespan(o)}</Line>
          {Object.entries(o.fields).map(([k, v]) => (
            <Line key={k} label={k}>
              {v}
            </Line>
          ))}
          <Line label="实付金额">
            <Money amount={total(o)} />
          </Line>
        </section>
      </div>
      <Bar>
        <button className="paw-outline grow" onClick={() => open('取消预约', <Cancel />)}>
          取消预约
        </button>
        <button
          className="primary grow"
          onClick={() => {
            setDraft(o);
            go('configure');
          }}
        >
          {wash ? '修改时间' : '修改预约'}
        </button>
      </Bar>
    </>
  );
}
function Timeline({ rows, current = 2 }) {
  return (
    <div className="paw-timeline">
      {rows.map(([time, title, desc], i) => (
        <div className={'row gap ' + (i > current ? 'later' : '')} key={title}>
          <span className={'paw-dot ' + (i <= current ? 'on' : '')}>
            {i <= current && <Icon name={i === current ? 'clock' : 'tick'} size={14} />}
          </span>
          <div className="grow">
            <div className="between">
              <b>{title}</b>
              <small>{time}</small>
            </div>
            {desc && <small>{desc}</small>}
          </div>
        </div>
      ))}
    </div>
  );
}
function Running() {
  const { order: o, go, update, open, contact } = usePaw();
  const { kind, pet } = o,
    s = kinds[kind];
  const walk = kind === 'walk',
    ride = kind === 'ride',
    board = kind === 'board',
    name = pet.name;
  const t = (m) => clock(o.time, m);
  const events = {
    groom: [
      [t(0), '到店核销', '已核对' + name + '的洗护要求'],
      [t(10), '梳毛与基础护理', '已完成剪指甲、清耳'],
      [t(35), '沐浴中', '使用宠物专用洗护用品'],
      ['预计 ' + t(60), '吹干与整理'],
      ['预计 ' + endTime(o), '通知接宠'],
    ],
    feed: [
      [t(-5), '确认入户安排', o.fields.入户方式],
      [t(0), '入户打卡', '已确认门窗关闭，' + name + '状态良好'],
      [t(10), '添粮、换水', o.fields.喂养要求],
      ['预计 ' + t(20), '清理与陪玩'],
      ['预计 ' + endTime(o), '离开并确认交接'],
    ],
    board: [
      ['14:00', '办理入住', '已核对随身用品'],
      ['14:15', '适应房间'],
      ['14:30', '午后陪玩', name + '很喜欢窗边的阳光'],
      ['预计 18:00', '晚餐与房间巡查'],
    ],
    walk: [
      [t(0), '完成交接', '已检查胸背和牵引绳'],
      [t(5), '到达社区公园'],
      [t(18), '正在散步', '刚在草坪旁补充了饮用水'],
      ['预计 ' + endTime(o), '返回交接地点'],
    ],
    ride: [
      [t(0), '已接到' + name, '已核验接宠码并固定箱体'],
      [t(4), '车辆出发'],
      [t(13), '前往' + o.fields.送达地点, '预计 ' + t(25) + ' 抵达'],
      ...(o.round ? [[t(25), '返程至' + o.fields.出发地点]] : []),
      ['待完成', '与接收人核对交接码'],
    ],
  };
  return (
    <>
      <Head
        back={() => go('orders', true)}
        right={
          <button aria-label="服务信息" onClick={() => open('服务信息', <Product order={o} />)}>
            <Icon name="order" />
          </button>
        }
      >
        {personal(s.running, name)}
      </Head>
      <div className="content stack">
        <div className="panel stack">
          <div className="row">
            <Photo id={pet.image} size={35} round />
            <b>{name}</b>
            <span className="tag">
              {{ groom: '洗护中', feed: '服务中', board: '寄养中', walk: '散步中', ride: '行程中' }[kind]}
            </span>
            <small className="green push">模拟进度</small>
          </div>
          {walk || ride ? (
            <>
              <RouteMap walk={walk} />
              <Stats
                pairs={
                  walk
                    ? [
                        ['18 分钟', '已散步'],
                        ['1.2 km', '路程'],
                        [endTime(o), '预计送回'],
                      ]
                    : [
                        [endTime(o), '预计到达'],
                        [o.round ? '6.7 km' : '2.1 km', '剩余里程'],
                        [o.round ? '37 分钟' : '12 分钟', '剩余时间'],
                      ]
                }
              />
            </>
          ) : (
            <>
              <Photo id={pet.species === '狗' ? '40' : kind === 'groom' ? 'bath' : board ? '35' : s.finish} />
              <Person sub={board ? '第 1 天 · ' + label(o.day) : '预计 ' + endTime(o) + ' 完成'} />
            </>
          )}
        </div>
        <div className="panel stack">
          <h3>服务进度</h3>
          <Timeline rows={events[kind]} />
        </div>
        <button className="link" onClick={() => contact(o.offer.store)}>
          联系{o.offer.store}
        </button>
      </div>
      <Bar>
        <button className="paw-outline grow" onClick={() => contact()}>
          联系客服
        </button>
        <button className="primary grow" onClick={() => update({ ...o, status: nextStage[o.status] })}>
          模拟{s.handoff}
        </button>
      </Bar>
    </>
  );
}
function personal(t, name) {
  return t.replace(/雪宝|豆包/g, () => name);
}
function Stats({ pairs }) {
  return (
    <div className="stats">
      {pairs.map(([n, t]) => (
        <div key={t}>
          <h3>{n}</h3>
          <small>{t}</small>
        </div>
      ))}
    </div>
  );
}
function Handoff() {
  const { order: o, go, update, contact } = usePaw();
  const { kind, pet, fields } = o,
    s = kinds[kind];
  const items = {
    groom: ['洗护项目已完成', '毛发已吹干并梳理', '随身用品一同交还'],
    feed: [
      '食盆与饮水已补充',
      '门窗已复查，入户门已锁',
      fields.入户方式 === '物业交接钥匙' ? '钥匙已交给物业前台' : '已按约定完成离开确认',
    ],
    board: ['核对随身物品 · ' + fields.随身物品, '剩余主粮一并交还', '入住期间的照护记录已同步'],
    walk: [pet.name + '已送至' + fields.交接地点, '牵引绳及胸背已归还', '交接人已当面核对'],
    ride: [
      o.round ? fields.送达地点 + ' · 已返回' + fields.出发地点 : fields.送达地点,
      fields.接收人 + ' 已核对交接码',
      '已交接' + pet.name + '与航空箱',
    ],
  };
  return (
    <>
      <Head back={() => go('orders', true)}>{s.handoff}</Head>
      <div className="content stack">
        <section className="panel stack">
          <div className="between">
            <h3>{personal(s.done, pet.name)}</h3>
            <span className="tag">待确认</span>
          </div>
          <Photo
            id={
              pet.species === '狗' && kind !== 'ride'
                ? '44'
                : { groom: '15', feed: '25', board: '33', ride: '54' }[kind]
            }
          />
          <Person sub={endTime(o) + ' · ' + s.handoff} />
        </section>
        <section className="panel stack">
          <h3>交接清单</h3>
          {items[kind].map((t) => (
            <p key={t} className="row gap">
              <Check on />
              {t}
            </p>
          ))}
          <hr />
          <Line label="服务宠物">
            {pet.name} · {pet.breed}
          </Line>
        </section>
        <Hint>请核对交接情况，如有遗漏可联系服务方处理。</Hint>
      </div>
      <Bar>
        <button className="paw-outline grow" onClick={() => contact(o.offer.store)}>
          联系服务方
        </button>
        <button className="primary grow" onClick={() => update({ ...o, status: nextStage[o.status] })}>
          确认完成
        </button>
      </Bar>
    </>
  );
}
function Report() {
  const { order: o, go, open, save, state, edit } = usePaw();
  const { kind, pet } = o,
    s = kinds[kind];
  const notes = {
    groom: '今天很乖，吹风时有点紧张，抱一抱就放松了。',
    feed: '已经吃完饭又玩了一会儿，出门前已检查门窗。',
    board: '很喜欢在窗边晒太阳，随身物品已经一并交还。',
    walk: '一路都很开心，中途喝过水，到家前擦了爪子。',
    ride: '全程状态平稳，已核对接收人并完成交接。',
  };
  const stats = {
    feed: [
      [o.minutes + ' 分钟', '服务时长'],
      ['已完成', '换水添粮'],
      ['已确认', '离开交接'],
    ],
    board: [
      [nights(o) + ' 晚', '寄养时长'],
      ['正常', '进食'],
      ['已交还', '随身用品'],
    ],
    walk: [
      [o.minutes + ' 分钟', '散步时长'],
      ['2.1 km', '路程'],
      ['1 次', '补水'],
    ],
    ride: [
      ['25 分钟', '单程用时'],
      ['4.6 km', '单程里程'],
      ['已核验', '交接码'],
    ],
  };
  const images =
    pet.species === '狗' && !['walk', 'ride'].includes(kind)
      ? ['40', '45', '44']
      : [...new Set([s.finish, s.hero, s.person])];
  const reminder = state.reminders.find((r) => r.id === o.id);
  function remind() {
    edit(
      '下次照护提醒',
      reminder?.day || shift(30),
      (day) => {
        if (
          save({
            reminders: [
              ...state.reminders.filter((r) => r.id !== o.id),
              { id: o.id, day, petId: pet.id, title: s.name + '提醒' },
            ],
          })
        )
          tell('已加入照护日历');
      },
      { type: 'date', min: shift(0) },
    );
  }
  return (
    <>
      <Head
        back={() => go('orders', true)}
        right={
          <button
            aria-label="分享报告"
            onClick={() =>
              open(
                '分享报告',
                <>
                  <p>
                    {s.report} · {pet.name} · {timespan(o)}
                  </p>
                  <a className="primary" download={s.report + '.webp'} href={src(images[0])}>
                    下载服务照片
                  </a>
                </>,
              )
            }
          >
            <Icon name="share" />
          </button>
        }
      >
        {s.report}
      </Head>
      <div className="content stack spacious">
        <Gallery images={images} />
        <div className="between">
          <h1>{personal(s.done, pet.name)}</h1>
          <span className="tag">✓ 已完成</span>
        </div>
        <p className="muted">
          {timespan(o)}
          {kind !== 'board' && '–' + endTime(o)} · {o.offer.store}
        </p>
        <div className="panel stack">
          {stats[kind] ? <Stats pairs={stats[kind]} /> : <h2>本次洗护</h2>}
          <Steps service={s} complete />
        </div>
        <div className="paw-hint stack">
          <Person sub={pet.name + notes[kind]} />
        </div>
        <button className="panel between" onClick={remind}>
          <Icon name="cal" />
          <b className="grow">下次照护提醒</b>
          <small>{reminder ? label(reminder.day) : '暂未设置'}</small>
          <Icon name="next" />
        </button>
      </div>
      <Bar>
        <a className="paw-outline grow" download={s.report + '.webp'} href={src(images[0])}>
          保存照片
        </a>
        <button className="primary grow" onClick={() => go((o.review ? 'success' : 'review') + '/' + o.id)}>
          {o.review ? '查看评价' : '评价服务'}
        </button>
      </Bar>
    </>
  );
}
function Refund() {
  const { order: o, go, book } = usePaw();
  const time = new Date(o.cancelledAt).toTimeString().slice(0, 5);
  const [done, setDone] = useState(() => Date.now() >= o.cancelledAt + 60000);
  useEffect(() => {
    const timer = setTimeout(() => setDone(true), Math.max(0, o.cancelledAt + 60000 - Date.now()));
    return () => clearTimeout(timer);
  }, [o.cancelledAt]);
  return (
    <>
      <Head back={() => go('orders', true)}>退款详情</Head>
      <div className="content stack">
        <div className="nature intro">
          <h1>{done ? '模拟退款已完成' : '退款申请已提交'}</h1>
          <p>模拟原路退回微信支付账户</p>
        </div>
        <div className="panel stack">
          <Product order={o} price={false} caption={timespan(o)} />
          <hr />
          <Line label="退款原因">{o.reason}</Line>
          <Line label="退款金额">
            <Money amount={total(o)} />
          </Line>
        </div>
        <div className="panel stack">
          <h3>退款进度</h3>
          <Timeline
            current={done ? 3 : 1}
            rows={[
              [time, '申请退款'],
              [time, '退款处理中', '模拟退款，约 1 分钟后完成'],
              [done ? clock(time, 1) : '待完成', '到账通知'],
            ]}
          />
        </div>
      </div>
      <Bar>
        <button className="paw-outline grow" onClick={() => go('orders', true)}>
          查看订单
        </button>
        <button className="primary grow" onClick={() => book(o.kind, o.offer, undefined, o.pet)}>
          重新预约
        </button>
      </Bar>
    </>
  );
}
export function Order() {
  const { order } = usePaw();
  const Page = [Pending, Running, Handoff, Report, Report, Refund][stages.indexOf(order.status)];
  return <Page />;
}
Person.propTypes = { sub: P.node };
Timeline.propTypes = { rows: P.array, current: P.number };
Stats.propTypes = { pairs: P.array };
