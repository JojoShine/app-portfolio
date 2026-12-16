import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { visitorStatus } from './state';
import QRCode from 'qrcode';
import {
  LockOpen,
  CheckCircle,
  Circle,
  User,
  Phone,
  Users,
  Calendar,
  Clock,
  FileText,
  Car,
  PlusCircle,
  WarningCircle,
  IdentificationCard,
  DoorOpen,
  Share,
  Download,
} from '@phosphor-icons/react';
import PlateKeyboard from './PlateKeyboard';
import { VisitDatePicker, VisitTimePicker } from './VisitSchedule';
import { Header, Estate, Row, Empty, Prompt } from './Shared';
import { useCommunity, art, background, now, date, mask, phonePattern, toast, share } from './model';

export function Door() {
  const { go, data, gates, save } = useCommunity();
  const [opened, setOpened] = useState(false);
  function unlock() {
    if (save({ history: [{ gate: data.gate, time: now() }, ...data.history] })) {
      setOpened(true);
      toast('模拟开门成功，未操作真实门禁');
    }
  }
  return (
    <>
      <Header
        title="一键开门"
        mode="entrance"
        scene="gateSky"
        action={<button onClick={() => go('history')}>记录</button>}
      >
        <Estate />
      </Header>
      <button className="y-unlock" onClick={unlock}>
        <LockOpen size={52} weight="bold" />
        {opened ? '模拟已开门' : '点击开门'}
      </button>
      <p className="y-center">{data.gate} · 设备在线（演示）</p>
      <section className="y-card">
        <h3>选择门禁</h3>
        {gates.map((v, i) => (
          <button
            key={v}
            className={'y-row y-select-gate ' + (data.gate === v ? 'active' : '')}
            aria-pressed={data.gate === v}
            onClick={() => {
              save({ gate: v });
              setOpened(false);
            }}
          >
            <img src={art(i === 2 ? 'building' : 'gate')} alt="" />
            {v}
            {data.gate === v ? <CheckCircle weight="fill" /> : <Circle color="#bbb" />}
          </button>
        ))}
      </section>
      <button className="y-note" onClick={() => go('contact')}>
        开门遇到问题？联系物业
      </button>
    </>
  );
}
export function History() {
  const { data } = useCommunity();
  return (
    <>
      <Header title="通行记录" />
      <section className="y-card">
        {data.history.map((h, i) => (
          <Row key={i} label={h.gate + ' · 模拟开门'}>
            <small className="y-meta">{h.time}</small>
          </Row>
        ))}
        {!data.history.length && <Empty>暂无通行记录</Empty>}
      </section>
    </>
  );
}
export function Invite() {
  const { estate, room, data, save, go, gates, open } = useCommunity();
  const [visitDate, setVisitDate] = useState(() => date(4));
  const [times, setTimes] = useState(['09:00', '18:00']);
  const [year, month, day] = visitDate.split('-');
  const [count, setCount] = useState(2);
  const [drive, setDrive] = useState(false);
  const [plate, setPlate] = useState('');
  const [range, setRange] = useState([gates[0], gates[2]]);
  function editPlate() {
    open('输入车牌号', <PlateKeyboard value={plate} onConfirm={setPlate} />);
  }
  function submit(e) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    if (!v.name.trim() || !range.length) return toast('请填写姓名并选择门禁');
    if (v.start >= v.end || new Date(v.date + 'T' + v.end) <= new Date()) return toast('请选择有效的通行时段');
    if (drive && !plate) return editPlate();
    if (drive) v.plate = plate;
    const id = String(Date.now());
    if (save({ visits: [{ ...v, id, phone: mask(v.phone), count, range }, ...data.visits] }))
      go('pass/' + id, true);
  }
  return (
    <form className="y-invite" onSubmit={submit}>
      <Header
        title="访客邀请"
        scene="visitor"
        action={
          <button onClick={() => go('visits')} type="button">
            <FileText aria-hidden="true" />
            邀请记录
          </button>
        }
      >
        <div className="y-address">
          {estate} · {room}
        </div>
      </Header>
      <section className="y-card">
        <h3>访客信息</h3>
        <Row icon={<User />} label="访客姓名">
          <input name="name" aria-label="访客姓名" defaultValue="陈女士" required maxLength={15} />
        </Row>
        <Row icon={<Phone />} label="手机号">
          <input
            name="phone"
            aria-label="手机号"
            defaultValue="138****0628"
            pattern={phonePattern}
            type="tel"
            required
          />
        </Row>
        <Row icon={<Users />} label="来访人数">
          <div className="y-step">
            <button type="button" disabled={count === 1} onClick={() => setCount(count - 1)}>
              −
            </button>
            {count}
            <button type="button" disabled={count === 10} onClick={() => setCount(count + 1)}>
              ＋
            </button>
          </div>
        </Row>
      </section>
      <section className="y-card">
        <h3>通行设置</h3>
        <Row
          icon={<Calendar />}
          label="来访日期"
          onClick={() => open('选择来访日期', <VisitDatePicker value={visitDate} onConfirm={setVisitDate} />)}
        >
          {year}年{Number(month)}月{Number(day)}日
        </Row>
        <Row
          icon={<Clock />}
          label="通行时段"
          onClick={() => open('选择通行时段', <VisitTimePicker value={times} onConfirm={setTimes} />)}
        >
          {times.join(' 至 ')}
        </Row>
        <Row icon={<DoorOpen />} label="可用门禁">
          <div className="y-gates">
            {gates.map((g) => (
              <button
                type="button"
                key={g}
                aria-pressed={range.includes(g)}
                onClick={() => setRange(range.includes(g) ? range.filter((k) => k !== g) : [...range, g])}
              >
                {g}
              </button>
            ))}
          </div>
        </Row>
        <Row icon={<Car />} label="驾车来访">
          <input
            type="checkbox"
            className="y-switch"
            aria-label="驾车来访"
            checked={drive}
            onChange={(e) => setDrive(e.target.checked)}
          />
        </Row>
        {drive && (
          <Row icon={<IdentificationCard />} label="车牌号" onClick={editPlate}>
            {plate || <span className="y-plate-placeholder">请输入车牌号</span>}
          </Row>
        )}
      </section>
      <input type="hidden" name="date" value={visitDate} />
      <input type="hidden" name="start" value={times[0]} />
      <input type="hidden" name="end" value={times[1]} />
      <p className="y-center">仅供演示，请勿填写真实个人信息</p>
      <button className="y-primary">生成通行证</button>
    </form>
  );
}
export function Visits() {
  const { data, go } = useCommunity();
  return (
    <>
      <Header title="邀请记录" />
      <section className="y-card">
        {data.visits.map((v) => (
          <Row key={v.id} label={v.name + '等' + v.count + '人'} onClick={() => go('pass/' + v.id)}>
            <small className="y-meta">{v.date} · {visitorStatus(v)}</small>
          </Row>
        ))}
        {!data.visits.length && <Empty>暂无邀请记录</Empty>}
      </section>
      <button className="y-primary" onClick={() => go('invite')}>
        访客邀请
      </button>
    </>
  );
}
export function Pass() {
  const { data, save, confirm, estate } = useCommunity();
  const { id } = useParams();
  const v = id ? data.visits.find((x) => x.id === id) : data.visits[0];
  const [qr, setQR] = useState('');
  useEffect(() => {
    if (v)
      QRCode.toDataURL('DEMO ONLY - NO ACCESS - ' + v.id, {
        width: 400,
        margin: 1,
        errorCorrectionLevel: 'H',
      }).then(setQR);
  }, [v]);
  if (!v) return <Visits />;
  const valid = visitorStatus(v) === '待使用';
  const lines = [
    estate + ' · 访客通行证',
    v.name + '等' + v.count + '人',
    v.date + ' ' + v.start + '–' + v.end,
    v.range.join('、'),
    '示意码 · 不可通行',
  ];
  function download() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#edfff6';
    ctx.fillRect(0, 0, 600, 800);
    ctx.drawImage(document.getElementById('y-code'), 100, 105, 400, 400);
    ctx.fillStyle = '#004629';
    ctx.textAlign = 'center';
    lines.forEach((s, i) => {
      ctx.font = i ? '28px sans-serif' : 'bold 36px sans-serif';
      ctx.fillText(s, 300, i ? 510 + i * 58 : 72, 550);
    });
    const a = document.createElement('a');
    a.download = '访客通行证.png';
    a.href = canvas.toDataURL();
    a.click();
  }
  return (
    <>
      <Header title="访客通行证" scene="passSky" mode="tall">
        <div className="y-pass-estate">
          <h1>{estate}</h1>
          <em>{visitorStatus(v)}</em>
        </div>
      </Header>
      <section className="y-card">
        <div className="y-qr">
          {valid && qr && <img id="y-code" src={qr} alt="演示二维码" />}
          <b>{valid ? '示意码 · 不可通行' : visitorStatus(v)}</b>
        </div>
        {['访客', '来访日期', '有效时段', '通行范围'].map((x, i) => (
          <Row key={x} label={x} icon={['invite', 'events', 'history', 'gate'][i]}>
            {[lines[1], v.date, v.start + '–' + v.end, lines[3]][i]}
          </Row>
        ))}
        {v.plate && <Row label="车牌号">{v.plate}</Row>}
      </section>
      {valid && (
        <>
          <div className="y-flex">
            <button className="y-primary" onClick={() => share(lines.join('\n'))}>
              <Share />
              分享给访客
            </button>
            <button className="y-outline" disabled={!qr} onClick={download}>
              <Download />
              保存图片
            </button>
          </div>
          <button
            className="y-note"
            onClick={() =>
              confirm('撤销邀请', '撤销后此通行证将失效。', () =>
                save({ visits: data.visits.map((x) => (x === v ? { ...x, revoked: true } : x)) })
              )
            }
          >
            撤销邀请
          </button>
        </>
      )}
    </>
  );
}
export function Cars() {
  const { estate, data, save, open, confirm } = useCommunity();
  const { cars, renewals } = data;
  const expiry = new Date(2026, 12 + renewals, 0);
  const remaining = Math.round((expiry - new Date(date() + 'T00:00:00')) / 86400000) + 1;
  return (
    <div className="y-cars">
      <Header
        title="车辆管理"
        scene="carSky"
        action={
          <button
            onClick={() => open('停车记录', cars.length ? <p>{cars[0]} · 12月15日 08:30 入场</p> : <Empty />)}
          >
            停车记录
          </button>
        }
      />
      <section className="y-card">
        <h3>
          我的车辆 <small>{cars.length} / 3</small>
        </h3>
        {cars.map((v, i) => (
          <div key={v} className="y-car" style={background('car')}>
            <h2>{v}</h2>
            <em>
              <Car weight="bold" /> {!i ? '已入场' : '已登记'}
            </em>
            <small>{estate} · 地下车库</small>
          </div>
        ))}
        {cars.length < 3 && (
          <button
            className="y-outline"
            aria-label="＋ 添加车辆"
            onClick={() =>
              open(
                '添加车辆',
                <PlateKeyboard cars={cars} onConfirm={(plate) => save({ cars: [...cars, plate] })} />
              )
            }
          >
            <PlusCircle /> 添加车辆
          </button>
        )}
      </section>
      {cars.length > 0 && (
        <section className="y-card">
          <h3>月卡信息</h3>
          <div className="y-garage" style={background('garage')}>
            <img src={art('parkingCalendar')} alt="" />
            <div>
              <small>车位号</small>
              <b>B1-068</b>
              <small>月卡到期</small>
              <b>{expiry.toLocaleDateString('zh-CN', { dateStyle: 'long' })}</b>
              <em>
                <WarningCircle /> {remaining > 0 ? '剩余' + remaining + '天' : '已到期'}
              </em>
            </div>
          </div>
          <button
            className="y-primary"
            onClick={() =>
              confirm('月卡续费', '模拟续费一个月，不会真实扣款。', () => save({ renewals: renewals + 1 }))
            }
          >
            月卡续费
          </button>
        </section>
      )}
      <section className="y-card">
        <h3>停车服务</h3>
        <Row icon="parkingFee" label="临停缴费" onClick={() => open('临停缴费', '暂无待缴临停费用')} />
        <Row
          icon="parkingAuth"
          label="车辆授权"
          onClick={() =>
            open(
              '车辆授权',
              cars.length ? (
                <Prompt
                  fields={[
                    ['plate', cars.length === 1 ? '车牌号' : '选择车辆', cars],
                    ['name', '授权人', { autoComplete: 'off', required: false, 'aria-required': true }],
                  ]}
                  onSave={({ plate, name }) => save({ authorization: plate + ' · ' + name.trim() })}
                />
              ) : (
                '请先添加车辆'
              )
            )
          }
        >
          {data.authorization}
        </Row>
      </section>
    </div>
  );
}
