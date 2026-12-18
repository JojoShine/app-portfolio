import AppImage from '../../shared/components/AppImage';
import { useState } from 'react';
import P from 'prop-types';
import { CalendarPlus, CaretRight, Phone } from '@phosphor-icons/react';
import { Navigate } from 'react-router-dom';
import { art, useRental, tell, download } from './context';
import { homeById, day, weekday, futureSlot, visitState, visitLabel, message, updateList, stamp } from './data';
import { Header, Hint, Listing, Panel, Row, Foot, Tabs, Empty, Shortcut, LineIcon } from './UI';

const times = ['09:00', '10:30', '13:00', '14:30', '16:00', '17:30'];
export function Booking() {
  const { state, go, home, save, index } = useRental();
  const old = state.visits.find((v) => v.home === home.id && Number(v.id) === index && visitState(v) === '待看房');
  const [date, setDate] = useState(old?.date || day(1));
  const [time, setTime] = useState(old?.time || times[3]);
  const unavailable = (d, t) =>
    !futureSlot(d, t) || state.visits.some((v) => v !== old && !v.cancelled && v.date === d && v.time === t);
  function submit() {
    if (!time || unavailable(date, time)) return tell('请选择可预约的看房时段');
    const v = { home: home.id, date, time, id: old?.id || String(Date.now()) };
    if (
      save(
        { visits: updateList(state.visits, v) },
        message('calendar', '看房提醒', home.name + ' · ' + visitLabel(v), 'visit/' + v.id, '查看预约')
      )
    )
      go('visit/' + v.id, true);
  }
  return (
    <>
      <Header title={old ? '修改预约' : '预约看房'} />
      <Panel>
        <Listing home={home} compact />
      </Panel>
      <Panel title="选择日期">
        <div className="rt-dates">
          {Array.from({ length: 5 }, (_, i) => {
            const d = day(i);
            return (
              <button
                key={d}
                disabled={times.every((t) => unavailable(d, t))}
                aria-pressed={date === d}
                onClick={() => {
                  setDate(d);
                  if (unavailable(d, time)) setTime('');
                }}
              >
                {['今天', '明天'][i] || weekday(d)}
                <b>{d.slice(5).replace('-', '.')}</b>
              </button>
            );
          })}
        </div>
        <h3>看房时段</h3>
        <div className="rt-chips">
          {times.map((t) => (
            <button key={t} disabled={unavailable(date, t)} aria-pressed={time === t} onClick={() => setTime(t)}>
              {t}
            </button>
          ))}
        </div>
      </Panel>
      <Panel>
        <Row large label="联系人">
          林晓
        </Row>
        <Row large label="手机号码">
          138 **** 6208
        </Row>
      </Panel>
      <p className="rt-note">演示预约仅保存到本机，不会发起真实联系。</p>
      <Foot>
        <button className="rt-btn" onClick={submit}>
          {old ? '确认修改' : '提交预约'}
        </button>
      </Foot>
    </>
  );
}
function addCalendar(v) {
  const start = new Date(v.date + 'T' + v.time + ':00+08:00').getTime();
  const date = (t) => new Date(t).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const data = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Haian//Rental//ZH',
    'BEGIN:VEVENT',
    'UID:' + v.id + '@rental.demo',
    'DTSTAMP:' + date(Date.now()),
    'DTSTART:' + date(start),
    'DTEND:' + date(start + 1800000),
    'SUMMARY:看房演示 · ' + homeById(v.home).name,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
  download(new Blob([data], { type: 'text/calendar' }), '看房预约.ics');
}
export function Visit() {
  const { id, state, go } = useRental();
  const v = state.visits.find((v) => v.id === id);
  if (!v) return <Navigate to="/rental/visits" replace />;
  const pending = visitState(v) === '待看房';
  return (
    <>
      <Header title="预约详情" back={() => go('visits', true)} />
      <Hint big icon="calendar" title={pending ? '预约已提交' : visitState(v)}>
        {pending ? '请保持手机畅通，等待管家确认。' : visitLabel(v)}
      </Hint>
      <Panel>
        <Listing home={homeById(v.home)} compact />
        <hr />
        <Row label="预约时间">
          <b>{visitLabel(v)}</b>
        </Row>
        <Row label="看房方式">实地看房</Row>
        <Row label="联系人">林晓</Row>
        <Row label="手机号码">138 **** 6208</Row>
      </Panel>
      {pending && (
        <Panel>
          <Row
            label={
              <>
                <CalendarPlus color="var(--rt)" />
                添加到日历
              </>
            }
            onClick={() => addCalendar(v)}
          />
        </Panel>
      )}
      <Foot>
        <button className="rt-btn soft" onClick={() => go('', true)}>
          返回首页
        </button>
        <button className="rt-btn" onClick={() => go('visits', true)}>
          我的预约
        </button>
      </Foot>
    </>
  );
}
export function Visits() {
  const { state, go, save, confirm, contact } = useRental();
  const [tab, set] = useState('全部');
  const list = state.visits.filter((v) => tab === '全部' || visitState(v) === tab);
  function cancel(v) {
    confirm(
      '取消预约',
      '确定取消 ' + visitLabel(v) + ' 的看房预约吗？',
      () =>
        save(
          { visits: updateList(state.visits, { ...v, cancelled: true }) },
          message('calendar', '预约已取消', homeById(v.home).name + ' · ' + visitLabel(v), 'visits', '查看预约')
        ),
      '取消预约'
    );
  }
  return (
    <>
      <Header title="我的预约" />
      <Tabs items={['全部', '待看房', '已完成', '已取消']} value={tab} onChange={set} />
      {list.map((v) => (
        <Panel
          key={v.id}
          title={<button onClick={() => go('visit/' + v.id)}>{visitLabel(v)}</button>}
          right={
            <span className={visitState(v) === '待看房' ? 'rt-status pending' : 'rt-status'}>{visitState(v)}</span>
          }
        >
          <hr />
          <Listing home={homeById(v.home)} compact />
          <hr />
          <Row label="看房方式">实地看房</Row>
          <Row label="接待管家">
            <button onClick={() => contact()}>
              <Phone color="var(--rt)" /> 陈管家
            </button>
          </Row>
          <div className="rt-small-actions">
            {visitState(v) === '待看房' ? (
              <>
                <button onClick={() => cancel(v)}>取消预约</button>
                <button onClick={() => go('book/' + v.home + '/' + v.id)}>修改时间</button>
              </>
            ) : (
              <button onClick={() => go('book/' + v.home)}>再次预约</button>
            )}
          </div>
        </Panel>
      ))}
      {!list.length && <Empty>暂无预约</Empty>}
      <Hint icon="calendar" title="看房提示">
        如需更改时间，可在待看房记录中修改。
      </Hint>
      <Foot>
        <button className="rt-btn" onClick={() => go('list')}>
          去找房
        </button>
      </Foot>
    </>
  );
}
export function Tools({ lease, profile = false }) {
  return (
    <div className="rt-tools">
      {profile ? (
        <Shortcut to={'bills/' + lease.id} icon="wallet">
          租金账单
        </Shortcut>
      ) : (
        <Shortcut to={'contract/' + lease.id} icon="paper">
          租赁合同
        </Shortcut>
      )}
      <Shortcut to={'repair/' + lease.id} icon="tools">
        维修报事
      </Shortcut>
      <Shortcut to={'renew/' + lease.id} icon="renew">
        {profile ? '续租' : '申请续租'}
      </Shortcut>
      <Shortcut to={'leave/' + lease.id} icon="keys">
        {profile ? '退租' : '申请退租'}
      </Shortcut>
    </div>
  );
}
Tools.propTypes = { lease: P.object, profile: P.bool };
export function Me() {
  const { go, info, contact, active, state, choose } = useRental();
  const [selected, set] = useState(active.id);
  const current = state.leases.find((l) => l.id === selected) || active;
  const leases = state.leases.filter((l) => l.payments.length);
  const names = leases.map((l) => homeById(l.home).name + ' · ' + l.id);
  return (
    <>
      <div className="rt-profile">
        <div className="rt-between">
          <span className="rt-avatar">
            <AppImage src={art('house')} alt="" />
          </span>
          <div>
            <h1>林晓</h1>
            <p>138 **** 6208</p>
          </div>
          <button
            aria-label="设置"
            onClick={() =>
              info(
                '设置',
                '本机演示账号 · 林晓。预约、收藏、模拟合同及维修记录保存在当前浏览器。请勿填写真实个人信息。'
              )
            }
          >
            <LineIcon
              path="M10 2h4l.7 2.1 2.6 1.5 2.2-.4 2 3.5-1.5 1.6v3.4l1.5 1.6-2 3.5-2.2-.4-2.6 1.5L14 22h-4l-.7-2.1-2.6-1.5-2.2.4-2-3.5L4 13.7v-3.4L2.5 8.7l2-3.5 2.2.4 2.6-1.5Z"
              accent="M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0Z"
            />
          </button>
        </div>
        <div className="rt-tools">
          <Shortcut to="favorites" icon="favorite">
            我的收藏
          </Shortcut>
          <Shortcut to="history" icon="clock">
            浏览记录
          </Shortcut>
          <Shortcut to="visits" icon="calendar">
            我的预约
          </Shortcut>
          <Shortcut to="contracts" icon="paper">
            我的合同
          </Shortcut>
        </div>
      </div>
      <Panel
        title={<button onClick={() => go('rented/' + current.id)}>我的租房</button>}
        right={
          <button onClick={() => go('rented/' + current.id)}>
            <span className="rt-status residing">租住中</span> <CaretRight />
          </button>
        }
      >
        {leases.length > 1 && (
          <Row
            label="切换合同"
            onClick={() =>
              choose('选择租房', names, names[leases.indexOf(current)], (name) =>
                set(leases[names.indexOf(name)].id)
              )
            }
          >
            {current.id}
          </Row>
        )}
        <Listing compact home={homeById(current.home)} />
        <hr />
        <Tools profile lease={current} />
      </Panel>
      <Panel>
        <Row
          large
          label={
            <>
              <LineIcon
                path="M12 2Q8 5 3.5 5v6c0 6 4 9 8.5 11 4.5-2 8.5-5 8.5-11V5Q16 5 12 2Z"
                accent="M8.5 12l2.3 2.3 4.7-4.7"
              />
              实名认证
            </>
          }
          onClick={() => info('实名认证', '林晓 · 138 **** 6208。当前为示例身份，未进行真实核验。')}
        >
          已认证
        </Row>
        <Row
          large
          label={
            <>
              <LineIcon
                path="M20.5 10.5C20.5 16 12 22 12 22S3.5 16 3.5 10.5a8.5 8.5 0 1 1 17 0Z"
                accent="M15 10.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"
              />
              当前城市
            </>
          }
          onClick={() => go('city')}
        >
          海安
        </Row>
        <Row
          large
          label={
            <>
              <LineIcon
                path="M3 15v-3a9 9 0 1 1 18 0v3"
                accent="M3 13h3q2 0 2 2v4q0 2-2 2H5q-2 0-2-2ZM21 13h-3q-2 0-2 2v4q0 2 2 2h1q2 0 2-2Z"
              />
              联系客服
            </>
          }
          onClick={() => contact('联系客服')}
        />
        <Row
          large
          label={
            <>
              <LineIcon
                path="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z"
                accent="M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 17h.01"
              />
              帮助中心
            </>
          }
          onClick={() => contact('帮助中心')}
        />
      </Panel>
    </>
  );
}
export function Messages() {
  const { state, save, go } = useRental();
  const all = state.messages.every((m) => m.read);
  return (
    <>
      <Header
        root
        title="消息"
        right={
          <button
            disabled={all}
            onClick={() => save({ messages: state.messages.map((m) => ({ ...m, read: true })) })}
          >
            全部已读
          </button>
        }
      />
      {state.messages.map((m, i) => (
        <button
          key={i}
          className={'rt-panel rt-msg' + (m.read ? ' read' : '')}
          onClick={() => {
            save({ messages: state.messages.map((x) => (x === m ? { ...x, read: true } : x)) });
            go(m.link);
          }}
        >
          <div className="rt-between">
            <AppImage alt="" src={art(m.icon)} />
            <h3>{m.title}</h3>
            <small>{stamp(m.time)}</small>
          </div>
          <p>{m.body}</p>
          <hr />
          <div className="rt-between">
            <b className="rt-link">{m.action}</b>
            <CaretRight />
          </div>
        </button>
      ))}
    </>
  );
}
