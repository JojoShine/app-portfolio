import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ChatCircle,
  Wallet,
  CreditCard,
  Headset,
  CheckCircle,
  Circle,
  CaretRight,
  Camera,
  X,
} from '@phosphor-icons/react';
import { useRental, tell } from './context';
import {
  updateList,
  addMonths,
  short,
  endDate,
  futureSlot,
  day,
  now,
  today,
  dot,
  period,
  terms,
  months,
  money,
  schedule,
  unit,
  billPeriod,
  savePayment,
  message,
} from './data';
import { Header, Photo, Panel, Foot, Empty, Hint, Chips, Row, DateField, Listing, Tabs } from './UI';
import { Tools } from './Account';

export function Payment() {
  const { lease: c, putLease, index } = useRental();
  const bill = schedule(c)[index];
  const [method, set] = useState('微信支付');
  function submit() {
    const next = savePayment(c, index, method);
    if (!next) return tell('该账单已处理');
    const path = 'receipt/' + c.id + '/' + index;
    putLease(
      next,
      path,
      message(
        'wallet',
        '账单通知',
        unit(c) + ' · ' + bill.name + ' ' + money(bill.total) + ' 已支付成功。',
        path,
        '查看支付凭证'
      )
    );
  }
  return (
    <>
      <Header title="确认支付" />
      <Panel>
        <div className="rt-amount">
          <p>{index ? '本期' : '首期'}应付（元）</p>
          <strong>{money(bill.total)}.00</strong>
          <p>{unit(c)}</p>
        </div>
        <hr />
        <Row label="账单周期">{billPeriod(bill)}</Row>
        <Row label="租金（3 个月）">{money(bill.rent)}</Row>
        {!index && <Row label="租赁押金（1 个月）">{money(bill.deposit)}</Row>}
      </Panel>
      <Panel title="支付方式">
        {['微信支付', '支付宝', '银行卡支付'].map((m, i) => {
          const Icon = [ChatCircle, Wallet, CreditCard][i];
          return (
            <button key={m} className="rt-method" aria-pressed={method === m} onClick={() => set(m)}>
              <Icon color={['#0cbb61', '#2689ed', 'var(--rt)'][i]} />
              {m}
              {method === m ? <CheckCircle weight="fill" color="var(--rt)" /> : <Circle />}
            </button>
          );
        })}
      </Panel>
      <p className="rt-note">仅模拟支付，不会产生真实扣款。支付后可在租金账单查看记录。</p>
      <Foot>
        <button className="rt-btn" onClick={submit}>
          确认支付 {money(bill.total)}.00
        </button>
      </Foot>
    </>
  );
}
export function Receipt() {
  const { lease: c, home, index, go } = useRental();
  const b = schedule(c)[index];
  return (
    <>
      <Header title="支付结果" back={() => go('bills/' + c.id, true)} />
      <Hint big icon="wallet" title="支付成功">
        {b.name}已付清
      </Hint>
      <Panel>
        <div className="rt-amount">
          <strong>{money(b.total)}.00</strong>
        </div>
        <hr />
        <Row label="租赁房屋">{unit(c)}</Row>
        <Row label="支付时间">{b.payment.time}</Row>
        <Row label="支付方式">{b.payment.method} · 模拟</Row>
        <Row label="订单编号">{c.id + '0' + (index + 1)}</Row>
      </Panel>
      <Panel>
        <Listing home={home} compact />
        <hr />
        <Row label={index ? '账单周期' : '预计入住'}>
          <span className="rt-link">{index ? billPeriod(b) : dot(c.start)}</span>
        </Row>
      </Panel>
      <Foot>
        <button className="rt-btn soft" onClick={() => go('bills/' + c.id, true)}>
          查看账单
        </button>
        <button className="rt-btn" onClick={() => go('rented/' + c.id, true)}>
          我的租房
        </button>
      </Foot>
    </>
  );
}
export function MyRental() {
  const { lease: c, go, home, contact, putLease } = useRental();
  const next = schedule(c)[c.payments.length];
  return (
    <>
      <Header title="我的租房" back={() => go('me', true)} />
      <Panel title={home.name} right={<span className="rt-status residing">租住中</span>}>
        <div className="rt-wide">
          <Photo home={home} />
        </div>
        <Row label="房屋地址">{unit(c)}</Row>
        <Row label="租赁期限">{period(c)}</Row>
      </Panel>
      <Panel
        title="下期账单"
        right={
          <button onClick={() => go('bills/' + c.id)}>
            全部账单 <CaretRight />
          </button>
        }
      >
        {next ? (
          <div className="rt-between">
            <div>
              <strong className="rt-sum">{money(next.total)}</strong>
              <p>{billPeriod(next)}</p>
            </div>
            <button className="rt-mini" onClick={() => go('pay/' + c.id + '/' + next.index)}>
              查看明细
            </button>
          </div>
        ) : (
          <p>所有账单已结清</p>
        )}
      </Panel>
      <Panel title="常用服务">
        <Tools lease={c} />
      </Panel>
      {c.request && (
        <Panel title={c.request.type + ' · 待管家确认'}>
          <p>{c.request.detail}</p>
          <button className="rt-text-action" onClick={() => putLease({ ...c, request: null }, 'rented/' + c.id)}>
            撤回申请
          </button>
        </Panel>
      )}
      <Panel>
        <Row
          label={
            <>
              <Headset color="var(--rt)" />
              联系管家
            </>
          }
          onClick={() => contact()}
        />
      </Panel>
    </>
  );
}
export function Bills() {
  const { lease: c, go } = useRental();
  const [tab, set] = useState('全部');
  const all = schedule(c);
  const next = all[c.payments.length];
  const list = all
    .slice(0, c.payments.length + 1)
    .reverse()
    .filter((b) => tab === '全部' || tab === (b.payment ? '已支付' : '待支付'));
  return (
    <>
      <Header title="租金账单" />
      <Tabs items={['全部', '待支付', '已支付']} value={tab} onChange={set} />
      <Hint icon="wallet" title={next ? '下期租金 ' + money(next.total) : '全部账单已结清'}>
        {unit(c)}
        {next && ' · ' + short(next.start) + '起'}
      </Hint>
      {list.map((b) => (
        <Panel
          key={b.index}
          title={b.name}
          right={
            <span className={b.payment ? 'rt-status' : 'rt-status pending'}>{b.payment ? '已支付' : '待支付'}</span>
          }
        >
          <p>{billPeriod(b)}</p>
          {!b.index && (
            <>
              <Row label="首期租金（3 个月）">{money(b.rent)}</Row>
              <Row label="租赁押金（1 个月）">{money(b.deposit)}</Row>
            </>
          )}
          <hr />
          <div className="rt-between">
            <h2>{money(b.total)}.00</h2>
            <button
              className="rt-mini"
              onClick={() => go((b.payment ? 'receipt/' : 'pay/') + c.id + '/' + b.index)}
            >
              {b.payment ? '查看凭证' : '去支付'}
            </button>
          </div>
        </Panel>
      ))}
      {!list.length && <Empty>暂无相关账单</Empty>}
      <p className="rt-note">本页仅展示已生成的账单。</p>
    </>
  );
}
const slots = ['09:00 – 11:00', '14:00 – 16:00', '16:00 – 18:00'];
const kinds = ['水电维修', '家电维修', '家具维修', '门窗维修', '卫浴维修', '其他'];
async function photo(file) {
  if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) throw new Error('请选择 10MB 以内的图片');
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 800 / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL('image/jpeg', 0.78);
}
export function Repair() {
  const { state, lease: c, go, save, index } = useRental();
  const old = state.repairs.find((r) => r.lease === c.id && r.id === String(index));
  const [kind, setKind] = useState(old?.kind || kinds[1]);
  const [text, setText] = useState(old?.text || '');
  const [images, update] = useState(old?.images || []);
  const [loading, busy] = useState(false);
  const [date, pick] = useState(old?.date || day(1));
  const [slot, time] = useState(old?.slot || slots[1]);
  async function add(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    busy(true);
    try {
      const src = await photo(file);
      update((prev) => [...prev, src]);
    } catch {
      tell('图片读取失败，请选择 10MB 内的常规图片');
    } finally {
      busy(false);
    }
  }
  function submit() {
    if (!text.trim()) return tell('请描述需要维修的问题');
    if (!futureSlot(date, slot)) return tell('请选择未来的上门时间');
    const r = {
      id: old?.id || String(Date.now()),
      lease: c.id,
      kind,
      text: text.trim(),
      images,
      date,
      slot,
      created: old?.created || now(),
      updated: now(),
    };
    if (
      save(
        { repairs: updateList(state.repairs, r) },
        message('tools', '报修进度', kind + ' · 预约 ' + short(date) + ' ' + slot, 'progress/' + r.id, '查看进度')
      )
    )
      go('progress/' + r.id, true);
  }
  return (
    <>
      <Header title="维修报事" right={<button onClick={() => go('repairs/' + c.id)}>报修记录</button>} />
      <Hint icon="tools" title="预约上门维修">
        {unit(c)}
      </Hint>
      <Panel title="报修类型">
        <Chips items={kinds} value={kind} onChange={setKind} />
        <h3>问题描述</h3>
        <textarea
          aria-label="问题描述"
          placeholder="请描述故障位置和具体情况"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
        />
        <div className="rt-photos">
          {images.map((src, i) => (
            <button key={i} aria-label="删除图片" onClick={() => update(images.filter((_, n) => n !== i))}>
              <AppImage src={src} alt="报修照片" />
              <X />
            </button>
          ))}
          {images.length < 3 && (
            <label>
              <Camera />
              {loading ? '读取中' : '添加图片'}
              <input hidden type="file" accept="image/*" disabled={loading} onChange={add} />
            </label>
          )}
        </div>
      </Panel>
      <Panel>
        <DateField
          label="上门时间"
          min={today()}
          value={date}
          slots={slots}
          time={slot}
          onChange={(d, s) => {
            pick(d);
            time(s);
          }}
        />
        <Row large label="联系人">
          林晓
        </Row>
        <Row large label="手机号码">
          138 **** 6208
        </Row>
      </Panel>
      <Foot>
        <button className="rt-btn" disabled={loading} onClick={submit}>
          {old ? '保存修改' : '提交报修'}
        </button>
      </Foot>
    </>
  );
}
export function RepairList() {
  const { lease: c, state, go } = useRental();
  const items = state.repairs.filter((r) => r.lease === c.id);
  return (
    <>
      <Header title="报修记录" />
      {items.length ? (
        items.map((r) => (
          <Panel key={r.id}>
            <Row label={r.kind} onClick={() => go('progress/' + r.id)}>
              等待上门
            </Row>
            <p>
              {dot(r.date)} {r.slot}
            </p>
            <p>{r.text}</p>
          </Panel>
        ))
      ) : (
        <Empty>暂无报修记录</Empty>
      )}
      <Foot>
        <button className="rt-btn" onClick={() => go('repair/' + c.id)}>
          预约维修
        </button>
      </Foot>
    </>
  );
}
export function Progress() {
  const { state, id, go, contact, open } = useRental();
  const r = state.repairs.find((item) => item.id === id);
  if (!r) return <Navigate replace to="/rental/me" />;
  const c = state.leases.find((l) => l.id === r.lease);
  return (
    <>
      <Header title="报修详情" back={() => go('repairs/' + c.id, true)} />
      <Hint icon="tools" title="等待上门">
        维修人员已模拟接单，请保持电话畅通。
      </Hint>
      <Panel title="报修信息">
        <Row label="房屋">{unit(c)}</Row>
        <Row label="维修类型">{r.kind}</Row>
        <Row label="预约时间">
          {short(r.date)} {r.slot}
        </Row>
        <hr />
        <p>{r.text}</p>
        <div className="rt-photos">
          {r.images.map((src, i) => (
            <button key={i} onClick={() => open('报修图片', <AppImage alt="报修图片" src={src} />)}>
              <AppImage src={src} alt="报修图片" />
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="服务进度">
        {['师傅已接单', '已提交报修'].map((s, i) => (
          <div key={s} className="rt-step">
            <CheckCircle weight={i ? 'regular' : 'fill'} color={i ? '#aaa' : 'var(--rt)'} />
            <div>
              <b>{s}</b>
              <p>{i ? r.created : r.updated}</p>
            </div>
          </div>
        ))}
      </Panel>
      <Foot>
        <button className="rt-btn soft" onClick={() => go('repair/' + c.id + '/' + r.id)}>
          修改预约
        </button>
        <button className="rt-btn" onClick={() => contact('联系师傅')}>
          联系师傅
        </button>
      </Foot>
    </>
  );
}
function submitRequest(c, putLease, type, detail) {
  if (c.request) return tell('已有待处理申请，请在我的租房中查看');
  const path = 'rented/' + c.id;
  putLease(
    { ...c, request: { type, detail } },
    path,
    message('paper', type + '申请已提交', unit(c) + ' · ' + detail, path, '查看进度')
  );
}
export function Renew() {
  const { home, lease: c, putLease } = useRental();
  const [n, set] = useState(12);
  const start = addMonths(c.start, c.months);
  return (
    <>
      <Header title="申请续租" />
      <Panel>
        <Listing compact home={home} />
        <hr />
        <Row label="原合同到期日">{dot(day(-1, start))}</Row>
        <Row label="当前月租金">{money(home.rent)}</Row>
      </Panel>
      <Panel title="期望续租时长">
        <Chips items={terms} value={terms[months.indexOf(n)]} onChange={(_, i) => set(months[i])} />
        <Row label="新租期开始">{dot(start)}</Row>
        <Row label="新租期结束">{dot(endDate(start, n))}</Row>
      </Panel>
      <Hint icon="paper" title="续租流程">
        提交申请后，双方确认租金和租期，再签署续租合同。
      </Hint>
      <p className="rt-note">续租申请可在「我的租房」中查看进度。</p>
      <Foot>
        <button
          className="rt-btn"
          onClick={() => submitRequest(c, putLease, '续租', dot(start) + ' – ' + dot(endDate(start, n)))}
        >
          提交续租申请
        </button>
      </Foot>
    </>
  );
}
const inspections = ['09:00', '10:00', '14:00', '16:00'];

export function Leave() {
  const { home, lease: c, putLease, choose } = useRental();
  const end = endDate(c.start, c.months);
  const [date, pick] = useState(end);
  const [slot, time] = useState('10:00');
  const [why, reason] = useState('工作变动');
  const type = date === end ? '到期退租' : '提前退租';
  const firstDay = inspections.some((s) => futureSlot(today(), s)) ? today() : day(1);
  const min = c.start > firstDay ? c.start : firstDay;
  function updateDate(d) {
    pick(d);
    if (!futureSlot(d, slot)) time(inspections.find((s) => futureSlot(d, s)) || '');
  }
  function submit() {
    if (date < min || date > end || !futureSlot(date, slot)) return tell('请在租期内选择有效的退租和验房时间');
    submitRequest(c, putLease, '退租', type + ' · ' + dot(date) + ' ' + slot + ' 验房 · ' + why);
  }
  return (
    <>
      <Header title="申请退租" />
      <Panel>
        <Listing compact home={home} />
        <hr />
        <Row label="合同到期日">{dot(end)}</Row>
        <Row label="已付押金">{money(home.rent)}</Row>
      </Panel>
      <Panel title="退租类型">
        <Chips
          cols={2}
          items={['到期退租', '提前退租']}
          value={type}
          onChange={(v) => {
            if (v === type) return;
            if (v === '提前退租' && min >= end) return tell('已无可选的提前退租日期');
            updateDate(v === '到期退租' ? end : day(-1, end));
          }}
        />
        <DateField
          label="预计退租日期"
          value={date}
          min={min}
          max={end}
          onChange={updateDate}
          note="选择合同到期日前的日期，将切换为提前退租。"
        />
        <Row
          large
          label="预约验房"
          onClick={() => choose('预约验房', inspections, slot, time, (s) => !futureSlot(date, s))}
        >
          {date && short(date)} {slot}
        </Row>
        <Row
          large
          label="退租原因"
          onClick={() => choose('退租原因', ['工作变动', '搬家', '租期届满', '其他'], why, reason)}
        >
          {why}
        </Row>
      </Panel>
      <Hint icon="keys" title="退租交接">
        验房交接后核对水电费用和押金结算明细。
      </Hint>
      <p className="rt-note">提交后可在「我的租房」查看申请进度。</p>
      <Foot>
        <button className="rt-btn" onClick={submit}>
          提交退租申请
        </button>
      </Foot>
    </>
  );
}
