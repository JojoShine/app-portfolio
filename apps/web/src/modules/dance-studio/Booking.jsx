import AppImage from '../../shared/components/AppImage';
import { imageBackground } from '../../shared/utils/image';
import { useState } from 'react';
import {
  Check,
  CheckCircle,
  CaretRight,
  CalendarBlank,
  Clock,
  MapPin,
  User,
  Users,
  Phone,
  CreditCard,
  Copy,
  FileText,
  Stack,
  WechatLogo,
  SpeakerHigh,
  Snowflake,
  FrameCorners,
  Sun,
  SunHorizon,
  Moon,
  Bell,
} from '@phosphor-icons/react';
import checkinDemo from './assets/checkin-demo.svg';
import { art, copy, useDance, notify } from './context';
import {
  title,
  range,
  amount,
  active,
  closed,
  timeSlots,
  occupied,
  picture,
  group,
  coaches,
  rooms,
  today,
  add,
  md,
  time,
  balance,
  selectCard,
  cardIssue,
  reserve,
  paidStatus,
  status,
  dateText,
  area,
  venue,
} from './model';
import { Heading, Row, Actions, Sheet, Picker, Week, Summary, Person, Stepper, Toggle, Tabs, StudioMark } from './Shared';
import { Pass, PlanPreview } from './Pass';

function VenueAddressRow() {
  const { go } = useDance();
  return (
    <Row icon={MapPin} label="场馆地址" onClick={() => go('map')}>
      {area}
      <span className="ad-street">{venue.park}{venue.room}</span>
    </Row>
  );
}

export function Rent() {
  const { go } = useDance();
  return (
    <>
      <Heading title="可租舞房" action="我的租赁" onClick={() => go('rentals')} />
      {rooms.map((r, i) => (
        <div className="ad-room-card" key={r.name}>
          <button onClick={() => go('room/' + i)}>
            <AppImage src={art(r.img)} alt={r.name} />
          </button>
          <div className="ad-between">
            <button onClick={() => go('room/' + i)}>
              <h2>{r.name}</h2>
              <small>{r.area}㎡ · {r.max}人</small>
            </button>
            <span>
              <strong>¥{r.price}</strong> / 小时
            </span>
            <button className="ad-btn" onClick={() => go('hours/' + i)}>
              预约
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
export function Room() {
  const { go, id } = useDance(),
    r = rooms[id];
  const [index, set] = useState(0);
  const photos = [r.img, 'lobby', 'door', 'class'];
  return (
    <>
      <button className="ad-bleed ad-gallery" onClick={() => set((index + 1) % photos.length)}>
        <AppImage src={art(photos[index])} alt={['教室', '前台', '入口', '课堂'][index]} />
        <span>{index + 1}/4</span>
      </button>
      <Heading
        title={r.name}
        action={
          <span>
            <strong>¥{r.price}</strong> / 小时
          </span>
        }
      />
      <div className="ad-features">
        <span>
          <FrameCorners />
          {r.area}㎡
        </span>
        <span>
          <Users />
          容纳{r.max}人
        </span>
      </div>
      <h3>设施配备</h3>
      <div className="ad-features ad-equipment">
        <span>
          <FrameCorners />
          全身镜
        </span>
        <span>
          <SpeakerHigh />
          音响
        </span>
        <span>
          <Snowflake />
          空调
        </span>
        <span>
          <Stack />
          木地板
        </span>
      </div>
      <VenueAddressRow />
      <Row icon={FileText} label="租赁须知" onClick={() => go('rule/3')} />
      <Actions>
        <button onClick={() => go('hours/' + id)}>选择时间</button>
      </Actions>
    </>
  );
}

export function Slots() {
  const { data, go, id, page } = useDance(),
    rent = page === 'hours';
  const [date, choose] = useState(add(today, rent ? 2 : 1));
  const [hours, set] = useState([]);
  const c = coaches[id],
    room = rooms[id];
  const kind = rent ? 'rent' : 'private';
  const times = timeSlots[kind];
  const unavailable = (hour) =>
    closed({ kind, hour, date }) ||
    occupied(data, { kind, date, hour, room: rent ? Number(id) : 1, coach: rent ? undefined : Number(id) });
  function pick(h) {
    if (!rent || !hours.length) return set([h]);
    if (hours.includes(h)) return set(hours.slice(0, hours.indexOf(h)));
    if (h === hours[0] - 1) return set([h, ...hours]);
    if (h === hours.at(-1) + 1) return set([...hours, h]);
    set([h]);
  }
  return (
    <>
      {!rent && (
        <div className="ad-summary">
          <AppImage src={art(c.img)} alt="" />
          <div>
            <h2>{c.name}</h2>
            <b>{c.title}私教</b>
            <p>一对一 · 60分钟</p>
            <strong>¥350</strong> / 节
          </div>
        </div>
      )}
      <Week
        slots
        value={date}
        set={(v) => {
          choose(v);
          set([]);
        }}
      />
      {!rent && <h2>可约时段</h2>}
      {times.map((list, i) => {
        const Icon = [SunHorizon, Sun, Moon][i];
        return (
          <div className="ad-period" key={i}>
            <h3 className="ad-inline">
              <Icon />
              {['上午', '下午', '晚上'][i]}
            </h3>
            <div className={'ad-grid ' + (rent ? '' : 'ad-three')}>
              {list.map((h) => (
                <button
                  key={h}
                  disabled={unavailable(h)}
                  onClick={() => pick(h)}
                  aria-pressed={hours.includes(h)}
                >
                  {rent ? range({ hour: h }) : time(h)}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <Actions>
        {rent && (
          <span>
            已选{hours.length}小时 <strong>¥{room.price * hours.length}</strong>
          </span>
        )}
        <button
          disabled={!hours.length}
          onClick={() =>
            go((rent ? 'hire/' : 'private/') + id + '/' + date + '/' + hours[0] + '-' + hours.length)
          }
        >
          下一步
        </button>
      </Actions>
    </>
  );
}

const purposes = ['排练', '个人练习', '拍摄', '其他'];
export function Confirm() {
  const { data, id, arg, extra, page, create, preferredCardId } = useDance();
  const rent = page === 'hire',
    priv = page === 'private',
    wait = page === 'wait';
  const [person, setPerson] = useState(data.name);
  const [note, edit] = useState('');
  const [count, setCount] = useState(5);
  const [purpose, choose] = useState(0);
  const [sheet, open] = useState('');
  const [agree, check] = useState(false);
  const [hour, hours] = (extra || '').split('-').map(Number);
  const b = {
    ...(!rent && !priv
      ? group(arg, Number(id))
      : rent
        ? { kind: 'rent', room: Number(id), count, use: purposes[purpose], date: arg, hour, hours }
        : { kind: 'private', room: 1, coach: Number(id), date: arg, hour, note }),
    person,
  };
  const [cardId, setCardId] = useState(preferredCardId);
  const [choice, setChoice] = useState();
  const card = b.kind === 'group' && selectCard(data, { ...b, cardId });
  const issue = b.kind === 'group' && (card ? cardIssue(data, card, b) : '暂无可用会员卡');
  const left = card && balance(data, card.id);
  const deduction = issue
    ? ''
    : left === null
      ? '本卡不限次，不扣次数。'
      : wait
        ? '补位成功后扣除 1 次。'
        : '预约成功后扣除 1 次。';
  const label = rent ? '租赁须知' : wait ? '课程候补规则' : '预约须知';
  return (
    <>
      <Summary item={b} detail={!rent} />
      {rent ? (
        <Row label="联系人" onClick={() => open('联系人')}>
          {person}
        </Row>
      ) : (
        <Person value={person} set={setPerson} />
      )}
      {(rent || priv) && (
        <Row icon={Phone} label="联系电话">
          {data.phone}
        </Row>
      )}
      {rent ? (
        <>
          <Row label="使用人数">
            <span className="ad-count">
              <button aria-label="减少人数" disabled={count <= 1} onClick={() => setCount(count - 1)}>
                −
              </button>
              {count}人
              <button aria-label="增加人数" disabled={count >= rooms[id].max} onClick={() => setCount(count + 1)}>
                ＋
              </button>
            </span>
          </Row>
          <Row label="用途" onClick={() => open('用途')}>
            {b.use}
          </Row>
          <h3>费用明细</h3>
          <Row label={title(b) + '费'}>
            ¥{rooms[id].price} × {hours}小时
          </Row>
          {sheet === '用途' && (
            <Picker name="选择用途" items={purposes} value={purpose} select={choose} close={() => open('')} />
          )}
          {sheet === '联系人' && (
            <Sheet title={sheet} close={() => open('')}>
              <input
                aria-label="联系人"
                value={person}
                maxLength={18}
                onChange={(e) => setPerson(e.target.value)}
              />
              <Actions>
                <button disabled={!person.trim()} onClick={() => open('')}>
                  确定
                </button>
              </Actions>
            </Sheet>
          )}
        </>
      ) : priv ? (
        <>
          <h3>预约备注</h3>
          <textarea
            value={note}
            onChange={(e) => edit(e.target.value)}
            placeholder="请输入（选填）"
            maxLength={200}
          />
          <small>{note.length} / 200</small>
          <Row label="费用">
            <strong>¥350</strong>
          </Row>
          <p className="ad-hint">教练确认后再支付</p>
        </>
      ) : (
        <>
          <Row
            label={wait ? '课程卡种' : '支付方式'}
            icon={CreditCard}
            onClick={() => {
              setChoice(card?.id);
              open('选择会员卡');
            }}
          >
            {issue || card.name + (left === null ? '（不限次）' : '（剩' + left + '次）')}
          </Row>
          {wait ? (
            <Row label="预计排位">
              <strong>第 2 位</strong>
            </Row>
          ) : (
            !issue && (
              <>
                <Row label="本次扣除">
                  <strong>{left === null ? '不扣次' : '1 次'}</strong>
                </Row>
                {left !== null && (
                  <Row label="预约后剩余">
                    <strong>{left - 1} 次</strong>
                  </Row>
                )}
              </>
            )
          )}
          <h3>{wait ? '候补规则' : label}</h3>
          <ul>
            {wait && <li>有空位时按顺序补位。</li>}
            {!issue && <li>{deduction}</li>}
            {wait ? (
              <li>可随时退出候补。</li>
            ) : (
              <>
                <li>若无法按时上课，请至少提前 2 小时取消预约。{left !== null && '已扣次数退回原卡。'}</li>
                <li>迟到超过 10 分钟，可能无法进入课堂。</li>
              </>
            )}
          </ul>
          {sheet === '选择会员卡' && (
            <Sheet title="选择会员卡" close={() => open('')}>
              {data.cards.map((c) => {
                const reason = cardIssue(data, c, b);
                const selected = !reason && c.id === choice;
                return (
                  <button
                    className="ad-choice-card"
                    key={c.id}
                    disabled={!!reason}
                    aria-pressed={selected}
                    onClick={() => setChoice(c.id)}
                  >
                    <Pass card={c} issue={reason} />
                    {selected ? <CheckCircle weight="fill" /> : <span />}
                  </button>
                );
              })}
              {!data.cards.length && <p className="ad-empty">暂无会员卡</p>}
              <Actions>
                <button
                  onClick={() => {
                    setCardId(choice);
                    open('');
                  }}
                >
                  确定
                </button>
              </Actions>
            </Sheet>
          )}
        </>
      )}
      {!priv && (
        <div className="ad-agree">
          <button role="checkbox" aria-checked={agree} onClick={() => check(!agree)}>
            <span>{agree && <Check weight="bold" />}</span>我已阅读并同意
          </button>
          <button onClick={() => open('rules')}>《{label}》</button>
        </div>
      )}
      {sheet === 'rules' && (
        <Sheet title={label} close={() => open('')}>
          <p>
            {rent
              ? '按连续时段计费，预约成功后可在我的租赁中取消，费用按原支付方式退回。请遵守人数限制，爱护场地设施。'
              : wait
                ? '满员时按提交顺序排队，退出候补将失去当前排位。' + deduction
                : deduction + '请提前 10 分钟到场。如需取消，请至少提前 2 小时操作。'}
          </p>
          <Actions>
            <button
              onClick={() => {
                check(true);
                open('');
              }}
            >
              我已阅读
            </button>
          </Actions>
        </Sheet>
      )}
      <Actions>
        {rent && (
          <span>
            <strong>¥{amount(b)}</strong>
          </span>
        )}
        <button
          disabled={!!issue}
          onClick={() => {
            if (!priv && !agree) return notify('请先阅读并同意' + label);
            if (!person.trim()) return open('联系人');
            create(reserve(data, card ? { ...b, cardId: card.id } : b));
          }}
        >
          {priv ? '提交预约' : rent ? '立即支付' : wait ? '确认候补' : '确认预约'}
        </button>
      </Actions>
    </>
  );
}

export function Reservations() {
  const { data, page, go } = useDance(),
    rent = page === 'rentals';
  const [tab, set] = useState(0);
  const list = rent ? ['全部', '待使用', '已完成', '已取消'] : ['全部', '已预约', '候补中', '已结束'];
  const records = data.records.filter(
    (r) =>
      (rent ? r.kind === 'rent' : r.kind === 'group' || r.kind === 'private') &&
      (tab === 0 || (tab === 3 && !rent ? !active(r) : r.status === list[tab])),
  );
  return (
    <>
      <Tabs mode="ad-under" list={list} value={tab} set={set} />
      {records.map((r) => (
        <button
          className="ad-entry"
          key={r.id}
          onClick={() =>
            go((r.status === '待支付' ? 'order/' : r.status === '已签到' ? 'attendance/' : 'record/') + r.id)
          }
        >
          <div className="ad-line">
            <AppImage src={art(picture(r))} alt="" />
            <div>
              <b>{rent ? rooms[r.room].name : title(r)}</b>
              <p>{dateText(r.date)}</p>
              <p>{!rent && coaches[r.coach].name + ' · '}{range(r)}</p>
              {rent && <strong>¥{amount(r)}</strong>}
            </div>
            <span className="ad-badge" data-active={active(r)}>{status(r)}</span>
            <CaretRight />
          </div>
        </button>
      ))}
      {!records.length && <p className="ad-empty">暂无相关记录</p>}
    </>
  );
}

export function Record() {
  const { data, go, item: b, act, page, save } = useDance();
  const [cancel, show] = useState(false);
  const rent = b.kind === 'rent',
    pending = b.status === '待确认',
    queue = b.status === '候补中',
    attended = b.status === '已签到',
    ok = page === 'success' && b.status === '已预约',
    done = page === 'checked' && attended;
  const card = b.kind === 'group' && data.cards.find((c) => c.id === b.cardId);
  const type = queue ? 1 : 2;
  const cancelTitle = queue ? '退出候补' : rent ? '取消租赁' : pending ? '取消申请' : '取消预约';
  if (b.status === '待支付')
    return (
      <>
        <Summary item={b} />
        <p className="ad-notice">{rent ? '请完成支付' : '教练已确认，请完成支付'}</p>
        <Actions>
          <button onClick={() => go('order/' + b.id)}>查看订单</button>
        </Actions>
      </>
    );
  return (
    <>
      {(ok || pending || queue || done) && (
        <div className="ad-result">
          {pending || queue ? <Clock /> : <CheckCircle weight={done ? 'fill' : 'regular'} />}
          <h1>{queue ? '候补第 2 位' : pending ? '等待教练确认' : done ? '签到成功' : '预约成功'}</h1>
          {queue ? '前面还有 1 人' : pending ? '教练将在收到申请后尽快确认' : ok ? '请提前 10 分钟到场。' : ''}
        </div>
      )}
      {(pending || queue) && (
        <Stepper steps={queue ? ['已提交', '排队中', '补位成功'] : ['提交预约', '教练确认', '支付']} at={1} />
      )}
      {rent ? (
        <>
          <AppImage className="ad-room-photo" src={art(picture(b))} alt="" />
          <Heading title={rooms[b.room].name} action={<span className="ad-badge" data-active={active(b)}>{b.status}</span>} />
          <Row icon={CalendarBlank} label={dateText(b.date)} />
          <Row icon={Clock} label={range(b)} />
          <Row icon={Users} label="使用人数">
            {b.count} 人 · {b.use}
          </Row>
        </>
      ) : attended && !done ? (
        <>
          <AppImage className="ad-room-photo" src={art(picture(b))} alt="" />
          <Heading title={title(b)} action={<span className="ad-badge ad-inline"><CheckCircle weight="fill" />已签到</span>} />
          <Row label="课程时间">
            {md(b.date)} {range(b)}
          </Row>
        </>
      ) : null}
      <section className={rent || attended ? '' : 'ad-ticket'}>
        {!rent && (!attended || done) && (
          <>
            <Summary item={b} detail />
            {!ok && !pending && !queue && !done && (
              <Row label="预约状态">
                <span className="ad-badge" data-active={active(b)}>{b.status}</span>
                {b.status === '已取消' && b.refund && ' · 已模拟退款 ¥' + amount(b)}
                {b.charged && b.status === '已取消' && ' · 1 次已退回' + card.name}
              </Row>
            )}
          </>
        )}
        <Row icon={User} label={rent ? '联系人' : '上课人'}>
          {b.person}
        </Row>
        {attended && (
          <>
            <Row icon={Clock} label="签到时间">
              {b.checkTime}
            </Row>
            <Row label="签到方式">到店扫码（模拟）</Row>
          </>
        )}
        {card && (
          <Row icon={CreditCard} label="会员卡">
            {card.name} ·{' '}
            {card.uses === null
              ? '不限次'
              : !b.charged
                ? '未扣次'
                : b.status === '已取消'
                  ? '已返还 1 次'
                  : '扣除 1 次'}
          </Row>
        )}
        {ok && card && card.uses !== null && <Row label="剩余次数">{balance(data, card.id)} 次</Row>}
        {(rent || b.kind === 'private') && (
          <Row label={b.refund ? '已退款' : pending ? '费用' : paidStatus(b)}>
            <strong>¥{amount(b)}</strong>
          </Row>
        )}
        {b.note && <Row label="预约备注">{b.note}</Row>}
        {pending || queue ? (
          <Row icon={Bell} label="消息提醒">
            <Toggle
              label="消息提醒"
              value={data.alerts[type]}
              set={(val) => save({ alerts: data.alerts.map((v, i) => (i === type ? val : v)) })}
            />
          </Row>
        ) : (
          !ok &&
          !attended && (
            <>
              <VenueAddressRow />
              <Row label={rent ? '订单号' : '预约编号'}>
                <button className="ad-inline" onClick={() => copy(b.id)}>
                  {b.id}
                  <Copy />
                </button>
              </Row>
            </>
          )
        )}
      </section>
      <Actions>
        {ok ? (
          <>
            <button className="ad-outline" onClick={() => go()}>
              返回首页
            </button>
            <button onClick={() => go('record/' + b.id, true)}>查看预约</button>
          </>
        ) : done ? (
          <>
            <button className="ad-outline" onClick={() => go('history')}>
              查看签到记录
            </button>
            <button onClick={() => go('me')}>完成</button>
          </>
        ) : active(b) ? (
          <>
            <button className="ad-outline" onClick={() => show(true)}>
              {cancelTitle}
            </button>
            {!queue && (
              <button onClick={() => go(rent ? 'map' : pending ? 'bookings' : 'scan/' + b.id)}>
                {rent ? '到店指引' : pending ? '查看预约' : '到店签到'}
              </button>
            )}
          </>
        ) : (
          <button
            onClick={() => go(rent ? 'hours/' + b.room : b.kind === 'private' ? 'slots/' + b.coach : 'schedule')}
          >
            {attended ? '再次预约' : '重新预约'}
          </button>
        )}
      </Actions>
      {cancel && (
        <Sheet title={'确定' + cancelTitle + '？'} close={() => show(false)}>
          <p>
            {queue
              ? '退出后将失去当前排位，会员卡不会扣次。'
              : b.charged
                ? '取消后将返还 1 次至' + card.name + '。'
                : card
                  ? '本卡不限次，取消后将释放预约名额。'
                  : pending
                    ? '取消后，教练将不再收到本次申请。'
                    : '预计原路退回 ¥' + amount(b) + '.00（模拟）'}
          </p>
          <Actions>
            <button className="ad-outline" onClick={() => show(false)}>
              {queue ? '继续候补' : rent ? '保留租赁' : '保留预约'}
            </button>
            <button
              onClick={() => {
                act('取消');
                show(false);
              }}
            >
              {queue ? '确认退出' : '确认取消'}
            </button>
          </Actions>
        </Sheet>
      )}
    </>
  );
}

export function Scan() {
  const { item, act, go } = useDance();
  return (
    <div className="ad-bleed ad-scanner">
      <div className="ad-checkin image-background" style={imageBackground(art('lobby'))}>
        <div>
          <b>{venue.name}</b>
          <AppImage src={checkinDemo} alt="模拟签到码" />
          到店签到 · 演示
        </div>
      </div>
      <h3>点击下方按钮模拟签到</h3>
      {item.status === '已预约' ? (
        <button className="ad-btn" onClick={() => act('签到', 'checked/' + item.id)}>
          模拟扫码签到
        </button>
      ) : (
        <button onClick={() => go('bookings')}>查看预约</button>
      )}
    </div>
  );
}

export function Orders() {
  const { go, data } = useDance();
  const [tab, set] = useState(0);
  const options = ['全部', '待支付', '已支付', '已取消'];
  const records = data.records.filter(
    (b) => b.kind !== 'group' && b.status !== '待确认' && (tab === 0 || paidStatus(b) === options[tab]),
  );
  return (
    <>
      <Tabs mode="ad-under" list={options} value={tab} set={set} />
      {records.map((b) => (
        <div className="ad-order-row" key={b.id}>
          <button className="ad-line" onClick={() => go('order/' + b.id)}>
            {b.kind === 'card' ? (
              <span className="ad-mini" data-plan={b.planId}>
                <StudioMark />
              </span>
            ) : (
              <AppImage src={art(picture(b))} alt="" />
            )}
            <div>
              <h3>{title(b)}</h3>
              <p>
                {md(b.date)} {b.orderedTime || time(b.hour)}
              </p>
              <strong>¥{amount(b)}</strong>
            </div>
            <span className="ad-badge" data-active={b.status === '待支付'}>{paidStatus(b)}</span>
          </button>
          {b.status === '待支付' && (
            <button className="ad-btn" onClick={() => go('pay/' + b.id)}>
              去支付
            </button>
          )}
        </div>
      ))}
      {!records.length && <p className="ad-empty">暂无相关订单</p>}
    </>
  );
}

export function Order() {
  const { page, item: b, go, act, data } = useDance();
  const [show, open] = useState(false);
  const paying = b.status === '待支付',
    rent = b.kind === 'rent',
    card = b.kind === 'card',
    price = '¥' + amount(b) + '.00';
  const issued = card && data.cards.find((c) => c.id === b.cardId);
  if (page === 'pay' && paying)
    return (
      <>
        <div className="ad-result">
          支付金额<h1 className="ad-money">{price}</h1>
        </div>
        {card ? <PlanPreview plan={b.plan} /> : <Row label="商品">{title(b)}</Row>}
        <Row label="收款方">{venue.name}（演示）</Row>
        <Row icon={WechatLogo} label="微信支付">
          <CheckCircle weight="fill" />
        </Row>
        <p className="ad-hint">演示支付，不会实际扣款。</p>
        <Actions>
          {card && (
            <button className="ad-outline" onClick={() => go('order/' + b.id, true)}>
              查看订单
            </button>
          )}
          <button onClick={() => act('支付', 'paid/' + b.id)}>确认支付 {price}</button>
        </Actions>
      </>
    );
  if (page === 'paid' && paidStatus(b) === '已支付')
    return (
      <>
        <div className="ad-result">
          <CheckCircle weight="fill" />
          <h1>{rent ? '预订成功' : '支付成功'}</h1>
          {!rent && <strong>{price}</strong>}
        </div>
        {rent ? (
          <>
            <AppImage className="ad-room-photo" src={art(picture(b))} alt="" />
            <Heading title={rooms[b.room].name} />
            <Row icon={CalendarBlank} label={dateText(b.date)} />
            <Row icon={Clock} label={range(b)} />
            <Row icon={Users} label={b.count + ' 人 · ' + b.use} />
            <Row label="已支付">
              <strong>¥{amount(b)}</strong>
            </Row>
          </>
        ) : (
          <section className="ad-ticket">
            {card ? <Pass card={issued} /> : <Summary item={b} />}
            <Row label="支付方式">微信支付（模拟）</Row>
            <Row label="订单编号">{b.id}</Row>
          </section>
        )}
        <Actions>
          <button className="ad-outline" onClick={() => go(rent ? '' : 'order/' + b.id)}>
            {rent ? '返回首页' : '查看订单'}
          </button>
          <button onClick={() => go(card ? 'card/' + b.cardId : 'record/' + b.id)}>
            查看{card ? '会员卡' : rent ? '租赁' : '预约'}
          </button>
        </Actions>
      </>
    );
  return (
    <>
      <div className="ad-notice">
        <Clock />
        <h2>{paidStatus(b)}</h2>
        {paying && !rent && !card && '教练已确认，请及时完成支付。'}
      </div>
      {issued ? (
        <Pass card={issued} />
      ) : card ? (
        <PlanPreview plan={b.plan} status={b.status} />
      ) : (
        <Summary item={b} detail />
      )}
      <Row icon={User} label={card ? '购卡人' : '预约人'}>
        {b.person}
      </Row>
      <Row label="订单编号">
        <button className="ad-inline" onClick={() => copy(b.id)}>
          {b.id}
          <Copy />
        </button>
      </Row>
      <h3>费用明细</h3>
      <Row label={title(b)}>{price}</Row>
      <Row label="合计">
        <strong>{price}</strong>
      </Row>
      <Actions>
        {paying ? (
          <>
            <button className="ad-outline" onClick={() => open(true)}>
              取消订单
            </button>
            <button onClick={() => go('pay/' + b.id)}>立即支付</button>
          </>
        ) : card && !issued ? (
          <button onClick={() => go('buy-card?plan=' + b.planId)}>重新购买</button>
        ) : (
          <button onClick={() => go(card ? 'card/' + b.cardId : 'record/' + b.id)}>
            查看{card ? '会员卡' : rent ? '租赁' : '预约'}
          </button>
        )}
      </Actions>
      {show && (
        <Sheet title="确定取消订单？" close={() => open(false)}>
          <Actions>
            <button className="ad-outline" onClick={() => open(false)}>
              保留订单
            </button>
            <button
              onClick={() => {
                act('取消');
                open(false);
              }}
            >
              确认取消
            </button>
          </Actions>
        </Sheet>
      )}
    </>
  );
}
