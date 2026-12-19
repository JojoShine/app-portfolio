import { useState } from 'react';
import { Archive, ArrowRight, BookOpen, BuildingOffice, ClockCounterClockwise, CopySimple, Export, Files, Link, Plus, ChatCircleText } from '@phosphor-icons/react';
import { request, useQuote } from './context';
import { changes, money, newDraft, number, price, status, time, periodLabel, deliveryOf } from './model';
import { Actions, Amount, Header, Lines, Mark, Result, Row, Sheet, Toggle } from './UI';
import { Voice } from './Voice';

export function History() {
  const { drafts, versions, setDraft, open, home } = useQuote();
  const [query, search] = useState('');
  const [filter, setFilter] = useState('全部');
  const projects = [...new Map([...versions].reverse().map(q => [q.project, q])).values()];
  const list = [...projects, ...drafts].sort((a, b) => new Date(b.updated || b.createdAt) - new Date(a.updated || a.createdAt))
    .filter(q => (filter === '全部' || status(q) === filter) &&
      [q.name, q.client, q.version ? number(q) : ''].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <Header title="历史报价" onBack={home} right={<button onClick={home} aria-label="新建报价"><Plus /></button>} />
    <input type="search" placeholder="项目、客户或单号搜索" value={query} onChange={e => search(e.target.value)} />
    <div className="aq-tabs">{['全部','草稿','已分享','已确认','已归档'].map(item =>
      <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    {!list.length && <Result icon={Files} title={filter !== '全部' || query ? '没有匹配的记录' : '还没有报价记录'}>说出需求，生成第一份报价单。</Result>}
    {list.map(item => <button key={item.project} className="aq-panel aq-project" onClick={() => {
      if (item.version) open('detail', { quote: item });
      else { setDraft(item); open('chat'); }
    }}>
      <strong>{item.name} <small>{status(item)}</small></strong><b>{item.version ? money(item.total) : '—'}</b>
      <p>{item.client || '未指定客户'} · {item.version ? 'V' + item.version : '继续沟通'}</p><p>{time(item.createdAt || item.updated)}</p>
    </button>)}
    <Actions><button className="aq-main" onClick={home}><Plus />新建报价</button></Actions>
  </>;
}

export function Settings() {
  const { settings, saveSettings, current, open, back, setError } = useQuote();
  const [form, setForm] = useState(settings);
  if (current.issuer) return <>
    <Header title="报价方信息" />
    <label>报价方名称<input maxLength={48} value={form.issuer} onChange={e => setForm({ ...form, issuer: e.target.value })} /></label>
    <label>默认有效期（天）<input inputMode="numeric" value={form.validity} onChange={e => setForm({ ...form, validity: e.target.value })} /></label>
    <Row value="人民币 CNY">默认计价币种</Row>
    <label>对外说明<textarea rows={5} maxLength={240} value={form.terms} onChange={e => setForm({ ...form, terms: e.target.value })} /></label>
    <Toggle checked={form.showIssuer} change={showIssuer => setForm({ ...form, showIssuer })}>显示报价方名称</Toggle>
    <Actions><button className="aq-main" onClick={() => {
      const validity = Number(form.validity);
      if (!Number.isInteger(validity) || validity < 1 || validity > 3650) return setError('请填写 1 到 3650 天');
      saveSettings({ ...form, validity }); back();
    }}>保存设置</button></Actions>
  </>;
  return <>
    <Header title="设置" /><h2>AI 报价助手</h2>
    <div className="aq-panel"><Mark>DeepSeek</Mark><p>需求分析与改价澄清</p>
      <Row value="DeepSeek ASR">语音识别</Row><Row value="按住说话">录音方式</Row></div>
    <h2>对话偏好</h2>
    <Toggle checked={settings.autoSave} change={autoSave => saveSettings({ ...settings, autoSave })}>自动保存草稿</Toggle>
    <Toggle checked={settings.speak} change={speak => saveSettings({ ...settings, speak })}>语音播报追问</Toggle>
    <Row value="始终开启">改价前二次确认</Row>
    <h2>报价偏好</h2>
    <Row icon={BookOpen} value="含税" onClick={() => open('rules', { defaults: true })}>计价规则</Row>
    <Row icon={BuildingOffice} onClick={() => open('settings', { issuer: true })}>报价方信息</Row>
    <p>语音、附件和输入内容会提交给 DeepSeek 处理。请使用获授权的资料。草稿及工作区凭据保存在本机，清除网站数据后将无法找回。</p>
  </>;
}

export function Detail() {
  const { q, current, open, history, jump, run, home } = useQuote();
  const [question, setQuestion] = useState('');
  const [utterance, setUtterance] = useState('');
  const latest = history[0] || q;
  const locked = latest.version !== q.version || q.archivedAt;
  const feedback = q.shares.flatMap(s => s.events).filter(e => e.type === '客户意见').sort((a,b) => b.time.localeCompare(a.time));
  const select = index => open('edit', { quote: q, index, locked });
  const preview = () => open('preview', { quote: q });
  const versions = () => open('versions', { quote: q });
  const submit = text => run('正在核对改价指令', async () => {
    const command = question ? utterance + '。' + question + ' ' + text : text;
    const result = await request('/analyze', { text: command, lines: q.lines });
    if (result.question) { setQuestion(result.question); setUtterance(command); return; }
    const lines = changes(q.lines, result.changes);
    if (JSON.stringify(lines) === JSON.stringify(q.lines)) throw Error('报价没有变化，请核对修改内容');
    setQuestion('');
    open('confirm', { quote: q, lines, command });
  });
  if (current.created) return <>
    <Header title="报价已生成" onBack={home} />
    <Result title="报价单已生成">已存入历史报价，可以继续编辑。</Result>
    <div className="aq-panel"><h2>{q.name} <small>V1</small></h2><p>{q.client && q.client + ' · '}{number(q)}</p><Amount lines={q.lines} /><Lines lines={q.lines} /></div>
    <Actions><button className="aq-main" onClick={() => jump('detail', { quote: q })}><ArrowRight />查看报价明细</button></Actions>
  </>;
  const info = <>
    <div className="aq-title"><h2>{q.name} <small>V{q.version}</small></h2><p>{q.client || number(q)}</p></div>
    <Amount lines={q.lines} /><Lines lines={q.lines} select={select} />
    <Row value={periodLabel(q)}>交付周期</Row>
    <p>单价已含税 · 有效期 {q.validity} 天</p>
    {q.version > 1 && <Row onClick={versions} value="对比">已保存 V{q.version} · {q.reason}</Row>}
    {q.shares.map(s => s.confirmedAt && <div className="aq-notice" key={s.id}>客户已确认 V{q.version} · {time(s.confirmedAt)}</div>)}
    {!!feedback.length && <Row icon={ChatCircleText} onClick={() => open('versions', { quote: q, feedback: true })}>客户意见 · {feedback[0].note}</Row>}
    {question && <><Mark>还需要确认</Mark><h2>{question}</h2><div className="aq-options">
      {q.lines.map(l => <button key={l.name} onClick={() => submit(l.name)}>{l.name}</button>)}</div></>}
  </>;
  return <>
    <Header title={q.archivedAt ? '已归档报价' : '报价明细'} right={<button aria-label="版本记录" onClick={versions}><ClockCounterClockwise /></button>} />
    {locked ? <>{info}<Actions><button onClick={versions}>版本记录</button><button className="aq-main" onClick={preview}>查看报价单</button></Actions></> :
      <Voice label="按住改价" compact submit={submit} right={<button onClick={preview}><Export />导出</button>}>{info}</Voice>}
  </>;
}

export function Edit() {
  const { q, current, draft, settings, saveSettings, update, back, open, setError } = useQuote();
  const { index, defaults, pricing, locked } = current;
  const source = pricing ? defaults ? settings : draft : q;
  const original = source.lines[index];
  const [field, change] = useState(original || { name: '', quantity: 1, cents: 0, detail: '' });
  const [yuan, setYuan] = useState(String(field.cents / 100));
  function apply(remove) {
    try {
      const lines = [...source.lines];
      if (remove) lines.splice(index, 1);
      else {
        const name = field.name.trim();
        if (!name || lines.some((l, i) => i !== index && l.name === name)) throw Error('请填写不重复的项目名称');
        const cents = price(yuan);
        lines[index] = { ...field, name, cents, halfDays: cents === original?.cents ? field.halfDays : undefined };
      }
      if (pricing) {
        if (defaults) saveSettings({ ...settings, lines });
        else update({ ...draft, lines });
        back();
      } else {
        if (JSON.stringify(lines) === JSON.stringify(source.lines)) throw Error('服务项没有变化');
        open('confirm', { quote: q, lines });
      }
    } catch (error) { setError(error.message); }
  }
  return <>
    <Header title={locked ? '服务项详情' : '编辑服务项'} />
    {pricing && !defaults && <label>业务模块<input maxLength={24} placeholder="如 预约管理" value={field.module || ''} onChange={e => change({ ...field, module: e.target.value })} /></label>}
    {pricing ? <label>功能名称<input maxLength={30} value={field.name} onChange={e => change({ ...field, name: e.target.value })} /></label> : <h1>{field.name}</h1>}
    <label>单价（元，含税）<input inputMode="decimal" disabled={locked} value={yuan} onChange={e => setYuan(e.target.value)} /></label>
    <Row value={<span className="aq-step"><button disabled={locked || field.quantity <= 1} onClick={() => change({ ...field, quantity: field.quantity - 1 })}>−</button>
      {field.quantity} {field.unit || '项'}<button disabled={locked || field.quantity >= (field.unit ? 99999 : 999)} onClick={() => change({ ...field, quantity: field.quantity + 1 })}>＋</button></span>}>数量</Row>
    {original && !locked && <Row value={money(original.cents * original.quantity)}>原小计</Row>}
    <Row value={<b className="aq-green">{money(Math.round(Number(yuan || 0) * 100 || 0) * field.quantity)}</b>}>{original && !locked ? '调整后小计' : '含税小计'}</Row>
    <label>交付内容<textarea rows={4} disabled={locked} maxLength={240} value={field.detail} onChange={e => change({ ...field, detail: e.target.value })} /></label>
    {pricing && original && (defaults || source.lines.length > 1) && <button className="aq-link" onClick={() => apply(true)}>移除功能</button>}
    <Actions><button className="aq-main" onClick={locked ? back : () => apply(false)}>{locked ? '返回' : pricing ? '完成' : '核对调整'}</button></Actions>
  </>;
}

export function Confirm() {
  const { current, q, save, back, history } = useQuote();
  const { lines, command, restore } = current;
  const base = history[0] || q;
  const reason = restore ? '从 V' + q.version + ' 恢复' : command ? '语音或文字调价' : '手动调整';
  return <>
    <Header title={restore ? '恢复历史版本' : '确认修改'} />
    <Mark>{reason}</Mark><h1>{restore ? '恢复到 V' + q.version + '？' : command || '请核对以下调整'}</h1>
    {lines.map((line, i) => {
      const before = base.lines[i];
      return <div key={line.name}><Row value={<b>{money(before.cents * before.quantity)} → <em>{money(line.cents * line.quantity)}</em></b>}>{line.name}</Row>
        {before.quantity !== line.quantity && <p>数量 {before.quantity} → {line.quantity}</p>}
        {line.detail !== before.detail && <p>新说明：{line.detail || '无'}</p>}</div>;
    })}
    <Row value={money(base.total)}>原总价</Row><Amount lines={lines} label="调整后含税总价" />
    <Actions tip={'确认后保存为 V' + (base.version + 1) + '，已分享链接仍指向原版本'}>
      <button onClick={back}>取消</button><button className="aq-main" onClick={() => save({ ...q, lines }, restore ? current.base : q.version, reason)}>{restore ? '确认恢复' : '确认修改'}</button>
    </Actions>
  </>;
}

export function Versions() {
  const { history, q, current, open, jump, run } = useQuote();
  const latest = history[0] || q;
  const [compare, setCompare] = useState(null);
  const [archive, setArchive] = useState(false);
  const revisions = history.length ? history : [q];
  const events = revisions.flatMap(v => v.shares.flatMap(s => s.events.map(e => ({ ...e, version: v.version }))))
    .filter(e => e.note || e.type === '客户已确认').sort((a,b) => b.time.localeCompare(a.time));
  if (current.feedback) return <><Header title="客户反馈" /><h1>{q.name}</h1>
    {events.map((e,i) => <div className="aq-panel" key={i}><h3>V{e.version} {e.type} {time(e.time)}</h3><p>{e.note}</p></div>)}
    <Actions><button className="aq-main" onClick={() => jump('detail', { quote: latest })}>打开当前报价</button></Actions></>;
  if (compare) return <>
    <Header title="版本对比" onBack={() => setCompare(null)} />
    <h1>V{compare.version} → V{latest.version}</h1>
    <Row value={money(compare.total) + ' → ' + money(latest.total)}>含税总价</Row>
    {latest.lines.map((l, i) => <div key={l.name}>
      <Row value={money(compare.lines[i].cents * compare.lines[i].quantity) + ' → ' + money(l.cents * l.quantity)}>{l.name}</Row>
      {l.detail !== compare.lines[i].detail && <p>{compare.lines[i].detail} → {l.detail}</p>}</div>)}
    <Actions>{!latest.archivedAt && <button onClick={() => open('confirm', { quote: compare, lines: compare.lines, restore: true, base: latest.version })}>恢复 V{compare.version}</button>}
      <button className="aq-main" onClick={() => open('detail', { quote: compare })}>查看 V{compare.version}</button></Actions>
  </>;
  return <>
    <Header title="版本记录" /><h1>{q.name}</h1><p>{q.client} {number(q)}</p>
    {revisions.map(v => <button className="aq-panel aq-project" key={v.version} onClick={() => v.version === latest.version ? jump('detail', { quote: v }) : setCompare(v)}>
      <strong>V{v.version} <small>{v.version === latest.version ? '当前版本' : '对比与恢复'}</small></strong>
      <b>{money(v.total)}</b><p>{v.reason}</p><p>{time(v.createdAt)}</p></button>)}
    <Row icon={Link} onClick={() => open('share', { quote: q, manage: true })}>管理分享</Row>
    <Row icon={CopySimple} onClick={() => open('copy', { quote: q })}>复制为新报价</Row>
    {events.length > 0 && <Row icon={ChatCircleText} onClick={() => open('versions', { quote: q, feedback: true })}>客户反馈与确认</Row>}
    {!latest.archivedAt && <Row icon={Archive} onClick={() => setArchive(true)}>归档报价</Row>}
    {archive && <Sheet title="归档此报价？" close={() => setArchive(false)}><p>归档后所有版本只读，已分享链接保持有效。</p>
      <button className="aq-main" onClick={() => run('正在归档', async () => {
        await request('/archive', { project: q.project }); jump('history');
      })}>确认归档</button></Sheet>}
    <Actions><button className="aq-main" onClick={() => jump('detail', { quote: latest })}>打开当前版本</button></Actions>
  </>;
}

export function Copy() {
  const { q, update, jump } = useQuote();
  const [name, setName] = useState(q.name.slice(0, 43) + ' · 副本');
  const [client, setClient] = useState('');
  const [copy, setCopy] = useState({ scope: true, lines: true, days: true });
  return <>
    <Header title="复制报价" /><h1>基于 V{q.version} 创建草稿</h1>
    <label>新项目名称<input maxLength={48} value={name} onChange={e => setName(e.target.value)} /></label>
    <label>客户名称<input maxLength={48} value={client} onChange={e => setClient(e.target.value)} /></label>
    {Object.entries({ scope: '已确认的需求', lines: '服务项目与单价', days: '交付周期' }).map(([key, title]) =>
      <Toggle key={key} checked={copy[key]} change={flag => setCopy({ ...copy, [key]: flag })}>{title}</Toggle>)}
    <Actions tip="不复制旧客户、链接、访问记录和确认状态">
      <button className="aq-main" disabled={!name.trim()} onClick={() => {
        update({ ...newDraft(), name, client, delivery: copy.days ? deliveryOf(q) : '', scope: copy.scope ? q.scope : '',
          exclude: copy.scope ? q.exclude : '', hardware: copy.lines ? q.lines.filter(l => l.kind === 'hardware').map(l => ({
            name:l.name, unit:l.unit, quantity:String(l.quantity), yuan:String(l.cents / 100) })) : [],
          lines: copy.lines ? q.lines : [], pricedScope: copy.lines ? q.scope.trim() : '' }, true);
        jump('review', { edit: true });
      }}>创建独立草稿</button>
    </Actions>
  </>;
}
