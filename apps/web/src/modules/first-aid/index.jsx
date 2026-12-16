import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useMatch, useNavigate } from 'react-router-dom';
import P from 'prop-types';
import {
  Bell, BookOpen, BookmarkSimple, CaretDown, CaretLeft, CaretRight, CaretUp,
  CaretDoubleDown, CaretDoubleUp, Clock, DotsNine, ArrowSquareOut, MagnifyingGlass,
  Phone, SpeakerHigh, StopCircle, Warning, Waveform, X,
} from '@phosphor-icons/react';
import { Toast } from 'antd-mobile';
import { sections, topics, searchTopics } from './handbook';
import { mainland, reviewed, sourcesFor } from './sources';
import QuickIcon from './QuickIcons';
import './style.css';

const root = '/first-aid';
const savedKey = 'first-aid.saved.v1';
const groups = sections.map((_, index) => topics.filter((t) => t.section === index));
const byId = new Map(topics.map((topic) => [topic.id, topic]));
const photo = ['heart', 'thermometer', 'plaster', 'gauze', 'ring', 'bottle'];
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function loadSaved() {
  try {
    const data = JSON.parse(localStorage.getItem(savedKey) || '[]');
    return Array.isArray(data) ? data.filter((id) => byId.has(id)) : [];
  } catch {
    return [];
  }
}

function CallButton() {
  return <a className="fa-dial" href="tel:120"><Phone weight="fill" />拨打 120</a>;
}

function Panel({ title, children, close, footer }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="fa-panel" aria-label={title} onClose={close}
      onClick={(event) => { if (event.target === ref.current) ref.current.close(); }}>
      <div>
        <header>
          <h2>{title}</h2>
          <button className="fa-round" aria-label="关闭" onClick={() => ref.current.close()}><X /></button>
        </header>
        <div className="fa-panel-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </dialog>
  );
}
Panel.propTypes = { title: P.string.isRequired, children: P.node.isRequired, close: P.func.isRequired, footer: P.node };

function ReadAloud({ topic }) {
  const [reading, setReading] = useState(false);
  const utterance = useRef(null);
  function stop() {
    if (!utterance.current) return;
    utterance.current = null;
    window.speechSynthesis.cancel();
  }
  useEffect(() => stop, []);
  function toggle() {
    if (reading) {
      stop();
      setReading(false);
      return;
    }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      Toast.show('此浏览器不支持朗读，请直接阅读步骤');
      return;
    }
    const sentences = [topic.title, topic.hint + '，' + topic.key, ...topic.steps.flatMap(([label, text], i) =>
      ['第' + (i + 1) + '步，' + label, text]), '特别提醒', topic.warning];
    function speak(i) {
      if (i >= sentences.length) {
        utterance.current = null;
        setReading(false);
        return;
      }
      const text = sentences[i].replaceAll('100–120', '一百至一百二十').replaceAll('120', '幺二零')
        .replaceAll('次/分', '次每分钟').replaceAll('–', '至').replaceAll('AED', 'A E D');
      const line = new SpeechSynthesisUtterance(text);
      utterance.current = line;
      line.lang = 'zh-CN';
      line.onend = () => { if (utterance.current === line) speak(i + 1); };
      line.onerror = () => {
        if (utterance.current !== line) return;
        utterance.current = null;
        setReading(false);
        Toast.show('未能朗读，请检查设备语音设置');
      };
      window.speechSynthesis.speak(line);
    }
    setReading(true);
    speak(0);
  }
  return <button className="fa-read" onClick={toggle} aria-pressed={reading}>
    {reading ? <><StopCircle />停止</> : <><SpeakerHigh />朗读</>}
  </button>;
}
ReadAloud.propTypes = { topic: P.object.isRequired };

function Directory({ show, query, setQuery }) {
  const [closed, setClosed] = useState([]);
  const [listening, setListening] = useState(false);
  const mic = useRef(null);
  const field = useRef(null);
  useEffect(() => () => {
    if (mic.current) {
      mic.current.onerror = null;
      mic.current.abort();
    }
  }, []);
  function listen() {
    if (mic.current) {
      mic.current.stop();
      return;
    }
    if (!Recognition) {
      Toast.show('浏览器不支持语音搜索，请输入关键词');
      field.current.focus();
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'zh-CN';
    recognition.onresult = (event) => setQuery(event.results[0][0].transcript.replace(/[。！？]$/, ''));
    recognition.onerror = () => Toast.show('未能识别语音，请检查麦克风权限或输入关键词');
    recognition.onend = () => {
      mic.current = null;
      setListening(false);
    };
    try {
      recognition.start();
      mic.current = recognition;
      setListening(true);
    } catch {
      Toast.show('语音搜索启动失败，请输入关键词');
    }
  }
  const matches = searchTopics(query);
  const allClosed = closed.length === sections.length - 1;
  return (
    <>
      <div className="fa-search">
        <MagnifyingGlass />
        <input ref={field} type="search" placeholder={listening ? '请说出症状…' : '搜索症状或意外情况'}
          aria-label="搜索症状或意外情况" value={query} onChange={(e) => setQuery(e.target.value)} />
        {query && <button aria-label="清空搜索" onClick={() => { setQuery(''); field.current.focus(); }}><X /></button>}
        <button aria-label={listening ? '停止识别' : '语音搜索'} onClick={listen} aria-pressed={listening}>
          {listening ? <StopCircle /> : <Waveform />}
        </button>
      </div>
      <div className="fa-emergency">
        <a href="tel:120"><span><Phone weight="fill" /></span>紧急呼救 <strong>120</strong></a>
        <button onClick={() => show('呼救指南')}>呼救指南<CaretRight /></button>
      </div>
      {query.trim() ? (
        <section className="fa-results">
          <h2 aria-live="polite">搜索结果 · {matches.length}</h2>
          {matches.length ? <TopicLinks items={matches} /> :
            <p className="fa-empty"><MagnifyingGlass />没找到匹配条目，请换个关键词。<br />危急时立即拨 120。</p>}
        </section>
      ) : (
        <>
          <div className="fa-heading"><h2>紧急速查</h2><i />06</div>
          <div className="fa-quick">
            {groups[0].map((item) => <Link key={item.id} to={root + '/' + item.id} state={{ directory: true }}>
              <QuickIcon id={item.id} />{item.title}
            </Link>)}
          </div>
          <div className="fa-heading">
            <h2>按情况查找</h2>
            <button onClick={() => setClosed(allClosed ? [] : sections.slice(1))}>
              {allClosed ? <><CaretDoubleDown />全部展开</> : <><CaretDoubleUp />全部收起</>}
            </button>
          </div>
          {sections.slice(1).map((name, i) => {
            const collapsed = closed.includes(name);
            return (
              <section className="fa-group" key={name}>
                <h3>
                  <button aria-expanded={!collapsed}
                    onClick={() => setClosed(collapsed ? closed.filter((s) => s !== name) : [...closed, name])}>
                    <i style={{ backgroundPositionY: i * 25 + '%' }} />
                    {name}{collapsed ? <CaretDown /> : <CaretUp />}
                  </button>
                </h3>
                {!collapsed && <TopicLinks items={groups[i + 1]} grid />}
              </section>
            );
          })}
        </>
      )}
      <button className="fa-source" onClick={() => show('内容来源与使用说明')}>内容来源与使用说明<CaretRight /></button>
    </>
  );
}
Directory.propTypes = { show: P.func.isRequired, query: P.string.isRequired, setQuery: P.func.isRequired };

function TopicLinks({ items, close, grid }) {
  return <div className={grid ? 'fa-links' : 'fa-list'}>
    {items.map(({ title, id, section }) => <Link key={id} state={{ directory: true }} onClick={close} to={root + '/' + id}>
      <span>{title}</span>{!grid && <small>{sections[section]}</small>}<CaretRight />
    </Link>)}
  </div>;
}
TopicLinks.propTypes = { items: P.array.isRequired, close: P.func, grid: P.bool };

function Article({ topic, show }) {
  const related = byId.get(topic.related);
  const keyParts = topic.key.split(/(\d+(?:–\d+)?)/);
  return (
    <>
      <div className="fa-key">
        <strong>
          {topic.key.includes('分钟') && <Clock />}
          <span>{keyParts.map((part, i) => i % 2 ? <b key={i}>{part}</b> : part)}</span>
        </strong>
        <span>{topic.hint}</span>
      </div>
      <section className="fa-steps">
        <header><h2>处理步骤</h2><ReadAloud topic={topic} /></header>
        <ol className="fa-timeline">
          {topic.steps.map(([label, text]) =>
            <li key={label}><h3>{label}</h3><p>{text}</p></li>)}
        </ol>
      </section>
      <aside className="fa-warning">
        <h3>{topic.id === 'animal-bite' ? <Bell /> : <Warning />}特别提醒</h3>
        <p>{topic.warning}</p>
      </aside>
      <button className="fa-source" onClick={() => show('资料来源与适用范围')}>
        <BookOpen />资料来源与适用范围<CaretRight />
      </button>
      {related && <Link className="fa-related" to={root + '/' + related.id} state={{ article: true }}>
        相关急救 · {related.title}<CaretRight />
      </Link>}
      <footer className="fa-footer">
        <Link to={root} replace><DotsNine weight="bold" />返回目录</Link>
        <CallButton />
      </footer>
    </>
  );
}
Article.propTypes = { topic: P.object.isRequired, show: P.func.isRequired };

export default function FirstAid() {
  const navigate = useNavigate();
  const location = useLocation();
  const match = useMatch(root + '/:slug');
  const topic = byId.get(match?.params.slug);
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState(loadSaved);
  const [panel, show] = useState('');
  const bookmarked = saved.includes(topic?.id);
  const home = useMatch(root);
  const close = () => show('');
  const fromApp = location.state?.directory || location.state?.article;
  useEffect(() => {
    const oldTitle = document.title;
    document.title = topic ? topic.title + ' · 急救手册' : '急救手册';
    return () => { document.title = oldTitle; };
  }, [topic]);
  function bookmark() {
    if (!topic) {
      show('我的收藏');
      return;
    }
    const next = bookmarked ? saved.filter((id) => id !== topic.id) : [...saved, topic.id];
    setSaved(next);
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
      Toast.show(bookmarked ? '已取消收藏' : '已加入本机收藏');
    } catch {
      Toast.show('无法保存到本机，仅本次访问有效');
    }
  }
  if (!home && !topic) return <Navigate to={root} replace />;
  const image = topic ? (['burn', 'animal-bite'].includes(topic.id) ? topic.id : photo[topic.section]) : 'kit';
  return (
    <div className={'fa ' + (topic ? 'fa-detail' : 'fa-home')}>
      <header className={'fa-hero fa-' + image}>
        <div className="fa-nav">
          <button aria-label="返回" className="fa-round" onClick={() => {
            if (!topic && query) setQuery('');
            else if (topic && !fromApp) navigate(root, { replace: true });
            else if (window.history.state?.idx > 0) navigate(-1);
            else navigate(topic ? root : '/showcase/first-aid', { replace: true });
          }}><CaretLeft /></button>
          <button aria-label={topic ? (bookmarked ? '取消收藏' : '收藏') : '我的收藏'}
            aria-pressed={topic ? bookmarked : undefined} className="fa-round" onClick={bookmark}>
            <BookmarkSimple weight={bookmarked ? 'fill' : 'regular'} />
          </button>
        </div>
        <div className="fa-title">
          <span>{topic ? sections[topic.section] : 'FIRST AID'}</span>
          <h1 className={topic?.title.length > 5 ? 'fa-long' : ''}>{topic?.title || '急救手册'}</h1>
          {!topic && <button onClick={() => show('适用范围')}>成人版<CaretDown /></button>}
        </div>
      </header>
      {topic ? <Article key={topic.id} topic={topic} show={show} /> :
        <Directory show={show} query={query} setQuery={setQuery} />}
      {panel && (
        <Panel title={panel} close={close} footer={panel === '呼救指南' && <CallButton />}>
          {panel === '我的收藏' ? (
            saved.length ? <TopicLinks items={saved.map((id) => byId.get(id))} close={close} /> :
              <p className="fa-empty"><BookmarkSimple />暂无收藏<br />打开条目，点右上角书签即可保存在本机。</p>
          ) : panel === '呼救指南' ? (
            <>
              <ol className="fa-timeline">
                <li>
                  <h3>先确保安全，尽快拨打 120</h3>
                  <p>打开免提，听从调度员指引。有人在场时，请具体指定一人呼救。</p>
                </li>
                <li>
                  <h3>说清位置和情况</h3>
                  <p>报出城市、街道、楼栋、楼层、门牌及附近地标。说明发生了什么、人数、是否清醒、有无正常呼吸或大出血。</p>
                </li>
                <li>
                  <h3>留下回电号码</h3>
                  <p>按调度员要求结束通话，保持电话畅通。有人陪护患者时，可另派人到路口接车。</p>
                </li>
              </ol>
              <a className="fa-ref" href={mainland.url} target="_blank" rel="noreferrer">{mainland.title}<ArrowSquareOut /></a>
            </>
          ) : (
            <>
              <h3>{topic ? topic.title + ' · 成人' : '中国大陆 · 成人版'}</h3>
              <p>供公众现场急救速查，不能替代专业诊疗或实操培训。婴幼儿、儿童的处置方法不同，请向 120 求助。</p>
              <p>先确认现场安全。危急时立即拨 120，按调度员指引施救。境外请使用当地急救号码。</p>
              <p>本版按公开指南整理，核对日期为 {reviewed}。内容随版本更新，查阅原文需要联网。外文资料中的呼救号码以当地为准。</p>
              {!topic && <p>收藏仅保存在本机。语音搜索和朗读由浏览器提供，可能使用在线语音服务，请勿说出个人信息。</p>}
              <h3>参考资料</h3>
              {sourcesFor(topic).map(({ title, url }) =>
                <a className="fa-ref" key={url} href={url} target="_blank" rel="noreferrer">{title}<ArrowSquareOut /></a>)}
            </>
          )}
        </Panel>
      )}
    </div>
  );
}
