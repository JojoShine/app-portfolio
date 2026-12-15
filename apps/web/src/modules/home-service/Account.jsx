import { useState } from 'react';
import { Link, useParams, useLocation, useSearchParams } from 'react-router-dom';
import {
  User as UserIcon,
  Bell,
  CalendarBlank,
  CaretRight,
  Gear,
  Info,
  Lock,
  MapPin,
  PencilLine,
  Plus,
  ShieldCheck,
  WechatLogo,
} from '@phosphor-icons/react';
import { confirm, groups, info, mask, money, pick, root, toast, used, useHome } from './model';
import { BrandMark, Empty, Header, Messages, Nav, Pic, Tabs } from './UI';

const links = ['地址管理', '我的评价', '发票管理', '我的收藏', '在线客服', '服务保障', '意见反馈', '人员入驻'];
const tools = [
  '/addresses',
  '/tools/reviews',
  '/tools/invoice',
  '/list/saved',
  '/chat/support',
  '/tools/protection',
  '/tools/feedback',
  '/tools/join',
];
const privacy =
  '本应用用于演示。地址簿、聊天记录、浏览和收藏保存在当前浏览器。订单、服务评价和售后申请保存在服务端。请使用示例资料，不要提交真实地址或敏感材料。';
const about = '橙邻到家 · V1.0.0。当前展示海安市模拟服务，人员、身份认证、评分、商户及服务数据均为示例。';

export function Account() {
  const { orders, coupons, profile, go } = useHome();
  const counts = [
    profile.saved.length,
    coupons.filter((c) => (!c.code || c.code === profile.gift) && !used(orders, c.id)).length,
    profile.records.length,
  ];
  return (
    <>
      <Header
        large
        title="我的"
        action={
          <>
            <Messages />
            <button aria-label="设置" onClick={() => go('/settings')}>
              <Gear />
            </button>
          </>
        }
      />
      <Link className="hs-line hs-account" to={root + '/profile'}>
        <Pic kind="account" id={0} className="round" />
        <div>
          <h2>{profile.name}</h2>
          {profile.phone}
        </div>
        <small>
          编辑资料
          <CaretRight />
        </small>
      </Link>
      <div className="hs-counts">
        {['我的收藏', '优惠券', '浏览记录'].map((name, i) => (
          <Link key={name} to={root + ['/list/saved', '/coupons', '/list/records'][i]}>
            <b>{counts[i]}</b>
            {name}
          </Link>
        ))}
      </div>
      <button
        className="hs-line hs-member"
        onClick={() =>
          info('橙邻会员', '体验会员可使用保洁、按摩及全场通用券。优惠券按订单金额和服务类别抵扣。')
        }
      >
        <Pic kind="tools" id={12} />
        <div>
          <h2>橙邻会员</h2>享受更多上门优惠
        </div>
        <span className="hs-btn">
          查看权益
          <CaretRight />
        </span>
      </button>
      <section className="hs-card">
        <Link to={root + '/orders'} className="hs-row">
          <h2>我的订单</h2>
          <small>
            全部订单
            <CaretRight />
          </small>
        </Link>
        <div className="hs-grid four">
          {Object.keys(groups)
            .slice(1)
            .map((t, i) => {
              const count = orders.filter((o) => groups[t].includes(o.status)).length;
              return (
                <Link key={t} to={root + '/orders?tab=' + t}>
                  <Pic kind="tools" id={i} />
                  {t}
                  {count > 0 && <em>{count}</em>}
                </Link>
              );
            })}
        </div>
      </section>
      <section className="hs-card">
        <h2>常用工具</h2>
        <div className="hs-grid four hs-tools">
          {links.map((t, i) => (
            <Link key={t} to={root + tools[i]}>
              <Pic kind="tools" id={i + 4} />
              {t}
            </Link>
          ))}
        </div>
      </section>
      <button className="hs-card hs-row" onClick={() => info('关于橙邻到家', about)}>
        <span>
          <Info />
          关于橙邻到家
        </span>
        <CaretRight />
      </button>
      <Nav />
    </>
  );
}

export function Addresses() {
  const { profile, update, back, address } = useHome();
  const [params] = useSearchParams();
  const [form, edit] = useState(null),
    [manage, toggle] = useState(false);
  const list = profile.addresses;
  const fields = { title: '小区、楼栋及门牌号', area: '所在区域', name: '联系人', phone: '手机号' };
  function submit(e) {
    e.preventDefault();
    if (Object.keys(fields).some((k) => !form[k]?.trim()) || !/^1\d{2}(\d{4}|\*{4})\d{4}$/.test(form.phone))
      return toast('请填写完整地址和正确手机号');
    const item = { ...form, id: form.id || crypto.randomUUID(), phone: mask(form.phone) };
    if (update({ addresses: [item, ...list.filter((a) => a.id !== item.id)], addressId: item.id })) edit(null);
  }
  if (form)
    return (
      <>
        <Header
          title={form.id ? '编辑地址' : '新增地址'}
          action={<button onClick={() => edit(null)}>取消</button>}
        />
        <form onSubmit={submit}>
          <section className="hs-card">
            {Object.entries(fields).map(([k, t]) => (
              <label className="hs-field" key={k}>
                {t}
                <input
                  required
                  maxLength={{ name: 20, area: 40, title: 60, phone: 11 }[k]}
                  placeholder={'请填写' + t}
                  value={form[k] || ''}
                  onChange={(e) => edit({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
          </section>
          <p className="hs-tip">演示地址，请勿填写真实联系方式。保存后设为默认地址。</p>
          <button className="hs-btn wide">保存地址</button>
        </form>
      </>
    );
  return (
    <>
      <Header
        title="地址管理"
        action={<button onClick={() => toggle(!manage)}>{manage ? '完成' : '管理'}</button>}
      />
      <div className="hs-address-banner">
        <h2>管理常用上门地址</h2>
        <Pic kind="account" id={2} />
      </div>
      {list.map((a) => (
        <section key={a.id} className={'hs-card hs-line hs-place' + (address.id === a.id ? ' chosen' : '')}>
          <MapPin weight="fill" />
          <button
            onClick={() => {
              if (update({ addressId: a.id }) && params.has('select')) back();
            }}
          >
            <h3>
              {a.title} {address.id === a.id && <small>默认</small>}
            </h3>
            <p>{a.area}</p>
            {a.name} {a.phone}
          </button>
          {manage ? (
            <button
              disabled={list.length === 1}
              onClick={async () => {
                if (await confirm('删除地址？', a.title)) update({ addresses: list.filter((v) => v !== a) });
              }}
            >
              删除
            </button>
          ) : (
            <button aria-label={'编辑' + a.title} onClick={() => edit(a)}>
              <PencilLine />
            </button>
          )}
        </section>
      ))}
      <footer className="hs-fixed">
        <button className="hs-btn" onClick={() => edit({ area: '海安市 海安街道' })}>
          <Plus />
          新增地址
        </button>
      </footer>
    </>
  );
}

export function Coupons() {
  const { coupons, orders, go, profile, update } = useHome();
  const [redeem, show] = useState(false);
  const [code, change] = useState('');
  const gift = coupons.find((c) => c.code);
  const visible = coupons.filter((c) => !c.code || c.code === profile.gift || used(orders, c.id));
  const [tab, set] = useState(0);
  const available = visible.filter((c) => !used(orders, c.id));
  const tabs = ['可使用 (' + available.length + ')', '已使用', '已过期'];
  const rows = [available, coupons.filter((c) => used(orders, c.id)), []][tab];
  return (
    <>
      <Header
        title="我的优惠券"
        action={
          <button
            onClick={() =>
              info(
                '使用说明',
                '每张券限使用一次。单笔订单可选一张符合门槛的券，取消或超时后自动退回。体验券长期有效。',
              )
            }
          >
            使用说明
          </button>
        }
      />
      <Tabs items={tabs} active={tabs[tab]} choose={(t) => set(tabs.indexOf(t))} />
      {rows.map((c) => (
        <section className={tab ? 'hs-coupon used' : 'hs-coupon'} key={c.id}>
          <div>
            <strong>
              <small>¥</small>
              {c.value}
            </strong>
            满{c.minimum}可用
          </div>
          <div>
            <h3>{c.name}</h3>
            {tab ? tabs[tab] : '体验券 · 长期有效'}
            {!tab && (
              <button className="hs-btn" onClick={() => go('/services?c=' + (c.category || 0))}>
                去使用
              </button>
            )}
          </div>
        </section>
      ))}
      {!rows.length && <Empty />}
      {gift && (
        <footer className="hs-fixed">
          {redeem ? (
            <form
              className="hs-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (code.trim().toUpperCase() !== gift.code) return toast('请输入正确的体验兑换码');
                if (update({ gift: gift.code })) {
                  show(false);
                  set(0);
                  toast('兑换成功');
                }
              }}
            >
              <input
                placeholder={'体验码 ' + gift.code}
                aria-label="优惠券兑换码"
                value={code}
                onChange={(e) => change(e.target.value)}
              />
              <button className="hs-btn">兑换</button>
              <button type="button" onClick={() => show(false)}>
                取消
              </button>
            </form>
          ) : (
            <button className="hs-outline" disabled={visible.includes(gift)} onClick={() => show(true)}>
              {visible.includes(gift) ? '已兑换体验券' : '兑换优惠券'}
            </button>
          )}
        </footer>
      )}
    </>
  );
}

export function Profile() {
  const { profile, update, back } = useHome();
  const [name, set] = useState(profile.name);
  return (
    <>
      <Header title="编辑资料" />
      <div className="hs-card">
        <label className="hs-field">
          昵称
          <input maxLength={16} value={name} onChange={(e) => set(e.target.value)} />
        </label>
        <p className="hs-field">
          手机号<span>{profile.phone}</span>
        </p>
      </div>
      <button
        className="hs-btn wide"
        disabled={!name.trim()}
        onClick={() => {
          if (update({ name: name.trim() })) back();
        }}
      >
        保存
      </button>
    </>
  );
}

export function Settings() {
  const { go, update, profile } = useHome();
  const actions = [
    [
      ShieldCheck,
      '账号与安全',
      () => info('账号与安全', '当前使用平台体验身份。登录与注册仅在此设备模拟，不会创建真实平台账号。'),
    ],
    [
      Lock,
      '隐私设置',
      () =>
        pick('浏览记录', ['保留浏览记录', '停止记录并清空'], (i) =>
          update({ noHistory: !!i, records: i ? [] : profile.records }),
        ),
    ],
    [Bell, '通知管理', () => pick('本机消息提醒', ['开启', '关闭'], (i) => update({ mute: !!i }))],
    [MapPin, '常用地址', () => go('/addresses')],
    [
      CalendarBlank,
      '清除缓存',
      async () => {
        if (await confirm('清除缓存？', '将清空本机的浏览记录和模拟聊天。'))
          update({ records: [], messages: {} });
      },
    ],
    [Info, '检查更新', () => toast('当前为最新体验版本 V1.0.0')],
    [ShieldCheck, '用户协议', () => info('用户协议', about + ' 请使用模拟资料体验。')],
    [Lock, '隐私政策', () => info('隐私政策', privacy)],
    [Info, '关于橙邻到家', () => info('关于橙邻到家', about)],
  ];
  return (
    <>
      <Header title="设置" />
      <Link className="hs-card hs-line" to={root + '/profile'}>
        <Pic kind="account" id={0} className="round" />
        <div>
          <h3>{profile.name}</h3>
          {profile.phone}
        </div>
        编辑资料
        <CaretRight />
      </Link>
      {[0, 3, 6].map((start) => (
        <section className="hs-card hs-settings" key={start}>
          {actions.slice(start, start + 3).map(([Icon, t, fn]) => (
            <button key={t} className="hs-field" onClick={fn}>
              <span>
                <Icon />
                {t}
              </span>
              <CaretRight />
            </button>
          ))}
        </section>
      ))}
      <button
        className="hs-card hs-orange wide"
        onClick={async () => {
          if (await confirm('退出登录？', '仅退出橙邻到家的本机体验')) {
            update({ loggedOut: true });
            go('/login', { replace: true });
          }
        }}
      >
        退出登录
      </button>
    </>
  );
}

async function digest(password, salt) {
  const encode = (s) => new TextEncoder().encode(s);
  const key = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveBits']);
  const bytes = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encode(salt), iterations: 150000, hash: 'SHA-256' },
    key,
    256,
  );
  return Array.from(new Uint8Array(bytes)).join('-');
}

export function Login() {
  const { profile, update, go } = useHome();
  const register = useLocation().pathname.endsWith('/register');
  const [phone, setPhone] = useState(''),
    [code, setCode] = useState(''),
    [otp, issue] = useState(null);
  const [password, setPassword] = useState(''),
    [again, repeat] = useState(''),
    [usePassword, switchMode] = useState(false),
    [agree, check] = useState(false);
  const valid = /^1\d{10}$/.test(phone);
  function enter(extra = {}) {
    if (update({ loggedOut: false, ...extra })) go('', { replace: true });
  }
  async function submit(e) {
    e.preventDefault();
    if (!agree) return toast('请先阅读并同意协议');
    if (!valid) return toast('请输入演示手机号');
    if (!usePassword && (!otp || otp.phone !== phone || otp.code !== code || Date.now() > otp.expiry))
      return toast('请获取并填写有效的模拟验证码');
    if (register && (password.length < 6 || again !== password)) return toast('两次密码需一致且至少 6 位');
    try {
      if (register) {
        const salt = crypto.randomUUID();
        enter({ phone: mask(phone), credential: { salt, hash: await digest(phone + password, salt) } });
      } else if (usePassword) {
        const c = profile.credential;
        if (!c || c.hash !== (await digest(phone + password, c.salt))) return toast('本机体验账号或密码有误');
        enter({ phone: mask(phone) });
      } else enter({ phone: mask(phone) });
    } catch {
      toast('当前浏览器无法保存体验凭据');
    }
  }
  return (
    <>
      <Header
        title=""
        large={profile.loggedOut && !register}
        home={!register}
        action={
          <button
            onClick={() =>
              info(
                '登录帮助',
                '使用 13800000621 和页面显示的模拟验证码即可体验，所有方式均返回本机的演示资料。',
              )
            }
          >
            帮助
          </button>
        }
      />
      <div className="hs-auth-banner">
        <Pic kind="account" id={1} />
        <div>
          <h2>
            <BrandMark />
            橙邻到家
          </h2>
          好服务，送到家
        </div>
      </div>
      <form className="hs-auth" onSubmit={submit}>
        <div className="hs-row">
          <h1>{register ? '注册账号' : '欢迎登录'}</h1>
          {!register && (
            <button className="hs-orange" type="button" onClick={() => switchMode(!usePassword)}>
              {usePassword ? '验证码登录' : '密码登录'}
            </button>
          )}
        </div>
        <p>本机演示 · 请勿使用真实手机号或密码</p>
        <label>
          <UserIcon />
          <input
            autoComplete="off"
            type="tel"
            placeholder="请输入手机号"
            value={phone}
            maxLength={11}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        {!usePassword && (
          <label>
            <ShieldCheck />
            <input
              placeholder="请输入验证码"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button
              type="button"
              onClick={() => {
                if (!valid) return toast('请输入 11 位演示手机号');
                const n = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
                issue({ phone, code: n, expiry: Date.now() + 300000 });
                info('模拟验证码', n + '，5 分钟内有效');
              }}
            >
              获取验证码
            </button>
          </label>
        )}
        {(usePassword || register) && (
          <label>
            <Lock />
            <input
              type="password"
              placeholder="请输入演示密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {register && (
          <label>
            <Lock />
            <input
              type="password"
              placeholder="请再次输入密码"
              value={again}
              onChange={(e) => repeat(e.target.value)}
            />
          </label>
        )}
        <div className="hs-agree">
          <label>
            <input type="checkbox" checked={agree} onChange={(e) => check(e.target.checked)} />
            已阅读并同意
          </label>
          <button type="button" onClick={() => info('用户协议', about)}>
            《用户协议》
          </button>
          和
          <button type="button" onClick={() => info('隐私政策', privacy)}>
            《隐私政策》
          </button>
        </div>
        <button className="hs-btn wide" disabled={!agree}>
          {register ? '注册' : '登录'}
        </button>
        <Link to={root + (register ? '/login' : '/register')}>
          <span>{register ? '已有账号？' : '还没有账号？'}</span>
          {register ? '立即登录' : '立即注册'}
        </Link>
        {!register && (
          <button disabled={!agree} type="button" onClick={() => enter()}>
            <WechatLogo weight="fill" />
            微信模拟登录
          </button>
        )}
      </form>
    </>
  );
}

export function Tools() {
  const { type } = useParams();
  const { orders, services, go, profile, update } = useHome();
  const [note, set] = useState('');
  const title = {
    reviews: '我的评价',
    invoice: '发票管理',
    protection: '服务保障',
    join: '人员入驻',
    feedback: '意见反馈',
  }[type];
  const list = orders.filter((o) => (type === 'reviews' ? o.review : o.payment && o.status !== 'cancelled'));
  return (
    <>
      <Header title={title} />
      {type === 'protection' ? (
        <section className="hs-card">
          <div className="hs-line">
            <Pic kind="tools" id={9} />
            <h2>服务保障</h2>
          </div>
          <p>预约前可查看服务项目、价格和时间。服务开始前可取消订单，完成后可申请退款或返工。</p>
          <p>
            <small>{about}</small>
          </p>
        </section>
      ) : ['join', 'feedback'].includes(type) ? (
        <section className="hs-card">
          <div className="hs-line">
            <Pic kind="tools" id={type === 'join' ? 11 : 10} className="round" />
            <h3>
              {title} <small>演示</small>
            </h3>
          </div>
          <p>仅保存在本机，不会提交给平台。</p>
          <textarea
            placeholder={type === 'join' ? '请描述您的服务技能' : '请填写建议'}
            maxLength={300}
            value={note}
            onChange={(e) => set(e.target.value)}
          />
          <button
            className="hs-btn wide"
            disabled={!note.trim()}
            onClick={() => {
              update({ [type]: [...(profile[type] || []), note] });
              set('');
              toast('已保存');
            }}
          >
            保存
          </button>
          {profile[type]?.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </section>
      ) : list.length ? (
        list.map((o) => (
          <button className="hs-card hs-row" key={o.id} onClick={() => go('/order/' + o.id)}>
            {services[o.serviceId].name}
            <span>
              {type === 'reviews'
                ? o.review.rating + ' 星'
                : money(o.price * o.quantity - o.discount + o.extra) + ' · 模拟订单不可开票'}
            </span>
          </button>
        ))
      ) : (
        <Empty />
      )}
    </>
  );
}
