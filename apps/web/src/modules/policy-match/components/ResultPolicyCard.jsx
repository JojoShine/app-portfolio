import PropTypes from 'prop-types';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {DownOutline, RightOutline} from 'antd-mobile-icons';
import {Icon} from './UI';
import {benefitLabel, date, eligibility, statuses} from '../utils/format';

export default function ResultPolicyCard({policy, snapshot, selected, selectionFull, focused, onSelect, benefitCheck}) {
  const [expanded, setExpanded] = useState(false);
  const to = '/policy-match/policies/'+policy.id+'?match='+snapshot;
  const conditions = policy.explanations || [];
  const matched = conditions.filter(r=>r.status==='matched').length;
  const missing = conditions.filter(r=>r.status==='missing');
  const unmatched = conditions.filter(r=>r.status==='unmatched');
  const issue = unmatched[0] || missing[0];
  const existing = benefitCheck?.existing;
  const blocked = benefitCheck?.blocked;
  const expired = policy.eligibility==='expired';
  const decision = policy.eligibility==='potential' ? '待补充' : eligibility[policy.eligibility];
  const title = <>
    <span className="pm-result-title"><strong>{policy.title}</strong><b>{policy.benefit}</b></span>
    <span className="pm-result-meta">{policy.category} · {policy.channel==='internal'?'站内申报':'外部办理'} · {date(policy.endsAt)}截止</span>
  </>;

  return <article className={'pm-result-card'+(selected?' is-selected':'')+(focused?' is-focused':'')}>
    {onSelect ? <label className="pm-result-choice">
      <input type="checkbox" checked={selected} disabled={!selected&&selectionFull} onChange={onSelect} aria-label={'加入对比：'+policy.title}/>
      <span className="pm-result-main">{title}</span>
    </label> : <Link className="pm-result-main" to={to}>{title}</Link>}
    {issue && !expired && <p className="pm-result-hint">{unmatched.length?'未满足':'需确认'} · {issue.label}</p>}
    <div className="pm-result-status">
      <button className="pm-result-toggle" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        <span className={'pm-decision '+policy.eligibility}>
          <Icon name={policy.eligibility==='eligible'?'check':'info'} size={15}/>{decision}
        </span>
        {!expired && <span>匹配度 {policy.score}%</span>}
        <DownOutline/>
      </button>
      {(!onSelect || blocked || existing) && <Link className={'pm-result-link'+(blocked?' is-blocked':'')} to={to}>
        {blocked ? '互斥受限' : existing ? (statuses[existing.status] || '已有记录') : '详情'}<RightOutline/>
      </Link>}
    </div>
    {expanded && <div className="pm-result-reason">
      <div className="pm-result-facts">
        <span>已满足 <b>{matched}</b></span>
        <span>待补充 <b>{missing.length}</b></span>
        <span>未满足 <b>{unmatched.length}</b></span>
      </div>
      <p>{benefitLabel(benefitCheck)} · 匹配度仅反映条件满足程度。</p>
      <Link to={to}>查看逐项依据 <RightOutline/></Link>
    </div>}
  </article>;
}

ResultPolicyCard.propTypes = {
  policy:PropTypes.object.isRequired, snapshot:PropTypes.string.isRequired,
  selected:PropTypes.bool, selectionFull:PropTypes.bool, focused:PropTypes.bool,
  onSelect:PropTypes.func, benefitCheck:PropTypes.object,
};
