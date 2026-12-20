import P from 'prop-types';
import { useEffect, useState, useRef } from 'react';
import {
  ShareNetwork,
  House,
  Ticket,
  Camera,
  MapPinArea,
  User,
  CaretLeft,
  CaretRight,
  DotsThree,
  MagnifyingGlass,
  Scan,
  X,
  PlusCircle,
  Heart,
  Bookmark,
  PlayCircle,
  MapPin,
  Star,
  NavigationArrow,
  Plus,
  Info,
} from '@phosphor-icons/react';
import AppImage from '../../shared/components/AppImage';
import { artworkUrl } from '../../shared/utils/image';
import { fileCapability } from '../../shared/capabilities/files';
import { useFood, tell } from './context';
import { shops, author, distance } from './model';
export function Pic({ name, cls = '', eager = false }) {
  const [url, set] = useState();
  const file = name.startsWith('private:');
  useEffect(() => {
    if (!file) return;
    let live = true,
      object;
    fileCapability
      .createObjectUrl(name.slice(8))
      .then(value => {
        object = value;
        if (live) set(value);
        else URL.revokeObjectURL(value);
      })
      .catch(() => {
        if (live) tell('图片暂时无法读取');
      });
    return () => {
      live = false;
      if (object) URL.revokeObjectURL(object);
    };
  }, [name, file]);
  return (
    <AppImage
      className={cls}
      data-image={file ? undefined : name}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      src={file ? url : artworkUrl('food-' + name)}
    />
  );
}
Pic.propTypes = { name: P.string.isRequired, cls: P.string, eager: P.bool };
export function Dock() {
  const { go, page } = useFood();
  return (
    <nav className="hf-dock">
      {[
        ['首页', 'home', House],
        ['团购', 'group', Ticket],
        ['探店', 'notes', Camera],
        ['地图', 'map', MapPinArea],
        ['我的', 'me', User],
      ].map(([title, key, I]) => (
        <button
          key={key}
          aria-current={(page === 'rank' ? 'home' : page) === key ? 'page' : undefined}
          onClick={() => (key === page ? window.scrollTo(0, 0) : go(key))}
        >
          <I />
          {title}
        </button>
      ))}
    </nav>
  );
}
export function Head({ children, right }) {
  const { back, go } = useFood();
  const [more, show] = useState(false);
  return (
    <>
      <header className="hf-head">
        <button aria-label="返回" onClick={back}>
          <CaretLeft />
        </button>
        <h1>{children}</h1>
        {right ?? (
          <button aria-label="更多" onClick={() => show(true)}>
            <DotsThree weight="bold" />
          </button>
        )}
      </header>
      {more && (
        <Sheet title="更多服务" close={() => show(false)}>
          {[
            ['回到首页', 'home'],
            ['附近好店', 'nearby'],
            ['我的订单', 'orders'],
            ['我的团购券', 'tickets'],
            ['商家核销端', 'scan'],
            ['帮助与客服', 'help'],
          ].map(([name, key]) => (
            <Row key={key} label={name} act={() => go(key)} />
          ))}
          <Hint>本机体验，商户、支付及券码均为演示，不能用于实际消费。</Hint>
        </Sheet>
      )}
    </>
  );
}
Head.propTypes = { children: P.node, right: P.node };
export function Bar({ main, alt, children }) {
  return (
    <footer className="hf-bar">
      {children}
      {alt && (
        <button className="hf-outline" disabled={!alt[1]} onClick={alt[1]}>
          {alt[0]}
        </button>
      )}
      {main && (
        <button className="hf-btn" disabled={!main[1]} onClick={main[1]}>
          {main[0]}
        </button>
      )}
    </footer>
  );
}
Bar.propTypes = { main: P.array, alt: P.array, children: P.node };
export function Sheet({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="hf-sheet"
      onCancel={close}
      onClick={e => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="hf-between">
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
Sheet.propTypes = { title: P.node, close: P.func, children: P.node };
export function Title({ children, link, brush = false }) {
  return (
    <div className={'hf-title' + (brush ? ' brush' : '')}>
      <h2>{children}</h2>
      {link && (
        <button onClick={link[1]}>
          {link[0]}
          <CaretRight />
        </button>
      )}
    </div>
  );
}
Title.propTypes = { children: P.node, link: P.array, brush: P.bool };
export function Row({ label, value, act }) {
  const Tag = act ? 'button' : 'div';
  return (
    <Tag className="hf-row" onClick={act}>
      <span>{label}</span>
      <span>
        {value}
        {act && <CaretRight />}
      </span>
    </Tag>
  );
}
Row.propTypes = { label: P.node, value: P.node, act: P.func };
export function Hint({ children }) {
  return (
    <p className="hf-hint">
      <Info aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
Hint.propTypes = { children: P.node };
export function Tabs({ items, value, change, chips = false }) {
  return (
    <div className={chips ? 'hf-chips' : 'hf-tabs'}>
      {items.map((t, i) => (
        <button key={t} aria-pressed={Array.isArray(value) ? value.includes(i) : value === i} onClick={() => change(i)}>
          {t}
        </button>
      ))}
    </div>
  );
}
Tabs.propTypes = { items: P.array, value: P.oneOfType([P.array, P.number]), change: P.func, chips: P.bool };
export function Search({ text, change, submit, placeholder = '搜店名、菜名或街道' }) {
  const { go } = useFood();
  if (!change)
    return (
      <button className="hf-search" onClick={() => go('search')}>
        <MagnifyingGlass />
        {placeholder}
        <Scan />
      </button>
    );
  return (
    <form
      className="hf-search"
      onSubmit={e => {
        e.preventDefault();
        submit?.();
      }}
    >
      <MagnifyingGlass />
      <input aria-label={placeholder} value={text} onChange={e => change(e.target.value)} placeholder={placeholder} />
      {text && (
        <button type="button" aria-label="清空" onClick={() => change('')}>
          <X />
        </button>
      )}
    </form>
  );
}
Search.propTypes = { text: P.string, change: P.func, submit: P.func, placeholder: P.string };
export function Price({ value }) {
  return (
    <strong className="hf-price">
      <i>¥</i>
      {value}
    </strong>
  );
}
Price.propTypes = { value: P.oneOfType([P.string, P.number]) };
export function Fav({ field = 'saved', val, count }) {
  const { s, save } = useFood();
  const active = s[field].includes(val),
    I = field === 'bookmarks' ? Bookmark : Heart;
  return (
    <button
      aria-label={field === 'likes' ? '喜欢' : '收藏'}
      aria-pressed={active}
      className="hf-fav"
      onClick={() => save(field, val)}
    >
      <I weight={active ? 'fill' : 'regular'} />
      {count && count + Number(active)}
    </button>
  );
}
Fav.propTypes = { field: P.string, val: P.string, count: P.number };
export function Stars({ score = 5, change }) {
  return (
    <span className="hf-stars">
      {[1, 2, 3, 4, 5].map(i => {
        const star = <Star weight={i <= score ? 'fill' : 'regular'} key={i} />;
        return change ? (
          <button key={i} aria-label={i + '星'} onClick={() => change(i)}>
            {star}
          </button>
        ) : (
          star
        );
      })}
    </span>
  );
}
Stars.propTypes = { score: P.number, change: P.func };
export function List({ ids, open, rank = false }) {
  const { go } = useFood();
  return ids.length ? (
    ids.map((id, i) => {
      const s = shops[id];
      return (
        <div key={id} className="hf-place">
          {rank && <i>{String(i + 2).padStart(2, '0')}</i>}
          <button onClick={() => (open ? open(id) : go('shop/' + id))}>
            <Pic name={s.pic} />
            <span>
              <b>{s.name}</b>
              <small>{rank ? s.dish : s.deal}</small>
              {rank ? (
                <em>{s.kind}</em>
              ) : (
                !open && (
                  <>
                    <Price value={s.price} /> <small>团购</small>
                  </>
                )
              )}
            </span>
          </button>
          {!open && (
            <div>
              {!rank && <small>{distance(id)}</small>}
              <button className={rank ? 'hf-outline tiny' : 'hf-btn tiny'} onClick={() => go('deal/' + id)}>
                {s.closed ? '已售罄' : rank ? '¥' + s.price + ' 团' : '去抢购'}
              </button>
            </div>
          )}
        </div>
      );
    })
  ) : (
    <p className="hf-center">暂无符合条件的门店</p>
  );
}
List.propTypes = { ids: P.array, open: P.func, rank: P.bool };
export function Grid({ ids }) {
  const { go } = useFood();
  return (
    <div className="hf-grid">
      {ids.map(id => {
        const s = shops[id];
        return (
          <button key={id} onClick={() => go('deal/' + id)}>
            <Pic name={s.pic} />
            <i className="hf-area">{s.area}</i>
            <b>{s.name}</b>
            <small>{s.deal}</small>
            <span className="hf-between">
              <Price value={s.price} />
              <PlusCircle />
            </span>
          </button>
        );
      })}
    </div>
  );
}
Grid.propTypes = { ids: P.array };
export function Product({ id, qty = 1, compact = false }) {
  const { go } = useFood(),
    s = shops[id];
  return (
    <button className="hf-product" onClick={() => go('deal/' + id)}>
      <Pic name={s.pic} />
      <span>
        <b>{compact ? s.deal : s.name}</b>
        {!compact && <small>{s.deal}</small>}
        <Price value={s.price} />
      </span>
      <small>× {qty}</small>
    </button>
  );
}
Product.propTypes = { id: P.string, qty: P.number, compact: P.bool };
export function Address({ id }) {
  const { go } = useFood(),
    s = shops[id];
  return (
    <button className="hf-address" onClick={() => go('route/' + id)}>
      <span>
        <b>
          {s.name} · {s.area}店
        </b>
        <small>
          <MapPin />
          {s.addr} {distance(id)}
        </small>
      </span>
      <span>
        <NavigationArrow />
        导航
      </span>
    </button>
  );
}
Address.propTypes = { id: P.string };
export function Polaroid({ id }) {
  const { go, page } = useFood(),
    s = shops[id];
  return (
    <article className="hf-polaroid">
      <button onClick={() => go((page === 'note' ? 'video/' : 'note/') + id)}>
        <Pic name={s.story} />
        <span>
          <MapPin />
          {s.name} · {s.area}店
        </span>
        <b>{s.title}</b>
      </button>
      <button aria-label="播放探店" className="hf-play" onClick={() => go('video/' + id)}>
        <PlayCircle />
      </button>
      <div>
        <Pic name="author" />
        <small>{author(id)}</small>
        <Fav val={id} field="likes" />
        <Fav val={id} field="bookmarks" />
      </div>
    </article>
  );
}
Polaroid.propTypes = { id: P.string };
export function Upload({ pics, change, busy, setBusy, max = 6 }) {
  async function add(e) {
    const files = Array.from(e.target.files).slice(0, max - pics.length);
    e.target.value = '';
    setBusy(true);
    const ids = [];
    try {
      for (const file of files) {
        const data = await fileCapability.upload(file);
        ids.push('private:' + data.id);
      }
    } catch {
      tell('上传失败，请检查图片大小和存储服务');
    } finally {
      change([...pics, ...ids]);
      setBusy(false);
    }
  }
  return (
    <div className="hf-pics">
      {pics.map((name, i) => (
        <button key={name + i} disabled={busy} aria-label="移除图片" onClick={() => change(pics.filter((_, j) => i !== j))}>
          <Pic name={name} />
          <X />
        </button>
      ))}
      {pics.length < max && (
        <label>
          {busy ? '上传中' : <Plus />}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden multiple disabled={busy} onChange={add} />
        </label>
      )}
    </div>
  );
}
Upload.propTypes = { pics: P.array, change: P.func, busy: P.bool, setBusy: P.func, max: P.number };

export function Share({ title, pic }) {
  const [open, set] = useState(false);
  async function poster() {
    try {
      const { default: qr } = await import('qrcode');
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 880;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#85200b';
      ctx.fillRect(0, 0, 720, 880);
      ctx.strokeStyle = '#efd19d';
      ctx.strokeRect(22, 22, 676, 836);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffdb95';
      ctx.font = '48px "Xingkai SC",serif';
      ctx.fillText('海安美食', 360, 114);
      ctx.fillStyle = '#fff5df';
      ctx.font = 'bold 58px "Songti SC",serif';
      ctx.fillText(title, 360, 223, 606);
      const stamp = await qr.toCanvas(window.location.href, { width: 376, color: { dark: '#301a0b', light: '#fff5df' } });
      ctx.drawImage(stamp, 172, 299);
      ctx.font = '30px "Songti SC",serif';
      ctx.fillText('扫一扫 · 跟着手记逛海安', 360, 763);
      const a = document.createElement('a');
      a.href = canvas.toDataURL();
      a.download = title + '.png';
      a.click();
    } catch {
      tell('海报生成失败，请复制链接');
    }
  }
  async function send(copy) {
    try {
      if (!copy && navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        tell('链接已复制');
      }
      set(false);
    } catch (e) {
      if (e.name !== 'AbortError') tell('请从地址栏复制链接');
    }
  }
  return (
    <>
      <button aria-label="分享" onClick={() => set(true)}>
        <ShareNetwork />
      </button>
      {open && (
        <Sheet title="分享给朋友" close={() => set(false)}>
          <div className="hf-banner">
            <Pic name={pic} />
            <span>
              海安美食<b>{title}</b>
            </span>
          </div>
          <Bar alt={['复制链接', () => send(true)]} main={['保存海报', poster]} />
          {navigator.share && <Row label="系统分享" act={() => send(false)} />}
          {['127.0.0.1', 'localhost'].includes(location.hostname) && (
            <Hint>当前为本机预览地址，分享链接和海报仅在本机可用。</Hint>
          )}
        </Sheet>
      )}
    </>
  );
}
Share.propTypes = { title: P.string, pic: P.string };
