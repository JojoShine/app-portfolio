import { useEffect, useState } from 'react';
import { ClockCounterClockwise, SlidersHorizontal, FileText, PencilSimple, SpeakerHigh, BookOpen, ChatCircleText, CheckSquare, Sparkle } from '@phosphor-icons/react';
import { request, useQuote } from './context';
import { time, money, total, newDraft, deliveryOf, periodLabel, interviewData, teamCosts, price } from './model';
import { Header, Actions, Row, Mark, Lines } from './UI';
import { Voice } from './Voice';

function useInterview() {
  const { draft, run, update, jump } = useQuote();
  return (text, start = false) => run('DeepSeek 正在整理需求', async () => {
    const source = start ? newDraft() : draft;
    const { messages, name, client, scope, exclude, delivery, days, manualPeriod, question, options, hardware } = source;
    const before = { name, client, scope, exclude, delivery, days, manualPeriod, question, options, hardware };
    const result = await request('/analyze', interviewData(source, text));
    update({ ...source, ...result, days: 0, delivery: source.manualPeriod ? source.delivery : result.delivery,
      messages: [...messages, { text, answer: result.question || result.scope, before, time: Date.now() }] });
    if (start) jump('chat');
  });
}

function useEstimate() {
  const { draft, open } = useQuote();
  return () => draft.name.trim() ? open('inputs') : open('review', { edit: true });
}

function Period() {
  const { draft, update } = useQuote();
  return <label className="aq-period">交付周期
    <input maxLength={40} value={deliveryOf(draft)} placeholder="选填，如 20 个工作日"
      onChange={e => update({ ...draft, days: 0, delivery: e.target.value, manualPeriod: true })} />
  </label>;
}

export function Capture() {
  const { open, drafts, setDraft } = useQuote();
  const ask = useInterview();
  const recent = drafts[0];
  return <>
    <header className="aq-brand"><strong>AI 智能报价</strong>
      <button aria-label="历史报价" onClick={() => open('history')}><ClockCounterClockwise /></button>
      <button aria-label="设置" onClick={() => open('settings')}><SlidersHorizontal /></button>
    </header>
    <Voice label="按住说话" submit={text => ask(text, true)}>
      <div className="aq-intro"><h1>说说客户的需求</h1><p>松开后，AI 自动整理报价明细</p></div>
    </Voice>
    {recent ? <Row icon={FileText} onClick={() => { setDraft(recent); open('chat'); }} value="继续">{recent.name} <small>草稿</small></Row>
      : <Row icon={PencilSimple} onClick={() => { setDraft(newDraft()); open('review', { edit: true }); }} value="手动创建">直接填写需求</Row>}
  </>;
}

function play(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = 'zh-CN';
  window.speechSynthesis.speak(voice);
}

export function Chat() {
  const { draft, open, settings, update, home } = useQuote();
  const ask = useInterview();
  const estimate = useEstimate();
  const { question, messages, options } = draft;
  const last = messages.at(-1);
  useEffect(() => {
    if (question && settings.speak) play(question);
    return () => window.speechSynthesis?.cancel();
  }, [question, settings.speak]);
  return <>
    <Header title={draft.name} onBack={home} right={<button aria-label="编辑需求" onClick={() => open('review', { edit: true })}><PencilSimple /></button>} />
    <div className="aq-summary">
      <button onClick={() => open('review')}><PencilSimple size={16} /><span>{draft.scope || draft.hardware?.map(item => item.name).join('、') || '补充需求范围'}</span></button>
      {messages.length > 1 && <button className="aq-green" onClick={() => update({ ...draft, ...last.before, messages: messages.slice(0, -1) })}>撤销</button>}
    </div>
    <Voice label={question ? '按住回答' : '按住补充'} compact submit={ask}>
      {question ? <>
        <Mark>AI 追问<button aria-label="朗读问题" onClick={() => play(question)}><SpeakerHigh size={18} /></button></Mark>
        <h1 className="aq-question">{question}</h1>
        <div className="aq-options">{options.map((value, i) => <button key={i} onClick={() => ask(value)}>{value}</button>)}</div>
      </> : <><h1>已整理当前需求</h1><p>可以继续补充，或按已确认的功能报价。</p></>}
      <Period />
      <div className="aq-pair"><button onClick={() => open('review')}>核对需求</button>
        <button className="aq-main" onClick={estimate}>直接报价</button></div>
      <p className="aq-caption">只报价已确认的功能，可随时继续补充。</p>
    </Voice>
    <Row icon={FileText} onClick={() => open('log')} value={settings.autoSave ? '已保存' : ''}>对话记录</Row>
  </>;
}

export function Conversation() {
  const { draft, open, back, current } = useQuote();
  return <>
    <Header title="对话记录" /><p>{draft.name}</p>
    {draft.messages.map(m => <div key={m.time} className="aq-log">
      <h3>我 {time(m.time)}</h3><div>{m.text}</div><Mark>DeepSeek</Mark><div>{m.answer}</div></div>)}
    {!draft.messages.length && <p>暂无对话记录</p>}
    <Actions>{!current.fromReview && <button onClick={back}>继续沟通</button>}
      <button className="aq-main" onClick={current.fromReview ? back : () => open('review')}>核对需求</button></Actions>
  </>;
}

export function Review() {
  const { draft, open, update, home, current, setError } = useQuote();
  const estimate = useEstimate();
  const [editing, edit] = useState(!!current.edit);
  const [value, change] = useState(() => ({ ...draft, delivery: deliveryOf(draft) }));
  const field = (key, title, max) => <label>{title}<input value={value[key] || ''} maxLength={max}
    onChange={e => change({ ...value, [key]: e.target.value })} /></label>;
  function apply() {
    if (!value.name.trim()) { setError('请填写项目名称'); return; }
    update({ ...value, scope: value.scope.trim(), days: 0, delivery: value.delivery.trim(),
      manualPeriod: value.manualPeriod || value.delivery !== deliveryOf(draft) }, true);
    edit(false);
  }
  if (editing) return <>
    <Header title="编辑需求" />
    {field('name', '项目名称', 48)}{field('client', '客户名称（选填）', 48)}{field('delivery', '交付周期（选填，如 3 周）', 40)}
    <label>本次包含<textarea placeholder="填写软件功能，硬件请在报价前确认页单独添加。仅采购硬件可留空。" rows={4} maxLength={1600} value={value.scope} onChange={e => change({ ...value, scope: e.target.value })} /></label>
    <label>本次不含<textarea rows={3} maxLength={400} value={value.exclude} onChange={e => change({ ...value, exclude: e.target.value })} /></label>
    <Actions><button className="aq-main" onClick={apply}>保存并核对</button></Actions>
  </>;
  return <>
    <Header title="需求确认" right={<button onClick={() => edit(true)}>编辑</button>} />
    <h1>{draft.name}</h1>
    <p>请核对本次报价范围和交付条件。</p>
    <Row onClick={() => edit(true)} value={draft.client || '未填写'}>客户名称</Row>
    <Row onClick={() => edit(true)} value={periodLabel(draft)}>交付周期</Row>
    <h2>本次包含</h2><div className="aq-scope">{draft.scope && <CheckSquare weight="fill" />}{draft.scope || '仅固定硬件'}</div>
    {!!draft.hardware?.length && <><h2>固定硬件</h2>{draft.hardware.map((h,i) =>
      <Row key={i} value={(h.quantity || '待定') + ' ' + h.unit}>{h.name}</Row>)}</>}
    <h2>本次不含</h2><p>{draft.exclude || '暂无'}</p>
    {!!draft.messages.length && <Row icon={ChatCircleText} onClick={() => open('log', { fromReview: true })}>回看沟通记录</Row>}
    <Actions><button onClick={() => { update(draft, true); home(); }}>保存草稿</button>
      <button className="aq-main" onClick={estimate}>确认并核价</button></Actions>
  </>;
}

export function Rules() {
  const { draft, settings, current, open, save, saveSettings, back, update, setError } = useQuote();
  const [rate, setRate] = useState(String(settings.rate / 100));
  const lines = current.defaults ? settings.lines : draft.lines;
  const select = index => lines[index]?.kind === 'hardware' ? back() : open('edit', { index, defaults: current.defaults, pricing: true });
  const costs = draft.plan && teamCosts(draft.plan);
  const work = costs && lines.reduce((n, line) => n + (line.halfDays || 0) * line.quantity, 0) * costs.factor / 2;
  const hardware = lines.filter(line => line.kind === 'hardware');
  function finish() {
    if (current.defaults) {
      try {
        const cents = price(rate);
        if (!cents || cents > 10000000) throw Error('人日单价须大于 0 元且不超过 10 万元');
        saveSettings({ ...settings, rate: cents });
        back();
      } catch (err) { setError(err.message); }
      return;
    }
    update(draft, true);
    save({ ...draft, validity: settings.validity, issuer: settings.showIssuer ? settings.issuer : '', terms: settings.terms }, 0, '首次生成');
  }
  return <>
    <Header title={current.defaults ? '计价规则' : draft.scope ? '业务功能报价' : '固定硬件报价'} />
    {current.defaults ? <>
      <label>含税人日单价（元）<input inputMode="decimal" value={rate} onChange={e => setRate(e.target.value)} /></label>
      <p>AI 按业务功能估算工作量，乘以人日单价。下方可指定同名功能的固定单价，未匹配的功能仍按人日估算。</p>
    </> : <>
      <h2>{draft.name}</h2>
      <Row value={<b className="aq-green">{money(total(lines))}</b>}>含税总价</Row>
      {!!hardware.length && !!draft.scope && <>
        <Row value={money(total(lines) - total(hardware))}>软件开发</Row>
        <Row value={money(total(hardware))}>固定硬件</Row>
      </>}
      {!!draft.scope && costs && <Row onClick={back} value={money(costs.rate) + ' / 人天'}>{costs.people} 人 · AI 参与 {draft.plan.participation}%</Row>}
      {!!work && <p>预计投入 {Number(work.toFixed(2))} 人天，{costs.people} 人完全并行约 {Number((work / costs.people).toFixed(2))} 个工作日。固定价另计。</p>}
      <Period />
      <button className="aq-link" onClick={back}>{draft.scope ? '调整人员、AI 或硬件' : '调整硬件清单'}</button>
    </>}
    <div className="aq-panel"><h3 className="aq-mark"><BookOpen />{current.defaults ? '指定单价' : '费用明细'}
      {(current.defaults || draft.scope) && lines.length - hardware.length < 40 && <button onClick={() => select(lines.length)}>＋ 添加功能</button>}</h3>
      <Lines lines={lines} select={select} />
    </div>
    <Row value={settings.validity + ' 天'} onClick={() => open('settings', { issuer: true })}>报价有效期</Row>
    <Actions tip={current.defaults ? '用于后续报价估算' : '确认后保存初版，后续调价保留原版'}>
      <button className="aq-main" onClick={finish}>{current.defaults ? '完成' : <><Sparkle />生成报价单</>}</button>
    </Actions>
  </>;
}
