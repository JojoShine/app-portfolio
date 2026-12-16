import { useState } from 'react';
import { useParams, useSearchParams, Navigate } from 'react-router-dom';
import {
  MagnifyingGlass,
  MapPin,
  Calendar,
  CaretRight,
  Users,
  Share,
  ThumbsUp,
  ChatCircle,
  ShareFat,
  Hash,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import { Header, Tabs, Search, Empty, Row, Picture, Pictures, Choice } from './Shared';
import { root, art, events, useCommunity, share, postsFor, toast, now } from './model';

const notices = [
  [
    '周五上午园区绿化养护通知',
    '物业通知',
    '12月15日',
    'garden',
    '12月18日 09:00–11:00，请留意作业区域。',
    '园艺师将在中央草坪和南门花园修剪绿植，经过时请绕行并照看好孩子和宠物。',
  ],
  [
    '北门门禁设备升级提醒',
    '物业通知',
    '12月16日',
    'gateNews',
    '12月17日 10:00–12:00，北门暂停通行，请从南门进出。',
  ],
  [
    '地下车库照明检修通知',
    '停水停电',
    '12月17日',
    'parking',
    '12月18日 13:00–15:00，地下车库分区停电检修照明，请减速慢行。',
  ],
  [
    '关于文明养犬的温馨提示',
    '社区事务',
    '12月14日',
    'dog',
    '出门请牵好犬绳，及时清理宠物粪便，共同维护园区环境。',
  ],
];
export function Notices() {
  const { open } = useCommunity();
  const [tab, setTab] = useState('全部');
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const list = notices.filter(([name, type]) => (tab === '全部' || tab === type) && name.includes(q.trim()));
  return (
    <>
      <Header
        title="社区公告"
        scene="newsSky"
        action={
          <button
            aria-label="搜索公告"
            onClick={() => {
              setSearch(!search);
              setQ('');
            }}
          >
            <MagnifyingGlass size={24} />
          </button>
        }
      />
      {search && <Search placeholder="搜索公告" value={q} onChange={setQ} />}
      <Tabs items={['全部', '物业通知', '停水停电', '社区事务']} value={tab} onChange={setTab} mode="chips" />
      {list.map(([name, type, time, img, desc, body]) => (
        <button
          key={name}
          className={'y-card y-news ' + (body ? 'pinned' : '')}
          onClick={() =>
            open(
              name,
              <>
                <img className="y-cover" src={art(img)} alt="" />
                <small>
                  云栖物业 · {type} · {time}
                </small>
                <p>
                  {desc}
                  {body}
                </p>
              </>
            )
          }
        >
          <img src={art(img)} alt="" />
          <h3>{name}</h3>
          {body && (
            <>
              <em>置顶</em>
              <p>{desc}</p>
            </>
          )}
          <small>
            {body ? '云栖物业 · ' : ''}
            {time}
          </small>
        </button>
      ))}
      {!list.length && <Empty>没有匹配的公告</Empty>}
    </>
  );
}
export function Events() {
  const { go, tab, data } = useCommunity();
  const mine = tab === 'registrations';
  const [filter, setFilter] = useState('全部活动');
  const list = events
    .map((e, i) => ({ ...e, i, joined: data.joined.includes(i) }))
    .filter((e) =>
      mine ? e.joined : filter === '全部活动' || (filter === '已结束' ? e.ended : !e.ended && !e.joined)
    );
  return (
    <>
      <Header
        title={mine ? '我的报名' : '社区活动'}
        action={!mine && <button onClick={() => go('registrations')}>我的报名</button>}
      />
      {!mine && <Tabs items={['全部活动', '可报名', '已结束']} value={filter} onChange={setFilter} mode="round" />}
      {list.map((e) => (
        <button className="y-card y-event" key={e.i} onClick={() => go('event/' + e.i)}>
          <img className="y-cover" src={art(e.image)} alt="" />
          <h3>{e.name}</h3>
          <small className="y-inline">
            <Calendar />
            {e.day} {e.start} <MapPin />
            {e.place}
          </small>
          <div className="y-between">
            <small className="y-inline">
              <Users />
              {e.count + Number(e.joined)}/{e.limit}人
            </small>
            <span className={e.ended || e.joined ? 'y-event-status' : 'y-pill'}>
              {e.ended ? '已结束' : e.joined ? '已报名' : '去报名'} <CaretRight weight="bold" />
            </span>
          </div>
        </button>
      ))}
      {!list.length && <Empty>{mine ? '暂未报名活动' : '暂无活动'}</Empty>}
    </>
  );
}
export function Detail() {
  const { data, save, estate, confirm, open } = useCommunity();
  const i = Number(useParams().id);
  const e = events[i];
  if (!e) return <Navigate replace to={root + '/events'} />;
  const joined = data.joined.includes(i);
  function register() {
    confirm(
      joined ? '取消报名' : '活动报名',
      e.name + ' · ' + e.day + ' ' + e.start + ' · ' + e.place,
      () => {
        if (save({ joined: joined ? data.joined.filter((x) => x !== i) : [...data.joined, i] }))
          toast(joined ? '已取消报名' : '报名成功');
      },
      joined ? '确认取消' : '确认报名'
    );
  }
  return (
    <>
      <Header
        title="活动详情"
        mode="cover"
        scene={i ? e.image : 'fairCover'}
        action={
          <button aria-label="分享活动" onClick={() => share(e.name, location.href)}>
            <Share size={23} />
          </button>
        }
      />
      <section className="y-card">
        <h2>
          {e.name} <em>{e.ended ? '已结束' : joined ? '已报名' : '报名中'}</em>
        </h2>
        <Row icon={<Calendar />} label={e.day + ' ' + e.start + '–' + e.end} />
        <Row icon={<MapPin />} label={estate + ' · ' + e.place}>
          <button
            className="y-chip"
            onClick={() =>
              open(
                '园区导航',
                e.place === '中央草坪'
                  ? '从南门进入，沿主路直行约 150 米，喷泉左侧即为中央草坪。'
                  : e.place === '社区活动室'
                    ? '从南门右转，前往物业服务中心二楼。'
                    : '南门入口西侧花园。'
              )
            }
          >
            导航
          </button>
        </Row>
        <div className="y-inline y-guests">
          {['ali', 'zhou', 'lin'].map((x) => (
            <img key={x} src={art(x)} alt="" />
          ))}
          已报名 {e.count + Number(joined)} 人，限 {e.limit} 人
        </div>
      </section>
      <section className="y-card">
        <h3>活动介绍</h3>
        <p>{e.desc}</p>
      </section>
      <section className="y-card">
        <h3>活动安排</h3>
        <div className="y-timeline">
          {e.plan.map((v, n) => (
            <div key={v}>
              <em>{n ? e.start.replace('00', '30') : e.start}</em> {v}
            </div>
          ))}
        </div>
      </section>
      <footer className="y-footer">
        <h2 className="y-orange">免费</h2>
        <button className="y-primary" disabled={e.ended} onClick={register}>
          {e.ended ? '已结束' : joined ? '取消报名' : '立即报名'}
        </button>
      </footer>
    </>
  );
}
const topics = ['邻里分享', '邻里互助', '闲置交易', '失物招领'];
export function Circle() {
  const { data, estate, go, tab, save, open, confirm } = useCommunity();
  const mine = tab === 'mine';
  const [query] = useSearchParams();
  const [filter, setFilter] = useState('最新');
  const [comment, setComment] = useState(query.get('post'));
  const list = (mine ? data.posts : postsFor(data)).filter((p) => filter === '最新' || p.topic === filter);
  return (
    <>
      <Header
        title={mine ? '我的发布' : '邻里圈'}
        mode={mine ? '' : 'main'}
        scene={mine ? 'postSky' : 'lane'}
        action={
          <button className="y-pill y-compose" onClick={() => go('publish')}>
            <Plus weight="bold" />发布
          </button>
        }
      >
        {!mine && <div className="y-post-estate"><MapPin weight="fill" />{estate}</div>}
      </Header>
      {!mine && <Tabs mode="y-circle-tabs" items={['最新', ...topics.slice(1)]} value={filter} onChange={setFilter} />}
      {list.map((p) => {
        const liked = data.liked.includes(p.id);
        const comments = data.comments[p.id] || [];
        return (
          <article key={p.id} className="y-card y-post">
            <header>
              <img className="y-avatar" src={art(p.avatar)} alt="" />
              <div>
                <b>{p.author}</b>
                <small>{p.time}</small>
              </div>
              <em><Hash weight="bold" />{p.topic}</em>
            </header>
            <div className="y-post-body">
              <div className="y-images">
                {p.images.map((src, n) => {
                  const photo = <Picture src={src} alt="动态配图" />;
                  return (
                    <button key={n} onClick={() => open('查看图片', photo, 'center')}>
                      {photo}
                    </button>
                  );
                })}
              </div>
              <p>{p.text}</p>
              {(p.place || p.visibility) && (
                <small>
                  {p.place && <><MapPin />{p.place}</>}
                  {p.place && p.visibility && ' · '}
                  {p.visibility}
                </small>
              )}
            </div>
            <div className="y-post-actions">
              <button
                aria-label="点赞"
                aria-pressed={liked}
                onClick={() =>
                  save({ liked: liked ? data.liked.filter((x) => x !== p.id) : [...data.liked, p.id] })
                }
              >
                <ThumbsUp weight={liked ? 'fill' : 'regular'} />
                {p.likes + Number(liked)}
              </button>
              {p.allow !== false && (
                <button
                  aria-label="评论"
                  aria-expanded={comment === p.id}
                  onClick={() => setComment(comment === p.id ? null : p.id)}
                >
                  <ChatCircle />
                  {p.replies + comments.length}
                </button>
              )}
              {mine ? (
                <button
                  onClick={() =>
                    confirm('删除动态', '删除后无法恢复。', () =>
                      save({ posts: data.posts.filter((x) => x !== p) })
                    )
                  }
                >
                  <Trash />删除
                </button>
              ) : (
                <button aria-label="分享动态" onClick={() => share(p.author + '：' + p.text)}>
                  <ShareFat />分享
                </button>
              )}
            </div>
            {p.allow !== false && comment === p.id && (
              <div className="y-comments">
                {p.replies > 0 && <small>以下为本机新增评论</small>}
                {comments.map((c, n) => (
                  <p key={n}><b>我：</b>{c}</p>
                ))}
                <form
                  className="y-flex"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = e.currentTarget.elements.comment.value.trim();
                    if (text && save({ comments: { ...data.comments, [p.id]: [...comments, text] } }))
                      e.currentTarget.reset();
                  }}
                >
                  <input name="comment" aria-label="写评论" placeholder="写评论…" required maxLength={150} />
                  <button className="y-pill">发送</button>
                </form>
              </div>
            )}
          </article>
        );
      })}
      {!list.length && <Empty>暂无动态</Empty>}
    </>
  );
}
export function Publish() {
  const { data, state, save, go } = useCommunity();
  const [draft, setDraft] = useState(
    data.draft || {
      text: '',
      images: [],
      topic: topics[0],
      visibility: '本小区居民',
      place: '',
      allow: true,
    }
  );
  function update(changes) {
    setDraft({ ...draft, ...changes });
  }
  function publish() {
    if (!draft.text.trim()) return toast('请填写动态内容');
    const post = {
      ...draft,
      id: String(Date.now()),
      author: state.name,
      time: now(),
      avatar: 'lin',
      likes: 0,
      replies: 0,
    };
    if (save({ posts: [post, ...data.posts], draft: null })) {
      toast('已发布');
      go(draft.visibility === '仅自己' ? 'mine' : 'circle', true);
    }
  }
  return (
    <>
      <Header
        title="发布动态"
        scene="postSky"
        action={
          <button
            onClick={() => {
              if (save({ draft })) toast('草稿已保存');
            }}
          >
            存草稿
          </button>
        }
      />
      <section className="y-card y-post-editor">
        <header>
          <img className="y-avatar" src={art('lin')} alt="" />
          <b>{state.name}</b>
          <em>已认证</em>
          <small>{draft.text.length} / 500</small>
        </header>
        <textarea
          aria-label="动态内容"
          value={draft.text}
          onChange={(e) => update({ text: e.target.value })}
          placeholder="和邻居分享新鲜事…"
          maxLength={500}
        />
        <Pictures images={draft.images} onChange={(images) => update({ images })} />
      </section>
      <section className="y-card">
        <Row icon={<Hash />} label="选择话题">
          <Choice label="选择话题" value={draft.topic} options={topics} onChange={(topic) => update({ topic })} />
        </Row>
        <Row icon={<MapPin />} label="所在位置">
          <input
            aria-label="所在位置"
            placeholder="选填"
            value={draft.place}
            maxLength={32}
            onChange={(e) => update({ place: e.target.value })}
          />
        </Row>
        <Row icon={<Users />} label="谁可以看">
          <Choice
            label="谁可以看"
            value={draft.visibility}
            options={['本小区居民', '仅自己']}
            onChange={(visibility) => update({ visibility })}
          />
        </Row>
        <Row icon={<ChatCircle />} label="允许评论">
          <input
            type="checkbox"
            className="y-switch"
            checked={draft.allow}
            onChange={(e) => update({ allow: e.target.checked })}
          />
        </Row>
      </section>
      <button className="y-primary" onClick={publish}>
        发布动态
      </button>
    </>
  );
}
