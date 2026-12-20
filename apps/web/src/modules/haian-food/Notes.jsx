import { useState, useEffect } from 'react';
import { NotePencil, ChatCircle, PlayCircle, PauseCircle, UserPlus } from '@phosphor-icons/react';
import { useFood, tell } from './context';
import { shops, all, author, stories, gallery } from './model';
import {
  Pic,
  Dock,
  Head,
  Title,
  Bar,
  Row,
  Product,
  Polaroid,
  Fav,
  Sheet,
  Tabs,
  Upload,
  Hint,
  List,
  Address,
  Share,
} from './UI';

const statuses = ['已发布', '审核中', '草稿箱', '需修改'];
function Write() {
  const { s, raw, update, go, args } = useFood(),
    post = s.posts.find(p => p.key === raw);
  const [title, set] = useState(post?.title || ''),
    [text, type] = useState(post?.text || ''),
    [busy, setBusy] = useState(false),
    [pics, add] = useState(post?.pics || []),
    [shop, pick] = useState(post?.shop || args.shop || 'mao'),
    [modal, show] = useState(''),
    [ok, agree] = useState(false),
    [hidden, hide] = useState(post?.hidden || false);
  function submit(status) {
    if (status === 1 && (!title.trim() || !text.trim() || !pics.length || !ok))
      return tell('请添加图片、标题和正文，并同意发布规范');
    const entry = { key: post?.key || String(Date.now()), title, text, pics, shop, status, hidden };
    update({ posts: [entry, ...s.posts.filter(p => p.key !== entry.key)] });
    go('posts', { tab: status }, true);
  }
  return (
    <>
      <Head>写探店</Head>
      <Title>添加图片 {pics.length} / 9</Title>
      <Upload busy={busy} setBusy={setBusy} pics={pics} change={add} max={9} />
      <section className="hf-card hf-editor">
        <input aria-label="探店标题" placeholder="写个标题" maxLength={32} value={title} onChange={e => set(e.target.value)} />
        <textarea
          aria-label="探店正文"
          placeholder="分享这家店的味道和故事…"
          maxLength={1000}
          value={text}
          onChange={e => type(e.target.value)}
        />
      </section>
      <section className="hf-card">
        <Row label="关联门店" act={() => show('shop')} value={shops[shop].name} />
        <Row label="关联套餐" act={() => show('shop')} value={shops[shop].deal} />
        <Row label="谁可以看" act={() => hide(!hidden)} value={hidden ? '仅自己' : '公开'} />
      </section>
      <div className="hf-publish-note">
        <Hint>
          请发布原创图文，避免透露个人信息。<br />
          发布与审核仅在本机模拟，图片采用私有存储。
        </Hint>
        <label>
          <input type="checkbox" checked={ok} onChange={e => agree(e.target.checked)} /> 已阅读并同意探店发布规范
        </label>
      </div>
      <Bar alt={['存草稿', !busy && (() => submit(2))]} main={['提交发布', !busy && (() => submit(1))]} />
      {modal && (
        <Sheet title="关联门店和套餐" close={() => show('')}>
          <List
            ids={all}
            open={k => {
              pick(k);
              show('');
            }}
          />
        </Sheet>
      )}
    </>
  );
}
function Posts() {
  const { s, args, go, update, raw, page } = useFood(),
    [tab, set] = useState(args.tab || 0);
  const entries = s.posts.filter(p => (page === 'post' ? p.key === raw : p.status === tab));
  function review(post, status) {
    update({ posts: s.posts.map(p => (p === post ? { ...post, status } : p)) });
    set(status);
  }
  return (
    <>
      <Head>{page === 'post' ? '探店手记' : '我的探店'}</Head>
      {page === 'posts' && <Tabs items={statuses} value={tab} change={set} />}
      {!entries.length && <p className="hf-center">这里还没有手记</p>}
      {entries.map(p => (
        <section key={p.key} className="hf-card">
          <div className="hf-between">
            <h2>{p.title || '未命名手记'}</h2>
            <em>{statuses[p.status]}</em>
          </div>
          <div className={page === 'post' ? 'hf-album' : 'hf-pics'}>
            {p.pics.map((name, i) => (
              <Pic name={name} key={i + name} />
            ))}
          </div>
          <p>{p.text}</p>
          <Address id={p.shop} />
          {p.status === 1 && (
            <>
              <Hint>演示审核结果，可选择通过或退回修改。</Hint>
              <Bar alt={['退回修改', () => review(p, 3)]} main={['审核通过', () => review(p, 0)]} />
            </>
          )}
          {p.status === 3 && <Hint>修改建议 请核对门店、套餐和图片是否对应，再提交审核。</Hint>}
          {p.status === 0 ? (
            page === 'post' ? (
              <Product id={p.shop} />
            ) : (
              <Row label="查看手记" value={p.hidden ? '仅自己' : '已发布'} act={() => go('post/' + p.key)} />
            )
          ) : (
            <Row label={p.status === 1 ? '撤回修改' : '去修改'} act={() => go('write/' + p.key)} />
          )}
          {p.status === 3 && <Row label="移到草稿箱" act={() => review(p, 2)} />}
        </section>
      ))}
      <Title>你可能还想写</Title>
      <List ids={['he', 'mao']} />
      <Bar main={['再写一篇', () => go('write')]} />
    </>
  );
}
function Player() {
  const { id, shop } = useFood(),
    [playing, play] = useState(false),
    [time, seek] = useState(0);
  const frames = [...new Set([shop.story, ...gallery(id), shop.pic])],
    end = frames.length * 4;
  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => seek(t => (t + 1) % end), 1000);
    return () => clearInterval(interval);
  }, [playing, end]);
  return (
    <>
      <button className="hf-player" onClick={() => play(!playing)} aria-label={playing ? '暂停' : '播放'}>
        <Pic name={frames[Math.floor(time / 4)]} eager />
        {playing ? <PauseCircle /> : <PlayCircle />}
        <span>{shop.title}</span>
      </button>
      <div className="hf-between">
        探店图集 {time}s / {end}s
        <input aria-label="播放进度" type="range" max={end - 1} value={time} onChange={e => seek(+e.target.value)} />
      </div>
    </>
  );
}
function Detail() {
  const { page, id, shop: t, s, save, update, go } = useFood(),
    video = page === 'video',
    name = author(id);
  const [open, set] = useState(false),
    [text, type] = useState(''),
    [reply, to] = useState('');
  const comments = [
    ...(s.comments[id] || []),
    ['午后散步', '周末去要排队吗？'],
    [name, '早点去就好，刚出锅的最好吃。'],
    ['海陵小满', '看着就有食欲！'],
  ];
  function send() {
    if (!text.trim()) return;
    update({
      comments: {
        ...s.comments,
        [id]: [[s.name, (reply ? '回复 ' + reply + ' ' : '') + text.trim()], ...(s.comments[id] || [])],
      },
    });
    type('');
    to('');
  }
  return (
    <>
      <Head right={<Share title={t.title} pic={t.story} />}>{video ? '探店图集' : '探店手记'}</Head>
      {video && <Player />}
      <div className="hf-between">
        <b>
          <Pic cls="hf-avatar" name="author" /> {name}
        </b>
        <button className="hf-outline tiny" onClick={() => save('follows', name)}>
          {s.follows.includes(name) ? '已关注' : '+ 关注'}
        </button>
      </div>
      {!video && (
        <>
          <Polaroid id={id} />
          <p>{t.text}</p>
          <div className="hf-album">
            {gallery(id)
              .slice(0, 2)
              .map(k => (
                <button key={k} onClick={() => go('album/' + id)}>
                  <Pic name={k} />
                </button>
              ))}
          </div>
        </>
      )}
      <section className="hf-card">
        <Address id={id} />
        <Product id={id} />
        <Bar alt={['查看门店', () => go('shop/' + id)]} main={['去团购', () => go('deal/' + id)]} />
      </section>
      <Title link={['全部评论', () => set(true)]}>一起聊聊 · {comments.length}</Title>
      <p>{comments[0].join(' ')}</p>
      <Bar>
        <button className="hf-outline" onClick={() => set(true)}>
          写评论…
        </button>
        <Fav val={id} count={126} field="likes" />
        <Fav val={id} count={48} field="bookmarks" />
        <button onClick={() => set(true)}>
          <ChatCircle /> {comments.length}
        </button>
      </Bar>
      {open && (
        <Sheet title={comments.length + ' 条评论'} close={() => set(false)}>
          {comments.map(([n, c], i) => (
            <div key={i}>
              <Row label={n} value="回复" act={() => to(n)} />
              <p>{c}</p>
            </div>
          ))}
          <Bar main={['发送', send]}>
            <input
              placeholder={reply ? '回复 ' + reply : '说点什么…'}
              value={text}
              maxLength={200}
              onChange={e => type(e.target.value)}
            />
          </Bar>
        </Sheet>
      )}
    </>
  );
}
export default function Notes() {
  const { go, s, page } = useFood(),
    [tab, set] = useState(0);
  if (page === 'write') return <Write />;
  if (page === 'post' || page === 'posts') return <Posts />;
  if (page !== 'notes') return <Detail />;
  const ids =
    tab === 1
      ? stories.filter(k => s.follows.includes(author(k)))
      : tab === 2
        ? stories.filter(k => shops[k].meters <= 1000)
        : stories;
  return (
    <>
      <Head
        right={
          <button aria-label="写探店" onClick={() => go('write')}>
            <NotePencil />
          </button>
        }
      >
        街巷探店
      </Head>
      <Tabs items={['推荐', '关注', '同城', '我的手记']} value={tab} change={i => (i === 3 ? go('posts') : set(i))} />
      {ids.length ? (
        <>
          <Polaroid id={ids[0]} />
          <Title link={['写探店', () => go('write')]}>街头新发现</Title>
        </>
      ) : (
        <div className="hf-empty">
          <UserPlus aria-hidden="true" weight="duotone" />
          <span>还没关注探店作者</span>
          <button className="hf-outline" onClick={() => set(0)}>
            去推荐看看
          </button>
        </div>
      )}
      <div className="hf-grid stories">
        {s.posts
          .filter(p => p.status === 0 && !p.hidden && !tab)
          .map(p => (
            <button key={p.key} onClick={() => go('post/' + p.key)}>
              <Pic name={p.pics[0]} />
              <b>{p.title}</b>
              <small>{s.name}</small>
            </button>
          ))}
        {[...ids.slice(1), ...ids.slice(0, 1)].map(k => (
          <article key={k}>
            <button onClick={() => go('note/' + k)}>
              <Pic name={shops[k].story} />
              <b>{shops[k].title}</b>
            </button>
            <div className="hf-between">
              <small>{author(k)}</small>
              <Fav val={k} field="likes" />
            </div>
          </article>
        ))}
      </div>
      <Dock />
    </>
  );
}
