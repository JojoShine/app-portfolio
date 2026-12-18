import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import { DatePickerView } from 'antd-mobile';
import P from 'prop-types';
import {
  CarProfile,
  Clock,
  Wallet,
  Receipt,
  Heart,
  Bell,
  Headset,
  ShieldCheck,
  CalendarBlank,
  CaretRight,
  NotePencil,
  User,
  ChatCircle,
} from '@phosphor-icons/react';
import { useAuto, say, pic } from './context';
import { destination, stores, kinds, itemOf, total } from './model';
import { Top, Row, Note, Bar, Choices, Switch, Banner, Vehicle, Thumb, Contact } from './UI';

const options = ['预约完成', '排队即将叫号', '增项确认', '服务完成与取车'];
function ReminderDate({ value, done }) {
  const [date, set] = useState(() => new Date(value + 'T12:00'));
  return (
    <>
      <DatePickerView
        mouseWheel
        precision="day"
        value={date}
        onChange={set}
        min={new Date(2026, 11, 18)}
        max={new Date(2036, 11, 31)}
        renderLabel={(unit, n) => n + { year: '年', month: '月', day: '日' }[unit]}
      />
      <button
        className="cta"
        onClick={() =>
          done(
            [date.getFullYear(), date.getMonth() + 1, date.getDate()]
              .map((n) => String(n).padStart(2, '0'))
              .join('-'),
          )
        }
      >
        确定
      </button>
    </>
  );
}
ReminderDate.propTypes = { value: P.string, done: P.func };
function Profile() {
  const { s, save, close } = useAuto(),
    [name, set] = useState(s.profile);
  return (
    <>
      <input aria-label="昵称" value={name} maxLength={12} onChange={(e) => set(e.target.value)} />
      <button
        className="cta"
        disabled={!name.trim()}
        onClick={() => {
          save({ profile: name.trim(), d: { ...s.d, contact: name.trim() } });
          close();
        }}
      >
        保存
      </button>
    </>
  );
}
function VehicleForm() {
  const { s, save, go, params } = useAuto(),
    old = s.cars[params.index];
  const [car, set] = useState(
      old || { plate: '', brand: '', year: '2023', fuel: '汽油', km: '', spec: '225/45 R18' },
    ),
    [main, check] = useState(!old || params.index === s.current);
  function field(k, label) {
    return (
      <label>
        {label}
        <input
          value={car[k]}
          maxLength={k === 'km' ? 7 : 28}
          inputMode={k === 'km' ? 'numeric' : 'text'}
          placeholder={'请输入' + label}
          onChange={(e) => set({ ...car, [k]: e.target.value })}
        />
      </label>
    );
  }
  function submit() {
    const plate = car.plate.toUpperCase().replace(/[·\s-]/g, '');
    if (!/^[\u4e00-\u9fa5][A-Z][A-Z\d]{5,6}$/.test(plate)) return say('请填写示例车牌，如苏F6K829');
    if (
      !car.brand.trim() ||
      !/^\d{1,7}$/.test(car.km) ||
      !/^\d{4}$/.test(car.year) ||
      !/^\d{3}\/\d{2}\s?R\d{2}$/i.test(car.spec)
    )
      return say('请核对车辆、年款、里程和轮胎规格');
    const next = {
      ...car,
      spec: car.spec.toUpperCase().replace(/\s?R/, ' R'),
      plate: plate.slice(0, 2) + '·' + plate.slice(2),
      km: Number(car.km),
    };
    if (s.cars.some((c) => c !== old && c.plate === next.plate)) return say('该车牌已添加');
    const cars = old ? s.cars.map((c) => (c === old ? next : c)) : [...s.cars, next];
    const current = main ? cars.indexOf(next) : s.current;
    save({ cars, current, d: { ...s.d, car: cars[current] } });
    go('garage', null, {}, true);
  }
  return (
    <>
      <Top>{old ? '编辑车辆' : '添加车辆'}</Top>
      <section>
        <h3>车辆信息</h3>
        {field('brand', '品牌及车型')}
        {field('plate', '车牌号')}
        {field('year', '车辆年款')}
        <h3>动力类型</h3>
        <Choices
          list={['汽油', '纯电', '混动']}
          value={['汽油', '纯电', '混动'].indexOf(car.fuel)}
          change={(i) => set({ ...car, fuel: ['汽油', '纯电', '混动'][i] })}
        />
        {field('km', '当前里程 km')}
        {field('spec', '轮胎规格')}
        <Switch label="设为默认车辆" value={main} change={check} />
      </section>
      <Note>请使用虚构车辆资料。示例规格 225/45 R18。</Note>
      <Bar action="保存车辆" run={submit} />
    </>
  );
}
export default function Account() {
  const { s, o, d, view, save, go, back, open, close, params } = useAuto();
  const car = s.cars[s.current],
    a = stores[d.shop],
    done = s.orders.filter((x) => ['已完成', '已返工'].includes(x.status)),
    records = done.filter((x) => x.car.plate === car.plate);
  const plate = o?.car.plate || car.plate,
    reminder = s.reminders[plate] || { enabled: true, mode: 0, date: '2027-06-18', km: car.km + 5000 };
  const [tab, set] = useState(0),
    [settings, configure] = useState(s.settings),
    [r, update] = useState(reminder);
  const menu = [
    ['车辆档案', CarProfile, 'garage', s.cars.length + ' 辆'],
    ['养护记录', Clock, 'history', records.length + ' 条'],
    ['消息与提醒', Bell, 'messages', s.read ? '已读' : '有新消息'],
    ['收藏门店', Heart, 'favorites', s.favorites.length + ' 家'],
    ['我的发票', Receipt, 'invoices'],
    ['隐私与权限', ShieldCheck, 'settings'],
    ['帮助中心', Headset, 'help'],
  ];
  const links = menu.map(([name, icon, page, value]) => (
    <Row key={page} label={name} icon={icon} onClick={() => go(page)}>
      {value}
    </Row>
  ));
  if (view === 'me')
    return (
      <>
        <Top>我的</Top>
        <Row
          chevron={false}
          label={<strong>{s.profile}</strong>}
          icon={User}
          onClick={() => open('编辑昵称', <Profile />)}
        >
          <NotePencil size={21} />
        </Row>
        <button className="full" onClick={() => go('garage')}>
          <Banner
            tag={
              <>
                我的爱车{' '}
                <span className="switch-car">
                  切换 <CaretRight size={12} />
                </span>
              </>
            }
            title={car.brand}
            sub={car.plate}
          />
        </button>
        <section>
          <div className="between">
            <h3>我的订单</h3>
            <button className="teal" onClick={() => go('orders')}>
              全部 <CaretRight />
            </button>
          </div>
          <div className="shortcuts">
            {[Wallet, CalendarBlank, Clock, ChatCircle].map((Icon, i) => (
              <button key={i} onClick={() => go('orders', null, { filter: i + 1 })}>
                <Icon weight="duotone" size={24} />
                {['待支付', '待到店', '服务中', '售后'][i]}
              </button>
            ))}
          </div>
        </section>
        <section>{links.slice(0, 4)}</section>
        <section>{links.slice(4)}</section>
      </>
    );
  if (view === 'vehicle') return <VehicleForm />;
  if (view === 'garage')
    return (
      <>
        <Top>我的车辆</Top>
        {s.cars.map((c, i) => (
          <section key={c.plate}>
            <button
              className="full"
              onClick={() => {
                save({ current: i, d: { ...d, car: c } });
                if (params.pick) back();
                else say('已切换车辆');
              }}
            >
              <Banner tag={i === s.current ? '当前车辆' : '选择此车'} title={c.brand} sub={c.plate} />
            </button>
            <Row label="车辆信息" onClick={() => go('vehicle', null, { index: i })}>
              {c.year} 款 · {c.fuel}
            </Row>
            <Row label="当前行驶里程">{Number(c.km).toLocaleString()} km</Row>
            <Row label="轮胎规格">{c.spec}</Row>
          </section>
        ))}
        <section>
          <Row label="养护记录" onClick={() => go('history')}>
            全部记录
          </Row>
          <Row label="下次保养提醒" onClick={() => go('reminder')}>
            {reminder.enabled ? (reminder.mode ? reminder.km + ' km' : reminder.date) : '已关闭'}
          </Row>
        </section>
        <Bar action="＋ 添加车辆" run={() => go('vehicle')} />
      </>
    );
  if (view === 'reminder')
    return (
      <>
        <Top>保养提醒</Top>
        <Banner title="下次保养提醒" tag={plate} sub="本机提醒设置" />
        <section>
          <Switch label="提醒开关" value={r.enabled} change={(enabled) => update({ ...r, enabled })} />
          <Choices
            list={['按日期提醒', '按里程提醒']}
            value={r.mode}
            change={(mode) => update({ ...r, mode })}
          />
          {r.mode ? (
            <label>
              提醒里程 km
              <input inputMode="numeric" value={r.km} onChange={(e) => update({ ...r, km: e.target.value })} />
            </label>
          ) : (
            <Row
              label="提醒日期"
              onClick={() =>
                open(
                  '选择提醒日期',
                  <ReminderDate
                    value={r.date}
                    done={(date) => {
                      update({ ...r, date });
                      close();
                    }}
                  />,
                )
              }
            >
              {r.date.replaceAll('-', '.')}
            </Row>
          )}
        </section>
        <Note>提醒保存在本机消息中心，不发送系统通知。</Note>
        <Bar
          action="保存提醒"
          run={() => {
            if (r.enabled && (r.mode ? !/^\d{1,7}$/.test(r.km) : !r.date)) return say('请核对提醒条件');
            save({ reminders: { ...s.reminders, [plate]: r }, read: false });
            say('已保存');
            back();
          }}
        />
      </>
    );
  if (view === 'history' || view === 'invoices') {
    const bills = view === 'invoices',
      list = bills ? done : records.filter((x) => !tab || x.kind === tab - 1);
    return (
      <>
        <Top>{bills ? '我的发票' : '养护记录'}</Top>
        {!bills && (
          <>
            <Vehicle />
            <Choices list={['全部', ...kinds]} mode="tabs wide" value={tab} change={set} />
          </>
        )}
        {list.map((x) => (
          <section key={x.id}>
            <Thumb
              img={itemOf(x).img}
              name={itemOf(x).name}
              sub={x.date + ' · ' + stores[x.shop].name}
              right={<b className="money">¥{total(x)}</b>}
              onClick={() => go(bills ? 'invoice' : 'report', x.id)}
            />
            <Row label={x.car.plate} onClick={() => go(bills ? 'invoice' : 'done', x.id)}>
              {bills ? (x.invoice ? '已申请' : '申请开票') : '服务详情'}
            </Row>
          </section>
        ))}
        {!list.length && <Note>暂无记录</Note>}
        <Bar action="预约新服务" run={() => go('')} />
      </>
    );
  }
  if (view === 'messages') {
    const messages = s.orders.filter((x) => {
      const i = x.status === '排队中' ? 2 : ['待支付', '待到店'].includes(x.status) ? 1 : 3;
      return (
        (!tab || i === tab) &&
        s.settings[i === 3 && x.status === '服务中' ? 2 : i === 3 ? 3 : i - 1] &&
        x.notify
      );
    });
    const reminders = Object.entries(s.reminders).filter(([, v]) => v.enabled && (!tab || tab === 3));
    return (
      <>
        <Top
          right={
            <button
              className="teal"
              onClick={() => {
                save({ read: true });
                say('已全部标为已读');
              }}
            >
              全部已读
            </button>
          }
        >
          消息中心
        </Top>
        <Choices list={['全部', '预约', '排队', '服务']} mode="tabs" value={tab} change={set} />
        {!messages.length && !reminders.length && <Note>暂无此类消息</Note>}
        {messages.map((x) => (
          <button key={x.id} className="panel message-item" onClick={() => go(destination(x), x.id)}>
            <Bell size={20} weight="duotone" />
            <span>
              <strong>
                {itemOf(x).name} · {x.status}
              </strong>
              <small>
                {stores[x.shop].name} · {x.code}
              </small>
            </span>
            <CaretRight size={15} />
          </button>
        ))}
        {reminders.map(([name, v]) => (
          <section key={name} className="message-item">
            <CalendarBlank size={20} weight="duotone" />
            <span>
              <strong>{name} · 保养提醒</strong>
              <small>{v.mode ? v.km + ' km' : v.date}</small>
            </span>
          </section>
        ))}
      </>
    );
  }
  if (view === 'settings')
    return (
      <>
        <Top>设置</Top>
        <h3>服务提醒</h3>
        <section>
          {options.map((x, i) => (
            <Switch
              key={x}
              label={x}
              value={settings[i]}
              change={(v) => configure(settings.map((on, j) => (j === i ? v : on)))}
            />
          ))}
        </section>
        <h3>隐私与权限</h3>
        <section>
          <Row label="地图定位">模拟位置</Row>
          <Row label="图片与相册">按需选择</Row>
          <Row label="个人信息管理" onClick={() => open('编辑昵称', <Profile />)}>
            查看
          </Row>
        </section>
        <Note warn>通知仅在本机消息中心展示，关闭提醒不会取消订单。</Note>
        <Bar
          action="保存设置"
          run={() => {
            save({ settings });
            back();
          }}
        />
      </>
    );
  const faq = [
    ['排队取号和预约有什么区别？', '预约先选时间并付款，排队叫号后签到付款。'],
    ['叫号后没赶到怎么办？', '在排队详情中重新取号或改为预约。'],
    ['临时有事如何取消？', '进入待到店订单，选择取消预约并确认。'],
    ['增项如何确认？', '在服务进度查看门店报价，选择是否接受。'],
    ['如何申请发票？', '进入我的发票，选择已完成订单填写抬头。'],
  ];
  return (
    <>
      <Top>帮助中心</Top>
      <section>
        <AppImage className="cover" src={pic(a.img)} alt="门店照片" loading="eager" />
        <h3>{a.name}</h3>
        <div className="actions">
          <Contact shop={a.id} />
          <button className="ac-outline" onClick={() => go('navigate')}>
            到店导航
          </button>
        </div>
      </section>
      <section>
        <h3>常见问题</h3>
        {faq.map(([q, t]) => (
          <Row key={q} label={q} onClick={() => open(q, <p>{t}</p>)} />
        ))}
      </section>
      <Bar
        action="联系平台客服"
        run={() => open('平台客服', <Note>本机演示暂不接入人工客服，请查看常见问题或联系门店。</Note>)}
      />
    </>
  );
}
