import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { ArrowDown, Check, CopySimple, DownloadSimple, FileXls, Link, LinkBreak, LockKey, ShareNetwork, SlidersHorizontal } from '@phosphor-icons/react';
import { appConfig } from '../../app/config/env';
import { resolveApplicationAddress } from '../../app/registry/applications';
import { request, useQuote } from './context';
import { available, money, number, time } from './model';
import { draw, exportBlob } from './export';
import { Actions, Amount, Header, Lines, Result, Row, Sheet, Toggle } from './UI';

const defaults = { format: 'png', hd: true, detail: true, issuer: true };
const formats = { png: 'Excel 样式长图', pdf: 'PDF 文档', xlsx: 'Excel 工作簿' };

function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

function Paper({ quote, options, canvas, onSize }) {
  useEffect(() => {
    draw(canvas.current, quote, options);
    onSize?.(canvas.current.width + ' × ' + canvas.current.height);
  }, [canvas, quote, options, onSize]);
  return <canvas ref={canvas} className="aq-paper" aria-label={quote.name + '报价单，含税总价' + money(quote.total)} />;
}
Paper.propTypes = { quote: P.object, options: P.object, canvas: P.object, onSize: P.func };

export function Preview() {
  const { q, open, run, setError } = useQuote();
  const canvas = useRef();
  const [options, setOptions] = useState(defaults);
  const [size, setSize] = useState('');
  const [config, configure] = useState(false);
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const link = () => open('share', { quote: q });
  const share = async file => {
    if (!navigator.canShare?.({ files: [file] })) {
      setFile(file); setNote('当前设备不支持文件分享，请下载文件或创建受控链接。'); return;
    }
    try { await navigator.share({ files: [file], title: file.name }); setNote('已返回报价单'); }
    catch (err) { if (err.name !== 'AbortError') setError('未能打开系统分享，请保存到本机。'); }
  };
  const output = (send = false) => run('正在生成文件', async () => {
    const blob = await exportBlob(canvas.current, q, options);
    const result = new File([blob], q.name + '报价单_V' + q.version + '.' + options.format, { type: blob.type });
    configure(false);
    setNote('');
    if (send) await share(result);
    else { setFile(result); download(result); }
  });
  if (file) return <>
    <Header title="文件导出" onBack={() => setFile(null)} />
    <Result title="文件已生成">{note || '下载已请求，可在设备的下载记录中查看。'}</Result>
    <div className="aq-panel"><h2>{file.name}</h2><p>{Math.ceil(file.size/1024)} KB · 含税 {money(q.total)}</p></div>
    <Row icon={DownloadSimple} onClick={() => download(file)}>存到本机</Row>
    {!q.archivedAt && <Row icon={Link} onClick={link}>改用分享链接</Row>}
    <Actions tip="已导出的文件无法通过停用链接撤回">
      <button onClick={() => setFile(null)}>返回预览</button><button className="aq-main" onClick={() => share(file)}>分享文件</button>
    </Actions>
  </>;
  return <>
    <Header title="报价单预览" right={<button aria-label="导出设置" onClick={() => configure(true)}><SlidersHorizontal /></button>} />
    <Paper quote={q} options={options} canvas={canvas} onSize={setSize} />
    <Row icon={FileXls} value={options.format === 'png' ? 'PNG · ' + size : options.format.toUpperCase()} onClick={() => configure(true)}>{formats[options.format]}</Row>
    {!q.archivedAt && <Row icon={Link} onClick={link}>分享链接</Row>}
    {note && <p>{note}</p>}
    <Actions><button onClick={() => output()}><DownloadSimple />保存{options.format === 'png' ? '图片' : '文件'}</button>
      <button className="aq-main" onClick={() => output(true)}><ShareNetwork />分享{options.format === 'png' ? '图片' : '文件'}</button></Actions>
    {config && <Sheet title="导出设置" close={() => configure(false)}>
      {Object.entries(formats).map(([format, name]) => <button className="aq-row" key={format} aria-pressed={format === options.format}
        onClick={() => setOptions({ ...options, format })}><span>{name}</span>{options.format === format && <Check />}</button>)}
      {options.format !== 'xlsx' && <Toggle checked={options.hd} change={hd => setOptions({ ...options, hd })}>高清导出</Toggle>}
      <Toggle checked={options.detail} change={detail => setOptions({ ...options, detail })}>显示服务项说明</Toggle>
      {q.issuer && <Toggle checked={options.issuer} change={issuer => setOptions({ ...options, issuer })}>显示报价方</Toggle>}
      <button className="aq-main" onClick={() => output()}>保存为 {options.format.toUpperCase()}</button>
    </Sheet>}
  </>;
}

function shareUrl(id) {
  return resolveApplicationAddress('/ai-quote/share', {
    publicSiteUrl: appConfig.publicSiteUrl, currentOrigin: window.location.origin, basePath: appConfig.routerBaseName,
  }).copyUrl + '#' + id;
}

export function Share() {
  const { current, q, history, run, jump, back } = useQuote();
  const [config, change] = useState({ days: 7, protected: true, feedback: true, download: true });
  const [manage, setManage] = useState(current.manage);
  const [link, setLink] = useState(null);
  const [disable, setDisable] = useState(false);
  const [copied, setCopied] = useState('');
  const links = history.flatMap(v => v.shares);
  const create = () => run('正在创建链接', async () => {
    const value = await request('/shares', { project:q.project, version:q.version, ...config });
    setLink(value); setCopied('');
  });
  const copy = async (value, message) => {
    try { await navigator.clipboard.writeText(value); setCopied(message); }
    catch { setCopied('请长按上方链接手动复制'); }
  };
  if (link && !available(link)) return <>
    <Header title="分享管理" onBack={back} /><Result title="原链接已失效" icon={LinkBreak}>已下载的文件仍可使用。</Result>
    <Actions><button onClick={() => jump('history')}>返回历史</button>{!q.archivedAt &&
      <button className="aq-main" onClick={() => { setLink(null); setManage(false); }}>重新分享 V{q.version}</button>}</Actions>
  </>;
  if (link) {
    const url = shareUrl(link.id);
    return <>
      <Header title="分享报价" onBack={() => { setLink(null); setCopied(''); }} />
      <Result title={copied || '分享链接已生成'} icon={Link}>{q.name} · V{link.version} · {time(link.expiresAt)} 到期</Result>
      <div className="aq-panel">
        <Row onClick={() => copy(url, '链接已复制')} value="复制链接">只读链接</Row>
        <p className="aq-selectable">{url}</p>
        {link.protected && <Row value={<strong>{link.code}</strong>} onClick={() => copy(link.code,'访问码已复制')}>复制访问码</Row>}
      </div>
      {['localhost','127.0.0.1'].some(host => url.includes('//' + host)) && <p>本地预览链接仅限本机访问。</p>}
      <Row icon={Link} onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}>查看客户视角</Row>
      {link.events.map((e,i) => <Row key={i} value={time(e.time)}>{e.type} {e.note}</Row>)}
      <Actions><button onClick={() => setDisable(true)}>停用链接</button>
        <button className="aq-main" onClick={() => copy(url + (link.code ? '\n访问码：'+link.code : ''),'分享信息已复制')}><CopySimple />复制分享信息</button></Actions>
      {disable && <Sheet close={() => setDisable(false)} title="停用这条分享链接？">
        <p>客户将无法再通过此链接查看报价，已下载的文件不会被删除。</p>
        <button className="aq-danger" onClick={() => run('正在停用', async () => {
          await request('/shares/disable', { id:link.id }); setDisable(false); setLink({ ...link, disabledAt: Date.now() });
        })}>确认停用</button></Sheet>}
    </>;
  }
  if (manage) return <>
    <Header title="分享管理" /><h1>{q.name}</h1>
    {!links.length && <p>还没有分享链接</p>}
    {links.map(item => <Row key={item.id} onClick={() => setLink(item)} value={available(item) ? item.confirmedAt ? '已确认' : '分享中' : '已失效'}>
      V{item.version} · {time(item.createdAt)} 创建</Row>)}
    {!q.archivedAt && <Actions><button className="aq-main" onClick={() => setManage(false)}>新建分享链接</button></Actions>}
  </>;
  return <>
    <Header title="分享设置" /><h1>创建客户链接</h1><p>客户可查看和确认报价，确认不触发付款。</p>
    <div className="aq-panel"><h2>{q.name} <small>V{q.version}</small></h2>
      <p>{q.client && q.client + ' · '}{number(q)}</p><strong>{money(q.total)}</strong></div>
    <h2>访问权限</h2>
    <label className="aq-expiry">链接有效期<select value={config.days} onChange={e => change({ ...config, days:Number(e.target.value) })}>
      {[1,3,7,15,30].map(d => <option value={d} key={d}>{d} 天</option>)}</select></label>
    {Object.entries({ protected:'需要访问码', download:'允许下载长图', feedback:'允许客户反馈' }).map(([key, name]) =>
      <Toggle key={key} checked={config[key]} change={value => change({ ...config, [key]:value })}>{name}</Toggle>)}
    <p>链接锁定当前版本，后续修改不会覆盖已分享的内容。可在历史报价中停用。</p>
    <Actions><button className="aq-main" onClick={create}><Link />创建分享链接</button></Actions>
  </>;
}

export function Customer() {
  const { run, setError } = useQuote();
  const id = window.location.hash.slice(1);
  const [info, setInfo] = useState(null);
  const [code, setCode] = useState('');
  const [mode, setMode] = useState('loading');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [checked, agree] = useState(false);
  const canvas = useRef();
  useEffect(() => {
    let active = true;
    request('/visit', { id, action:'open' }).then(result => {
      if (!active) return;
      setInfo(result); setMode(result.locked ? 'code' : 'view');
    }).catch(e => { if (active) setMode(e.status === 410 || e.status === 400 ? 'expired' : 'retry'); });
    return () => { active = false; };
  }, [id]);
  const visit = action => run('正在核对', async () => {
    try {
      const result = await request('/visit', { id, action, code, note });
      if (action === 'open') { setInfo(result); setMode('view'); }
      else setMode(action === 'feedback' ? 'sent' : 'confirmed');
    } catch (error) {
      if (error.status === 410) setMode('expired');
      else if (error.status === 403) { setCode(''); setMessage('访问码不正确，请重试'); }
      else setError(error.message);
    }
  });
  const q = info?.quote;
  useEffect(() => {
    if (!info?.expiresAt) return;
    let timer;
    function expire() {
      const remaining = new Date(info.expiresAt) - Date.now();
      if (remaining <= 0) setMode('expired');
      else timer = setTimeout(expire, Math.min(remaining, 2147483647));
    }
    function recheck() {
      request('/visit', { id, code, action: 'status' }).catch(e => {
        if (e.status === 410) setMode('expired');
      });
    }
    expire();
    window.addEventListener('focus', recheck);
    return () => { clearTimeout(timer); window.removeEventListener('focus', recheck); };
  }, [info, id, code]);
  if (mode === 'loading') return <p>正在查看报价…</p>;
  if (mode === 'retry') return <button className="aq-main" onClick={() => window.location.reload()}>连接中断，重新加载</button>;
  if (mode === 'expired') return <Result icon={LinkBreak} title="这条链接已失效">请联系报价方获取新链接。</Result>;
  if (mode === 'code') return <>
    <Result icon={LockKey} title={message || '请输入访问码'}>请输入报价方提供的四位访问码。</Result>
    <input className="aq-code" aria-label="访问码" autoComplete="one-time-code" inputMode="numeric" maxLength={4} value={code}
      onChange={e => setCode(e.target.value.replace(/\D/g,''))} />
    <button className="aq-main" disabled={code.length !== 4} onClick={() => visit('open')}>查看报价</button>
  </>;
  const view = () => setMode('view');
  if (mode === 'feedback' || mode === 'confirm') return <>
    <Header title={mode === 'feedback' ? '提出修改' : '确认报价'} onBack={view} />
    <h1>{q.name} <small>V{q.version}</small></h1>
    {mode === 'feedback' ? <label>修改意见<textarea rows={7} maxLength={500} value={note} onChange={e => setNote(e.target.value)} />{note.length} / 500</label> :
      <><Amount lines={q.lines} /><Lines lines={q.lines} /><Toggle checked={checked} change={agree}>我已核对本次报价范围及金额</Toggle></>}
    <Actions tip="提交后报价方可在历史记录中查看，不触发付款">
      <button onClick={view}>再看看</button><button className="aq-main" disabled={mode === 'feedback' ? !note.trim() : !checked} onClick={() => visit(mode)}>
        {mode === 'feedback' ? '提交意见' : '确认并反馈'}</button></Actions>
  </>;
  if (mode === 'sent' || mode === 'confirmed') return <>
    <Result title={mode === 'sent' ? '修改意见已提交' : '已确认报价'}>{q.name} V{q.version} · {money(q.total)}</Result>
    <Actions><button className="aq-main" onClick={() => visit('open')}>返回报价</button></Actions>
  </>;
  const save = () => run('正在生成图片', async () => {
    await request('/visit', { id, code, action:'open' });
    download(new File([await exportBlob(canvas.current,q,defaults)], q.name+'_V'+q.version+'.png', { type:'image/png' }));
  });
  return <>
    <header className="aq-brand"><strong>收到的报价单</strong>{info.download && <button aria-label="下载报价" onClick={save}><ArrowDown /></button>}</header>
    <Paper quote={q} options={defaults} canvas={canvas} />
    {info.confirmedAt ? <p>已确认 V{q.version} · {time(info.confirmedAt)}</p> :
      <Actions>{info.feedback && <button onClick={() => setMode('feedback')}>提出修改</button>}
        <button className="aq-main" onClick={() => setMode('confirm')}>确认报价</button></Actions>}
  </>;
}
