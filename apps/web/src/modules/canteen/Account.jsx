import { useState } from 'react';
import {
  CaretRight,
  BowlFood,
  Scooter,
  Heart,
  Bell,
  Gift,
  Users,
  MapPin,
  Headset,
  ShieldCheck,
  Star,
  Wallet,
  Clock,
  ChatDots,
  SpeakerHigh,
  Plus,
  CheckCircle,
} from '@phosphor-icons/react';
import { Banner, SearchField, Row, Top, Options, Note, Steps, Switch } from './UI';
import { useFood, say, speak } from './context';
import { stores, meals, discount, outside } from './model';
import { CareDialog, Contact } from './Menu';
export function Mine() {
  const ctx = useFood(),
    { s, d, go } = ctx;
  return (
    <>
      <Top>我的</Top>
      <Banner tag={stores[d.store][0]} sub={s.people[0].phone}>
        林女士
      </Banner>
      <section className="xf-card">
        <div className="spread">
          <h3 className="xf-heading">我的订单</h3>
          <button className="red" onClick={() => go('orders')}>
            全部订单 <CaretRight size={15} />
          </button>
        </div>
        <div className="shortcuts">
          {[Wallet, Clock, Star, ChatDots].map((Icon, i) => {
            const t = ['待支付', '进行中', '待评价', '售后'][i];
            return (
              <button key={t} onClick={() => go('orders', { filter: t })}>
                <Icon size={25} weight="duotone" />
                {t}
              </button>
            );
          })}
        </div>
      </section>
      <section className="xf-card">
        <Row label="助老补贴" icon={Gift} onClick={() => go('benefits')}>
          {s.people.filter((p) => p.stage === '已通过').length} 位已开通
        </Row>
        <Row label="家人管理" icon={Users} onClick={() => go('family')} />
        <Row label="收餐地址" icon={MapPin} onClick={() => go('addresses')} />
        <Row
          label="关怀模式"
          icon={Heart}
          onClick={() =>
            s.care ? go('care') : ctx.open(s.care ? '切回普通模式？' : '开启关怀模式', <CareDialog />, s.care)
          }
        >
          {s.care ? '已开启' : '未开启'}
        </Row>
      </section>
      <section className="xf-card">
        <Row label="消息与提醒" icon={Bell} onClick={() => go('messages')}>
          {!s.read && <em>有新消息</em>}
        </Row>
        <Row label="帮助与联系" icon={Headset} onClick={() => go('help')} />
        <Row label="隐私与授权" icon={ShieldCheck} onClick={() => go('privacy')} />
      </section>
    </>
  );
}
function fields(form, set, keys) {
  return keys.map(([k, label, hint]) => (
    <label className="xf-row" key={k}>
      <span>{label}</span>
      <input
        inputMode={k === 'phone' ? 'tel' : 'text'}
        value={form[k] || ''}
        maxLength={k === 'phone' ? 13 : 36}
        onChange={(e) => set({ ...form, [k]: e.target.value })}
        placeholder={hint || '请输入' + label}
      />
    </label>
  ));
}
function valid(form, original) {
  if (!form.name?.trim()) {
    say('请填写姓名');
    return false;
  }
  if (!/^1[3-9]\d{9}$/.test(form.phone) && (!original || original.phone !== form.phone)) {
    say('请填写 11 位手机号');
    return false;
  }
  return true;
}
export function Addresses() {
  const { s, d, view, id, params, save, go, open, edit, back } = useFood();
  const index = Number(id),
    original = s.addresses[index];
  const [form, set] = useState(original || { tag: '家' }),
    [q, search] = useState(''),
    [manage, toggle] = useState(false);
  if (view === 'address')
    return (
      <>
        <Top>{original ? '编辑' : '新增'}收餐地址</Top>
        <Banner tag="送餐到家" art="rider" sub="配送范围内可预约送餐">
          送到哪里？
        </Banner>
        <section className="xf-card">
          {fields(form, set, [
            ['name', '收餐人'],
            ['phone', '手机号码'],
            ['place', '小区 / 街道'],
            ['door', '楼幢门牌', '如 3 幢 201 室'],
          ])}
          <Options
            grid
            list={['家', '家人', '公司']}
            value={['家', '家人', '公司'].indexOf(form.tag)}
            change={(i) => set({ ...form, tag: ['家', '家人', '公司'][i] })}
          />
        </section>
        <Note>海安市社区配送演示，请使用示例信息。</Note>
        <footer>
          <button
            className="primary"
            onClick={() => {
              if (!valid(form, original)) return;
              if (!form.place?.trim() || !form.door?.trim()) return say('请填写小区和门牌地址');
              const i = original ? index : s.addresses.length;
              const addresses = s.addresses.slice();
              addresses[i] = { ...form, other: form.place.includes('滨河大厦') };
              save({ addresses, draft: { ...d, address: i } });
              back();
            }}
          >
            保存并使用
          </button>
        </footer>
      </>
    );
  function choose(i) {
    if (outside(d.store, s.addresses[i]))
      return open(
        '暂时送不到这里',
        <>
          <Banner art="rider" tag="超出配送范围">
            试试附近食堂
          </Banner>
          <p>该地址超出当前食堂的配送范围，可切换至邻里中心店。</p>
          <button
            className="primary"
            onClick={() => {
              edit({ store: 1, address: i });
              back();
            }}
          >
            切换至邻里中心店
          </button>
          <button
            className="xf-outline"
            onClick={() => {
              edit({ mode: 1 });
              back();
            }}
          >
            改为到店自提
          </button>
        </>,
        true,
      );
    edit({ address: i });
    if (params.pick) back();
    else say('已设为常用地址');
  }
  return (
    <>
      <Top right={<button onClick={() => toggle(!manage)}>{manage ? '完成' : '管理'}</button>}>
        选择收餐地址
      </Top>
      <SearchField placeholder="搜索小区或街道" value={q} change={search} />
      {!s.addresses.some((a) => a.place.includes(q.trim())) && (
        <Note>{q.trim() ? '没有找到匹配的收餐地址' : '请先新增收餐地址'}</Note>
      )}
      {s.addresses.map(
        (a, i) =>
          a.place.includes(q.trim()) && (
            <section className="xf-card xf-address" key={i}>
              <button
                className="full"
                aria-current={i === d.address ? 'true' : undefined}
                onClick={() => (manage ? go('address/' + i) : choose(i))}
              >
                <div className="spread">
                  <strong>
                    <em>{a.tag}</em> {a.place} {a.door}
                  </strong>
                  {i === d.address && <CheckCircle size={22} weight="fill" className="red" />}
                </div>
                <small>
                  {a.name} {a.phone}
                </small>
              </button>
              <hr />
              <div className="spread">
                <small>
                  {outside(d.store, a) ? '超出当前食堂配送范围' : i === d.address ? '常用地址' : '可配送'}
                </small>
                <button className="red" onClick={() => go('address/' + i)}>
                  编辑 <CaretRight size={15} />
                </button>
              </div>
            </section>
          ),
      )}
      <footer>
        <button className="primary" onClick={() => go('address')}>
          <Plus />
          新增收餐地址
        </button>
      </footer>
    </>
  );
}
export function Family() {
  const { s, d, save, go, back, id, open, close, view, edit } = useFood();
  const index = Number(id),
    p = s.people[index];
  const [form, set] = useState(p || { relation: '母亲', address: d.address, authorized: false }),
    [apply, toggle] = useState(false);
  const addr = s.addresses[form.address];
  if (view === 'member')
    return (
      <>
        <Top>{p ? '管理家人' : '添加家人'}</Top>
        <Banner tag="家庭用餐人" art="elder">
          填写家人信息
        </Banner>
        <section className="xf-card">
          {fields(form, set, [
            ['name', '姓名'],
            ['relation', '与我的关系'],
            ['phone', '联系电话'],
          ])}
          <Row
            label="收餐地址"
            onClick={() =>
              open(
                '选择地址',
                <Options
                  list={s.addresses.map((a) => a.place + ' ' + a.door)}
                  value={form.address}
                  change={(i) => {
                    set({ ...form, address: i });
                    close();
                  }}
                />,
              )
            }
          >
            {addr?.place} {addr?.door}
          </Row>
          <Switch
            label="已获得家人授权"
            checked={form.authorized}
            change={(authorized) => set({ ...form, authorized })}
          />
          <Switch label="保存后申请补贴" checked={apply} change={toggle} />
        </section>
        <Note warm>请先取得本人同意。体验时请勿填写真实个人信息。</Note>
        <footer>
          <button
            className="primary"
            onClick={() => {
              if (!valid(form, p)) return;
              if (!form.relation.trim() || !form.authorized) return say('请填写关系并确认授权');
              const people = s.people.slice(),
                n = p ? index : people.length;
              people[n] = form;
              save({ people });
              if (apply) go('verify/' + n, {}, true);
              else back();
            }}
          >
            保存{apply ? '并申请' : ''}
          </button>
        </footer>
      </>
    );
  return (
    <>
      <Top>家人管理</Top>
      <Banner art="elder" tag="家庭用餐人" sub="管理用餐人和助老补贴">
        为家人订餐
      </Banner>
      {s.people.map((a, i) => (
        <section className="xf-card" key={i}>
          <div className="spread">
            <strong>
              {a.name} <em>{a.relation}</em>
            </strong>
            {i > 0 && (
              <button className="red" onClick={() => go('member/' + i)}>
                管理 <CaretRight size={15} />
              </button>
            )}
          </div>
          <Row label="联系电话">{a.phone}</Row>
          <Row
            label="助老补贴"
            onClick={() => go((a.stage === '已通过' ? 'benefit/' : a.stage ? 'progress/' : 'verify/') + i)}
          >
            {a.stage || '查看资格'}
          </Row>
          {i > 0 && (
            <Row
              label={s.addresses[a.address]?.place}
              onClick={() => {
                if (!a.authorized) return say('请先确认家人授权');
                edit({ person: i, address: a.address });
                go('');
              }}
            >
              为她订餐
            </Row>
          )}
        </section>
      ))}
      <footer>
        <button className="primary" onClick={() => go('member')}>
          <Plus />
          添加家人
        </button>
      </footer>
    </>
  );
}
export function Subsidy() {
  const { s, view, save, edit, go, open, close, d, id } = useFood();
  const n = s.people[id] ? Number(id) : d.person,
    p = s.people[n];
  const [index, pick] = useState(n),
    [ok, toggle] = useState(false),
    [attached, attach] = useState(false),
    [age, level] = useState(0);
  function patch(data) {
    save({ people: s.people.map((v, i) => (n === i ? { ...v, ...data } : v)) });
  }
  const rules = [
    ['谁可以申请', '本社区符合条件的长者可本人申请，家人代办需取得授权。'],
    ['补贴如何计算', '示例政策中，60 周岁起每餐减 3 元，80 周岁起每餐减 5 元。'],
    ['哪些费用可减免', '仅抵扣餐品费用，打包费和配送费不参与。每人每餐次限用一次。'],
    ['取消订单怎么办', '退款完成后，本餐次优惠同步退回。'],
  ];
  if (view === 'rules')
    return (
      <>
        <Top>补贴规则</Top>
        <Banner art="elder" tag="助老服务 · 演示规则">
          使用说明
        </Banner>
        <section className="xf-card xf-rules">
          {rules.map(([a, b]) => (
            <div key={a}>
              <strong>{a}</strong>
              <p>{b}</p>
            </div>
          ))}
        </section>
        <Note warm>仅为功能演示，实际资格与金额以当地政策为准。</Note>
        <footer>
          <button className="primary" onClick={() => go('benefits', {}, true)}>
            我知道了
          </button>
        </footer>
      </>
    );
  if (view === 'apply')
    return (
      <>
        <Top>申请助老补贴</Top>
        <Steps steps={['选择用餐人', '核对资料', '提交申请']} index={0} />
        <Banner art="elder" tag="为谁申请">
          选择用餐人
        </Banner>
        <Options list={s.people.map((a) => a.name + ' · ' + a.relation)} value={index} change={pick} />
        <button className="plain" onClick={() => go('member')}>
          ＋ 添加家人
        </button>
        <Note>为家人代办时，需要本人同意并提供授权。</Note>
        <footer>
          <button
            className="primary"
            onClick={() => go((s.people[index].stage ? 'progress/' : 'verify/') + index)}
          >
            下一步，核对资料
          </button>
        </footer>
      </>
    );
  if (view === 'verify')
    return (
      <>
        <Top>核对申请资料</Top>
        <Steps steps={['选择用餐人', '核对资料', '提交申请']} index={1} />
        <section className="xf-card">
          <h3>用餐人信息</h3>
          <Row label="姓名">{p.name}</Row>
          <Row label="证件号码">3206 **** **** 1028</Row>
          <Row label="所属社区">幸福社区</Row>
          <Row label="与我的关系">{p.relation}</Row>
          <Options grid list={['60 – 79 周岁', '80 周岁及以上']} value={age} change={level} />
        </section>
        {n > 0 && (
          <section className="xf-card">
            <h3>代办授权材料</h3>
            <button className="xf-outline" onClick={() => attach(!attached)}>
              {attached ? '已附示例授权书 · 移除' : '添加示例授权书'}
            </button>
          </section>
        )}
        <Switch label="已获得本人同意并授权核验" checked={ok} change={toggle} />
        <Note>只使用模拟证件与材料，不上传真实信息。</Note>
        <footer>
          <button
            className="primary"
            onClick={() => {
              if (!ok) return say('请先确认授权');
              open(
                '确认提交申请？',
                <>
                  <Row label="用餐人">{p.name}</Row>
                  <Row label="所在社区">幸福社区</Row>
                  <button
                    className="primary"
                    onClick={() => {
                      patch({
                        stage: '审核中',
                        authorized: true,
                        benefit: age ? 5 : 3,
                        attached: n === 0 || attached,
                      });
                      go('progress/' + n, {}, true);
                    }}
                  >
                    确认提交
                  </button>
                  <button className="xf-outline" onClick={close}>
                    返回修改
                  </button>
                </>,
                true,
              );
            }}
          >
            确认并提交申请
          </button>
        </footer>
      </>
    );
  if (view === 'progress' && p.stage) {
    const passed = p.stage === '已通过',
      fix = p.stage === '待补充材料';
    return (
      <>
        <Top>申请进度</Top>
        <Banner art="elder" tag="助老补贴 · 模拟审核">
          {p.stage}
        </Banner>
        <Steps steps={['已提交', '社区审核', '审核通过']} index={passed ? 2 : 1} />
        <section className="xf-card">
          <Row label="申请人">{p.name}</Row>
          <Row label="所属社区">幸福社区</Row>
          <Row label="申请类型">{p.benefit === 5 ? '高龄优惠' : '长者补贴'}</Row>
        </section>
        <Note>
          {passed
            ? '每餐可减 ¥' + p.benefit
            : fix
              ? '请补充家人代办授权书后重新提交。'
              : '资料已提交。刷新进度以查看模拟审核结果。'}
        </Note>
        <footer>
          <button className="xf-outline" onClick={() => go('')}>
            返回首页
          </button>
          <button
            className="primary"
            onClick={() =>
              passed
                ? go('benefit/' + n)
                : fix
                  ? go('verify/' + n)
                  : patch({ stage: p.attached ? '已通过' : '待补充材料' })
            }
          >
            {passed ? '查看补贴' : fix ? '补充材料并提交' : '刷新进度'}
          </button>
        </footer>
      </>
    );
  }
  if (view === 'benefit') {
    const records = s.orders.filter((a) => a.person === n && a.discount && a.status !== '待支付');
    return (
      <>
        <Top right={<button onClick={() => go('rules')}>规则</button>}>我的补贴</Top>
        <Banner
          art="elder"
          tag={p.name + ' · ' + (p.stage || '未申请')}
          sub={p.stage === '已通过' ? '每餐可减 ' + p.benefit + ' 元' : ''}
        >
          {p.benefit === 5 ? '高龄优惠' : '助老补贴'}
        </Banner>
        <Options
          list={s.people.map((a) => a.name)}
          grid
          value={n}
          change={(i) => go('benefit/' + i, {}, true)}
        />
        <section className="xf-card">
          <h3>今日可用</h3>
          {meals.map((t, i) => {
            const available = discount(s, { person: n, day: 0, meal: i });
            return (
              <Row label={t} key={t}>
                <b className={available ? 'green' : 'muted'}>{available ? '可使用' : '不可用'}</b>
              </Row>
            );
          })}
        </section>
        <section className="xf-card">
          <h3>补贴明细</h3>
          {records.map((a) => (
            <Row
              key={a.id}
              label={stores[a.store][0] + ' · ' + meals[a.meal]}
              onClick={() => go('order/' + a.id)}
            >
              {a.status === '已退款' ? '退回' : '抵扣'} ¥{a.discount}
            </Row>
          ))}
          {!records.length && <small>暂无抵扣记录</small>}
        </section>
        {s.care && (
          <button
            className="xf-outline"
            onClick={() =>
              speak(p.name + '，' + (p.stage || '未申请') + '，每餐可减' + (p.benefit || 0) + '元', s.speed)
            }
          >
            <SpeakerHigh />
            朗读补贴说明
          </button>
        )}
        <footer>
          <button className="xf-outline" onClick={() => go('family')}>
            管理用餐人
          </button>
          <button
            className="primary"
            onClick={() => {
              if (p.stage !== '已通过') go((p.stage ? 'progress/' : 'verify/') + n);
              else {
                edit({ person: n, address: p.address ?? d.address });
                go('');
              }
            }}
          >
            {p.stage === '已通过' ? '去点餐' : p.stage ? '申请进度' : '申请补贴'}
          </button>
        </footer>
      </>
    );
  }
  return (
    <>
      <Top
        right={
          <button className="red" onClick={() => go('rules')}>
            使用规则
          </button>
        }
      >
        助老补贴
      </Top>
      <Banner tag="幸福社区 · 敬老服务" art="elder" sub="暖心用餐，家人也能代办">
        助老补贴
      </Banner>
      <h3 className="xf-heading">可享优惠</h3>
      <div className="line xf-benefits">
        {['长者补贴', '高龄优惠'].map((a, i) => (
          <section key={a} className="xf-card">
            <strong>{a}</strong>
            <div>
              ¥<b>{i ? 5 : 3}</b> / 餐
            </div>
            <small>{i ? 80 : 60} 周岁及以上</small>
          </section>
        ))}
      </div>
      <section className="xf-card">
        <h3>如何使用</h3>
        <ol className="xf-guide">
          {['提交申请', '查看审核结果', '下单时自动抵扣'].map((a, i) => (
            <li key={a}>
              <b>{a}</b>
              <small>{['选择本人或家人', '核对模拟资料', '结算时选择用餐人'][i]}</small>
            </li>
          ))}
        </ol>
      </section>
      <Note warm>演示规则与金额不代表真实政策。</Note>
      <footer>
        <button className="xf-outline" onClick={() => go('benefit/' + d.person)}>
          我的补贴
        </button>
        <button className="primary" onClick={() => go('apply')}>
          申请助老补贴
        </button>
      </footer>
    </>
  );
}
export function Settings() {
  const ctx = useFood(),
    { view, s, d, save, go, info, back } = ctx;
  const [alerts, set] = useState(s.alerts);
  if (view === 'care')
    return (
      <>
        <Top>关怀设置</Top>
        <Banner tag="显示与声音" sub="可随时更改">
          按习惯调整
        </Banner>
        <div className="care-font">
          <h3 className="xf-heading">文字大小</h3>
          <Options
            grid
            list={['大字', '特大字']}
            value={Number(s.large)}
            change={(v) => save({ large: !!v })}
          />
        </div>
        <section className="xf-card">
          <Switch label="语音朗读" checked={s.audio} change={(audio) => save({ audio })} />
          <Row label="朗读速度" onClick={() => save({ speed: s.speed === '慢速' ? '正常' : '慢速' })}>
            {s.speed}
          </Row>
          <Switch label="增强对比度" checked={s.contrast} change={(contrast) => save({ contrast })} />
        </section>
        {s.audio && (
          <button className="xf-outline" onClick={() => speak('欢迎使用幸福食堂，今天想吃点什么？', s.speed)}>
            <SpeakerHigh size={22} />
            试听朗读
          </button>
        )}
        <button
          className="xf-outline"
          onClick={() => ctx.open(s.care ? '切回普通模式？' : '开启关怀模式', <CareDialog />, s.care)}
        >
          切换回普通模式
        </button>
        <footer>
          <button className="primary" onClick={back}>
            保存设置
          </button>
        </footer>
      </>
    );
  if (view === 'alerts')
    return (
      <>
        <Top>提醒设置</Top>
        <Banner art="rider" tag="服务通知">
          及时提醒
        </Banner>
        <section className="xf-card">
          {['接单与备餐', '叫号与取餐', '配送与送达', '补贴审核与退回', '退款与售后', '语音播报提醒'].map(
            (t, i) => (
              <Switch
                key={t}
                label={t}
                checked={alerts[i]}
                change={(v) => set(alerts.map((x, j) => (i === j ? v : x)))}
              />
            ),
          )}
        </section>
        <Note>提醒只在本机应用内展示。</Note>
        <footer>
          <button
            className="primary"
            onClick={() => {
              save({ alerts });
              back();
            }}
          >
            保存设置
          </button>
        </footer>
      </>
    );
  if (view === 'messages')
    return (
      <>
        <Top
          right={
            <button
              className="red"
              onClick={() => {
                save({ read: true });
                say('已全部标为已读');
              }}
            >
              全部已读
            </button>
          }
        >
          消息与提醒
        </Top>
        <Row label="提醒设置" onClick={() => go('alerts')} />
        {s.orders
          .filter(
            (a) =>
              s.alerts[
                ['退款中', '已退款', '售后中', '已解决'].includes(a.status)
                  ? 4
                  : a.mode === 2
                    ? 2
                    : a.status.startsWith('待取')
                      ? 1
                      : 0
              ] && a.remind !== false,
          )
          .map((a) => (
            <button key={a.id} className="xf-card full xf-message" onClick={() => go('order/' + a.id)}>
              <strong className="line">
                {['待支付', '退款中', '已退款'].includes(a.status) ? (
                  <Wallet />
                ) : a.mode === 2 ? (
                  <Scooter />
                ) : (
                  <BowlFood />
                )}
                订单{a.status}
              </strong>
              <p>
                {stores[a.store][0]} · {a.code}
              </p>
              <span className="spread">
                查看订单详情 <CaretRight size={15} />
              </span>
            </button>
          ))}
        {s.alerts[3] &&
          s.people.map(
            (p, i) =>
              p.stage && (
                <button key={i} className="xf-card full xf-message" onClick={() => go('progress/' + i)}>
                  <strong className="line">
                    <Gift /> {p.name} · 助老补贴{p.stage}
                  </strong>
                  <span className="spread">
                    查看补贴进度 <CaretRight size={15} />
                  </span>
                </button>
              ),
          )}
      </>
    );
  if (view === 'privacy')
    return (
      <>
        <Top>隐私与授权</Top>
        <Banner tag="个人信息安全" art="elder">
          授权管理
        </Banner>
        <section className="xf-card">
          {['位置权限', '相机与相册', '服务通知'].map((t, i) => (
            <Switch
              label={t}
              key={t}
              checked={s.privacy[i]}
              change={(v) => save({ privacy: s.privacy.map((a, j) => (i === j ? v : a)) })}
            />
          ))}
        </section>
        <section className="xf-card">
          <h3>个人信息使用</h3>
          <Row label="助老补贴授权" onClick={() => go('benefit')}>
            查看
          </Row>
          <Row label="家人代订餐授权" onClick={() => go('family')}>
            {s.people.length - 1} 人
          </Row>
          <Row
            label="隐私说明"
            onClick={() => info('隐私说明', '示例订单和设置仅保存于本机浏览器。请勿输入真实身份或家庭资料。')}
          />
        </section>
        <Note>开关仅模拟授权状态，不修改系统权限。</Note>
        <footer>
          <button className="primary" onClick={back}>
            完成
          </button>
        </footer>
      </>
    );
  return (
    <>
      <Top>帮助与联系</Top>
      <Banner art="store" tag="幸福食堂" sub="07:00 – 19:00">
        {stores[d.store][0]}
      </Banner>
      <section className="xf-card">
        <p>{stores[d.store][1]}</p>
        <button className="xf-outline" onClick={() => go('store')}>
          查看附近食堂
        </button>
      </section>
      <section className="xf-card">
        <h3>常见问题</h3>
        {[
          ['堂食和自提有何区别？', '堂食凭号在店内用餐，自提请到打包窗口领取。'],
          ['怎么给家人订餐？', '在家人管理中添加用餐人，结算时核对地址与用餐人。'],
          ['补贴怎么抵扣？', '审核通过后，结算时选择用餐人即可按餐次抵扣。'],
          ['如何申请退款？', '在食堂开始制作前打开订单，选择取消订单。'],
          ['少送了菜怎么办？', '在已完成订单中申请售后。'],
        ].map(([a, b]) => (
          <Row key={a} label={a} onClick={() => info(a, b)} />
        ))}
      </section>
      <footer>
        <button className="primary" onClick={() => ctx.open('电话订餐', <Contact store={d.store} />)}>
          电话订餐
        </button>
      </footer>
    </>
  );
}
