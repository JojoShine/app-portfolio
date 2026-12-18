import AppImage from '../../shared/components/AppImage';
import { useEffect, useState } from 'react';
import {
  GearSix,
  IdentificationCard,
  Eye,
  Bell,
  CourtBasketball,
  UsersThree,
  CalendarBlank,
  Trophy,
  Ticket,
  Heart,
  PlayCircle,
  User,
  CaretRight,
} from '@phosphor-icons/react';
import { useSport, tell, src } from './context';
import { Top, Tabs, Card, Strip, Foot } from './UI';
import { when, clock, venues } from './model';
export function Account() {
  const { view, state, go, save, find, choose } = useSport();
  const [tab, set] = useState('全部'),
    [profile, change] = useState(state.profile);
  const game = state.orders.find((o) => o.item.startsWith('g') && o.status === '待使用');
  useEffect(() => {
    if (view === 'inbox' && !state.read) save({ read: true });
  }, [view, state.read, save]);
  if (view === 'settings')
    return (
      <>
        <Top title="设置" />
        <section className="card">
          <button className="row line" onClick={() => go('profile')}>
            <IdentificationCard size={21} className="accent" />
            <span className="grow">编辑运动名片</span>
            <CaretRight />
          </button>
          <button
            className="row line"
            onClick={() =>
              choose(
                '名片可见范围',
                ['所有人', '仅球友可见', '仅自己'],
                (visibility) => save({ profile: { ...profile, visibility } }),
                { value: state.profile.visibility },
              )
            }
          >
            <Eye size={21} className="accent" />
            <span className="grow">可见范围</span>
            <span className="muted">
              {state.profile.visibility} <CaretRight size={14} />
            </span>
          </button>
        </section>
        <section className="card">
          <h3>关于动场</h3>
          <p>
            海安站 · 演示日期为 2026 年 12 月 18
            日。数据仅保存在本机，支付、审核、场地、路线与消息均为模拟，请勿输入真实个人资料。
          </p>
        </section>
      </>
    );
  if (view === 'profile')
    return (
      <>
        <Top title="运动名片" />
        <div className="profile-cover">
          <AppImage src={src('girl')} alt="" />
          <div>
            <mark>运动搭子</mark>
            <h1>{profile.name}</h1>
            {profile.area} · {profile.level}
          </div>
        </div>
        <section className="card">
          <h3>运动偏好</h3>
          {Object.entries({ name: '昵称', area: '常打区域', sport: '喜欢的项目', bio: '个人简介' }).map(
            ([key, t]) => (
              <label key={key}>
                {t}
                <input
                  maxLength={key === 'name' ? 12 : 40}
                  value={profile[key]}
                  onChange={(e) => change({ ...profile, [key]: e.target.value })}
                />
              </label>
            ),
          )}
          <h3>运动水平</h3>
          <Tabs
            style="choices"
            options={['零基础', '初级', '中级']}
            value={profile.level}
            set={(level) => change({ ...profile, level })}
          />
        </section>
        <section className="card">
          <div className="spread">
            手机号<span>138 **** 5628</span>
          </div>
          <hr />
          <div className="spread">
            可见范围<span>{profile.visibility}</span>
          </div>
        </section>
        <Foot>
          <button
            onClick={() => {
              if (!profile.name.trim()) return tell('请输入昵称');
              if (save({ profile })) go('me', {}, true);
            }}
          >
            保存名片
          </button>
        </Foot>
      </>
    );
  if (view === 'favorites') {
    const tabs = ['全部', '场馆', '活动', '教练', '课程', '赛事', '社群'],
      list = state.fav
        .map(find)
        .filter((x) => x && (tab === '全部' || 'vgtlec'[tabs.indexOf(tab) - 1] === x.id[0]));
    return (
      <>
        <Top title="我的收藏" />
        <Tabs options={tabs} value={tab} set={set} />
        {list.map((x) => (
          <Card x={x} key={x.id} />
        ))}
        {!list.length && <p className="empty">暂无收藏</p>}
        <Foot>
          <button onClick={() => go('g')}>发现更多活动</button>
        </Foot>
      </>
    );
  }
  if (view === 'inbox') {
    const due = state.orders.find((o) => o.status === '待付款'),
      list = [
        ...state.hosted.map((g) => [g.name, '球局报名管理', 'manage/' + g.id, g.photo]),
        ...state.orders.map((o) => [
          find(o.item).name,
          o.status + ' · ' + (o.group || when(o)),
          'ticket/' + o.id,
          find(o.item).photo,
        ]),
        ...state.joined.map((id) => [find(id).name, '入群申请已通过', 'feed/' + id, find(id).photo]),
        ...state.messages
          .slice()
          .reverse()
          .map((m) => [find(m.id)?.name || '球局群聊', m.text, 'chat/' + m.id, 'user']),
      ];
    return (
      <>
        <Top title="消息中心" />
        <Tabs options={['全部', '球局通知', '订单提醒']} value={tab} set={set} />
        {due && (
          <Strip
            title="报名待付款"
            sub={find(due.item).name}
            action="去支付"
            onClick={() => go('pay/' + due.id)}
          />
        )}
        <section className="card inbox-list">
          {list
            .filter(
              ([, , p, img]) =>
                tab === '全部' ||
                (tab === '球局通知' ? img.startsWith('g') || !p.startsWith('ticket') : p.startsWith('ticket')),
            )
            .map(([t, s, p, img], i) => (
              <button key={i} className="line row" onClick={() => go(p)}>
                <AppImage className="avatar" src={src(img)} alt="" />
                <span className="grow">
                  <strong>{t}</strong>
                  <small>{s}</small>
                </span>
                <CaretRight />
              </button>
            ))}
        </section>
      </>
    );
  }
  const complete = state.orders.filter((o) => o.status === '已完成');
  return (
    <>
      <div className="line profile">
        <button className="line grow" onClick={() => go('profile')}>
          <AppImage src={src('user')} alt="" />
          <div>
            <h1>{profile.name}</h1>
            <small>海安 · {profile.sport.split('、')[0]}爱好者</small>
          </div>
        </button>
        <button aria-label="消息中心" className={state.read ? '' : 'dot'} onClick={() => go('inbox')}>
          <Bell size={22} />
        </button>
        <button aria-label="设置" onClick={() => go('settings')}>
          <GearSix size={22} />
        </button>
      </div>
      <section className="card stats">
        <div>
          <h2>{12 + complete.length}</h2>
          <small>本月运动 / 次</small>
        </div>
        <div>
          <h2>{18 + complete.reduce((a, o) => a + (o.duration || 1), 0)} h</h2>
          <small>运动时长</small>
        </div>
        <div>
          <h2>{6 + complete.filter((o) => o.item[0] === 'g').length}</h2>
          <small>加入球局</small>
        </div>
      </section>
      {game ? (
        <Strip
          title={(game.day === 18 ? '今天' : '12月' + game.day + '日') + ' ' + clock(game.hour) + ' 有约'}
          sub={venues[find(game.item).v].name + (game.field ? ' · 0' + game.field + ' 号场' : '')}
          action="去签到"
          onClick={() => go('checkin/' + game.id)}
        />
      ) : (
        <Strip title="约个运动搭子" sub="去发现附近的球局" onClick={() => go('g')} />
      )}
      <section className="card">
        <div className="spread">
          <h2 className="stroke">我的订单</h2>
          <button className="accent" onClick={() => go('orders')}>
            全部订单 <CaretRight size={14} />
          </button>
        </div>
        <div className="quick">
          {[
            ['场馆预订', CourtBasketball],
            ['我的球局', UsersThree],
            ['教练预约', CalendarBlank],
            ['赛事报名', Trophy],
          ].map(([t, I], i) => (
            <button key={t} onClick={() => go('orders', { kind: 'vgte'[i] })}>
              <I size={23} />
              {t}
            </button>
          ))}
        </div>
      </section>
      <section className="card menu">
        {[
          ['我的惠券', 'wallet', Ticket],
          ['我的收藏', 'favorites', Heart],
          ['学习记录', 'history', PlayCircle],
          ['运动社群', 'c', UsersThree],
          ['运动名片', 'profile', User],
        ].map(([t, p, I]) => (
          <button key={p} className="line" onClick={() => go(p)}>
            <I size={21} />
            <span className="grow">{t}</span>
            <CaretRight />
          </button>
        ))}
      </section>
    </>
  );
}
