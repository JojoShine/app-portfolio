import '../styles/pages/policies.css';
import {useCallback, useState} from 'react';
import {Link, useLocation, useParams, useSearchParams} from 'react-router-dom';
import {Header, Hero, Icon, State, PolicyCard, Empty} from '../components/UI';
import {usePolicy} from '../components/PolicyContext';
import {policyService} from '../services/policy.service';
import {matchingService} from '../services/matching.service';
import useResource from '../hooks/useResource';
import ResultPolicyCard from '../components/ResultPolicyCard';
import PolicySortSelect from '../components/PolicySortSelect';
import PolicyWave from '../components/PolicyWave';
import {time} from '../utils/format';

export default function PoliciesPage() {
  const {id} = useParams();
  const [params] = useSearchParams();
  const {subjectType, setSubjectType} = usePolicy();
  const resource = useResource(useCallback(() => id ? matchingService.get(id) : policyService.list(subjectType), [id,subjectType]));
  const [query, setQuery] = useState(params.get('q') || '');
  const [category, setCategory] = useState('全部');
  const [sort, setSort] = useState('score');
  const [filterOpen, setFilterOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [selected, setSelected] = useState([]);
  const focusId = useLocation().state?.focus;
  const report = id ? resource.data : null;
  const rows = (id ? report?.results : resource.data) || [];
  const eligible = rows.filter(p => p.eligibility === 'eligible').length;
  const pending = rows.filter(p => p.eligibility === 'potential').length;
  const profile = report?.profile || {};
  const company = report?.subjectType === 'company';
  const profileSummary = (company ? [profile.industry, profile.projectStage] : [profile.education, profile.employment, profile.qualification])
    .filter(Boolean).join(' · ');
  const filtering = Boolean(query.trim()) || category !== '全部' || sort !== 'score';

  // Keep the policy the user asked about visible even when it fails a requirement.
  const related = p => p.id === focusId || ['eligible','potential'].includes(p.eligibility);
  const filtered = rows.filter(p =>
    (!id || showAll || related(p)) &&
    (category === '全部' || p.category === category) &&
    (p.title+' '+p.category+' '+p.description).includes(query.trim())
  ).sort((a,b) => {
    if (sort === 'deadline') return new Date(a.endsAt) - new Date(b.endsAt);
    if (sort === 'amount') return b.amount - a.amount;
    return Number(b.id === focusId) - Number(a.id === focusId) || (b.score || 0) - (a.score || 0);
  });

  function resetFilters() {
    setQuery('');
    setCategory('全部');
    setSort('score');
  }

  function toggleSelection(policyId) {
    setSelected(ids => ids.includes(policyId) ? ids.filter(v => v !== policyId) : ids.length < 2 ? [...ids,policyId] : ids);
  }

  const filters = <>
    <div className="pm-filters">
      <div className="pm-search"><Icon name="search" size={20}/>
        <input type="search" placeholder="搜索政策名称" aria-label="搜索政策名称" value={query} onChange={e=>setQuery(e.target.value)}/>
      </div>
      <PolicySortSelect value={sort} onChange={setSort}/>
    </div>
    <div className="pm-chips" role="group" aria-label="政策分类">
      {['全部',...new Set(rows.map(p=>p.category))].map(c=>
        <button aria-pressed={category===c} className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}
    </div>
  </>;

  if (!id) return <>
    <Header title="政策库"/>
    <div className="pm-content pm-page-policies">
      <Hero title="浏览政策" subtitle={subjectType==='personal'?'个人 · 人才、就业和创业支持':'企业 · 科技创新与经营支持'}/>
      <div className="pm-segments" aria-label="政策类型" role="group">{['personal','company'].map(type=>
        <button key={type} className={type===subjectType?'active':''} aria-pressed={type===subjectType}
          onClick={()=>{setSubjectType(type);setCategory('全部');}}>{type==='personal'?'个人':'企业'}</button>)}</div>
      {filters}
      <State {...resource} retry={resource.reload}>
        <p className="pm-muted">{filtered.length}项政策 · 演示数据</p>
        {filtered.length ? filtered.map(p => <PolicyCard key={p.id} policy={p}/>) :
          <Empty title="没有找到符合筛选的政策" text="试试其他关键词，或完善画像后重新匹配" to="/policy-match/profile"/>}
      </State>
    </div>
  </>;

  return <>
    <Header title="匹配结果" action={<Link to="/policy-match/history" aria-label="历史匹配"><Icon name="history" size={21}/></Link>}/>
    <div className={'pm-content pm-page-policies pm-page-results'+(comparing?' is-comparing':'')}>
      <State {...resource} retry={resource.reload}>{report && <>
        <section className="pm-results-hero">
          <PolicyWave/>
          <h1>{eligible ? <><em>{eligible}</em> 项政策符合条件</> :
            pending ? <><em>{pending}</em> 项政策待确认</> : '暂无符合条件的政策'}</h1>
          <div className="pm-results-meta">
            <span>{company?'企业':'个人'} · {profileSummary || time(report.createdAt)}</span>
            <Link to="/policy-match/profile" onClick={()=>setSubjectType(report.subjectType)}>修改资料</Link>
          </div>
        </section>
        <div className="pm-results-tools">
          <div role="group" aria-label="结果范围" className="pm-results-tabs">
            <button aria-pressed={!showAll} onClick={()=>setShowAll(false)}>推荐</button>
            <button aria-pressed={showAll} onClick={()=>setShowAll(true)}>全部 <small>{rows.length}</small></button>
          </div>
          <button aria-expanded={filterOpen} aria-controls="pm-result-filters" onClick={()=>setFilterOpen(!filterOpen)}>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M2 6h3m4 0h9M2 14h9m4 0h3"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/>
            </svg>筛选
          </button>
          {rows.length > 1 && <button aria-pressed={comparing} onClick={() => {setComparing(!comparing);setSelected([]);}}>
            {comparing?'取消对比':'对比'}
          </button>}
        </div>
        <div id="pm-result-filters" hidden={!filterOpen}>{filterOpen && filters}</div>
        {filtering && filtered.length>0 && <div className="pm-filter-summary">
          <span>{[query.trim(),category!=='全部' && category,sort==='amount' && '支持力度',sort==='deadline' && '截止时间'].filter(Boolean).join(' · ')} · {filtered.length} 项</span>
          <button onClick={resetFilters}>清空筛选</button>
        </div>}
        {filtered.length ? filtered.map(p =>
          <ResultPolicyCard key={p.id} policy={p} snapshot={id} benefitCheck={report.benefitChecks?.[p.id]}
            focused={p.id===focusId} selected={selected.includes(p.id)} selectionFull={selected.length===2}
            onSelect={comparing ? ()=>toggleSelection(p.id) : undefined}/>
        ) : <div className="pm-results-empty">
          <h2>{filtering?'没有符合筛选的政策':rows.length?'可查看每项政策的具体要求':'请更新资料后重新匹配'}</h2>
          {filtering && <button className="pm-secondary" onClick={resetFilters}>清空筛选</button>}
          {!filtering && !showAll && rows.length>0 && <button className="pm-secondary" onClick={()=>setShowAll(true)}>查看全部政策</button>}
          {!filtering && !rows.length && <Link className="pm-secondary" to="/policy-match">重新匹配</Link>}
        </div>}
        <footer className="pm-report-note">
          <p>{time(report.createdAt)} · 共核对 {rows.length} 项政策</p>
          <p>演示结果仅供参考，申报资格以主管部门审核为准。</p>
        </footer>
        {comparing && <div className="pm-actionbar">
          <div className="pm-results-selection" aria-live="polite">
            <strong>已选 {selected.length} / 2</strong>
            {selected.length>0 && <button onClick={()=>setSelected([])}>清空</button>}
          </div>
          {selected.length===2 ?
            <Link className="pm-primary" to={'/policy-match/compare/'+id+'?ids='+selected.join(',')}>对比政策 <Icon name="arrow"/></Link> :
            <button className="pm-primary" disabled>{selected.length?'再选一项':'请选择两项'}</button>}
        </div>}
      </>}</State>
    </div>
  </>;
}
