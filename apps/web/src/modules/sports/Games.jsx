import AppImage from '../../shared/components/AppImage';
import { useEffect, useState } from 'react';
import { Check, Minus, Plus, CaretRight, PaperPlaneTilt, ShieldCheck } from '@phosphor-icons/react';
import { Top, Foot, Card, Tabs, CheckBox, Strip, Promo, Faces, Result, Price } from './UI';
import { useSport, src, share, tell } from './context';
import { items, venues, uid, when, schedule, createOrder, money, clock } from './model';
import { appConfig } from '../../app/config/env';
const players = ['阿杰', '小满', '大林', '小宇', '陈欣', '阿哲'];
export function Host() {
  const { view, state, go, params, save, choose, notice } = useSport();
  const available = state.orders.filter(
    (o) =>
      ['v0', 'v1', 'v2'].includes(o.item) &&
      o.status === '待使用' &&
      !o.coupon &&
      !state.hosted.some((g) => g.booking === o.id && g.id !== params.draft?.id),
  );
  const initial = available.find((o) => o.id === params.booking) || available[0];
  const [draft, set] = useState(
    params.draft || {
      name: '',
      max: 6,
      booking: initial?.id,
      level: '初级及以上',
      approval: true,
      advance: 2,
      free: false,
      text: '',
    },
  );
  const [ok, tick] = useState(false);
  const patch = (p) => set({ ...draft, ...p });
  const booking = available.find((o) => o.id === draft.booking);
  const step = ['host', 'rules', 'preview'].indexOf(view);
  const next = ['rules', 'preview'];
  const venue = items[booking?.item];
  if (!venue)
    return (
      <>
        <Top title="发起约球" />
        <section className="card">
          <h2>先订一块场地</h2>暂无可用于组局的场次。请先预订羽毛球、网球或篮球场，使用惠券的订单仅限个人使用。
        </section>
        <Foot>
          <button onClick={() => go('v')}>预订场地</button>
        </Foot>
      </>
    );
  const price = draft.free ? 0 : Math.floor((booking.total * 100) / draft.max) / 100;
  const game = {
    ...draft,
    ...schedule(booking),
    name: draft.name.trim() || '一起打' + venue.sport,
    sport: venue.sport,
    id: draft.id || 'g' + uid(),
    host: true,
    price,
    v: Number(venue.id[1]),
    count: draft.count || 1,
    text: draft.text.trim() || '请自备装备，提前十分钟到场。',
    photo: ['g0', 'g2', 'g3'][venue.id[1]],
    cover: ['bird', 'g2', 'g3'][venue.id[1]],
    requests:
      draft.requests ||
      players.slice(0, 2).map((name) => ({ name, status: draft.approval ? '待审核' : '已通过' })),
  };
  function proceed() {
    if (step !== 2) return go(next[step], { draft: game });
    if (!draft.id) {
      game.requests = game.requests.slice(0, game.max - 1);
      if (!draft.approval) game.count += game.requests.length;
    }
    if (save({ hosted: [game, ...state.hosted.filter((g) => g.id !== game.id)], read: false }))
      go('published/' + game.id, {}, true);
  }
  return (
    <>
      <Top title={['发起约球', '组局规则', '发布确认'][step]} />
      <div className="card flow">
        {['场地信息', '组局规则', '发布确认'].map((s, i) => (
          <span key={s} aria-current={step === i ? 'step' : undefined} className={i <= step ? 'accent' : ''}>
            <b>{i < step ? <Check size={16} weight="bold" /> : i + 1}</b>
            {s}
          </span>
        ))}
      </div>
      {step === 0 && (
        <>
          <section className="card">
            <h3>选择项目</h3>
            <Tabs
              options={['羽毛球', '网球', '篮球']}
              style="choices"
              value={venue.sport}
              set={(s) => {
                const a = available.find((o) => items[o.item].sport === s);
                if (!a)
                  return notice('尚未预订' + s + '场', '请先预订场地，再发起' + s + '球局。', {
                    label: '去订场',
                    run: () => go('slots/' + venues.find((v) => v.sport === s).id),
                  });
                patch({ booking: a.id });
              }}
            />
            <h3>球局名称</h3>
            <input
              value={draft.name}
              maxLength={20}
              placeholder={'一起打' + venue.sport}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </section>
          <section className="card">
            <h3>场地与时间</h3>
            {available.map((o) => (
              <Card
                x={items[o.item]}
                compact
                key={o.id}
                action={
                  booking === o ? (
                    <Check size={24} weight="bold" aria-label="已选" className="selected-check" />
                  ) : (
                    <span className="muted">选择</span>
                  )
                }
                sub={
                  <>
                    {when(o)} <span className="nowrap">· 0{o.field} 号场</span>
                  </>
                }
                onClick={() => patch({ booking: o.id })}
              />
            ))}
            <hr />
            <div className="spread">
              已付场地费
              <Price value={booking.total} />
            </div>
          </section>
          <p className="note line">
            <ShieldCheck size={18} />
            已带入场地预订，入场核销码仅发起人可见。
          </p>
        </>
      )}
      {step === 1 && (
        <>
          <section className="card">
            <div className="spread">
              <h3>总人数</h3>
              <div className="counter">
                <button
                  aria-label="减少人数"
                  disabled={draft.max <= Math.max(2, game.count)}
                  onClick={() => patch({ max: draft.max - 1 })}
                >
                  <Minus size={16} />
                </button>
                {draft.max} 人
                <button
                  aria-label="增加人数"
                  disabled={draft.max >= 12}
                  onClick={() => patch({ max: draft.max + 1 })}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <small>包含发起人，另招 {draft.max - game.count} 人</small>
            <h3>水平要求</h3>
            <Tabs
              style="choices"
              options={['不限', '初级及以上', '中级及以上']}
              value={draft.level}
              set={(level) => patch({ level })}
            />
            <h3>报名方式</h3>
            <Tabs
              style="choices"
              options={['发起人审核', '直接加入']}
              value={draft.approval ? '发起人审核' : '直接加入'}
              set={(v) => patch({ approval: v === '发起人审核' })}
            />
            <button
              className="spread full"
              onClick={() =>
                choose(
                  '报名截止',
                  ['提前1小时', '提前2小时', '提前3小时'],
                  (v) => patch({ advance: Number(v[2]) }),
                  { value: '提前' + draft.advance + '小时' },
                )
              }
            >
              报名截止
              <span>
                当天 {clock(booking.hour - draft.advance)} <CaretRight size={14} />
              </span>
            </button>
          </section>
          <section className="card">
            <h3>费用安排</h3>
            <Tabs
              style="choices"
              options={['AA 分摊', '免费']}
              value={draft.free ? '免费' : 'AA 分摊'}
              set={(v) => patch({ free: v === '免费' })}
            />
            <div className="spread">
              场地费 ¥{booking.total}
              <Price value={price} unit="/人" />
            </div>
            <small>每人固定金额，未满员差额及尾差由发起人承担。</small>
          </section>
          <section className="card">
            <h3>球局说明</h3>
            <textarea
              maxLength={200}
              value={draft.text}
              placeholder="集合位置、装备、注意事项"
              onChange={(e) => patch({ text: e.target.value })}
            />
          </section>
        </>
      )}
      {step === 2 && (
        <>
          <Promo
            photo={game.cover}
            tag={game.sport}
            title={game.name}
            sub={when(game)}
            onClick={() => go('info/' + venue.id)}
          />
          <section className="card">
            <h3>
              {venue.name} · 0{game.field} 号场
            </h3>
            {game.level} · {game.max}人 · {game.approval ? '需审核' : '直接加入'}
            <hr />
            {game.text}
            <b>¥{money(price)}/人</b>
          </section>
          <CheckBox checked={ok} onChange={tick}>
            已确认场地与费用，遵守文明约球公约
          </CheckBox>
        </>
      )}
      <Foot>
        <button disabled={step === 2 && !ok} onClick={proceed}>
          {['下一步，设置规则', '预览球局', '确认发布'][step]}
        </button>
      </Foot>
    </>
  );
}
export function Manage() {
  const { state, x, go, view, save, notice } = useSport();
  const [tab, set] = useState('待审核');
  const pending = x.requests.filter((r) => r.status === '待审核');
  const manage = () => go('manage/' + x.id);
  function decide(names, pass) {
    if (pass && x.count + names.length > x.max) return tell('名额不足，请逐一审核');
    const game = {
      ...x,
      count: x.count + (pass ? names.length : 0),
      requests: x.requests.map((r) =>
        names.includes(r.name) ? { ...r, status: pass ? '已通过' : '已拒绝' } : r,
      ),
    };
    if (save({ hosted: state.hosted.map((g) => (g === x ? game : g)) }) && pass) go('approved/' + x.id);
  }
  async function poster() {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1150;
    const c = canvas.getContext('2d'),
      img = new Image();
    // 画布导出需要同源像素，封面展示仍直连 OSS。
    img.src = appConfig.apiBaseUrl + '/sports/assets/image-' + encodeURIComponent(x.cover);
    try {
      await img.decode();
    } catch {
      return tell('海报图片读取失败');
    }
    c.fillStyle = '#f4f8f5';
    c.fillRect(0, 0, 900, 1150);
    c.drawImage(img, 0, 0, 900, 540);
    [
      x.name,
      when(x),
      venues[x.v].name + ' · 0' + x.field + ' 号场',
      x.level + ' · ¥' + money(x.price) + '/人',
      '动场   /   一起上场吧！',
    ].forEach((s, i) => {
      c.fillStyle = i === 4 ? '#06583c' : '#102720';
      c.font = i === 0 ? 'bold 64px sans-serif' : '42px sans-serif';
      c.fillText(s, 56, 675 + 95 * i, 790);
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL();
    a.download = '动场约球邀请.png';
    a.click();
  }
  if (view === 'published' || view === 'approved')
    return (
      <>
        <Top title="我的球局" />
        <Result title={view === 'approved' ? '审核已通过' : '发布成功'} sub="可在我的约球中管理" />
        <Card x={x} />
        <Foot>
          <button onClick={manage}>管理球局</button>
          <button onClick={() => go('invite/' + x.id)}>分享邀请卡</button>
        </Foot>
      </>
    );
  if (view === 'requests')
    return (
      <>
        <Top title="审核申请" />
        <Tabs options={['待审核', '已通过', '已拒绝']} value={tab} set={set} />
        {x.requests
          .filter((r) => r.status === tab)
          .map((r, i) => (
            <section className="card" key={r.name}>
              <div className="line">
                <AppImage className="avatar" src={src('a' + i)} alt="" />
                <strong>{r.name}</strong> 初级 · 示例球友
              </div>
              <p>我能准时到场，期待一起运动！</p>
              {tab === '待审核' && (
                <div className="buttons">
                  <button onClick={() => decide([r.name], false)}>拒绝</button>
                  <button onClick={() => decide([r.name], true)}>通过</button>
                </div>
              )}
            </section>
          ))}
        {!x.requests.some((r) => r.status === tab) && <p className="empty">暂无申请</p>}
        <Foot>
          <button onClick={manage}>返回球局</button>
          {tab === '待审核' && pending.length > 0 && (
            <button
              onClick={() =>
                decide(
                  pending.map((r) => r.name),
                  true,
                )
              }
            >
              全部通过
            </button>
          )}
        </Foot>
      </>
    );
  if (view === 'split')
    return (
      <>
        <Top title="AA 费用明细" />
        <div className="card stub">
          已收分摊（模拟）<h1>¥{money((x.count - 1) * x.price)}</h1>每位 ¥{money(x.price)}
        </div>
        <section className="card">
          {x.requests
            .filter((r) => r.status === '已通过')
            .map((r) => (
              <div className="spread" key={r.name}>
                {r.name}
                <em className="green">已付 ¥{money(x.price)}</em>
              </div>
            ))}
          <hr />
          发起人承担 ¥{money(state.orders.find((o) => o.id === x.booking).total - (x.count - 1) * x.price)}
        </section>
      </>
    );
  const invite = view === 'invite';
  return (
    <>
      <Top title={invite ? '邀请球友' : '我的球局'} />
      <Promo
        photo={x.cover}
        tag={x.sport}
        title={invite ? '下班一起打球吧！' : x.name}
        sub={when(x)}
        onClick={() => go('info/' + x.id)}
      />
      <section className="card">
        <h3>{invite ? x.name : '已加入 ' + x.count + '/' + x.max + ' 人'}</h3>
        {venues[x.v].name} · 0{x.field} 号场 · ¥{money(x.price)}/人
        <progress value={x.count} max={x.max} />
        <div className="spread">
          <Faces count={x.count} />
          还差 {x.max - x.count} 人
        </div>
      </section>
      {invite ? (
        <>
          <section className="card">
            <h3>邀请方式</h3>
            <div className="buttons">
              <button onClick={poster}>保存海报</button>
              <button onClick={() => share('info/' + x.id)}>复制链接</button>
            </div>
            <small>本机演示球局，链接仅可在当前浏览器中打开。</small>
          </section>
          <Foot>
            <button onClick={() => go('info/' + x.id)}>预览报名页面</button>
          </Foot>
        </>
      ) : (
        <>
          <Strip
            title={pending.length + ' 人等待审核'}
            sub="查看报名资料"
            action="去审核"
            onClick={() => go('requests/' + x.id)}
          />
          <section className="card">
            {[
              ['chat/' + x.id, '球局群聊'],
              ['split/' + x.id, 'AA 费用明细'],
              ['ticket/' + x.booking, '场地凭证'],
            ].map(([path, t]) => (
              <button key={t} className="row spread" onClick={() => go(path)}>
                {t}
                <CaretRight />
              </button>
            ))}
            <button
              className="row spread"
              onClick={() =>
                notice(
                  '解散球局',
                  <>
                    <strong>{x.name}</strong>
                    <p>解散后将保留场地预订，球局无法恢复。</p>
                  </>,
                  {
                    label: '确认解散',
                    danger: true,
                    run: () => {
                      if (save({ hosted: state.hosted.filter((g) => g !== x) }))
                        go('orders', { kind: 'g' }, true);
                    },
                  },
                )
              }
            >
              解散球局
              <CaretRight />
            </button>
          </section>
          <Foot>
            <button onClick={() => go('host', { draft: x })}>编辑球局</button>
            <button onClick={() => go('invite/' + x.id)}>邀请球友</button>
          </Foot>
        </>
      )}
    </>
  );
}
export function Join() {
  const { state, x, view, go, save, order, update } = useSport();
  const [level, set] = useState(state.profile.level),
    [note, edit] = useState(''),
    [ok, tick] = useState(false),
    [now, time] = useState(Date.now);
  const status = order?.status;
  const seconds = Math.max(0, Math.ceil(((order?.expires || 0) - now) / 1000));
  useEffect(() => {
    if (status !== '待付款') return;
    const timer = setInterval(() => time(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status]);
  const apply = () => {
    try {
      const o = createOrder(state, { item: x.id, ...schedule(x), level, note });
      o.status = x.approval ? '待审核' : x.price ? '待付款' : '待使用';
      if (o.status === '待付款') o.expires = Date.now() + 900000;
      if (save({ orders: [o, ...state.orders], read: false }))
        go((x.approval ? 'waiting' : x.price ? 'pay' : 'joined') + '/' + o.id, {}, true);
    } catch (e) {
      tell(e.message);
    }
  };
  if (view === 'join')
    return (
      <>
        <Top title={x.approval ? '申请加入' : '报名参加'} />
        <Card x={x} compact sub={when(x)} />
        <section className="card">
          <h3>参加人 · {state.profile.name}</h3>运动水平
          <Tabs style="choices" options={['零基础', '初级', '中级']} value={level} set={set} />
          <textarea
            placeholder="和发起人打个招呼"
            value={note}
            onChange={(e) => edit(e.target.value)}
            maxLength={120}
          />
        </section>
        <section className="card">
          <h3>报名须知</h3>
          {x.text}
          <hr />
          参加费用 ¥{x.price} · {x.approval ? '审核通过后确认' : '直接报名'}
        </section>
        <CheckBox checked={ok} onChange={tick}>
          已阅读并同意球局规则
        </CheckBox>
        <Foot>
          <button disabled={!ok || x.host || x.count >= x.max} onClick={apply}>
            提交报名
          </button>
        </Foot>
      </>
    );
  const approve = () => {
    if (update({ status: x.price ? '待付款' : '待使用', expires: Date.now() + 900000 }, { read: false }))
      go((x.price ? 'pay/' : 'joined/') + order.id, {}, true);
  };
  if (status === '待审核')
    return (
      <>
        <Top title="报名进度" />
        <Result title="申请已提交" sub="正在等待球局审核" />
        <Card x={x} compact />
        <Strip title="待审核" sub="审核结果会发送到消息中心" onClick={() => go('inbox')} />
        <Foot>
          <button onClick={() => go('g')}>返回约球</button>
          <button onClick={approve}>模拟审核通过</button>
        </Foot>
      </>
    );
  if (status === '待付款')
    return (
      <>
        <Top title="支付 AA 费用" />
        <Strip
          title={seconds ? '请在 15 分钟内付款' : '名额已过期'}
          sub="费用仅用于演示"
          action={Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')}
          onClick={() => go('ticket/' + order.id)}
        />
        <Card x={x} compact />
        <section className="card">
          <h3>费用明细</h3>计划人数 {x.max} 人<hr />
          我的名额 1 人<hr />
          <div className="spread">
            本次支付 <Price value={x.price} />
          </div>
        </section>
        <div className="card">微信支付（模拟）</div>
        <Foot>
          <button
            onClick={() => {
              if (order.expires <= Date.now()) return tell('名额已过期');
              if (update({ status: '待使用' })) go('joined/' + order.id, {}, true);
            }}
            disabled={!seconds}
          >
            确认支付 ¥{x.price}
          </button>
        </Foot>
      </>
    );
  return (
    <>
      <Top title="报名进度" />
      <Result title={status === '待使用' ? '报名成功' : status} />
      <Card x={x} compact />
      <Foot>
        <button onClick={() => go('ticket/' + order.id)}>查看订单</button>
        {status === '待使用' && <button onClick={() => go('chat/' + order.id)}>进入群聊</button>}
      </Foot>
    </>
  );
}
export function Chat() {
  const { view, x, order, id, state, save, update, go } = useSport(),
    [text, set] = useState('');
  const k = x.id[0],
    group = k === 'g',
    title = group ? '球局群聊' : x.name;
  const members = x.host
    ? [state.profile.name, ...x.requests.filter((r) => r.status === '已通过').map((r) => r.name)]
    : [...players.slice(0, x.count), state.profile.name];
  if (view === 'members')
    return (
      <>
        <Top title="球局成员" />
        <Card x={x} compact />
        <section className="card">
          <h3>全部成员（{members.length}）</h3>
          {members.map((m, i) => (
            <div className="row line" key={i}>
              <AppImage className="avatar" src={src('a' + (i % 6))} alt="" />
              {m}
              {!i && <em>发起人</em>}
            </div>
          ))}
        </section>
        <Foot>
          <button onClick={() => go('chat/' + id)}>返回群聊</button>
        </Foot>
      </>
    );
  if (view === 'checkin')
    return (
      <>
        <Top title="球局签到" />
        <Promo
          photo={venues[x.v].cover}
          title="准时上场！"
          tag="签到"
          sub={venues[x.v].name}
          onClick={() => go('route/v' + x.v)}
        />
        <Card x={x} compact sub={when(x)} />
        <Strip
          title={'签到进度 ' + (members.length - 1) + '/' + members.length}
          sub="查看成员"
          onClick={() => go('members/' + id)}
        />
        <p className="note">演示签到，不读取真实位置。</p>
        <Foot>
          <button
            disabled={order.status !== '待使用'}
            onClick={() => {
              if (update({ status: '已完成' })) go('checked/' + id, {}, true);
            }}
          >
            确认到场
          </button>
        </Foot>
      </>
    );
  if (view === 'checked' || view === 'recap')
    return (
      <>
        <Top title="球局回顾" />
        {view === 'checked' && <Result title="签到成功" sub="本机模拟球局已完成" />}
        <Promo photo="club" tag="运动完成" title={x.name} sub={when(x)} onClick={() => go('info/' + x.id)} />
        <section className="card">
          <h3>本场记录</h3>
          <div className="stats">
            <div>
              <h2>{x.duration} 小时</h2>
              <small>运动时间</small>
            </div>
            <div>
              <h2>{members.length} 人</h2>
              <small>实际到场</small>
            </div>
            <div>
              <h2>¥{x.price}</h2>
              <small>个人分摊</small>
            </div>
          </div>
          <hr />
          <Faces count={members.length} />
        </section>
        {view === 'recap' && (
          <>
            <section className="card">
              <h3>本场照片</h3>
              <div className="line">
                {[x.photo, 'club', venues[x.v].photo].map((p) => (
                  <AppImage className="thumb grow" key={p} src={src(p)} alt="球局回顾" />
                ))}
              </div>
            </section>
            <Strip
              green
              title="喜欢这样的球局？"
              sub="加入球友社群，下次继续"
              onClick={() => go('c', { sport: x.sport })}
            />
          </>
        )}
        <Foot>
          <button onClick={() => go('g')}>发现球局</button>
          <button onClick={() => go(view === 'checked' ? 'recap/' + id : 'review/' + id)}>
            {view === 'checked' ? '查看回顾' : order.review ? '已评价' : '去评价'}
          </button>
        </Foot>
      </>
    );
  return (
    <>
      <Top title={title}>{group && order && <button onClick={() => go('members/' + id)}>成员</button>}</Top>
      <Card x={x} compact />
      <small className="chat-hint">模拟会话 · 消息只保存在本机</small>
      <section className="thread" aria-label="消息记录" aria-live="polite">
        <div className="message">
          <AppImage className="avatar" src={src(group ? 'a0' : x.photo)} alt="" />
          <div>
            <small>{group ? '阿杰 · 发起人' : x.name}</small>
            <div className="bubble">
              {group ? '欢迎加入，大家提前 10 分钟到场。' : '你好，想了解哪些运动安排？'}
            </div>
          </div>
        </div>
        {state.messages
          .filter((m) => m.id === id)
          .map((m) => (
            <div className="message mine" key={m.key}>
              <div className="bubble">{m.text}</div>
              <AppImage className="avatar" src={src('user')} alt="我" />
            </div>
          ))}
      </section>
      {group && order && (
        <Strip
          green
          title={order.status === '已完成' ? '球局已结束' : '球局签到'}
          sub={when(order)}
          action="查看签到"
          onClick={() => go('ticket/' + id)}
        />
      )}
      <Foot>
        <input
          aria-label="输入消息"
          value={text}
          placeholder="输入消息"
          maxLength={200}
          onChange={(e) => set(e.target.value)}
        />
        <button
          aria-label="发送"
          disabled={!text.trim()}
          onClick={() => {
            if (save({ messages: [...state.messages, { key: uid(), id, text: text.trim() }] })) {
              set('');
              requestAnimationFrame(() => window.scrollTo(0, document.body.scrollHeight));
            }
          }}
        >
          <PaperPlaneTilt size={22} />
        </button>
      </Foot>
    </>
  );
}
