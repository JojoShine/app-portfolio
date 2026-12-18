import AppImage from '../../shared/components/AppImage';
import { useState, useEffect } from 'react';
import {
  CaretRight,
  CheckCircle,
  PlayCircle,
  NavigationArrow,
  Path,
  Heart,
  Play,
  Pause,
  MapPin,
  ArrowUpRight,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { Card, Facilities, Price, Top, Tabs, Promo, Strip, Foot, Result, CheckBox, Faces } from './UI';
import { useSport, src, tell } from './context';
import { items, coupons, venues, lessons, uid } from './model';
export function Classes() {
  const { x, view, go, params, state, save, choose } = useSport();
  const index = x?.steps?.[params.index] ? params.index : 0;
  const [speed, change] = useState(1),
    [seconds, time] = useState(0),
    [play, toggle] = useState(false),
    [sets, set] = useState('已练 1 组');
  useEffect(() => {
    if (!play) return;
    const timer = setInterval(() => time((t) => Math.min(60, t + speed)), 1000);
    return () => clearInterval(timer);
  }, [play, speed]);
  if (view === 'history') {
    const started = lessons.filter((o) => state.progress[o.id]?.length);
    const count = started.reduce((n, o) => n + state.progress[o.id].length, 0);
    return (
      <>
        <Top title="学习记录" />
        <Strip
          title={'已完成 ' + count + ' 节练习'}
          sub={started.length + ' 门课程 · 查看全部课程'}
          onClick={() => go('l')}
        />
        {started.map((o) => {
          const completed = state.progress[o.id];
          return (
            <section className="card study" key={o.id}>
              <Card
                x={o}
                compact
                sub={'已完成 ' + completed.length + ' / ' + o.steps.length + ' 节'}
                action={<em>{Math.round((completed.length / o.steps.length) * 100)}%</em>}
              />
              <progress aria-label={o.name + '学习进度'} max={o.steps.length} value={completed.length} />
              <div>
                {o.steps.map((step, i) => {
                  const finished = completed.includes(i);
                  return (
                    <button key={step} className="line full" onClick={() => go('learn/' + o.id, { index: i })}>
                      <small>{String(i + 1).padStart(2, '0')}</small>
                      <span className="grow">{step}</span>
                      <small>{finished ? state.practice?.[o.id + '-' + i] || '已完成' : '去练习'}</small>
                      {finished ? (
                        <CheckCircle size={18} weight="fill" className="accent" />
                      ) : (
                        <PlayCircle size={18} />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        <Foot>
          <button onClick={() => go('l')}>继续选课</button>
        </Foot>
      </>
    );
  }
  const done = state.progress[x.id] || [];
  if (view === 'finished')
    return (
      <>
        <Top title="练习记录" />
        <Result
          title={done.length === x.steps.length ? '课程完结' : '打卡成功'}
          sub={'已完成 ' + done.length + ' / ' + x.steps.length + ' 节'}
        />
        <Card x={x} compact />
        <Strip
          title="想和球友一起练习？"
          sub="看看附近的运动社群"
          green
          onClick={() => go('c', { sport: x.sport })}
        />
        <Foot>
          <button onClick={() => go('history')}>学习记录</button>
          <button
            onClick={() =>
              done.length === x.steps.length
                ? go('l')
                : go('learn/' + x.id, { index: x.steps.findIndex((_, i) => !done.includes(i)) })
            }
          >
            {done.length === x.steps.length ? '更多课程' : '下一节'}
          </button>
        </Foot>
      </>
    );
  const tips = {
    l0: '观察教练引拍、转身和击球的先后顺序。留意击球点与身体的位置。',
    l1: '呼吸保持平稳，在舒适的幅度内缓慢伸展。',
    l2: '观察侧身准备、转体挥拍和还原站位的衔接。',
    l3: '保持重心稳定，从慢速运球开始，抬头观察前方。',
  };
  return (
    <>
      <Top title={x.steps[index]} />
      <div className="player">
        <AppImage src={src(x.photo)} alt="" />
        <button
          aria-label={play ? '暂停' : '开始计时'}
          onClick={() => {
            if (seconds >= 60) time(0);
            toggle(!play || seconds >= 60);
          }}
        >
          {play && seconds < 60 ? <Pause size={32} /> : <Play size={32} />}
        </button>
        <div>
          <input
            type="range"
            min="0"
            max="60"
            value={seconds}
            aria-label="练习进度"
            onChange={(e) => time(Number(e.target.value))}
          />
          {Math.floor(seconds)} 秒 / 60 秒 · 跟练计时演示
        </div>
      </div>
      <div className="spread section">
        <h3>
          0{index + 1} {x.steps[index]}
        </h3>
        <button
          className="soft"
          onClick={() =>
            choose(
              '跟练速度',
              ['0.5 倍速', '1 倍速', '1.5 倍速', '2 倍速'],
              (n) => change(Number.parseFloat(n)),
              { value: speed + ' 倍速' },
            )
          }
        >
          {speed} 倍速
        </button>
      </div>
      <section className="card">
        <Card x={x} compact />
        <hr />
        <h3>这一节练什么</h3>
        {tips[x.id]}
      </section>
      <section className="card">
        <h3>练习打卡</h3>
        <Tabs style="choices" options={['还没练', '已练 1 组', '已练 2 组']} value={sets} set={set} />
        <small>打卡后会将本节课记入学习记录</small>
      </section>
      <Foot>
        <button
          disabled={sets === '还没练'}
          onClick={() => {
            if (
              save({
                progress: { ...state.progress, [x.id]: [...new Set([...done, index])] },
                practice: { ...state.practice, [x.id + '-' + index]: sets },
              })
            )
              go('finished/' + x.id, {}, true);
          }}
        >
          完成本节并打卡
        </button>
      </Foot>
    </>
  );
}
export function Community() {
  const { state, x, go, view, save, choose } = useSport();
  const [tab, set] = useState('最新动态'),
    [content, edit] = useState(''),
    [ok, tick] = useState(false),
    [photo, pick] = useState(''),
    [place, locate] = useState('');
  const member = state.joined.includes(x.id),
    game = items[x.game];
  if (!member)
    return (
      <>
        <Top title="申请加入" />
        <Card compact x={x} />
        <section className="card">
          <div className="spread">
            <h3>个人名片</h3>
            <button onClick={() => go('profile')}>
              编辑 <CaretRight size={14} />
            </button>
          </div>
          {state.profile.name} · {state.profile.area} · {state.profile.level}
        </section>
        <section className="card">
          <h3>和大家打个招呼</h3>
          <textarea
            maxLength={180}
            placeholder="介绍一下自己"
            value={content}
            onChange={(e) => edit(e.target.value)}
          />
        </section>
        <section className="card">
          <h3>社群约定</h3>报名后尽量准时到场，临时有事提前告知。未经同意，请勿公开他人照片和联系方式。
        </section>
        <CheckBox checked={ok} onChange={tick}>
          已阅读并同意社群约定
        </CheckBox>
        <Foot>
          <button
            disabled={!ok}
            onClick={() => {
              if (
                save({
                  joined: [x.id, ...state.joined],
                  greetings: { ...state.greetings, [x.id]: content },
                  read: false,
                })
              )
                go('feed/' + x.id, {}, true);
            }}
          >
            提交申请
          </button>
        </Foot>
      </>
    );
  if (view === 'post')
    return (
      <>
        <Top title="发布动态" />
        <Card compact x={x} />
        <section className="card">
          <h3>{state.profile.name}</h3>
          <textarea
            value={content}
            maxLength={500}
            onChange={(e) => edit(e.target.value)}
            placeholder="分享运动日常…"
          />
          <div className="line">
            {['bird', 'hall', 'club', 'run', 'g3'].map((key) => (
              <button
                className="pick"
                aria-pressed={photo === key}
                key={key}
                onClick={() => pick(photo === key ? '' : key)}
              >
                <AppImage src={src(key)} alt="选择配图" />
              </button>
            ))}
          </div>
          <small>选择示例配图</small>
          <hr />
          <div className="spread">
            话题 <b className="accent"># {x.sport}日常</b>
          </div>
          <button
            className="spread full"
            onClick={() =>
              choose(
                '所在位置',
                ['不显示', ...venues.map((v) => v.name)],
                (v) => locate(v === '不显示' ? '' : v),
                { value: place || '不显示' },
              )
            }
          >
            所在位置
            <span>
              {place || '选填'} <CaretRight size={14} />
            </span>
          </button>
          <div className="spread">
            可见范围<span>仅社群成员</span>
          </div>
        </section>
        <Foot>
          <button
            disabled={!content.trim()}
            onClick={() => {
              if (save({ posts: [{ id: uid(), club: x.id, content, place, photo }, ...state.posts] }))
                go('feed/' + x.id, {}, true);
            }}
          >
            发布
          </button>
        </Foot>
      </>
    );
  return (
    <>
      <Top title="社群动态" />
      <Strip title="已通过入群申请" sub={x.name} green action={<Faces />} onClick={() => go('info/' + x.id)} />
      <Tabs options={['最新动态', '近期活动', '社群成员']} value={tab} set={set} />
      {tab === '近期活动' ? (
        <Card x={game} />
      ) : tab === '社群成员' ? (
        <section className="card">
          {['阿杰 · 理事人', '小满', '大林', '小宇', state.profile.name].map((name, i) => (
            <div className="line row" key={i}>
              <AppImage className="avatar" src={src('a' + i)} alt="" />
              {name}
            </div>
          ))}
        </section>
      ) : (
        <>
          <section className="card">
            <div className="line">
              <AppImage className="avatar" src={src('a0')} alt="" />
              <div className="grow">
                <strong>阿杰</strong>
                <small>社群理事人</small>
              </div>
              <em>公告</em>
            </div>
            本周约球已开放报名，欢迎参加！
            <Card x={game} />
          </section>
          {[
            ...state.posts.filter((p) => p.club === x.id),
            { id: x.id, content: '上周的合照来啦，下次还约！', photo: x.cover },
          ].map((p) => (
            <section className="card" key={p.id}>
              <div className="line">
                <AppImage className="avatar" src={src(p.id === x.id ? 'a1' : 'user')} alt="" />
                <strong>{p.id === x.id ? '小满' : state.profile.name}</strong>
              </div>
              <p>{p.content}</p>
              {p.photo && <AppImage className="post-img" src={src(p.photo)} alt="动态配图" />}
              <div className="spread">
                <small>{p.place || '# ' + x.sport + '日常'}</small>
                <button
                  aria-label="点赞"
                  onClick={() => save({ likes: { ...state.likes, [p.id]: !state.likes?.[p.id] } })}
                >
                  <Heart size={20} color="var(--accent)" weight={state.likes?.[p.id] ? 'fill' : 'regular'} />
                </button>
              </div>
            </section>
          ))}
        </>
      )}
      <Foot>
        <button onClick={() => go('post/' + x.id)}>发布动态</button>
      </Foot>
    </>
  );
}
export function Coupons() {
  const { view, go, state, x, save } = useSport();
  const wallet = view === 'wallet';
  const [tab, set] = useState(wallet ? '可使用' : '全部');
  const used = (q) => state.orders.find((o) => o.coupon === q.id && o.status !== '售后');
  function claim(q) {
    if (used(q)) return go('ticket/' + used(q).id);
    if (state.claimed.includes(q.id)) return go('info/' + q.target);
    if (save({ claimed: [...state.claimed, q.id] })) {
      tell('领取成功，已存入我的惠券');
      go('wallet');
    }
  }
  const label = (q) => (used(q) ? '已使用' : state.claimed.includes(q.id) ? '去使用' : '领取');
  if (view === 'coupon')
    return (
      <>
        <Top title="惠券详情" />
        <section className="card stub">
          <h2>{x.name}</h2>
          <h1 className="accent">¥{x.price}</h1>
          <small>满 {x.min} 可用 · 有效至 2026.12.31</small>
        </section>
        <section className="card rules-list">
          <h3 className="stroke">使用规则</h3>
          <p>每位用户可领 1 张，仅限指定项目的个人订单，不参与 AA 分摊。</p>
          <p>每笔订单限用 1 张，不与其他优惠同时使用。</p>
          <p>取消订单后，仍在有效期内的优惠券会原路退回。</p>
        </section>
        <h3 className="section">适用项目</h3>
        <Card x={items[x.target]} />
        <Foot>
          <button onClick={() => claim(x)}>{label(x)}</button>
        </Foot>
      </>
    );
  const groups = { 可使用: [], 已使用: [], 已过期: [] };
  if (wallet) {
    // All demo coupons expire on December 31, after the December 18 demo date.
    for (const q of coupons) {
      if (state.claimed.includes(q.id)) groups[used(q) ? '已使用' : '可使用'].push(q);
    }
  }
  const list = wallet ? groups[tab] : coupons.filter((q) => tab === '全部' || q.type === tab);
  return (
    <>
      <Top title={wallet ? '我的惠券' : '体育惠券'} />
      {wallet ? (
        <Strip
          title={'可用惠券 ' + groups.可使用.length + ' 张'}
          sub="结算时自动匹配优惠"
          onClick={() => go('coupons')}
        />
      ) : (
        <Promo
          photo="coupon-poster"
          tag="海安运动季"
          title="今天运动，领券再出发"
          sub="订场、游泳、私教都能用"
          onClick={() => go('wallet')}
        />
      )}
      <Tabs
        options={wallet ? Object.keys(groups) : ['全部', '场馆券', '课程券', '赛事券']}
        counts={wallet ? Object.values(groups).map((group) => group.length) : undefined}
        value={tab}
        set={set}
        style={wallet ? 'wallet-tabs' : 'chips'}
      />
      {!wallet && (
        <div className="section spread">
          <h3 className="stroke">领券中心</h3>
          <button className="accent" onClick={() => go('wallet')}>
            我的惠券 <CaretRight size={14} />
          </button>
        </div>
      )}
      {list.map((q) => (
        <div className="deal" key={q.id}>
          <button onClick={() => go('coupon/' + q.id)}>
            <Price value={q.price} />满 {q.min} 可用
          </button>
          <button onClick={() => go('coupon/' + q.id)}>
            <strong>{q.name}</strong>
            <small>{items[q.target].name}</small>
            <small>12月31日截止</small>
          </button>
          <button className="mini" onClick={() => claim(q)}>
            {label(q)}
          </button>
        </div>
      ))}
      {!list.length && <p className="empty">暂无相关惠券</p>}
      {wallet && (
        <>
          <h3 className="section stroke">附近可用</h3>
          <Card x={items[list[0]?.target || 'v0']} />
          <Foot>
            <button onClick={() => go('coupons')}>继续领券</button>
          </Foot>
        </>
      )}
    </>
  );
}
export function MapPage() {
  const { x, go, view, params } = useSport(),
    home = view === 'map',
    detail = view === 'place',
    directions = view === 'directions';
  const [sport, set] = useState('全部'),
    [text, search] = useState(''),
    [key, pick] = useState('v0'),
    [mode, select] = useState(params.mode || '步行');
  const list = home
    ? venues.filter(
        (v) => (sport === '全部' || sport === v.sport) && (v.name + v.address + v.sport).includes(text.trim()),
      )
    : [x];
  const v = list.find((o) => o.id === key) || list[0];
  const time = Math.ceil((v?.distance || 0) / { 步行: 80, 骑行: 230, 驾车: 350 }[mode]);
  const pos = [
    [67, 16],
    [67, 70],
    [24, 43],
    [72, 42],
    [24, 14],
  ];
  const dest = v && pos[v.id[1]];
  return (
    <>
      <Top title={home ? '运动地图' : detail ? '地点详情' : directions ? mode + '路线' : '路线规划'} />
      {home ? (
        <>
          <div className="line map-search">
            <label className="search">
              <MagnifyingGlass />
              <input
                type="search"
                value={text}
                placeholder="搜索场馆或地点"
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <button onClick={() => go('v')}>
              列表 <CaretRight size={14} />
            </button>
          </div>
          <Tabs
            style="chips"
            options={['全部', '羽毛球', '网球', '篮球', '游泳', '跑步']}
            value={sport}
            set={set}
          />
        </>
      ) : (
        !detail &&
        !directions && (
          <>
            <section className="card">
              <div className="line">
                <MapPin size={18} className="accent" />
                我的位置
              </div>
              <hr />
              <div className="line">
                <NavigationArrow size={18} className="accent" />
                {v.name} · 入口
              </div>
            </section>
            <Tabs style="choices" options={['步行', '骑行', '驾车']} value={mode} set={select} />
          </>
        )
      )}
      <div className="map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="#d6e7ca"
            d="M0 0H31V22H0ZM62 46H98V63H62ZM0 51H21V76H0ZM61 79H100V100H61ZM74 0H100V21H74Z"
          />
          <path fill="none" stroke="#a6deea" strokeWidth="6" d="M-3 91Q46 74 46 39T97 -4" />
          <path
            fill="none"
            stroke="#fff"
            strokeWidth="1.45"
            d="M11 0V100M25 0V100M42 0V100M72 0V100M91 0V100M0 10L100 6M0 65H100M0 84L100 90M0 75L47 28M0 34L100 29M0 49H100"
          />
          <path fill="none" stroke="#ffe6ad" strokeWidth="2.2" d="M59 0V100M0 22H100" />
          {!home && !detail && (
            <path
              d={'M20 80V49H' + dest[0] + 'V' + dest[1]}
              stroke="#0c593b"
              strokeLinejoin="round"
              strokeWidth="1.6"
              fill="none"
            />
          )}
        </svg>
        <span className="map-label">体育路</span>
        <span className="map-label">长江路</span>
        {list.map((o) => (
          <button
            aria-pressed={o === v}
            style={{ left: pos[o.id[1]][0] + '%', top: pos[o.id[1]][1] + '%' }}
            key={o.id}
            onClick={() => (home ? pick(o.id) : go('info/' + o.id))}
          >
            <MapPin weight="fill" />
            {o.name}
          </button>
        ))}
        <b>
          <span />
          我的位置
        </b>
      </div>
      {v ? (
        <>
          {home ? (
            <>
              <div className="spread section">
                <h3>附近场馆</h3>步行 {time} 分钟
              </div>
              <Card x={v} onClick={() => go('place/' + v.id)} />
            </>
          ) : detail ? (
            <>
              <section className="card">
                <Card compact x={v} sub={v.address} />
                <AppImage className="post-img" src={src(v.cover)} alt={v.name} />
                营业时间 08:00–22:00
                <hr />
                <Facilities value={v.facilities} />
              </section>
              <Strip title="附近球局" sub="找人一起运动" onClick={() => go('g', { sport: v.sport })} />
            </>
          ) : (
            <section className="card">
              <div className="spread">
                <h3>推荐{mode}路线</h3>
                <em className="green">约 {time} 分钟</em>
              </div>
              全程距离 {v.distance} 米
              {directions && (
                <>
                  <hr />
                  <div className="route-list">
                    <div className="line">
                      <MapPin />
                      <div>
                        从我的位置出发<small>前往长江路</small>
                      </div>
                    </div>
                    <div className="line">
                      <ArrowUpRight />
                      <div>
                        沿长江路前行<small>{Math.floor(v.distance / 2)} 米</small>
                      </div>
                    </div>
                    <div className="line">
                      <Path />
                      <div>
                        转入{v.address}方向<small>继续前行至场馆入口</small>
                      </div>
                    </div>
                    <div className="line">
                      <NavigationArrow />
                      <strong>到达{v.name}</strong>
                    </div>
                  </div>
                </>
              )}
              <small>路线仅为演示，请以实际道路和导航指引为准。</small>
            </section>
          )}
          <Foot>
            {(home || detail) && (
              <button onClick={() => go((home ? 'place' : 'route') + '/' + v.id)}>
                {home ? '查看场馆' : '路线规划'}
              </button>
            )}
            <button
              onClick={() =>
                go(
                  (home
                    ? 'route'
                    : detail && v.price
                      ? 'slots'
                      : directions || detail
                        ? 'info'
                        : 'directions') +
                    '/' +
                    v.id,
                  { mode },
                )
              }
            >
              {home
                ? '路线规划'
                : detail && v.price
                  ? '预订场地'
                  : directions || detail
                    ? '查看场地详情'
                    : '查看路线详情'}
            </button>
          </Foot>
        </>
      ) : (
        <p className="empty">附近未找到该地点</p>
      )}
    </>
  );
}
