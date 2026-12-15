import '../styles/pages/home.css';
import {useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {Header, Section, Icon, State, ApplicationCard} from '../components/UI';
import PolicyWave from '../components/PolicyWave';
import Composer from '../components/Composer';
import {usePolicy} from '../components/PolicyContext';
import useDashboard from '../hooks/useDashboard';
import {date, isActive} from '../utils/format';
import {topics, findTopic} from '../utils/advisor';
import {askAdvisor} from '../services/matching.service';

function Services() {
  const resource = useDashboard();
  const data = resource.data;
  const match = data?.matches[0];
  const active = data?.applications.filter(isActive) || [];
  const deadlines = data?.policies.filter(p => p.active && new Date(p.endsAt) > new Date())
    .sort((a,b) => new Date(a.endsAt) - new Date(b.endsAt)).slice(0,2);
  return <>
    <nav className="pm-service-links">{[
      ['clock','历史匹配','history'], ['document','我的申报','records'], ['book','政策库','policies'],
      ['user','我的资料','account'], ['star','我的收藏','favorites'], ['info','申报指南','guide'],
    ].map(([icon,label,path]) => <Link key={path} to={'/policy-match/'+path}><Icon name={icon} size={19}/>{label}</Link>)}</nav>
    <Link className="pm-primary" to="/policy-match/analyze">完整匹配 <Icon name="arrow"/></Link>
    <State {...resource} retry={resource.reload}>{data && <>
      {match && <Section title="最近匹配" to={'/policy-match/results/'+match.id} link="查看报告">
        <p>{date(match.createdAt)} · {match.results.filter(p => p.eligibility==='eligible').length} 项符合条件</p>
      </Section>}
      {!!active.length && <Section title="办理中" to="/policy-match/records">{active.slice(0,2).map(a =>
        <ApplicationCard key={a.id} application={a}/>)}</Section>}
      {!!deadlines.length && <div className="pm-home-schedule"><Section title="申报日程" to="/policy-match/policies">
        <div className="pm-timeline">{deadlines.map(p =>
          <Link key={p.id} to={'/policy-match/policies/'+p.id}><i/><time dateTime={p.endsAt}>{date(p.endsAt)}</time><strong>{p.title}截止</strong></Link>)}
        </div>
      </Section></div>}
    </>}</State>
  </>;
}

export default function HomePage() {
  const {subjectType, setSubjectType} = usePolicy();
  const [group, setGroup] = useState(0);
  const [unknown, setUnknown] = useState('');
  const [asking, setAsking] = useState(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const navigate = useNavigate();

  async function ask(question, fallback) {
    if (request.current) return false;
    const controller = new AbortController();
    request.current = controller;
    setUnknown('');
    setAsking(true);
    let advisor;
    try {
      const data = await askAdvisor({message:question, subjectType}, controller.signal);
      if (!data.policyId) {
        setUnknown(data.reply);
        return false;
      }
      advisor = {question, subject:data.subjectType, id:data.policyId, reply:data.reply, answers:data.answers};
    } catch (error) {
      if (controller.signal.aborted) return false;
      if (error.status === 400) {
        setUnknown(error.message);
        return false;
      }
      const topic = fallback || findTopic(question, subjectType);
      if (!topic) {
        setUnknown('智能顾问暂不可用，请稍后重试，或直接选择常见问题。');
        return false;
      }
      advisor = {...topic, question, offline:true};
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setAsking(false);
    }
    if (controller.signal.aborted) return false;
    setSubjectType(advisor.subject);
    navigate('/policy-match/profile',{state:{advisor}});
    return true;
  }
  return <div className="pm-page-home pm-chat">
    <Header title="政策智能匹配" back={null} action={<button disabled={asking} aria-label="历史匹配与更多服务"
      onClick={() => {setOpen(true); dialog.current.showModal();}}><Icon name="history" size={21}/></button>}/>
    <div className="pm-chat-body">
      <PolicyWave/>
      <div className="pm-welcome"><h1>想找什么政策？</h1><p aria-live="polite">{asking?'正在查找相关政策…':'说说你的情况，我来帮你筛选'}</p></div>
      <div className="pm-prompts">
        <div className="pm-topics" role="group" aria-label="匹配主体">
          {['personal','company'].map(type => <button disabled={asking} key={type} aria-pressed={subjectType===type}
            onClick={() => {setSubjectType(type);setGroup(0);setUnknown('');}}>{type==='personal'?'个人':'企业'}</button>)}
          <button disabled={asking} onClick={() => setGroup(1-group)}><Icon name="refresh" size={15}/>换一组</button>
        </div>
        {topics[subjectType].slice(group*3,group*3+3).map(([id,icon,text]) =>
          <button className="pm-suggestion" key={text} disabled={asking} onClick={() => ask(text,{id,subject:subjectType})}>
            <Icon name={icon} size={20}/>{text}<Icon name="diagonal" size={17}/>
          </button>)}
        {unknown && <div className="pm-unknown" role="status">{unknown}<br/>
          <Link to="/policy-match/policies">浏览政策库</Link>、<Link to="/policy-match/analyze">完整匹配</Link>。</div>}
      </div>
    </div>
    <Composer placeholder="描述你的情况，或直接提问" onSend={ask} busy={asking}/>
    <dialog className="pm-services" ref={dialog} aria-label="我的政策服务"
      onClose={() => setOpen(false)} onClick={e => {if (e.target===dialog.current) dialog.current.close();}}>
      <div>
        <div className="pm-service-title"><h2>{subjectType==='personal'?'个人':'企业'}政策服务</h2>
          <button onClick={() => dialog.current.close()}>关闭</button></div>
        {open && <Services/>}
      </div>
    </dialog>
  </div>;
}
