import { useLayoutEffect, useRef, useState } from 'react';
import P from 'prop-types';
import {
  ClipboardText,
  CalendarCheck,
  Storefront,
  Users,
  FileText,
  Bell,
  CaretDown,
  CaretRight,
  Camera,
  CalendarBlank,
  CreditCard,
  WechatLogo,
} from '@phosphor-icons/react';
import { useDance, notify } from './context';
import {
  venue,
  coaches,
  title,
  today,
  md,
  status,
  settings,
  active,
  pad,
  cardIssue,
  cardScope,
  expiry,
} from './model';
import { Pass, Plans } from './Pass';
import { Actions, Avatar, Row, Tabs, Heading, Sheet, Picker, CourseTime, Summary, Toggle } from './Shared';

const services = [
  ['orders', '我的订单', ClipboardText],
  ['history', '签到记录', CalendarCheck],
  ['rent', '租赁预约', Storefront],
  ['children', '孩子资料', Users],
  ['rules', '协议与须知', FileText],
  ['messages', '消息通知', Bell],
];
export function Me() {
  const { data, go } = useDance();
  const card = data.cards.find((c) => !cardIssue(data, c));
  const next = data.records
    .filter((r) => ['group', 'private'].includes(r.kind) && active(r) && r.status !== '待支付')
    .sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour)
    .slice(0, 2);
  return (
    <>
      <button className="ad-user ad-between" onClick={() => go('profile')}>
        <Avatar src={data.avatar} name={data.name} />
        <h3>{data.name}</h3>
        <span className="ad-inline">
          个人资料
          <CaretRight />
        </span>
      </button>
      <button className="ad-full" onClick={() => go('cards')}>
        {card ? (
          <Pass card={card} all />
        ) : (
          <span className="ad-inline">
            全部会员卡 <CaretRight />
          </span>
        )}
      </button>
      <Heading title="近期预约" action="查看全部" onClick={() => go('bookings')} />
      {next.map((r) => (
        <button className="ad-class" key={r.id} onClick={() => go('record/' + r.id)}>
          <CourseTime item={r} dated />
          <div>
            <b>{title(r)}</b>
            <p>{coaches[r.coach].name} · 60分钟</p>
          </div>
          <span className="ad-badge" data-active={active(r)}>{status(r)}</span>
        </button>
      ))}
      {!next.length && <p className="ad-empty">近期暂无预约</p>}
      <Heading title="我的服务" />
      <div className="ad-services">
        {services.map(([path, text, Icon]) => (
          <button key={path} onClick={() => go(path)}>
            <Icon />
            {text}
          </button>
        ))}
      </div>
    </>
  );
}

function Photo({ src, name, set }) {
  async function upload(file) {
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 220;
      const size = Math.min(bitmap.width, bitmap.height);
      canvas
        .getContext('2d')
        .drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 220, 220);
      bitmap.close();
      set(canvas.toDataURL('image/jpeg', 0.87));
    } catch {
      notify('请选择有效图片');
    }
  }
  return (
    <label className="ad-photo">
      <Avatar src={src} name={name} />
      <Camera weight="fill" />
      <input
        type="file"
        hidden
        accept="image/*"
        aria-label="上传头像"
        onChange={(e) => upload(e.target.files[0])}
      />
    </label>
  );
}
Photo.propTypes = { src: P.string, name: P.string, set: P.func };

function Birthday({ value, set, close }) {
  const [year, y] = useState(Number(value.slice(0, 4)) || 2018);
  const [month, m] = useState(Number(value.slice(5, 7)) || 1);
  const [day, d] = useState(Number(value.slice(8)) || 1);
  const max = new Date(year, month, 0).getDate();
  const result = year + '-' + pad(month) + '-' + pad(Math.min(day, max));
  const columns = useRef(null);
  useLayoutEffect(() => {
    // The picker has no measurable height until Sheet opens its dialog.
    for (const column of columns.current.children) {
      const selected = column.querySelector('[aria-pressed="true"]');
      if (selected) column.scrollTop = selected.offsetTop - (column.clientHeight - selected.offsetHeight) / 2;
    }
  }, [result]);
  return (
    <Sheet title="出生日期" close={close}>
      <div className="ad-birth" ref={columns}>
        {[
          [year, y, 127, 1900, '年'],
          [month, m, 12, 1, '月'],
          [Math.min(day, max), d, max, 1, '日'],
        ].map(([v, select, count, base, unit]) => (
          <div key={unit} onFocus={(e) => e.target.scrollIntoView({ block: 'nearest' })}>
            {Array.from({ length: count }, (_, i) => (
              <button key={i} aria-pressed={base + i === v} onClick={() => select(base + i)}>
                {base + i}
                {unit}
              </button>
            ))}
          </div>
        ))}
      </div>
      <Actions>
        <button
          disabled={result > today}
          onClick={() => {
            set(result);
            close();
          }}
        >
          确定
        </button>
      </Actions>
    </Sheet>
  );
}
Birthday.propTypes = { value: P.string, set: P.func, close: P.func };
export function Profile() {
  const { data, go, save, page, id, back } = useDance(),
    kid = page === 'child';
  const original = kid ? data.kids[id] || { name: '', birth: '', gender: '女', relation: '' } : data;
  const [avatar, photo] = useState(original.avatar);
  const [name, edit] = useState(original.name);
  const [birth, born] = useState(original.birth);
  const [gender, sex] = useState(original.gender);
  const [relation, relate] = useState(original.relation);
  const [sheet, open] = useState('');
  const close = () => open('');
  const relations = ['父亲', '母亲', '其他监护人'];
  function submit() {
    if (!name.trim() || !birth || (kid && !relation)) return notify('请填写完整资料');
    const info = { name: name.trim(), avatar, gender, birth };
    if (kid) {
      const kids = [...data.kids];
      kids[id ?? kids.length] = { ...info, relation };
      if (!save({ kids })) return;
    } else if (!save(info)) return;
    notify('已保存');
    back();
  }
  return (
    <>
      <div className={kid ? 'ad-center' : 'ad-row'}>
        {!kid && <b>头像</b>}
        <Photo src={avatar} name={name} set={photo} />
      </div>
      <Row label={kid ? '孩子姓名' : '昵称'}>
        <input
          aria-label="姓名"
          placeholder="请输入姓名"
          value={name}
          maxLength={12}
          onChange={(e) => edit(e.target.value)}
        />
      </Row>
      <Row label="性别">
        <div className="ad-inline">
          {['男', '女'].map((v) => (
            <button className="ad-gender" aria-pressed={gender === v} key={v} onClick={() => sex(v)}>
              {v}
            </button>
          ))}
        </div>
      </Row>
      <Row label={kid ? '出生日期' : '生日'} onClick={() => open('生日')}>
        {birth.replaceAll('-', '.') || '请选择'}
      </Row>
      {kid ? (
        <>
          <Row label="与孩子关系" onClick={() => open('关系')}>
            {relation || '请选择'}
          </Row>
          <Row label="监护人手机号">{data.phone}</Row>
        </>
      ) : (
        <Row label="手机号" onClick={() => go('phone')}>
          {data.phone} <span className="ad-red">更换</span>
        </Row>
      )}
      <p className="ad-hint">资料仅保存在本机，请使用虚构信息。</p>
      <Actions>
        <button onClick={submit}>{kid ? '保存' : '保存修改'}</button>
      </Actions>
      {sheet === '生日' && <Birthday value={birth} set={born} close={close} />}
      {sheet === '关系' && (
        <Picker
          name="与孩子关系"
          items={relations}
          value={Math.max(0, relations.indexOf(relation))}
          select={(i) => relate(relations[i])}
          close={close}
        />
      )}
    </>
  );
}
export function Children() {
  const { data, go } = useDance();
  return (
    <>
      <p className="ad-copy">添加孩子后，预约时可选择上课人</p>
      {data.kids.map((k, i) => (
        <Row
          key={i}
          label={
            <span className="ad-inline">
              <Avatar src={k.avatar} name={k.name} />
              <span>
                {k.name}
                <br />
                <small>
                  {2026 - Number(k.birth.slice(0, 4)) - Number(k.birth.slice(5) > today.slice(5))}岁 · {k.gender}
                </small>
              </span>
            </span>
          }
          onClick={() => go('child/' + i)}
        >
          编辑
        </Row>
      ))}
      <Actions>
        <button className="ad-outline" onClick={() => go('child')}>
          ＋ 添加孩子
        </button>
      </Actions>
    </>
  );
}
export function PhoneForm() {
  const { data, save, back } = useDance();
  const [number, edit] = useState('');
  const [sent, send] = useState('');
  const [code, verify] = useState('');
  return (
    <>
      <h3>当前手机号</h3>
      <h2>{data.phone}</h2>
      <h3>新手机号</h3>
      <input
        type="tel"
        inputMode="numeric"
        placeholder="请输入模拟手机号"
        maxLength={11}
        value={number}
        onChange={(e) => edit(e.target.value)}
      />
      <h3>短信验证码</h3>
      <div className="ad-inline">
        <input
          inputMode="numeric"
          placeholder="请输入验证码"
          maxLength={6}
          value={code}
          onChange={(e) => verify(e.target.value)}
        />
        <button
          className="ad-btn ad-outline"
          onClick={() => (/^1[3-9]\d{9}$/.test(number) ? send(number) : notify('请输入正确的手机号'))}
        >
          获取验证码
        </button>
      </div>
      <p className="ad-hint">
        {sent && sent === number ? '模拟验证码 062106' : '仅模拟验证，不发送短信。请勿填写真实手机号。'}
      </p>
      <Actions>
        <button
          onClick={() => {
            if (!sent || sent !== number || code !== '062106') return notify('请获取并填写正确验证码');
            if (save({ phone: number.slice(0, 3) + '****' + number.slice(-4) })) back();
          }}
        >
          确认更换
        </button>
      </Actions>
    </>
  );
}

export function Card() {
  const { page, id, go, data } = useDance();
  const [tab, set] = useState(0);
  if (page === 'cards') {
    const inactive = data.cards.filter((c) => ['已过期', '次数不足'].includes(cardIssue(data, c)));
    const current = data.cards.filter((c) => !inactive.includes(c));
    const list = tab === 0 ? current : inactive;
    return (
      <>
        <Tabs
          list={['使用中 ' + current.length, '已失效 ' + inactive.length, '卡种介绍']}
          mode="ad-under"
          value={tab}
          set={set}
        />
        {tab === 2 ? (
          <section className="ad-plans">
            <Plans />
          </section>
        ) : (
          <>
            {list.map((card) => (
              <button className="ad-full" key={card.id} onClick={() => go('card/' + card.id)}>
                <Pass card={card} details />
              </button>
            ))}
            {!list.length && <p className="ad-empty">{tab ? '暂无失效会员卡' : '暂无可用会员卡'}</p>}
          </>
        )}
        <Heading title="使用说明" />
        <ul>
          <li>按次卡每节团课扣 1 次，不限次卡不扣次。</li>
          <li>上课日期须在有效期内，最后一天仍可使用。不限期卡无到期日。</li>
        </ul>
        <Actions>
          {tab === 0 && current.length > 0 && (
            <button className="ad-outline" onClick={() => go('schedule')}>预约课程</button>
          )}
          <button onClick={() => go('membership')}>购买会员卡</button>
        </Actions>
      </>
    );
  }
  const card = id ? data.cards.find((c) => c.id === id) : data.cards[0];
  if (!card) return <p className="ad-empty">未找到会员卡</p>;
  const end = expiry(card);
  return (
    <>
      <Pass card={card} />
      <Row label="卡号">尾号 {card.number || card.id}</Row>
      <Row label="适用课程">{cardScope(card)}</Row>
      <Row label="可用场馆">{venue.branch}</Row>
      <Row label="有效期">
        {card.start.replaceAll('-', '.')} – {end ? end.replaceAll('-', '.') : '不限期'}
      </Row>
      <Heading title="使用记录" />
      {data.records
        .filter((r) => r.kind === 'group' && r.cardId === card.id && !['候补中', '已退出'].includes(r.status))
        .map((r) => (
          <Row key={r.id} label={md(r.date) + ' ' + title(r)} onClick={() => go('record/' + r.id)}>
            {!r.charged
              ? r.status
              : r.status === '已取消'
                ? '已退回 +1次'
                : r.status === '已签到'
                  ? '已使用 -1次'
                  : '已占用 -1次'}
          </Row>
        ))}
      {card.priorUses && <Row label="体验课">已使用 -{card.priorUses}次</Row>}
      <Row label={md(card.start) + ' 开卡'}>{card.uses === null ? '不限次' : '+' + card.uses + '次'}</Row>
      {!cardIssue(data, card) && (
        <Actions>
          <button onClick={() => go('schedule')}>预约课程</button>
        </Actions>
      )}
    </>
  );
}
export function History() {
  const { data, go } = useDance();
  const records = data.records.filter((r) => r.status === '已签到');
  const months = [...new Set(records.map((r) => r.date.slice(0, 7)))].sort().reverse();
  const [month, set] = useState(0);
  const [show, open] = useState(false);
  const current = records.filter((r) => r.date.startsWith(months[month]));
  return (
    <>
      <button className="ad-inline ad-history-month" onClick={() => open(true)}>
        {months[month].replace('-', '年')}月
        <CaretDown weight="bold" />
      </button>
      <div className="ad-stats">
        <span>
          本月签到
          <br />
          <strong>{current.length}</strong> 次
        </span>
        <span>
          累计时长
          <br />
          <strong>{current.length * 60}</strong> 分钟
        </span>
      </div>
      {current.map((r) => (
        <button key={r.id} className="ad-class" onClick={() => go('attendance/' + r.id)}>
          <CourseTime item={r} dated />
          <div>
            <b>{title(r)}</b>
            <p>{coaches[r.coach].name}</p>
          </div>
          <span className="ad-badge">已签到</span>
          <CaretRight />
        </button>
      ))}
      {show && <Picker name="选择月份" items={months} value={month} select={set} close={() => open(false)} />}
    </>
  );
}
const rules = [
  [
    '预约与候补须知',
    ['课程预约', '预约成功后为你保留名额，按次卡扣 1 次，不限次卡不扣次。'],
    ['满员候补', '课程满员时可加入候补名单，按次卡在补位成功后扣 1 次。退出后不保留原排位。'],
    ['取消预约', '如需取消课程，请至少提前 2 小时取消，成功取消后已扣次数退回原卡。'],
    ['到店签到', '请提前 10 分钟到场签到，以便完成入场与课前准备。'],
  ],
  [
    '会员卡使用规则',
    ['适用范围', '会员卡适用于' + venue.branch + '卡片所列团课，私教与场租需另行付款。'],
    ['有效期', '请在卡片所示有效期内使用。已过期或次数不足的卡片无法预约。'],
  ],
  [
    '私教预约须知',
    ['选择时间', '选择教练和可约时段，提交后等待教练确认。'],
    ['确认支付', '教练确认后请到我的订单中支付，支付后保留上课名额。'],
  ],
  [
    '舞房租赁须知',
    ['计费规则', '按教室单价与连续使用小时数计费，使用人数不得超过场地容量。'],
    ['取消租赁', '待使用的订单可在我的租赁取消，费用将模拟原路退回。'],
    ['场地使用', '请爱护音响、镜面和木地板，使用后将场地恢复原状。'],
  ],
  [
    '用户服务协议',
    ['体验范围', '本应用提供舞房预约演示。所有课程、订单、支付和消息均为模拟，不产生实际服务或交易。'],
    ['使用约定', '请使用虚构资料体验，勿上传真实身份信息。'],
  ],
  [
    '隐私政策',
    ['本地记录', '资料、头像与预约记录保存在当前浏览器中，清除本应用的本地数据会移除这些记录。'],
    ['外部服务', '场馆和路线均为虚构示例，不获取定位或打开外部地图。模拟签到不调用摄像头。'],
  ],
];
export function Rules() {
  const { page, id, go, back } = useDance();
  if (page === 'rules')
    return rules.map(([name], i) => (
      <Row key={name} icon={FileText} label={name} onClick={() => go('rule/' + i)} />
    ));
  const [name, ...list] = rules[id];
  return (
    <>
      <h1>{name}</h1>
      <p className="ad-copy">更新日期 2026.11.01</p>
      {list.map(([s, t], i) => (
        <div key={s} className="ad-chapter">
          <strong>{pad(i + 1)}</strong>
          <div>
            <h3>{s}</h3>
            {t}
          </div>
        </div>
      ))}
      <Actions>
        <button onClick={back}>我已阅读</button>
      </Actions>
    </>
  );
}
export function Messages() {
  const { page, data, save, go, id } = useDance();
  const [tab, set] = useState(0);
  const list = data.messages;
  if (page === 'message') {
    const msg = list.find((_, i) => list.length - i === Number(id));
    if (!msg) return <p>消息不存在</p>;
    const r = data.records.find((b) => msg.link.endsWith('/' + b.id));
    return (
      <>
        <h1>{msg.title}</h1>
        <small>{msg.date}</small>
        <p className="ad-copy">{msg.text}</p>
        {r && (
          <div className="ad-ticket">
            <Summary item={r} />
            <Row label="当前状态">{status(r)}</Row>
          </div>
        )}
        <Actions>
          <button onClick={() => go(msg.link)}>
            查看{msg.link.startsWith('order') ? '订单' : r ? '预约' : '会员卡'}
          </button>
        </Actions>
      </>
    );
  }
  return (
    <>
      <Tabs list={['全部', '预约提醒', '系统通知']} value={tab} set={set} mode="ad-under" />
      {list.map((msg, i) => {
        const n = list.length - i,
          Icon = [CalendarBlank, Users, Bell, Storefront, CreditCard][msg.type];
        if (tab && tab !== (msg.type === 4 ? 2 : 1)) return null;
        return (
          <button
            className={'ad-message-row' + (data.read.includes(n) ? '' : ' unread')}
            key={n}
            onClick={() => {
              if (!data.read.includes(n)) save({ read: [...data.read, n] });
              go('message/' + n);
            }}
          >
            <Icon />
            <div>
              <div className="ad-between">
                <b>{msg.title}</b>
                <small>{msg.date}</small>
              </div>
              <p>{msg.text}</p>
            </div>
          </button>
        );
      })}
      <Row icon={Bell} label="通知设置" onClick={() => go('settings')} />
    </>
  );
}
export function Settings() {
  const { data, save } = useDance();
  const [show, open] = useState(false);
  return (
    <>
      {settings.map((s, i) => (
        <Row
          key={s}
          label={
            <>
              <h3>{s}</h3>
              <small>
                {
                  [
                    '课程预约成功、变更或取消时通知',
                    '候补成功、替补上课时通知',
                    '私教预约、调整或确认时通知',
                    '场地租赁支付、取消时通知',
                    '会员卡即将到期时通知',
                  ][i]
                }
              </small>
            </>
          }
        >
          <Toggle
            label={s}
            value={data.alerts[i]}
            set={(v) => save({ alerts: data.alerts.map((x, j) => (i === j ? v : x)) })}
          />
        </Row>
      ))}
      <Row icon={WechatLogo} label="微信订阅消息授权" onClick={() => open(true)} />
      {show && (
        <Sheet title="微信订阅消息授权" close={() => open(false)}>
          <p>当前为本地演示，提醒仅在应用内展示，不会向微信发送消息。</p>
          <Actions>
            <button onClick={() => open(false)}>知道了</button>
          </Actions>
        </Sheet>
      )}
    </>
  );
}
