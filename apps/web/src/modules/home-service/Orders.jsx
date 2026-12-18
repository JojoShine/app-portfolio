import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CalendarBlank,
  Camera,
  CaretRight,
  NavigationArrow,
  ShieldCheck,
  Check,
  ChatCircleDots,
  Headset,
  MagnifyingGlass,
  MapPin,
  Phone,
  Star,
  User,
  X,
} from '@phosphor-icons/react';
import { fileCapability } from '../../shared/capabilities/files';
import {
  amount,
  confirm,
  date,
  duration,
  groups,
  info,
  labels,
  mask,
  minute,
  money,
  pick,
  root,
  time,
  timer,
  toast,
  useHome,
  when,
} from './model';
import { Empty, Header, Nav, Pic, Search, Tabs, Verified, WorkerLine } from './UI';

export function Orders() {
  const { orders, workers, services, go, save } = useHome();
  const [params, set] = useSearchParams();
  const [query, search] = useState(null);
  const tab = Object.hasOwn(groups, params.get('tab')) ? params.get('tab') : '全部';
  const list = orders.filter(
    (o) =>
      groups[tab].includes(o.status) &&
      (workers[o.workerId].name + services[o.serviceId].name + o.id).includes(query || ''),
  );
  return (
    <>
      <Header
        title="我的订单"
        action={
          <button aria-label="搜索订单" onClick={() => search(query === null ? '' : null)}>
            <MagnifyingGlass />
          </button>
        }
      />
      {query !== null && <Search value={query} change={search} placeholder="搜索项目、人员或订单编号" />}
      <Tabs items={Object.keys(groups)} active={tab} choose={(t) => set({ tab: t }, { replace: true })} />
      {!list.length && <Empty text="暂无相关订单" />}
      {list.map((o) => {
        const s = services[o.serviceId],
          w = workers[o.workerId],
          pending = o.status === 'pending',
          done = o.status === 'done';
        const dest = '/order/' + o.id;
        return (
          <section key={o.id} className="hs-card hs-order">
            <Link to={root + dest} className="hs-line">
              <Pic kind="service" id={s.id} />
              <div>
                <div className="hs-row">
                  <h3>{s.name}</h3>
                  <span className={'hs-order-state ' + o.status}>{labels[o.status]}</span>
                </div>
                <p className="hs-flex">
                  <User />
                  {w.name} · {duration((o.end - o.start) / minute)}
                </p>
                <p className="hs-flex">
                  <CalendarBlank />
                  {when(o.start)}
                </p>
                {pending ? '待付' : o.payment ? '实付' : '订单金额'}{' '}
                <b className="hs-orange">{money(amount(o))}</b>
              </div>
            </Link>
            <div className="hs-actions">
              {pending ? (
                <button
                  className="hs-outline"
                  onClick={async () => {
                    if (await confirm('取消订单？', '已选时段及优惠券将释放'))
                      await save('/' + o.id + '/cancel');
                  }}
                >
                  取消订单
                </button>
              ) : groups.待服务.includes(o.status) ? (
                <button className="hs-outline" onClick={() => go('/chat/' + w.id + '?order=' + o.id)}>
                  联系人员
                </button>
              ) : (
                <button className="hs-outline" onClick={() => go('/schedule/' + w.id + '?s=' + s.id)}>
                  再来一单
                </button>
              )}
              <button
                className="hs-btn"
                onClick={() => go(pending ? '/pay/' + o.id : done ? '/feedback/' + o.id + '/review' : dest)}
              >
                {pending ? '去付款' : done ? '去评价' : '查看详情'}
              </button>
            </div>
          </section>
        );
      })}
      <Nav />
    </>
  );
}

export function Detail() {
  const { id } = useParams();
  const { orders, services, workers, go, save, saving } = useHome();
  const o = orders.find((v) => v.id === id);
  if (!o) return <Empty text="未找到此订单" />;
  const s = services[o.serviceId],
    w = workers[o.workerId],
    a = o.details.address;
  const completed = ['done', 'reviewed', 'claim'].includes(o.status);
  const active = groups.待服务.includes(o.status);
  const chat = () => go('/chat/' + w.id + '?order=' + id);
  const act = async (action) => {
    if (action === 'cancel' && !(await confirm('取消订单？', '将取消本次演示预约并释放时段'))) return;
    const changed = await save('/' + id + '/' + action);
    if (changed?.status === 'working') go('/progress/' + id);
  };
  return (
    <>
      <Header title="订单详情" />
      <div className="hs-row hs-status">
        <div>
          <h1>{completed && !o.claim ? '服务已完成' : labels[o.status]}</h1>
          {completed
            ? '感谢您使用橙邻到家'
            : o.status === 'travel'
              ? '预计 ' + time(o.start - 5 * minute) + ' 到达'
              : when(o.start)}
        </div>
        <Pic kind="tools" id={completed ? 14 : o.status === 'travel' ? 15 : 1} />
      </div>
      {o.status === 'travel' && (
        <div className="hs-map trip">
          <Pic className="round" id={w.id} />
          <svg viewBox="0 0 320 140" aria-hidden="true" strokeLinejoin="round">
            <path d="M58 66h52l13 -25h58l18 49h66" stroke="#ff670d" strokeWidth="4" fill="none" />
          </svg>
          <b>距您 {w.distance}km</b>
          <MapPin weight="fill" />
          <small>模拟路线</small>
        </div>
      )}
      <section className="hs-card">
        <div className="hs-line">
          <Pic id={w.id} />
          <div>
            <h3>
              {w.name}
              <Verified />
            </h3>
            {s.name} · {duration((o.end - o.start) / minute)}
            {completed && (
              <div className="hs-stages">
                <span>
                  <b>{time(o.start)}</b>开始服务
                </span>
                <span>
                  <b>{time(o.end)}</b>完成服务
                </span>
              </div>
            )}
          </div>
          <button className="hs-orange" aria-label="联系人员" onClick={chat}>
            <ChatCircleDots size={24} />
          </button>
        </div>
        <p className="hs-flex">
          <CalendarBlank />
          {completed ? date(o.start) : when(o.start) + ' − ' + time(o.end)}
        </p>
        <p className="hs-flex">
          <MapPin />
          {a.title}
        </p>
        <p className="hs-flex">
          <User />
          {a.name} {a.phone}
        </p>
        {o.details.remark && <p>备注 {o.details.remark}</p>}
      </section>
      <section className="hs-card hs-bill">
        <h2>费用明细</h2>
        <p>
          服务费用<span>{money(o.price * o.quantity)}</span>
        </p>
        {!!o.extra && (
          <p>
            加时费<span>{money(o.extra)}</span>
          </p>
        )}
        <p>
          优惠券<span>−{money(o.discount)}</span>
        </p>
        <p>
          {o.payment ? '实付' : '合计'}
          <strong>{money(amount(o))}</strong>
        </p>
      </section>
      <section className="hs-card hs-bill">
        <h2>订单信息</h2>
        <p>
          订单编号
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(id);
                toast('已复制完整编号');
              } catch {
                info('订单编号', id);
              }
            }}
          >
            {id.slice(0, 12)} 复制
          </button>
        </p>
        {o.payment && (
          <p>
            支付方式<span>{o.payment}（模拟）</span>
          </p>
        )}
      </section>
      {o.review && (
        <section className="hs-card">
          <h3>我的评价 · {o.review.rating} 星</h3>
          <p>{o.review.tags.join(' · ')}</p>
          {o.review.content}
          <Evidence files={o.review.files} />
        </section>
      )}
      {o.claim && (
        <section className="hs-card">
          <h3>{o.claim.type} · 已提交</h3>
          {o.claim.reason} {o.claim.cents ? money(o.claim.cents / 100) : ''}
          <p>{o.claim.content}</p>
          <Evidence files={o.claim.files} />
        </section>
      )}
      {active && (
        <button
          className="hs-outline wide"
          disabled={saving}
          onClick={() =>
            o.status === 'working' ? go('/progress/' + id) : act(o.status === 'paid' ? 'depart' : 'start')
          }
        >
          {o.status === 'paid' ? '模拟人员出发' : o.status === 'travel' ? '模拟开始服务' : '查看服务进度'}
        </button>
      )}
      <footer className="hs-fixed">
        {completed && !o.claim ? (
          <button onClick={() => go('/feedback/' + id + '/claim')}>申请售后</button>
        ) : (
          <button onClick={() => go('/chat/support')}>
            <Headset />
            客服
          </button>
        )}
        {['paid', 'pending', 'travel'].includes(o.status) && (
          <button className="hs-outline" disabled={saving} onClick={() => act('cancel')}>
            取消订单
          </button>
        )}
        {active ? (
          <button className="hs-btn" onClick={chat}>
            联系人员
          </button>
        ) : o.status === 'pending' ? (
          <button className="hs-btn" onClick={() => go('/pay/' + id)}>
            去付款
          </button>
        ) : (
          <button className="hs-outline" onClick={() => go('/schedule/' + w.id + '?s=' + s.id)}>
            再来一单
          </button>
        )}
        {o.status === 'done' && (
          <button className="hs-btn" onClick={() => go('/feedback/' + id + '/review')}>
            去评价
          </button>
        )}
      </footer>
    </>
  );
}

export function Progress() {
  const { id } = useParams();
  const { orders, services, workers, now, go, save, saving } = useHome();
  const o = orders.find((v) => v.id === id);
  if (!o || o.status !== 'working') return <Navigate to={root + '/order/' + id} replace />;
  const w = workers[o.workerId],
    elapsed = now - Date.parse(o.startedAt);
  async function extend() {
    const fee = Math.ceil((30 * o.price) / o.details.minutes);
    if (
      (await confirm(
        '加时 30 分钟',
        '模拟支付 ' + money(fee) + '，服务将延长至 ' + time(o.end + 30 * minute),
      )) &&
      (await save('/' + id + '/extend', { end: o.end }))
    )
      toast('加时成功');
  }
  return (
    <>
      <Header title="服务进度" />
      <div className="hs-center">
        <div
          className="hs-ring"
          style={{ '--progress': Math.min(100, Math.max(0, (100 * elapsed) / (o.end - o.start))) }}
        >
          <div>
            <strong>{timer(elapsed)}</strong>已服务时长
          </div>
        </div>
        <h1>服务进行中</h1>
        {time(o.start)} 开始 · 预计 {time(o.end)} 结束
      </div>
      <section className="hs-card">
        <div className="hs-line">
          <Pic id={w.id} className="round" />
          <div>
            <h3>{w.name}</h3>
            {services[o.serviceId].name} · {duration((o.end - o.start) / minute)}
          </div>
          <button
            aria-label="发消息"
            className="hs-orange"
            onClick={() => go('/chat/' + w.id + '?order=' + id)}
          >
            <ChatCircleDots size={26} />
          </button>
        </div>
      </section>
      <section className="hs-card">
        <h2>
          服务记录 <small>演示</small>
        </h2>
        {['开始服务', '已到达服务地址', '服务人员已出发', '已确认上门时间'].map((x, i) => (
          <p key={x} className="hs-event">
            <b>{time(o.start - [0, 5, 25, 40][i] * minute)}</b>
            {x}
          </p>
        ))}
      </section>
      <button className="hs-card hs-row" onClick={() => go('/order/' + id)}>
        费用明细<b className="hs-orange">{money(amount(o))}</b>
      </button>
      <button
        className="hs-outline wide"
        disabled={saving}
        onClick={async () => {
          if (await confirm('确认服务完成？', '结束本次模拟服务后即可评价')) await save('/' + id + '/finish');
        }}
      >
        确认完成
      </button>
      <footer className="hs-fixed">
        <button className="hs-outline" onClick={() => go('/chat/support')}>
          联系客服
        </button>
        <button className="hs-btn" disabled={saving} onClick={extend}>
          申请加时
        </button>
      </footer>
    </>
  );
}

export function Inbox() {
  const { profile, workers } = useHome();
  return (
    <>
      <Header title="我的消息" />
      {[...new Set(['support', ...Object.keys(profile.messages)])].map((id) => (
        <Link key={id} className="hs-card hs-line hs-thread" to={root + '/chat/' + id}>
          {id === 'support' ? <Pic kind="tools" id={8} /> : <Pic id={Number(id)} />}
          <div>
            <h3>{workers[id]?.name || '橙邻客服'}</h3>
            <p>{profile.messages[id]?.at(-1)?.text || '预约、支付与售后帮助'}</p>
          </div>
        </Link>
      ))}
    </>
  );
}

export function Chat() {
  const { id } = useParams();
  const { workers, orders, services, profile, update, go } = useHome();
  const [params] = useSearchParams();
  const [input, set] = useState('');
  const end = useRef(null);
  const person = workers[id];
  const messages = profile.messages[id] || [];
  const order = orders.find((o) => o.id === params.get('order') && o.workerId === person?.id);
  useEffect(() => {
    end.current?.scrollIntoView();
  }, [messages.length]);
  if (!person && id !== 'support') return <Navigate to={root + '/messages'} replace />;
  function send(value) {
    if (!value.trim()) return;
    const reply = !person
      ? '您好，您可以在订单详情中取消预约，服务完成后可申请退款或返工。'
      : value.includes('哪')
        ? order?.status === 'travel'
          ? '正在路上，预计 ' + time(order.start - 5 * minute) + ' 到达。'
          : '请在订单详情查看最新进度。'
        : '好的，已收到您的留言。';
    update({
      messages: {
        ...profile.messages,
        [id]: [...messages, { own: true, text: value.trim() }, { text: reply }].slice(-60),
      },
    });
    set('');
  }
  return (
    <>
      <Header
        title={
          <>
            {person?.name || '橙邻客服'}
            <small className="hs-online">在线</small>
          </>
        }
        action={
          <button
            aria-label="电话"
            onClick={() => info('电话联系', '当前为模拟服务，请使用下方消息体验沟通。')}
          >
            <Phone />
          </button>
        }
      />
      {order && (
        <Link className="hs-card hs-line" to={root + '/order/' + order.id}>
          <Pic kind="service" id={order.serviceId} />
          <div>
            <h3>{services[order.serviceId].name}</h3>
            {when(order.start)}
          </div>
          <span className="hs-outline">查看订单</span>
        </Link>
      )}
      <p className="hs-center hs-muted">
        <ShieldCheck /> 模拟会话 · 请勿发送真实个人信息
      </p>
      {[{ text: person ? '您好，有什么需要提前沟通的吗？' : '您好，请问需要什么帮助？' }, ...messages].map(
        (m, i) => (
          <div className={'hs-bubble' + (m.own ? ' own' : '')} key={i}>
            <Pic
              className="round"
              kind={m.own ? 'account' : person ? 'worker' : 'tools'}
              id={m.own ? 0 : (person?.id ?? 8)}
            />
            <span>{m.text}</span>
          </div>
        ),
      )}
      <div ref={end} className="hs-chat-end" />
      <form
        className="hs-fixed hs-chat"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        {person && (
          <div>
            <button type="button" onClick={() => send('您到哪了？')}>
              <MapPin />
              您到哪了？
            </button>
            <button type="button" onClick={() => send('请从小区南门进入')}>
              <NavigationArrow />
              请走南门
            </button>
            <button type="button" onClick={() => go('/chat/support')}>
              <ShieldCheck />
              联系平台
            </button>
          </div>
        )}
        <label>
          <input placeholder="输入消息" maxLength={300} value={input} onChange={(e) => set(e.target.value)} />
          <button className="hs-btn" disabled={!input.trim()}>
            发送
          </button>
        </label>
      </form>
    </>
  );
}

function Evidence({ files }) {
  const [urls, set] = useState([]);
  useEffect(() => {
    let live = true;
    const created = [];
    for (const id of files)
      fileCapability
        .createObjectUrl(id)
        .then((url) => {
          if (!live) return fileCapability.releaseObjectUrl(url);
          created.push(url);
          set([...created]);
        })
        .catch(() => {
          if (live) toast('部分图片加载失败');
        });
    return () => {
      live = false;
      created.forEach(fileCapability.releaseObjectUrl);
    };
  }, [files]);
  return (
    <div className="hs-files">
      {urls.map((url) => (
        <AppImage alt="提交的图片" key={url} src={url} />
      ))}
    </div>
  );
}
Evidence.propTypes = { files: P.array.isRequired };

export function Feedback() {
  const { id, type } = useParams();
  const { orders, services, workers, save, saving } = useHome();
  const o = orders.find((v) => v.id === id);
  const review = type === 'review';
  const [rating, rate] = useState(5),
    [tags, tag] = useState([]),
    [anonymous, hide] = useState(true);
  const [content, set] = useState(''),
    [reason, select] = useState(''),
    [refund, mode] = useState(true);
  const [sum, price] = useState(o ? amount(o).toFixed(2) : ''),
    [phone, contact] = useState(o?.details.address.phone || '');
  const [pictures, add] = useState([]),
    [uploading, upload] = useState(false);
  const urls = useRef(new Set());
  useEffect(() => {
    const active = urls.current;
    return () => active.forEach((url) => URL.revokeObjectURL(url));
  }, []);
  if (!o || !(review ? o.status === 'done' : ['done', 'reviewed'].includes(o.status)))
    return <Navigate to={root + '/order/' + id} replace />;
  const w = workers[o.workerId],
    s = services[o.serviceId];
  async function submit() {
    const cents = refund ? Math.round(Number(sum) * 100) : 0;
    if (!review && (!reason || !content.trim() || !/^1\d{2}(\*{4}|\d{4})\d{4}$/.test(phone)))
      return toast('请填写原因、描述和联系电话');
    if (!review && refund && (!/^\d+(\.\d{1,2})?$/.test(sum) || cents <= 0 || cents > amount(o) * 100))
      return toast('退款金额不正确');
    upload(true);
    try {
      const files = [];
      for (const p of pictures) files.push((await fileCapability.upload(p.file)).id);
      const input = review
        ? { rating, tags, anonymous }
        : { type: refund ? '申请退款' : '申请返工', reason, cents, phone: mask(phone) };
      if (await save('/' + id + '/' + type, { ...input, files, content: content.trim() })) toast('提交成功');
    } catch (e) {
      toast(e.message);
    } finally {
      upload(false);
    }
  }
  return (
    <>
      <Header title={review ? '评价服务' : '申请售后'} />
      <section className="hs-card">
        <WorkerLine person={w} serviceId={review ? undefined : s.id}>
          <h3>{review ? w.name : s.name}</h3>
          {review ? s.name : w.name} · {money(amount(o))}
        </WorkerLine>
      </section>
      {review ? (
        <section className="hs-card hs-center">
          <h2>本次服务怎么样？</h2>
          <div className="hs-rate">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} aria-pressed={i === rating} aria-label={i + '星'} onClick={() => rate(i)}>
                <Star weight={i <= rating ? 'fill' : 'regular'} />
              </button>
            ))}
          </div>
          <b className="hs-tip">{['很不满意', '不满意', '一般', '满意', '非常满意'][rating - 1]}</b>
          <div className="hs-grid">
            {['准时到达', '细致认真', '态度亲切', '操作专业', '沟通顺畅', '工具齐全'].map((t) => (
              <button
                key={t}
                className="hs-choice"
                aria-pressed={tags.includes(t)}
                onClick={() => tag(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}
              >
                {tags.includes(t) && <Check weight="bold" />}
                {t}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <section className="hs-card">
            <h2>售后类型</h2>
            <div className="hs-packs">
              {['申请退款', '申请返工'].map((t, i) => (
                <button key={t} className="hs-choice" aria-pressed={refund === !i} onClick={() => mode(!i)}>
                  {t}
                </button>
              ))}
            </div>
            <button
              className="hs-field"
              onClick={() => {
                const list = ['未按约定服务', '服务质量问题', '收费问题', '其他'];
                pick('申请原因', list, (i) => select(list[i]));
              }}
            >
              申请原因
              <span>
                {reason || '请选择原因'}
                <CaretRight />
              </span>
            </button>
          </section>
          {refund && (
            <section className="hs-card">
              <label className="hs-field hs-refund">
                退款金额
                <input inputMode="decimal" value={sum} onChange={(e) => price(e.target.value)} />
              </label>
              <small>最多可退 {money(amount(o))}</small>
            </section>
          )}
        </>
      )}
      <section className="hs-card hs-feedback">
        <div className="hs-row">
          <h3>{review ? '服务评价' : '问题描述'}</h3>
          <small>{content.length}/300</small>
        </div>
        <textarea
          placeholder={review ? '分享您的服务体验' : '请描述遇到的问题'}
          value={content}
          onChange={(e) => set(e.target.value)}
          maxLength={300}
        />
        <div className="hs-files">
          {pictures.map((p) => (
            <button
              key={p.url}
              aria-label="移除图片"
              onClick={() => {
                URL.revokeObjectURL(p.url);
                urls.current.delete(p.url);
                add(pictures.filter((v) => v !== p));
              }}
            >
              <AppImage src={p.url} alt="待提交图片" />
              <X />
            </button>
          ))}
          {pictures.length < 6 && (
            <label>
              <Camera />
              上传图片 {pictures.length}/6
              <input
                aria-label="上传图片"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files);
                  if (
                    files.some(
                      (f) =>
                        !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024,
                    )
                  )
                    return toast('请使用 5MB 内的常用图片格式');
                  add([
                    ...pictures,
                    ...files.slice(0, 6 - pictures.length).map((file) => {
                      const url = URL.createObjectURL(file);
                      urls.current.add(url);
                      return { file, url };
                    }),
                  ]);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>
        <small>提交时上传至平台，请勿使用敏感照片。</small>
        {review ? (
          <label className="hs-field">
            匿名评价
            <input
              type="checkbox"
              className="hs-switch"
              checked={anonymous}
              onChange={(e) => hide(e.target.checked)}
            />
          </label>
        ) : (
          <label className="hs-field">
            联系电话
            <input value={phone} onChange={(e) => contact(e.target.value)} />
          </label>
        )}
      </section>
      <footer className="hs-fixed">
        <button className="hs-btn" disabled={uploading || saving} onClick={submit}>
          {uploading || saving ? '提交中…' : review ? '提交评价' : '提交申请'}
        </button>
      </footer>
    </>
  );
}
