import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowsLeftRight, Gear, Headset, Chats, CheckCircle, CaretRight, Plus } from '@phosphor-icons/react';
import { estates, houseFields } from './state';
import { art, background, useCommunity, toast, mask, phonePattern } from './model';
import { Header, Estate, Row, Grid, Inbox, Prompt, Tabs, Empty, EstateList } from './Shared';

export function Me() {
  const { unread, state, room, estate, go, open, chooseEstate } = useCommunity();
  const count = unread.length;
  return (
    <>
      <div className="y-person">
        <div className="y-inline">
          <Inbox />
          <button
            aria-label="设置"
            onClick={() =>
              open(
                '设置',
                <>
                  <p>智慧社区 · 本机演示</p>
                  <p>操作记录仅保存在当前浏览器，请勿填写真实个人信息。</p>
                  <button className="y-outline" onClick={() => go('switch')}>
                    切换小区
                  </button>
                </>
              )
            }
          >
            <Gear size={23} />
          </button>
        </div>
        <div className="y-inline">
          <img className="y-avatar" src={art('lin')} alt="" />
          <div>
            <h2>
              {state.name} <em>已认证</em>
            </h2>
            {state.phone}
          </div>
        </div>
      </div>
      <section className="y-card">
        <Row
          icon="house"
          label={
            <>
              <h3>{estate}</h3>
              <small>{room}</small>
            </>
          }
        >
          <button className="y-chip" aria-haspopup="dialog" onClick={chooseEstate}>
            切换小区 <ArrowsLeftRight />
          </button>
        </Row>
      </section>
      <section className="y-card">
        <Grid
          items={['bills', 'repair', 'progress', 'publish']}
          names={['我的账单', '我的报修', '我的报名', '我的发布']}
          onChoose={(_, i) => go(['bills', 'repairs', 'registrations', 'mine'][i])}
        />
      </section>
      <section className="y-card">
        {['我的房屋', '家庭成员', '车辆管理', '访客记录'].map((v, i) => (
          <Row
            key={v}
            icon={['house', 'circle', 'cars', 'invite'][i]}
            label={v}
            onClick={() => go(['house', 'family', 'cars', 'visits'][i])}
          />
        ))}
      </section>
      <section className="y-card">
        <Row icon={<Chats />} label="消息中心" onClick={() => go('messages')}>
          {count > 0 && <i>{count}</i>}
        </Row>
        <Row icon="feedback" label="投诉建议" onClick={() => go('feedback')} />
        <Row icon={<Headset />} label="联系客服" onClick={() => go('contact')} />
      </section>
    </>
  );
}

export function HouseForm() {
  const { state, save, estate, go, open, close } = useCommunity();
  const [query] = useSearchParams();
  const [name, setName] = useState(estates.find((x) => x === query.get('estate')) || estate);
  const { building, room, role: savedRole } = houseFields(state, name);
  const [role, setRole] = useState(savedRole);
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState(null);
  function chooseEstate(next) {
    if (next !== name) {
      setName(next);
      setRole(houseFields(state, next).role);
    }
    close();
  }
  function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if (!fields.name.trim() || !fields.building.trim() || !fields.room.trim()) return toast('请填写完整信息');
    if (!sent || fields.code !== '123456') return toast('请获取并输入正确的演示验证码');
    setForm({ name: fields.name, phone: mask(fields.phone), room: fields.building.trim() + fields.room + '室' });
    setStep(1);
  }
  function approve() {
    const homes = { ...state.homes, [name]: form.room };
    const roles = { ...state.roles, [name]: role };
    if (save({}, { homes, roles, estate: name, name: form.name, phone: form.phone })) setStep(2);
  }
  return (
    <div className="y-house">
      <Header title="房屋认证" scene="securitySky" />
      <div className="y-card y-steps">
        {['填写信息', '物业审核', '认证完成'].map((s, i) => (
          <span className={step >= i ? 'active' : ''} aria-current={step === i ? 'step' : undefined} key={i}>
            <b>{i + 1}</b>
            {s}
          </span>
        ))}
      </div>
      {step === 0 ? (
        <form onSubmit={submit}>
          <section className="y-card y-unit">
            <h3>
              <img src={art('homeTitle')} alt="" />
              房屋信息
            </h3>
            <Row icon="estateIcon" label="小区名称">
              <button type="button" className="y-choice" aria-haspopup="dialog" aria-label={'小区名称，' + name}
                onClick={() => open('选择小区', <EstateList names={estates} value={name} onChange={chooseEstate} />)}>
                {name}<CaretRight />
              </button>
            </Row>
            <Row icon="unitIcon" label="楼栋单元">
              <label>
                <input
                  key={name}
                  name="building"
                  aria-label="楼栋单元"
                  required
                  defaultValue={building}
                  placeholder="如 3栋1单元"
                  maxLength={12}
                />
              </label>
            </Row>
            <Row icon="roomIcon" label="房号">
              <label>
                <input
                  key={name}
                  aria-label="房号"
                  name="room"
                  required
                  defaultValue={room}
                  placeholder="如 802"
                  inputMode="numeric"
                  pattern="[0-9]{1,6}"
                />
                <span>室</span>
              </label>
            </Row>
          </section>
          <section className="y-card y-identity">
            <h3>
              <img src={art('identityTitle')} alt="" />
              身份信息
            </h3>
            <Row icon="roleIcon" label="住户身份">
              <Tabs items={['业主', '家属', '租户']} value={role} onChange={setRole} mode="soft" />
            </Row>
            <Row icon="residentIcon" label="真实姓名">
              <input required name="name" aria-label="真实姓名" defaultValue={state.name} maxLength={12} />
            </Row>
            <Row icon="mobileIcon" label="手机号">
              <input
                name="phone"
                aria-label="手机号"
                type="tel"
                defaultValue={state.phone}
                required
                pattern={phonePattern}
              />
            </Row>
            <Row icon="verifyIcon" label="短信验证码">
              <div className="y-inline">
                <input
                  name="code"
                  aria-label="短信验证码"
                  required
                  placeholder="输入验证码"
                  inputMode="numeric"
                  maxLength={6}
                />
                <button className="y-chip" type="button" onClick={() => setSent(true)}>
                  获取验证码
                </button>
              </div>
            </Row>
            {sent && <small role="status">演示验证码 123456，未发送真实短信</small>}
          </section>
          <p className="y-agreement">
            <label>
              <input type="checkbox" required /> 已阅读并同意
            </label>
            <button
              type="button"
              className="y-link"
              onClick={() => open('住户认证协议', '认证仅限本机演示，使用模拟信息即可。请勿提交真实个人资料。')}
            >
              《住户认证协议》
            </button>
          </p>
          <button className="y-primary">提交认证</button>
        </form>
      ) : (
        <section className="y-card">
          <h3>
            {name} · {form.room}
          </h3>
          <p>
            {form.name} · {role} · {form.phone}
          </p>
          {step === 1 ? (
            <button className="y-primary" onClick={approve}>
              模拟审核通过
            </button>
          ) : (
            <button className="y-primary" onClick={() => go('', true)}>
              进入小区
            </button>
          )}
        </section>
      )}
    </div>
  );
}
export function Family() {
  const { data, state, estate, room, save, open, close } = useCommunity();
  const { members } = data;
  function change(m, patch) {
    if (save({ members: members.map((v) => (v === m ? { ...m, ...patch } : v)) })) close();
  }
  function permissions(key, label) {
    open(
      label,
      members.length ? (
        members.map((m) => (
          <Row key={m.phone} label={m.name}>
            <input
              type="checkbox"
              className="y-switch"
              disabled={!m.active}
              defaultChecked={m[key]}
              onChange={(e) => change(m, { [key]: e.target.checked })}
            />
          </Row>
        ))
      ) : (
        <Empty>请先邀请家人</Empty>
      )
    );
  }
  function invite() {
    open(
      '邀请家人',
      <Prompt
        submit="邀请"
        fields={[
          ['name', '姓名'],
          ['phone', '手机号', { type: 'tel', pattern: '1[0-9]{10}', maxLength: 11 }],
        ]}
        onSave={({ name, phone }) => {
          const masked = mask(phone);
          if (state.phone === masked || members.some((x) => x.phone === masked)) {
            toast('该成员已存在');
            return false;
          }
          return save({ members: [...members, { name, phone: masked, avatar: 'zhou' }] });
        }}
      />
    );
  }
  return (
    <>
      <Header title="家庭成员" mode="tall" scene="familySky">
        <Estate />
        <p>{room}</p>
      </Header>
      <section className="y-card">
        <h3>家庭成员（{members.length + 1}人）</h3>
        <Row
          icon="lin"
          label={
            <>
              <b>{state.name}</b> <em>本人</em> <em>{state.roles[estate] || '业主'}</em>
              <small>{state.phone}</small>
            </>
          }
        >
          <em>已认证</em>
        </Row>
        {members.map((m) => (
          <Row
            key={m.phone}
            icon={m.avatar}
            label={
              <>
                <b>{m.name}</b> <em>家属</em>
                <small>{m.phone}</small>
              </>
            }
            onClick={() =>
              open(
                m.name,
                <>
                  <p>
                    {m.phone} · {m.active ? '已认证' : '待接受'}
                  </p>
                  {!m.active && (
                    <button className="y-primary" onClick={() => change(m, { active: true, access: true })}>
                      模拟接受邀请
                    </button>
                  )}
                  <button
                    className="y-note"
                    onClick={() => {
                      if (save({ members: members.filter((x) => x !== m) })) close();
                    }}
                  >
                    {m.active ? '移除成员' : '撤回邀请'}
                  </button>
                </>
              )
            }
          >
            <em>{m.active ? '已认证' : '待接受'}</em>
          </Row>
        ))}
      </section>
      <section className="y-card">
        <h3>家庭权限</h3>
        <Row icon="gate" label="门禁权限" onClick={() => permissions('access', '门禁权限')} />
        <Row icon="bills" label="账单代缴" onClick={() => permissions('pay', '账单代缴')} />
      </section>
      <button className="y-primary" onClick={invite}>
        <Plus weight="bold" />邀请家人
      </button>
    </>
  );
}

export function Messages() {
  const { data, save, go, estate, room, unread } = useCommunity();
  const [filter, setFilter] = useState(-1);
  const repair = data.repairs[0];
  const items = [
    [
      repair?.status === '已提交报修' ? '已提交报修' : '报修' + repair?.status,
      repair?.title + '，点击查看当前进度。',
      'repair',
      'faucet',
      repair?.id === '1' ? '10:30' : repair?.created,
      0,
      'progress/' + repair?.id,
      '查看进度',
    ],
    [
      data.paid ? '物业缴费成功' : '物业缴费提醒',
      data.paid ? '12月物业费已缴清。' : '12月物业费268.00元，请于31日前缴纳。',
      'bills',
      'billArt',
      '09:00',
      0,
      'bill',
      '查看账单',
    ],
    ['周末邻里市集开放报名', '12月19日，中央草坪见。', 'shops', 'tent', '昨天', 1, 'event/0', '活动详情'],
    ['房屋认证通过', estate + room + '。', 'house', 'block', '12月10日', 2, 'house', '查看认证'],
  ];
  return (
    <>
      <Header
        title="消息中心"
        mode="y-inbox-header"
        scene="sky"
        action={
          <button
            disabled={!unread.length}
            onClick={() => {
              if (save({ read: [0, 1] })) toast('已全部标为已读');
            }}
          >
            <CheckCircle weight={unread.length ? 'regular' : 'fill'} />
            全部已读
          </button>
        }
      />
      <section className="y-card y-inbox-types" aria-label="消息分类">
        <Grid
          columns={3}
          items={['notices', 'feedback', 'services']}
          names={['物业通知', '互动消息', '系统消息']}
          selected={['notices', 'feedback', 'services'][filter] || ''}
          onChoose={(_, i) => setFilter(filter === i ? -1 : i)}
        />
      </section>
      {items.map(
        ([title, desc, icon, image, time, type, path, action], i) =>
          (i !== 0 || repair) &&
          (filter < 0 || type === filter) && (
            <button
              key={title}
              className="y-card y-message"
              style={background(image)}
              onClick={() => {
                if (unread.includes(i)) save({ read: [...data.read, i] });
                go(path);
              }}
            >
              <span className="y-message-icon">
                <img src={art(icon)} alt="" />
                {unread.includes(i) && <span role="img" aria-label="未读" />}
              </span>
              <div>
                <div className="y-between">
                  <b>{title}</b>
                  <small>{time}</small>
                </div>
                <p>{desc}</p>
                <span className="y-message-link">{action}<CaretRight weight="bold" /></span>
              </div>
            </button>
          )
      )}
    </>
  );
}
