import { useEffect, useRef, useState } from 'react';
import P from 'prop-types';
import { ArrowUp, Keyboard, Microphone, Paperclip, MicrophoneSlash } from '@phosphor-icons/react';
import { request, useQuote } from './context';
import { wav } from './audio';
import { Actions, Header, Sheet, Mark, Row } from './UI';

const peaks = [2,2,2,2,2,5,3,10,21,9,31,13,7,3,3,9,15,44,16,29,13,5,9,10,43,64,35,100,31,40,26,7,20,14,34,55,17,35,9,4,3,15,10,20,39,17,9,5,9,4,9,6,4,2,2];

function Wave({ active, compact }) {
  return <div aria-hidden="true" className={'aq-wave' + (compact ? ' compact' : '') + (active ? ' active' : '')}>
    {peaks.map((height, i) => <i key={i} style={{ height: height + '%', animationDelay: -i * .071 + 's' }} />)}
  </div>;
}
Wave.propTypes = { active: P.bool, compact: P.bool };

function Playback({ blob }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const src = URL.createObjectURL(blob);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [blob]);
  return <audio src={url} controls />;
}
Playback.propTypes = { blob: P.object };

export function Voice({ label, submit, children, right, compact }) {
  const { run, setError } = useQuote();
  const [mode, setMode] = useState('');
  const [value, setValue] = useState('');
  const [file, setFile] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [cancel, setCancel] = useState(false);
  const input = useRef();
  const held = useRef();
  const recorder = useRef();
  const timer = useRef();
  const active = mode === 'record';
  useEffect(() => () => {
    clearInterval(timer.current);
    held.current = null;
    if (recorder.current) {
      recorder.current.onstop = null;
      recorder.current.stream.getTracks().forEach(track => track.stop());
    }
  }, []);

  function extract(source, audio) {
    setFile(source);
    setMode(audio ? 'audio' : 'file');
    run(audio ? '正在转写录音' : '正在提取文字', async () => {
      const data = new FormData();
      if (!audio && source.size > 10 * 1024 * 1024) throw Error('附件不能超过 10 MB');
      data.append('file', audio ? await wav(source) : source, audio ? 'voice.wav' : source.name);
      const result = await request('/recognize/' + (audio ? 'audio' : 'document'), data);
      setValue(old => [old, result.text].filter(Boolean).join('\n').slice(0, 6000));
      setMode('check');
      if (result.truncated || value.length + result.text.length > 6000) setError('内容较长，仅保留前 6000 字，请校对后继续。');
    });
  }

  async function start(event, authorized = false) {
    if (held.current || active) return;
    if (!authorized && !sessionStorage.getItem('aq-mic')) { setMode('allow'); return; }
    if (event?.pointerId != null) event.currentTarget.setPointerCapture(event.pointerId);
    const press = { y: event?.clientY, cancel: false };
    held.current = press;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      sessionStorage.setItem('aq-mic', 'yes');
      if (held.current !== press) { stream.getTracks().forEach(t => t.stop()); return; }
      const mic = new MediaRecorder(stream);
      recorder.current = mic;
      const chunks = [];
      mic.ondataavailable = e => chunks.push(e.data);
      mic.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (!press.cancel) extract(new Blob(chunks, { type: mic.mimeType }), true);
      };
      mic.start();
      setMode('record');
      setSeconds(0);
      setCancel(false);
      const began = Date.now();
      timer.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - began) / 1000);
        setSeconds(elapsed);
        if (elapsed >= 120) stop();
      }, 250);
    } catch {
      stream?.getTracks().forEach(t => t.stop());
      held.current = null;
      setMode('denied');
    }
  }

  function stop(discard = false) {
    const press = held.current;
    if (!press) return;
    press.cancel ||= discard;
    held.current = null;
    clearInterval(timer.current);
    if (recorder.current?.state === 'recording') recorder.current.stop();
    setSeconds(0);
    setMode('');
  }
  function leave() { setMode(''); setValue(''); setFile(null); }
  const first = !compact;
  const revising = label === '按住改价';


  const send = async () => {
    const ok = await submit(value.trim());
    if (ok) leave();
  };
  const choosing = ['allow', 'denied'].includes(mode);
  const titles = { allow: '允许使用麦克风', denied: '麦克风未开启', import: '导入需求', text: revising ? '文字改价' : '输入需求', audio: '语音识别', file: '导入需求', check: '校对识别内容' };
  const picker = <input hidden type="file" ref={input} accept=".doc,.docx,.pdf,image/png,image/jpeg,image/webp" onChange={e => {
    const source = e.target.files[0]; e.target.value = ''; if (source) extract(source, false);
  }} />;
  if (mode && !choosing && !active) return <div className="aq-input">
    <Header title={titles[mode]} onBack={leave} right={mode !== 'import' && <button onClick={() => setValue('')}>清空</button>} />
    {picker}
    {mode === 'import' ? <>
      <h1>从资料开始</h1>
      <p>支持 PDF、Word 和图片，单个文件不超过 10 MB。选中后由 DeepSeek 识别，请勿上传敏感资料。</p>
      <button className="aq-main" onClick={() => input.current.click()}><Paperclip />选择文件或拍照</button>
      <Actions><button onClick={() => setMode('text')}>改用文字</button></Actions>
    </> : <>
      {file && (file.name ? <div className="aq-panel">{file.name}</div> : <Playback blob={file} />)}
      {mode === 'audio' || mode === 'file' ? <button className="aq-main" onClick={() => extract(file, mode === 'audio')}>重新识别</button> : null}
      <label>{file ? '核对文字后再发送' : revising ? '改价指令' : '客户需求'}
        <textarea aria-label="报价输入" maxLength={6000} rows={6} autoFocus value={value} onChange={e => setValue(e.target.value)}
          placeholder={revising ? '例如，预约管理里的取消预约降五百。' : '例如，做一个企业官网，展示产品，能在线留言。'} />
      </label>
      <button className="aq-main" disabled={!value.trim()} onClick={send}><ArrowUp size={18} />{revising ? '核对修改' : '发送给 AI'}</button>
      <button className="aq-row" onClick={() => setMode('import')}><Paperclip />补充附件</button>
      {first && mode === 'text' && <div className="aq-hints">
        <h3>也可以这样描述</h3>
        <Row value="企业官网、小程序">项目类型</Row>
        <Row value="展示、预约、支付">主要功能</Row>
        <Row value="时间与预算">交付要求</Row>
      </div>}
      <p>由 DeepSeek 分析，请勿提交敏感信息。</p>
      <Actions><button onClick={leave}><Microphone />切回语音</button></Actions>
    </>}
  </div>;
  return <>
    {active ? <div className="aq-listen"><Mark>正在听</Mark><h1>{first ? '请说出项目类型、功能和希望交付的时间' : revising ? '说出要调整的项目和金额' : '可以一起补充其他变化'}</h1></div> : children}
    <div className="aq-sound">
      <Wave compact={compact && !active} active={active} />
      {first && <div className="aq-ticks">{[0, 5, 10, 15, 20].map(n => <span key={n}>{n}s</span>)}</div>}
      {(first || active) && <strong className="aq-clock">0{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</strong>}
    </div>
    <div className={'aq-deck' + (compact ? ' compact' : '')}>
      {active ? <button onClick={() => stop(true)}>取消</button> : <button onClick={() => setMode('text')}><Keyboard />{revising ? '文字改价' : '打字'}</button>}
      <div><button className={'aq-mic' + (active ? ' live' : '')} aria-label={label} onContextMenu={e => e.preventDefault()}
        onPointerDown={e => { if (!e.button) start(e); }}
        onPointerMove={e => { if (held.current?.y != null) setCancel(held.current.cancel = held.current.y - e.clientY > 60); }}
        onPointerCancel={() => stop(true)} onPointerUp={() => stop()}
        onClick={e => { if (!e.detail) { if (active) stop(); else start(); } }}>
        <span><Microphone size={50} weight="fill" /></span></button>
        <p>{active ? cancel ? '松开取消' : held.current?.y == null ? '点击完成录音' : '松开发送 · 上滑取消' : label}</p>
      </div>
      {active ? <button onClick={() => stop()}>完成</button> : right || <button onClick={() => setMode('import')}><Paperclip />附件</button>}
    </div>
    {choosing && <Sheet title={titles[mode]} close={leave}>
      {mode === 'denied' && <MicrophoneSlash />}
      <p>{mode === 'denied' ? '请在浏览器中开启麦克风权限，或使用键盘输入。' : '录音结束后交给 DeepSeek 转写，最长 120 秒。取消的录音不会发送。请仅使用已获授权的资料。'}</p>
      <div className="aq-pair"><button onClick={() => setMode('text')}>改用文字</button><button className="aq-main" onClick={() => start(null, true)}>授权并录音</button></div>
    </Sheet>}
  </>;
}
Voice.propTypes = { label: P.string, submit: P.func, children: P.node, right: P.node, compact: P.bool };
