import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Phone, MapPin, Clock, CheckCircle, ShieldCheck, CaretRight, Headset } from '@phosphor-icons/react';
import { Header, Row, Empty, Estate, Tabs, Grid, Pictures } from './Shared';
import { RepairTimePicker } from './VisitSchedule';
import { art, background, useCommunity, toast, now, date, mask, phonePattern } from './model';

export function Bills() {
  const { go, room, data } = useCommunity();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.has('paid') ? '已缴账单' : '待缴账单');
  const [checked, check] = useState(true);
  const paid = tab === '已缴账单';
  const months = paid ? (data.paid ? [12, 11] : [11]) : data.paid ? [] : [12];
  return (
    <div className="y-bills">
      <Header title="物业缴费" scene="" action={<button onClick={() => setTab('已缴账单')}>缴费记录</button>} />
      <div className="y-bills-estate">
        <h2>
          <Estate />
        </h2>
        <p className="y-line" title={room}>
          {room}
        </p>
      </div>
      <Tabs items={['待缴账单', '已缴账单']} value={tab} onChange={setTab} />
      {months.map((m) => (
        <section key={m} className="y-card y-bill">
          <div className="y-between">
            {paid ? (
              <h3>{m}月物业费</h3>
            ) : (
              <label>
                <input type="checkbox" aria-label="选择账单" checked={checked} onChange={() => check(!checked)} />
                {m}月物业费
              </label>
            )}
            <em className={paid ? 'paid' : ''}>{paid ? '已缴费' : '待缴费'}</em>
          </div>
          <strong style={background('billArt')}>
            <span>¥</span>268.00
          </strong>
          <div className="y-between">
            <small>
              账期 2026.{m}.01–{m}.{m === 12 ? 31 : 30}
              <br />
              缴费截止 2026.{m}.{m === 12 ? 31 : 30}
            </small>
            <button className="y-link" onClick={() => go('bill/' + m)}>
              账单详情 <CaretRight weight="bold" />
            </button>
          </div>
        </section>
      ))}
      {!months.length && <Empty>暂无待缴账单</Empty>}
      <button className="y-bill-help" onClick={() => go('contact')}>
        <Headset /> 如有疑问，请联系物业
      </button>
      {!paid && months.length > 0 && (
        <footer className="y-footer">
          <label>
            <input type="checkbox" checked={checked} onChange={() => check(!checked)} /> 全选
          </label>
          <span>
            合计 <b>¥{checked ? '268.00' : '0.00'}</b>
          </span>
          <button disabled={!checked} className="y-pill" onClick={() => go('bill')}>
            去缴费
          </button>
        </footer>
      )}
    </div>
  );
}
export function Bill() {
  const { go, data, save, confirm, estate, room } = useCommunity();
  const m = useParams().month === '11' ? 11 : 12;
  const paid = m === 11 || data.paid;
  const end = m === 11 ? 30 : 31;
  return (
    <>
      <Header title="账单详情" scene="billSky" mode="short" />
      <section className="y-card">
        <div className="y-receipt">
          <img src={art('homes')} alt="" />
          <div>
            <h3>{m}月物业费</h3>
            <strong>¥ 268.00</strong>
            <em>{paid ? '已缴费' : '待缴费'}</em>
          </div>
        </div>
        <Row icon="house" label="房屋信息">
          {estate} {room}
        </Row>
        <Row icon="events" label="计费周期">
          2026.{m}.01–{m}.{end}
        </Row>
        <Row icon="history" label="缴费截止">
          2026.{m}.{end}
        </Row>
      </section>
      <section className="y-card">
        <h3>费用明细</h3>
        <Row
          icon="bills"
          label={
            <>
              物业服务费<small>100㎡ × 2.50元/㎡</small>
            </>
          }
        >
          ¥250.00
        </Row>
        <Row icon="water" label="公共能耗费">
          ¥18.00
        </Row>
        <div className="y-between">
          <b>应缴合计</b>
          <h2 className="y-orange">¥268.00</h2>
        </div>
      </section>
      <section className="y-card">
        <h3>支付方式</h3>
        <Row icon={<CheckCircle weight="fill" />} label="微信支付（模拟）">
          <small className="y-meta">{paid ? '已支付' : '已选择'}</small>
        </Row>
      </section>
      {paid ? (
        <button className="y-outline" onClick={() => go('bills?paid')}>
          缴费记录
        </button>
      ) : (
        <button
          className="y-primary"
          onClick={() =>
            confirm('模拟支付', '确认支付 12 月物业费 ¥268.00？不会产生真实扣款。', () => {
              if (save({ paid: true })) {
                toast('模拟缴费成功');
                go('bills?paid', true);
              }
            })
          }
        >
          确认支付 ¥268.00
        </button>
      )}
    </>
  );
}

const types = ['水电维修', '门窗维修', '公共设施', '其他'];
const icons = ['water', 'window', 'park', 'repairOther'];
export function Repair() {
  const { estate, room, go, data, save, state, open } = useCommunity();
  const [appointment, setAppointment] = useState(() => ({ day: date(1), slot: '14:00–16:00' }));
  const [, month, day] = appointment.day.split('-');
  const [type, setType] = useState(0);
  const [images, setImages] = useState(['pipe']);
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (!f.name.trim() || !f.text.trim()) return toast('请填写问题描述和联系人');
    const id = String(Date.now());
    const repair = {
      id,
      type: types[type],
      title: f.text.trim().slice(0, 12),
      text: f.text,
      images,
      time: appointment.day + ' ' + appointment.slot,
      created: now(),
      status: '已提交报修',
      name: f.name,
      phone: mask(f.phone),
    };
    if (save({ repairs: [repair, ...data.repairs], read: data.read.filter((i) => i !== 0) }))
      go('progress/' + id, true);
  }
  return (
    <form className="y-repair" onSubmit={submit}>
      <Header
        title="在线报修"
        scene="repairSky"
        action={
          <button type="button" onClick={() => go('repairs')}>
            报修记录
          </button>
        }
      />
      <div className="y-card">
        <Row icon="repairHome" label={estate + ' ' + room} onClick={() => go('switch')} />
      </div>
      <section className="y-card">
        <h3>报修类型</h3>
        <Grid items={icons} names={types} selected={icons[type]} onChoose={(_, i) => setType(i)} />
      </section>
      <section className="y-card">
        <h3>问题描述</h3>
        <textarea
          name="text"
          aria-label="问题描述"
          required
          maxLength={500}
          placeholder="请描述故障位置和具体问题"
          defaultValue="厨房水槽下方水管漏水，麻烦安排师傅上门检查。"
        />
        <Pictures images={images} onChange={setImages} />
      </section>
      <section className="y-card y-repair-contact">
        <Row
          icon="repairDate"
          label="上门时间"
          onClick={() => open('选择上门时间', <RepairTimePicker value={appointment} onConfirm={setAppointment} />)}
        >
          {Number(month)}月{Number(day)}日 {appointment.slot}
        </Row>
        <Row icon="repairUser" label="联系人">
          <input aria-label="联系人" name="name" defaultValue={state.name} required maxLength={15} />
        </Row>
        <Row icon="repairPhone" label="联系电话">
          <input
            aria-label="联系电话"
            name="phone"
            type="tel"
            defaultValue={state.phone}
            pattern={phonePattern}
            required
          />
        </Row>
      </section>
      <button className="y-primary">提交报修</button>
    </form>
  );
}
export function Repairs() {
  const { data, go } = useCommunity();
  return (
    <>
      <Header title="报修记录" />
      <section className="y-card">
        {data.repairs.map((r) => (
          <Row
            key={r.id}
            label={
              <>
                <b>{r.title}</b>
                <small className="y-meta">{r.created}</small>
              </>
            }
            onClick={() => go('progress/' + r.id)}
          >
            <small className="y-meta">{r.status}</small>
          </Row>
        ))}
        {!data.repairs.length && <Empty />}
      </section>
      <button className="y-primary" onClick={() => go('repair')}>
        在线报修
      </button>
    </>
  );
}
export function Progress() {
  const { data, save, go, estate, room, confirm, open } = useCommunity();
  const { id } = useParams();
  const r = id ? data.repairs.find((x) => x.id === id) : data.repairs[0];
  if (!r) return <Repairs />;
  const assigned = r.id === '1';
  const cancelled = r.status === '已取消';
  const history = [['已提交报修', r.created, r.text]];
  if (assigned) history.unshift(['已派单', '12月15日 10:30', '王师傅已接单。'], ['物业已受理', '12月15日 10:15']);
  if (cancelled) history.unshift(['已取消', r.cancelled]);
  const icon = icons[types.indexOf(r.type)];
  const contact = () =>
    assigned ? open('联系师傅', '王师傅 · 水电维修，演示工单不提供真实电话。') : go('contact');
  return (
    <div className="y-progress">
      <Header title="报修进度" scene="fix">
        <h2>
          <img src={art('fixStatus')} alt="" />
          {r.status}
        </h2>
        <small>{cancelled ? '本次报修已取消' : assigned ? '师傅已接单，请保持电话畅通' : '等待物业受理'}</small>
      </Header>
      <section className="y-card y-repair-summary">
        <div className="y-repair-info">
          <img src={art(assigned ? 'tapIcon' : icon)} alt="" />
          <div>
            <h3>{r.title}</h3>
            <Row icon={assigned ? 'fixType' : icon} label={r.type} />
            <Row icon="repairHome" label={estate + ' ' + room} />
            <Row icon="repairDate" label={'预约 ' + r.time} />
          </div>
        </div>
        {assigned ? (
          <button className="y-worker" aria-label="联系王师傅" onClick={contact}>
            <img src={art('worker')} alt="" />
            王师傅
            <Phone weight="fill" />
          </button>
        ) : (
          <Row icon="repairUser" label={r.name}>
            {r.phone}
          </Row>
        )}
      </section>
      <section className="y-card">
        <h3>进度跟踪</h3>
        <ol className="y-repair-history">
          {history.map(([title, time, text]) => (
            <li key={title}>
              <em>{title}</em>
              <small>{time}</small>
              {text && <p>{text}</p>}
            </li>
          ))}
        </ol>
        <div className="y-pictures">
          {!assigned && r.images.map((src, i) => <img key={i} src={art(src)} alt="报修图片" />)}
        </div>
      </section>
      {cancelled ? (
        <button className="y-primary" onClick={() => go('repair')}>
          重新报修
        </button>
      ) : (
        <div className="y-flex">
          <button
            className="y-outline"
            onClick={() =>
              confirm(
                '取消报修',
                '确定取消此报修工单吗？',
                () =>
                  save({
                    repairs: data.repairs.map((x) => (x === r ? { ...r, status: '已取消', cancelled: now() } : x)),
                  }),
                '确认取消'
              )
            }
          >
            取消报修
          </button>
          <button className="y-primary" onClick={contact}>
            {assigned ? '联系师傅' : '联系物业'}
          </button>
        </div>
      )}
    </div>
  );
}
export function Contact() {
  const { data, room, open, save } = useCommunity();
  const [params] = useSearchParams();
  const [text, setText] = useState('');
  const [empty, setEmpty] = useState(false);
  function records() {
    const messages = data.feedback.filter((item) => item.kind === '留言');
    open(
      '我的留言',
      messages.length ? (
        messages.map((message, i) => (
          <section key={i} className="y-contact-message">
            <small className="y-meta">{message.time}</small>
            <p>{message.text}</p>
          </section>
        ))
      ) : (
        <Empty>暂无留言</Empty>
      )
    );
  }
  function submit(e) {
    e.preventDefault();
    if (!text.trim()) {
      setEmpty(true);
      e.currentTarget.elements.message.focus();
      return;
    }
    const message = {
      kind: '留言',
      topic: '物业服务',
      text: text.trim(),
      location: room,
      images: [],
      time: now(),
    };
    if (save({ feedback: [message, ...data.feedback] })) {
      setText('');
      toast('留言已保存到本机');
    }
  }
  return (
    <div className="y-contact">
      <Header title="联系物业" scene="letter" action={<button onClick={records}>我的留言</button>}>
        <Estate />
        <h2>物业服务中心</h2>
      </Header>
      <section className="y-card">
        <Row icon={<MapPin />} label="服务地点">
          南门东侧
        </Row>
        <Row icon={<Clock />} label="服务时间">
          08:00–20:00
        </Row>
        {params.get('from') === 'switch' && <small>请到物业服务中心核对小区名称和房屋信息。</small>}
      </section>
      <form onSubmit={submit}>
        <section className="y-card">
          <div className="y-between">
            <h2>
              <img src={art('feedback')} alt="" />
              <label htmlFor="y-contact-text">在线留言</label>
            </h2>
            {empty ? <small role="alert">请填写留言内容</small> : <small>{text.length} / 500</small>}
          </div>
          <textarea
            id="y-contact-text"
            name="message"
            aria-invalid={empty}
            value={text}
            onChange={(e) => {
              setEmpty(false);
              setText(e.target.value);
            }}
            maxLength={500}
            placeholder="请描述您想咨询或需要协助的事项"
          />
        </section>
        <p className="y-center">仅供演示，留言只保存在本机</p>
        <button className="y-primary">提交留言</button>
      </form>
    </div>
  );
}

export function Feedback() {
  const { data, save, open } = useCommunity();
  const [kind, setKind] = useState('建议');
  const [topic, setTopic] = useState('环境卫生');
  const [images, setImages] = useState([]);
  function records(items) {
    open(
      '我的反馈',
      items.length ? (
        items.map((x, i) => (
          <section key={i}>
            <b>
              {x.kind} · {x.topic} · 已提交
            </b>
            <p>{x.text}</p>
            <small className="y-meta">
              {x.location} · {x.time} {x.anonymous ? '匿名' : ''}
            </small>
            <div className="y-pictures">
              {x.images.map((src, n) => (
                <img key={n} src={art(src)} alt="反馈图片" />
              ))}
            </div>
          </section>
        ))
      ) : (
        <Empty />
      )
    );
  }
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (!f.text.trim() || !f.location.trim()) return toast('请填写反馈内容和地点');
    const feedback = [{ ...f, kind, topic, images, time: now() }, ...data.feedback];
    if (save({ feedback })) {
      e.currentTarget.reset();
      setImages([]);
      records(feedback);
    }
  }
  return (
    <form onSubmit={submit}>
      <Header
        title="投诉建议"
        scene="letter"
        action={
          <button type="button" onClick={() => records(data.feedback)}>
            我的反馈
          </button>
        }
      >
        <h2>听见您的声音</h2>
      </Header>
      <section className="y-card">
        <h3>反馈类型</h3>
        <Tabs items={['投诉', '建议']} value={kind} onChange={setKind} mode="soft" />
        <h3>问题分类</h3>
        <Tabs
          mode="chips"
          items={['环境卫生', '公共设施', '物业服务', '其他']}
          value={topic}
          onChange={setTopic}
        />
        <h3>反馈内容</h3>
        <textarea
          name="text"
          required
          maxLength={500}
          placeholder="请填写您的意见或建议"
          defaultValue="希望在小区南门附近增加宠物便袋箱。"
        />
        <Pictures images={images} onChange={setImages} />
      </section>
      <section className="y-card">
        <Row icon={<MapPin />} label="事发地点">
          <input name="location" defaultValue="南门广场" required maxLength={32} />
        </Row>
        <Row
          icon={<ShieldCheck />}
          label={
            <>
              匿名提交<small>联系方式仅供物业回访使用</small>
            </>
          }
        >
          <input name="anonymous" type="checkbox" className="y-switch" defaultChecked />
        </Row>
      </section>
      <button className="y-primary">提交反馈</button>
    </form>
  );
}
