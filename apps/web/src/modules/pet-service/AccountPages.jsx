import P from 'prop-types';
import { CascaderView } from 'antd-mobile';
import { useCascaderAreaData as buildRegionOptions } from '@vant/area-data';
import { addressesOf, addressPatch, formatAddress, maskPhone } from './model';
import { useState } from 'react';
import { usePaw, tell } from './context';
import { Head, Bar, Check, Hint, Icon, Line, Product } from './UI';

const regions = buildRegionOptions();

function AddressForm({ entry, primary, back, submit }) {
  const { open, close } = usePaw();
  const [region, setRegion] = useState(entry?.region || '');
  const [codes, setCodes] = useState(entry?.codes || []);
  const [tag, setTag] = useState(entry?.tag || '');
  const [isDefault, setDefault] = useState(primary);
  const [error, setError] = useState('');

  function pickRegion() {
    open(
      '所在地区',
      <CascaderView
        className="paw-region"
        options={regions}
        fieldNames={{ label: 'text' }}
        defaultValue={codes}
        placeholder={(i) => ['请选择省份', '城市', '区县'][i] || '请选择'}
        onChange={(path, { items, isLeaf }) => {
          if (!isLeaf) return;
          setCodes(path);
          setRegion([...new Set(items.map((item) => item.text))].join(''));
          setError('');
          close();
        }}
      />,
    );
  }

  function saveAddress(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const read = (key) => data.get(key).trim();
    const name = read('name'),
      phone = read('phone'),
      township = read('township'),
      street = read('street'),
      room = read('room');
    if (!name) return setError('请填写联系人姓名');
    if (!/^1[3-9]\d{9}$/.test(phone)) return setError('请输入正确的 11 位手机号码');
    if (!region) return setError('请选择所在地区');
    if (!street || !room) return setError('请补全街道、小区和门牌号');
    submit({ name, phone, region, codes, township, street, room, tag }, isDefault);
  }

  return (
    <>
      <Head back={back}>{entry ? '编辑地址' : '新增地址'}</Head>
      <form
        id="paw-address-form"
        className="content stack paw-address-form"
        noValidate
        onSubmit={saveAddress}
        onInput={() => setError('')}
      >
        <section className="panel">
          <h3>联系信息</h3>
          <label>
            <span>联系人</span>
            <input
              name="name"
              autoComplete="name"
              defaultValue={entry?.name}
              maxLength={20}
              required
              placeholder="请输入姓名"
            />
          </label>
          <label>
            <span>手机号码</span>
            <input
              type="tel"
              name="phone"
              inputMode="numeric"
              autoComplete="tel-national"
              defaultValue={entry?.phone}
              maxLength={11}
              required
              placeholder="请输入 11 位手机号"
            />
          </label>
        </section>
        <section className="panel">
          <h3>服务地址</h3>
          <button type="button" className="paw-region-entry" aria-haspopup="dialog" onClick={pickRegion}>
            <span>所在地区</span>
            <span className={region ? '' : 'muted'}>{region || '请选择省 / 市 / 区县'}</span>
            <Icon name="next" size={16} />
          </button>
          <label>
            <span>街道乡镇</span>
            <input
              name="township"
              defaultValue={entry?.township}
              maxLength={24}
              placeholder="街道或乡镇（选填）"
            />
          </label>
          <label>
            <span>详细地址</span>
            <input
              name="street"
              autoComplete="address-line1"
              defaultValue={entry?.street}
              required
              maxLength={60}
              placeholder="道路、门牌或小区名称"
            />
          </label>
          <label>
            <span>楼栋门牌</span>
            <input
              name="room"
              autoComplete="address-line2"
              defaultValue={entry?.room}
              required
              maxLength={32}
              placeholder="楼栋、单元、房间号"
            />
          </label>
        </section>
        <section className="panel">
          <div className="paw-place-tags" role="group" aria-label="地址标签">
            <span>地址标签</span>
            {['家', '公司', '其他'].map((t) => (
              <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t === tag ? '' : t)}>
                {t}
              </button>
            ))}
          </div>
          <button
            className="between"
            type="button"
            role="switch"
            aria-checked={isDefault}
            disabled={primary}
            onClick={() => setDefault(!isDefault)}
          >
            {primary ? '当前默认地址' : '设为默认地址'}
            <span className="switch" />
          </button>
        </section>
        <small>仅保存在当前浏览器，请使用示例信息，勿填写门锁密码。</small>
      </form>
      <Bar>
        <div className="stack grow">
          {error && <span role="alert">{error}</span>}
          <button type="submit" form="paw-address-form" className="primary">
            保存地址
          </button>
        </div>
      </Bar>
    </>
  );
}
AddressForm.propTypes = {
  entry: P.object,
  primary: P.bool.isRequired,
  back: P.func.isRequired,
  submit: P.func.isRequired,
};

export function Addresses() {
  const { state, save } = usePaw();
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const addresses = addressesOf(state);
  function persist(next) {
    if (save(addressPatch(next))) {
      setEditing(null);
      setRemoving(null);
    }
  }
  if (editing !== null) {
    return (
      <AddressForm
        entry={addresses[editing]}
        primary={editing === 0}
        back={() => setEditing(null)}
        submit={(record, primary) => {
          if (addresses.some((item, i) => i !== editing && formatAddress(item) === formatAddress(record)))
            return tell('该地址已保存');
          const next = addresses.filter((_, i) => i !== editing);
          next.splice(primary ? 0 : editing, 0, record);
          persist(next);
        }}
      />
    );
  }
  return (
    <>
      <Head>常用地址</Head>
      <div className="content stack">
        {addresses.map((address, i) => (
          <section key={formatAddress(address)} className="panel stack paw-address">
            <div className="row gap">
              <span className="paw-tool-icon">
                <Icon name="pin" size={21} />
              </span>
              <div className="grow">
                {address.region && (
                  <small>
                    {address.region}
                    {address.township}
                  </small>
                )}
                <h3>
                  {address.tag && <span className="tag">{address.tag}</span>}
                  {address.street} {address.room}
                </h3>
                {address.phone ? (
                  <p className="muted">
                    {address.name} · {maskPhone(address.phone)}
                  </p>
                ) : (
                  <small>待补全地区和联系信息</small>
                )}
              </div>
              <button
                className="link"
                aria-label={'编辑地址 ' + address.street}
                onClick={() => {
                  setRemoving(null);
                  setEditing(i);
                }}
              >
                <Icon name="edit" />
              </button>
            </div>
            <div className="between">
              {removing === i ? (
                <>
                  <span>删除该地址？</span>
                  <button className="link push" onClick={() => setRemoving(null)}>
                    取消
                  </button>
                  <button
                    className="paw-delete"
                    onClick={() => persist(addresses.filter((a) => a !== address))}
                  >
                    确认删除
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="row"
                    aria-pressed={i === 0}
                    disabled={!i}
                    onClick={() => persist([address, ...addresses.filter((a) => a !== address)])}
                  >
                    <Check on={!i} />
                    {i === 0 ? '默认地址' : '设为默认'}
                  </button>
                  {addresses.length > 1 && (
                    <button className="muted" onClick={() => setRemoving(i)}>
                      删除
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        ))}
        <small className="center">默认地址会自动填入新的上门和接送预约。</small>
      </div>
      <Bar>
        <button
          className="primary grow"
          onClick={() => {
            setRemoving(null);
            setEditing(addresses.length);
          }}
        >
          <Icon name="plus" />
          新增地址
        </button>
      </Bar>
    </>
  );
}

export function Favorites() {
  const {
    state: { favorites },
    go,
    save,
  } = usePaw();
  return (
    <>
      <Head>我的收藏</Head>
      <div className="content stack">
        {favorites.length ? (
          favorites.map((f) => (
            <section className="panel row gap paw-favorite" key={f.offer.id}>
              <button className="grow" onClick={() => go('detail/' + f.offer.id, false, f)}>
                <Product order={f} />
              </button>
              <button
                className="link"
                aria-label={'取消收藏 ' + f.offer.store}
                onClick={() => save({ favorites: favorites.filter((item) => item.offer.id !== f.offer.id) })}
              >
                <Icon name="heart" fill size={21} />
              </button>
            </section>
          ))
        ) : (
          <div className="empty center">
            <span className="paw-tool-icon">
              <Icon name="heart" size={28} />
            </span>
            <h2>还没有收藏的服务</h2>
            <p className="muted">在服务详情页点亮爱心，就能在这里找到它。</p>
            <button className="primary" onClick={() => go('services')}>
              去看看服务
            </button>
          </div>
        )}
      </div>
    </>
  );
}

const questions = [
  ['如何修改时间？', '在待服务订单中打开预约凭证，选择修改时间或修改预约，重新选择日期和时段后确认。'],
  ['如何取消订单？', '服务开始前，在订单详情选择取消预约，填写取消原因后确认。退款进度可以在售后订单中查看。'],
  ['如何查看服务记录？', '在我的订单中打开对应订单，完成交接后即可查看服务报告。'],
  ['如何更换上门地址？', '在「我的」中打开常用地址，选择新地址并设为默认。已提交的订单不会自动更改。'],
];
export function Support() {
  const { params, go } = usePaw();
  return (
    <>
      <Head>联系客服</Head>
      <div className="content stack">
        <section className="nature row gap paw-help">
          <span className="paw-tool-icon">
            <Icon name="chat" size={24} />
          </span>
          <div>
            <h2>{params.name || '爪邻客服'}</h2>
            <p>需要什么帮助？</p>
          </div>
        </section>
        <section className="panel stack">
          <h3>订单自助服务</h3>
          <div className="paw-steps">
            {[
              [1, 'clock', '修改预约'],
              [2, 'paw', '服务进度'],
              [4, 'order', '退款查询'],
            ].map(([tab, icon, text]) => (
              <button key={tab} onClick={() => go('orders', false, { tab })}>
                <span>
                  <Icon name={icon} size={21} />
                </span>
                {text}
              </button>
            ))}
          </div>
        </section>
        <section className="panel paw-faq">
          <h3>常见问题</h3>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Icon name="down" size={16} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <Hint>本地体验版提供自助查询，暂未接入人工客服或电话。</Hint>
      </div>
    </>
  );
}

export function Settings() {
  const { state, pet, go, save } = usePaw();
  const [area, setArea] = useState(state.area);
  return (
    <>
      <Head>设置</Head>
      <div className="content stack">
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!area.trim()) return tell('请填写服务区域');
            if (save({ area: area.trim() })) {
              setArea(area.trim());
              tell('服务区域已更新');
            }
          }}
        >
          <label className="stack">
            <strong>服务区域</strong>
            <input
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              maxLength={60}
              placeholder="输入商圈或小区名称"
            />
          </label>
          {area !== state.area && <button className="primary">保存设置</button>}
        </form>
        <section className="panel paw-preferences">
          <Line label="当前宠物" onClick={() => go('profile')}>
            {pet.name}
          </Line>
          <Line label="常用地址" onClick={() => go('addresses')}>
            {state.address}
          </Line>
          <Line label="照护提醒" onClick={() => go('calendar')}>
            查看日历
          </Line>
        </section>
        <section className="panel stack">
          <div className="row">
            <Icon name="paw" fill />
            <h3>关于爪邻</h3>
            <span className="tag push">本地体验版</span>
          </div>
          <p className="muted">
            宠物档案、地址、收藏和订单仅保存在当前浏览器。服务、支付、通知和退款均为模拟。
          </p>
        </section>
      </div>
    </>
  );
}
