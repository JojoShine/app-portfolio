import { useState } from 'react';
import { Cpu, Plus, Users, X, Sparkle } from '@phosphor-icons/react';
import { request, useQuote } from './context';
import { Actions, Header, Row } from './UI';
import { applyRates, hardwareLines, money, reprice, teamCosts, total } from './model';

export default function Inputs() {
  const { draft, settings, run, open, update } = useQuote();
  const person = { role: '开发', count: '1', yuan: String(settings.rate / 100) };
  const [plan, setPlan] = useState(draft.plan || { participation: '0', saving: '30', team: [person] });
  const scope = draft.scope.trim();
  const device = { name:'', unit:'台', quantity:'1', yuan:'' };
  const [hardware, setHardware] = useState(draft.hardware?.length ? draft.hardware : scope ? [] : [device]);
  const { team, participation, saving } = plan;
  const edit = patch => setPlan({ ...plan, ...patch });
  const setTeam = next => edit({ team: next });
  function field(list, setList, i, key, title, max, mode = 'text') {
    return <label>{title}<input maxLength={max} inputMode={mode} value={list[i][key]} placeholder="请填写"
      onChange={e => setList(list.map((row, index) => index === i ? { ...row, [key]: e.target.value } : row))} /></label>;
  }
  let costs, devices;
  try { costs = teamCosts(plan); } catch { /* 编辑中允许暂时留空，确认时校验 */ }
  try { devices = hardwareLines(hardware); } catch { /* 待补齐设备信息 */ }

  function calculate() {
    run('正在核对投入与费用', async () => {
      const fixed = hardwareLines(hardware);
      const labor = teamCosts(plan);
      let software = [];
      if (scope) {
        if (draft.pricedScope === scope && draft.lines.length && !draft.rate) {
          software = draft.lines.filter(line => line.kind !== 'hardware');
        } else {
          const items = await request('/estimate', { scope, rate: Math.round(labor.rate) });
          software = applyRates(items, settings.lines);
        }
      }
      const lines = [...reprice(software, labor), ...fixed];
      if (!lines.length) throw Error('请填写业务需求或添加硬件');
      if (new Set(lines.map(line => line.name)).size !== lines.length) throw Error('功能或设备名称重复，请用型号区分');
      update({ ...draft, plan, hardware, lines, rate: undefined, pricedScope: scope });
      open('rules');
    });
  }
  return <>
    <Header title="报价前确认" />
    <h1>{draft.name}</h1>
    <p>{scope ? '团队和 AI 参数仅供内部估价。' : '只计算采购费用，按数量乘以含税单价。'}</p>
    <h2 className="aq-mark"><Cpu />{scope ? '需要采购固定硬件吗？' : '采购哪些固定硬件？'}</h2>
    {hardware.map((item, i) => <div className="aq-panel aq-input-grid" key={i}>
      {field(hardware, setHardware, i, 'name', '设备名称或型号', 30)}
      <button aria-label={'移除设备' + (i+1)} onClick={() => setHardware(hardware.filter((_, j) => j !== i))}><X /></button>
      {field(hardware, setHardware, i, 'quantity', '数量', 5, 'numeric')}
      {field(hardware, setHardware, i, 'unit', '单位', 4)}
      {field(hardware, setHardware, i, 'yuan', '含税单价（元）', 11, 'decimal')}
    </div>)}
    {hardware.length < 20 && <button className="aq-add" onClick={() => setHardware([...hardware, device])}><Plus />添加硬件</button>}
    {!!hardware.length && <Row value={devices ? money(total(devices)) : '待补充'}>硬件小计</Row>}
    {scope && <>
      <h2 className="aq-mark"><Sparkle />AI 参与多少开发工作？</h2>
      <div className="aq-percent">
        <label>AI 参与度（%）<input inputMode="numeric" maxLength={3} value={participation} onChange={e => edit({ participation:e.target.value })} /></label>
        <label>参与部分预计节时（%）<input inputMode="numeric" maxLength={3} value={saving} onChange={e => edit({ saving:e.target.value })} /></label>
      </div>
      <p>{costs && '预计节省 ' + Number((100 - costs.factor * 100).toFixed(2)) + '% 人工工时。'}仅调整按工时估算的功能。</p>
      <h2 className="aq-mark"><Users />哪些人员参与开发？</h2>
      {team.map((member, i) => <div className="aq-panel aq-input-grid aq-person" key={i}>
        {field(team, setTeam, i, 'role', '角色', 20)}
        {field(team, setTeam, i, 'count', '人数', 2, 'numeric')}
        {field(team, setTeam, i, 'yuan', '元 / 人天', 9, 'decimal')}
        {team.length > 1 && <button aria-label={'移除人员' + (i+1)} onClick={() => setTeam(team.filter((_, j) => j !== i))}><X /></button>}
      </div>)}
      {team.length < 10 && <button className="aq-add" onClick={() => setTeam([...team, { ...person, role:'' }])}><Plus />添加角色</button>}
      {costs && <Row value={money(costs.daily) + ' / 天'}>共 {costs.people} 人 · 团队日费用</Row>}
    </>}
    <Actions><button className="aq-main" onClick={calculate}>确认并估价</button></Actions>
  </>;
}
