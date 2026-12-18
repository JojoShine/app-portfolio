import AppImage from '../../shared/components/AppImage';
import P from 'prop-types';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { usePaw, tell } from './context';
import { kinds, timespan } from './model';
import { Bar, Head, Icon, Product, Hint, Photo } from './UI';
function Summary({ o }) {
  return (
    <div className="between">
      <Product order={o} price={false} caption={o.pet.name + ' · ' + o.offer.store} />
      {o.review ? (
        <span className="gold">{'★'.repeat(o.review.stars)}</span>
      ) : (
        <span className="tag">已完成</span>
      )}
    </div>
  );
}
async function thumbnail(file) {
  if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) throw new Error('请选择 10 MB 内的照片');
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 560 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.75);
}
export function Review() {
  const { order: o, update } = usePaw();
  const [stars, rate] = useState(5);
  const [tags, setTags] = useState([]);
  const [text, setText] = useState('');
  const [photos, set] = useState([]);
  const [busy, wait] = useState(false);
  const [anonymous, toggle] = useState(true);
  if (o.status !== '待评价') return <Navigate replace to={'/pet-service/order/' + o.id} />;
  async function addPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    wait(true);
    try {
      const url = await thumbnail(file);
      set((p) => [...p, url]);
    } catch {
      tell('图片读取失败，请选择 10 MB 内的有效图片');
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Head>评价服务</Head>
      <div className="content stack">
        <section className="panel stack center">
          <Summary o={o} />
          <hr />
          <h3>本次服务怎么样？</h3>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                aria-label={n + '星'}
                aria-pressed={n <= stars}
                onClick={() => {
                  rate(n);
                  if (stars >= 4 !== n >= 4) setTags([]);
                }}
              >
                <Icon name="star" size={32} />
              </button>
            ))}
          </div>
          <b className="green">{['很不满意', '不满意', '一般', '满意', '非常满意'][stars - 1]}</b>
          <div className="paw-review-tags">
            {(stars >= 4 ? ['耐心细致', '服务专业', '反馈及时'] : ['沟通待改善', '体验一般', '反馈不及时']).map(
              (t) => (
                <button
                  className="tag"
                  key={t}
                  aria-pressed={tags.includes(t)}
                  onClick={() => setTags(tags.includes(t) ? tags.filter((v) => v !== t) : [...tags, t])}
                >
                  {t}
                </button>
              ),
            )}
          </div>
        </section>
        <section className="panel stack">
          <div className="between">
            <h3>分享体验</h3>
            <small>{text.length} / 300</small>
          </div>
          <textarea
            aria-label="体验"
            placeholder="聊聊这次服务的体验吧"
            maxLength={300}
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="row photos">
            {photos.map((p, i) => (
              <button key={i} aria-label="删除照片" onClick={() => set(photos.filter((_, j) => i !== j))}>
                <AppImage src={p} alt="评价照片" />
                <Icon name="x" size={16} />
              </button>
            ))}
            {photos.length < 3 && (
              <label>
                <Icon name="camera" size={23} />
                添加照片
                <input type="file" accept="image/*" disabled={busy} onChange={addPhoto} />
              </label>
            )}
          </div>
          <hr />
          <button className="between" role="switch" aria-checked={anonymous} onClick={() => toggle(!anonymous)}>
            匿名发布
            <span className="switch" />
          </button>
        </section>
        <Hint>评价仅保存在本机。请勿包含家庭住址、门锁密码和联系方式。</Hint>
      </div>
      <Bar>
        <button
          className="primary grow"
          disabled={busy}
          onClick={() =>
            update(
              { ...o, status: '已评价', review: { stars, tags, text: text.trim(), photos, anonymous } },
              'success',
            )
          }
        >
          提交评价
        </button>
      </Bar>
    </>
  );
}
export function Success() {
  const { order: o, go } = usePaw();
  if (!o.review) return <Navigate replace to={'/pet-service/order/' + o.id} />;
  const { tags, text, photos, anonymous } = o.review;
  return (
    <>
      <Head back={() => go('orders', true)}>评价结果</Head>
      <div className="content stack">
        <div className="nature thanks stack center">
          <Icon name="tick" size={58} />
          <h1>评价已发布</h1>
          <span>谢谢你分享这次照护体验</span>
        </div>
        <section className="panel stack">
          <Summary o={o} />
          <hr />
          <p>{text || tags.join(' · ') || '已评价' + kinds[o.kind].name}</p>
          {!!photos.length && (
            <div className="row photos">
              {photos.map((p, i) => (
                <AppImage key={i} alt="评价照片" src={p} />
              ))}
            </div>
          )}
          <small>{anonymous ? '匿名评价 · 已隐藏个人信息' : '普通评价'} · 仅本机可见</small>
        </section>
        <div className="row gap">
          <button className="paw-outline grow" onClick={() => go('', true)}>
            返回首页
          </button>
          <button className="primary grow" onClick={() => go('order/' + o.id, true)}>
            查看订单
          </button>
        </div>
        <button
          className="nature panel row gap"
          onClick={() => go('calendar', false, { day: o.day, petId: o.pet.id })}
        >
          <Photo id={o.pet.image} size={48} round />
          <div className="grow">
            <b>已记入{o.pet.name}的照护日历</b>
            <small>{timespan(o)}</small>
          </div>
          <Icon name="next" />
        </button>
      </div>
    </>
  );
}
Summary.propTypes = { o: P.object.isRequired };
