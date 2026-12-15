import {useCallback, useEffect, useRef, useState} from 'react';
import PropTypes from 'prop-types';
import {Link, useNavigate} from 'react-router-dom';
import {Header, Icon, Notice, State} from '../components/UI';
import Composer from '../components/Composer';
import PolicyWave from '../components/PolicyWave';
import useProfileFlow from '../hooks/useProfileFlow';
import useResource from '../hooks/useResource';
import {policyService} from '../services/policy.service';
import {askAdvisor} from '../services/matching.service';
import {parseAnswer, questionsFor, units} from '../utils/advisor';

export default function AdvisorPage({advisor}) {
  const {id, subject, question} = advisor;
  const navigate = useNavigate();
  const profile = useProfileFlow(subject, advisor.answers);
  const policy = useResource(useCallback(() => policyService.get(id), [id]));
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [followUp, setFollowUp] = useState(null);
  const replyRef = useRef(null);
  const [asking, setAsking] = useState(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (followUp) replyRef.current?.scrollIntoView({block:'start'});
  }, [followUp]);
  const busy = profile.busy || asking;
  const items = policy.data ? questionsFor(policy.data).filter(item =>
    item.key !== 'startupYears' || profile.payload.startup !== '否') : [];
  const field = items[step];
  const value = field && profile.payload[field.key];
  const number = field?.type === 'number';
  const multi = field?.type === 'multi';
  const last = step === items.length-1;
  const inactive = !policy.data?.active || new Date(policy.data?.endsAt) <= new Date();

  function select(answer) {
    setError('');
    profile.setPayload(prev => ({...prev, [field.key]:answer}));
  }

  async function next(answer) {
    if (busy) return;
    const parsed = number && answer !== null ? parseAnswer(field,String(answer ?? '')) : answer;
    if (parsed === undefined) {
      setError(number ? '请填写有效的'+field.label : '请选择一项，或输入“不确定”');
      return;
    }
    const payload = {...profile.payload,[field.key]:parsed};
    if (id === 'startup' && payload.startup === '否') payload.startupYears = null;
    profile.setPayload(payload);
    setError('');
    if (!last) {
      setFollowUp(null);
      setStep(step+1);
      window.scrollTo(0,0);
      return;
    }
    if (!items.some(item => payload[item.key] != null && payload[item.key] !== '')) {
      setError('至少需要一项信息才能匹配，请先补充答案。');
      return;
    }
    if (await profile.save(payload)) {
      navigate('/policy-match/analyze', {state:{confirmedProfile:subject, focus:id}});
    }
  }

  async function respond(text) {
    if (busy || request.current) return false;
    const answer = parseAnswer(field,text);
    if (answer === undefined) {
      const controller = new AbortController();
      request.current = controller;
      setAsking(true);
      setError('');
      try {
        const data = await askAdvisor({subjectType:subject, message:text, policyId:id, field:field.key}, controller.signal);
        const suggestion = data.answers?.[field.key];
        if (suggestion !== undefined) select(suggestion);
        setFollowUp({text, reply:data.reply, suggested:suggestion !== undefined});
        return true;
      } catch (err) {
        if (!controller.signal.aborted) setError(err.status === 400 ? err.message : '智能顾问暂不可用，可直接填写上方选项，或输入“不确定”。');
        return false;
      } finally {
        request.current = null;
        if (!controller.signal.aborted) setAsking(false);
      }
    }
    if (!last && field.key !== 'startup') next(answer);
    else select(answer);
    return true;
  }

  return <div className="pm-chat pm-advisor">
    <Header title="政策智能匹配" action={<Link to="/policy-match" aria-label="发起新提问"><Icon name="edit" size={20}/></Link>}/>
    <div className="pm-chat-body">
      <p className="pm-utterance">{question}</p>
      <div className="pm-advisor-name"><PolicyWave mini/>政策顾问
        <small>{advisor.offline ? '基础匹配' : 'DeepSeek'}</small>
      </div>
      <State {...policy} retry={policy.reload}><State {...profile.resource} retry={profile.resource.reload}>
        {inactive || !field ? <Notice>这项政策暂时无法匹配，<Link to="/policy-match/policies">查看其他政策</Link></Notice> : <>
          <p className="pm-reply">{advisor.reply || '智能顾问暂不可用，仍可按政策条件逐项匹配。'}
            <Link to={'/policy-match/policies/'+id}>查看「{policy.data.title}」</Link></p>
          {followUp && <div ref={replyRef} className="pm-follow-up" role="status">
            <p className="pm-utterance">{followUp.text}</p>
            <p className="pm-reply">{followUp.reply}</p>
          </div>}
          <section aria-live="polite" key={field.key}>
            <div className="pm-ask"><h2>{field.question}</h2>
              <span>0{step+1} <small>/ 0{items.length}</small></span></div>
            {number ? <label className="pm-number"><input aria-label={field.label} disabled={busy} type="text"
              inputMode={field.key==='rdRatio'?'decimal':'numeric'} maxLength={12}
              value={value ?? ''} placeholder={'请输入'+field.label} onChange={e => select(e.target.value)}
              onKeyDown={e => {if(e.key==='Enter'&&!e.nativeEvent.isComposing) next(value);}}/>
              <span>{units[field.key]}</span>
            </label> : <div className={'pm-choices'+(multi?' pm-multiple':'')}>
              {field.options.map(option => {
                const checked = multi ? value?.includes(option) : option===value;
                return <button key={option} aria-pressed={!!checked} disabled={busy}
                  onClick={() => select(multi ? checked ? value.filter(v=>v!==option) : [...(value||[]),option] : option)}>
                  {option}<i>{checked && <Icon name="check" size={14}/>}</i></button>;
              })}
              {multi && <button aria-pressed={Array.isArray(value)&&!value.length} disabled={busy} onClick={() => select([])}>暂无以上资质</button>}
            </div>}
            {value===null && <p className="pm-answer-note">此项暂不确定，结果中会提示待补充。</p>}
            {(followUp?.suggested || advisor.answers?.[field.key] !== undefined) &&
              <p className="pm-answer-note">根据你的描述预填，请核对后继续。</p>}
            <Notice error>{error || profile.error}</Notice>
            <div className="pm-question-actions">
              {step>0 && <button className="pm-secondary" disabled={busy}
                onClick={() => {setStep(step-1);setError('');setFollowUp(null);}}>上一步</button>}
              <button className="pm-primary" disabled={busy} onClick={() => next(value)}>
                {profile.busy?'正在保存…':last?'保存并匹配':'下一步'} <Icon name="arrow" size={19}/>
              </button>
            </div>
            <p className="pm-answer-note"><Icon name="shield" size={16}/>
              {last?'确认后将更新匹配资料，不会提交申报。':field.key==='education'?'仅用于政策匹配，无需提供学历证明':'不确定时，可在下方输入“不确定”'}</p>
          </section>
        </>}
      </State></State>
    </div>
    {field && !inactive && profile.resource.data && <Composer key={field.key} placeholder="直接回答，或追问这项政策" onSend={respond} busy={busy}/>}
  </div>;
}
AdvisorPage.propTypes = {advisor:PropTypes.shape({
  id:PropTypes.string.isRequired, subject:PropTypes.string.isRequired, question:PropTypes.string.isRequired,
  answers:PropTypes.object, reply:PropTypes.string, offline:PropTypes.bool,
}).isRequired};
