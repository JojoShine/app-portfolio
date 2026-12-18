import AppImage from '../../../shared/components/AppImage';
import { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Button,
  Card,
  Input,
  Picker,
  Tabs,
} from 'antd-mobile';
import {
  CalendarOutline,
  CheckCircleFill,
  CheckShieldOutline,
  CloseCircleFill,
  ContentOutline,
  DownOutline,
  EnvironmentOutline,
  ExclamationCircleOutline,
  FileOutline,
  InformationCircleOutline,
  LocationOutline,
  LeftOutline,
  RightOutline,
  SearchOutline,
  UserCircleOutline,
} from 'antd-mobile-icons';
import {
  getCategory,
  getStage,
  STAGES,
} from '../domain/constants';
import { operationGuides } from '../domain/guide';
import { BusinessGuide } from '../components/BusinessGuide';
import { groupSchedule, scheduleDate, scheduleStatus } from '../domain/schedule';
import { StageArt } from '../components/HomeServiceIcon';
import { SchoolPolicyPopup } from '../components/SchoolPolicyPopup';
import { confirmEnrollment, showEnrollmentToast } from '../components/feedback';
import useEnrollmentStore from '../store/enrollmentStore';
import enrollmentService from '../services';
import {
  CompactNotice,
  ContactEntry,
  SectionTitle,
  ServiceHero,
  StatusTag,
} from '../components';

const formatDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const formatDateRange = (startsAt, endsAt, compact = false) => {
  const start = formatDateTime(startsAt);
  const end = formatDateTime(endsAt);
  if (compact && start && end) {
    const from = formatScheduleDate(startsAt);
    const to = formatScheduleDate(endsAt);
    if (from.time && to.time && from.date === to.date) return `${start}–${to.time}`;
  }
  return start && end ? `${start} 至 ${end}` : start || end || '待公布';
};

const formatScheduleDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: String(value || '待公布'), time: '' };
  return {
    date: date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replaceAll('/', '.'),
    time: date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
  };
};

const formatList = (value) => Array.isArray(value) ? value.join('、') : value;

const applicationStatusClass = {
  待提交: 'draft',
  审核中: 'reviewing',
  退回修改: 'returned',
  初审通过: 'approved',
  初审不通过: 'rejected',
  已录取: 'admitted',
};

const canEdit = (status) => status === '待提交' || status === '退回修改';
const resumeLabel = (status) => status === '退回修改' ? '修改报名' : '继续填写';

export const ApplicationListPage = () => {
  const navigate = useNavigate();
  const year = useEnrollmentStore((state) => state.seasonYear);
  const fallbackApplication = useEnrollmentStore((state) => state.application);
  const resetDraft = useEnrollmentStore((state) => state.resetDraft);
  const [source, setSource] = useState(fallbackApplication ? [fallbackApplication] : []);
  const [studentName, setStudentName] = useState('all');
  const [stageId, setStageId] = useState('all');
  const [loadError, setLoadError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const clearFilters = () => { setStudentName('all'); setStageId('all'); };
  const filtered = studentName !== 'all' || stageId !== 'all';
  const applications = useMemo(() => source.filter((application) => (
    (studentName === 'all' || application.studentName === studentName)
    && (stageId === 'all' || application.stage === stageId)
  )), [source, stageId, studentName]);
  const studentOptions = [
    { label: '全部学生', value: 'all' },
    ...[...new Set(source.map((item) => item.studentName).filter(Boolean))].map((name) => ({ label: name, value: name })),
  ];

  useEffect(() => {
    setLoadError('');
    setLoading(true);
    enrollmentService.listApplications()
      .then(setSource)
      .catch((error) => setLoadError(error.message || '报名记录加载失败'))
      .finally(() => setLoading(false));
  }, [fallbackApplication, retry]);

  const deleteDraft = async (event, application) => {
    event.stopPropagation();
    const confirmed = await confirmEnrollment({
      title: '删除待提交报名？',
      content: '删除后无法恢复这份报名草稿。',
      confirmText: '删除',
      cancelText: '取消',
    });
    if (!confirmed) return;
    setDeletingId(application.id);
    try {
      await enrollmentService.deleteApplication(application.id);
      setSource((items) => items.filter((item) => item.id !== application.id));
      if (studentName === application.studentName && !source.some((item) => item.id !== application.id && item.studentName === studentName)) setStudentName('all');
      if (fallbackApplication?.id === application.id) resetDraft();
      showEnrollmentToast({ content: '待提交报名已删除' });
    } catch (error) {
      showEnrollmentToast({ content: error.message || '删除失败' });
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="enrollment-page application-list-shell edit-page--paper">
      <header className="student-edit-nav"><button type="button" onClick={() => navigate('/enrollment')}><LeftOutline />返回</button><strong>我的报名</strong><span /></header>
      <section className="student-edit-heading">
        <p>{year} · 入学服务</p>
        <h1>报名记录</h1>
        {!loading && !loadError && <p aria-live="polite">{filtered ? `筛选出 ${applications.length} 条，共 ${source.length} 条` : `共 ${source.length} 条记录`}</p>}
      </section>
      <main className="enrollment-content application-list-page">
        {source.length > 0 && <section className="application-filter-panel" aria-label="筛选报名记录">
          <div className="application-filter-controls">
            <Picker
              popupClassName="student-edit-picker"
              columns={[studentOptions]}
              value={[studentName]}
              onConfirm={(value) => setStudentName(value[0])}
              title="选择学生"
            >
              {(items, actions) => (
                <button type="button" className="application-filter-trigger" aria-label="筛选学生" onClick={actions.open}>
                  <span>{items[0]?.label || '全部学生'}</span><DownOutline />
                </button>
              )}
            </Picker>
            <Picker
              popupClassName="student-edit-picker"
              columns={[[{ label: '全部学段', value: 'all' }, ...STAGES.map((stage) => ({ label: stage.shortName, value: stage.id }))]]}
              value={[stageId]}
              onConfirm={(value) => setStageId(value[0])}
              title="选择学段"
            >
              {(items, actions) => (
                <button type="button" className="application-filter-trigger" aria-label="筛选学段" onClick={actions.open}>
                  <span>{items[0]?.label || '全部学段'}</span><DownOutline />
                </button>
              )}
            </Picker>
          </div>
          {filtered && <button type="button" className="application-reset" onClick={clearFilters}>清空筛选</button>}
        </section>}
        {loadError ? <div className="application-list-empty" role="alert">
          <strong>报名记录加载失败</strong><p>{loadError}</p>
          <button type="button" onClick={() => setRetry((n) => n + 1)}>重新加载</button>
        </div> : loading ? <p className="application-list-empty" role="status">正在加载报名记录…</p>
          : applications.length === 0 ? <div className="application-list-empty">
            <FileOutline /><strong>{source.length ? '暂无符合筛选条件的记录' : '暂无报名记录'}</strong>
            <p>{source.length ? '可以更换学生或学段。' : '选择学段和学校，开始填写报名信息。'}</p>
            {source.length ? <button type="button" onClick={clearFilters}>查看全部记录</button> : <Link to="/enrollment">去报名</Link>}
          </div> : <div className="application-list">
            {applications.map((application) => {
              const path = `/enrollment/applications/${application.id}`;
              const editable = canEdit(application.status);
              return <article key={application.id} className={`application-list-card application-list-card--${applicationStatusClass[application.status] || 'draft'}`}>
                <Link to={path} className="application-list-card__body">
                  <div className="application-list-card__head">
                    <strong>{application.studentName || application.maskedStudentName}</strong>
                    {application.hasUpdate && <span>有更新</span>}
                    <StatusTag status={application.status} />
                  </div>
                  <h2>{application.schoolName}</h2>
                  <p>{[application.stageName, application.categoryName].filter(Boolean).join(' · ')}</p>
                  <div className="application-list-card__meta">
                    <span>报名编号</span><strong>{application.applicationNumber || application.id}</strong>
                    <span>更新时间</span><time>{formatDateTime(application.updatedAt) || '暂无'}</time>
                  </div>
                </Link>
                <div className="application-list-card__actions">
                  {application.status === '待提交' && <button type="button" className="application-list-card__delete"
                    disabled={deletingId === application.id} onClick={(event) => deleteDraft(event, application)}>
                    {deletingId === application.id ? '删除中…' : '删除草稿'}
                  </button>}
                  <Link to={path}>查看详情{!editable && <RightOutline />}</Link>
                  {editable && <Link className="application-resume" to={path + '?resume=1'}>{resumeLabel(application.status)}</Link>}
                </div>
              </article>;
            })}
          </div>}
      </main>
    </div>
  );
};

export const ApplicationDetailPage = () => {
  const navigate = useNavigate();
  const { applicationId } = useParams();
  const [params] = useSearchParams();
  const resume = params.get('resume') === '1';
  const [application, setApplication] = useState(null);
  const [retry, setRetry] = useState(0);
  const [loadError, setLoadError] = useState('');
  const markRead = useEnrollmentStore((state) => state.markApplicationRead);
  const hydrateDraftFromServer = useEnrollmentStore((state) => state.hydrateDraftFromServer);
  const resetDraft = useEnrollmentStore((state) => state.resetDraft);

  useEffect(() => {
    let active = true;
    setLoadError('');
    enrollmentService.getApplication(applicationId).then((record) => {
      if (!active) return;
      hydrateDraftFromServer(record, record.verifications || []);
      if (resume && canEdit(record.status)) navigate('/enrollment/overview', { replace: true });
      else setApplication(record);
    }).catch((error) => { if (active) setLoadError(error.message || '报名详情加载失败'); });
    return () => { active = false; };
  }, [applicationId, hydrateDraftFromServer, navigate, resume, retry]);

  useEffect(() => () => markRead(), [markRead]);

  const header = <header className="student-edit-nav">
    <button type="button" onClick={() => navigate('/enrollment/applications')}><LeftOutline />返回</button>
    <strong>报名详情</strong><span />
  </header>;
  if (!application || application.id !== applicationId) return (
    <div className="enrollment-page edit-page--paper application-detail-page">
      {header}
      <main className="enrollment-content">
        {loadError ? <div className="application-list-empty" role="alert">
          <strong>报名详情加载失败</strong><p>{loadError}</p>
          <button type="button" onClick={() => setRetry((n) => n + 1)}>重新加载</button>
        </div> : <p className="application-list-empty" role="status">正在加载报名详情…</p>}
      </main>
    </div>
  );

  const statusMessage = {
    待提交: '报名尚未提交，请继续完善信息',
    审核中: '学校老师正在审核报名信息',
    退回修改: '请根据老师意见补充后重新提交',
    初审通过: '已进入线下审核范围',
    初审不通过: '可查看原因并重新报名其他学校',
    已录取: '录取结果已统一发布',
  }[application.status];
  const editable = canEdit(application.status);
  const arrangement = application.offlineArrangement;
  const sections = [
    ['student', '学生信息', UserCircleOutline],
    ['family', '家庭及户籍信息', ContentOutline],
    ['property', '房产及居住信息', LocationOutline],
    ['materials', '报名材料', FileOutline],
  ];

  const handleDelete = () => {
    confirmEnrollment({
      title: '删除报名记录？',
      content: '删除后无法恢复这条报名记录。',
      confirmText: '删除',
      cancelText: '取消',
      onConfirm: () => {
        enrollmentService.deleteApplication(applicationId).then(() => {
          resetDraft();
          showEnrollmentToast({ content: '已删除' });
          navigate('/enrollment/applications');
        }).catch((error) => {
          showEnrollmentToast({ content: error.message || '删除失败' });
        });
      },
    });
  };

  return (
    <div className="enrollment-page edit-page--paper application-detail-page">
      {header}
      <main className="enrollment-content">
        <section className={`detail-status detail-status--${applicationStatusClass[application.status] || 'draft'}`}>
          <div className="detail-status__title">
            {editable ? <FileOutline /> : application.status === '审核中' ? <CalendarOutline /> : application.status === '初审不通过' ? <ExclamationCircleOutline /> : <CheckCircleFill />}
            <h1>{application.status}</h1>
            {application.hasUpdate && <span>有更新</span>}
          </div>
          <p>{statusMessage}</p>
          <time>更新于 {formatDateTime(application.updatedAt) || '暂无'}</time>
        </section>
        {(application.reviewMessage || application.returnedFields?.length > 0) && <section className="detail-feedback">
          <h2>审核意见</h2>
          {application.reviewMessage && <p>{application.reviewMessage}</p>}
          {application.returnedFields?.length > 0 && <p>需修改：{application.returnedFields.join('、')}</p>}
        </section>}
        {arrangement ? <section className="detail-arrangement">
          <h2>线下审核安排</h2>
          <dl>
            <dt>审核时间</dt><dd>{formatDateRange(arrangement.startsAt, arrangement.endsAt, true)}</dd>
            <dt>审核地点</dt><dd>{arrangement.location}</dd>
            {arrangement.materials && <><dt>携带材料</dt><dd>{formatList(arrangement.materials)}</dd></>}
            {arrangement.notes && <><dt>注意事项</dt><dd>{arrangement.notes}</dd></>}
          </dl>
        </section> : application.status === '初审通过' ? <CompactNotice type="info">线下审核安排待统一公布。</CompactNotice> : null}
        <section className="detail-record">
          <h2>{application.studentName || application.maskedStudentName}</h2>
          <p>{application.schoolName}</p>
          <p>{[application.stageName, application.categoryName].filter(Boolean).join(' · ')}</p>
          <div>报名编号 <strong>{application.applicationNumber || application.id}</strong></div>
        </section>
        <section className="detail-link-list">
          <header><h2>报名资料</h2><Link to="/enrollment/review?readonly=1">查看全部 <RightOutline /></Link></header>
          {sections.map(([key, label, Icon]) => <Link key={key} to={`/enrollment/review?readonly=1&section=${key}`}>
            <Icon />{label}<RightOutline />
          </Link>)}
        </section>
        {editable && <footer className="application-detail-actions">
          {application.status === '待提交' && <button type="button" onClick={handleDelete}>删除草稿</button>}
          <button type="button" onClick={() => navigate('/enrollment/overview')}>{resumeLabel(application.status)}</button>
        </footer>}
      </main>
    </div>
  );
};

const renderScheduleTimes = ({ start, end }, season) => {
  const from = scheduleDate(start);
  const to = scheduleDate(end);
  const showYear = from.year !== String(season) || to.year !== String(season);
  const renderTime = (label, timestamp, { year, month, day, time }) => (
    <div>
      <span>{label}</span>
      <time dateTime={new Date(timestamp).toISOString()}>
        {showYear && <span>{year}年</span>}
        <strong>{month}<small>月</small>{day}<small>日</small></strong>
        {time}
      </time>
    </div>
  );
  return <div className="schedule-card__times">
    {renderTime('开始时间', start, from)}
    <svg width="32" height="16" viewBox="0 0 32 16" fill="none" aria-hidden="true">
      <path d="M2 8h28m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {renderTime('截止时间', end, to)}
  </div>;
};

export const SchedulePage = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const stage = getStage(params.get('stage'));
  const year = useEnrollmentStore((state) => state.seasonYear);
  const selectStage = useEnrollmentStore((state) => state.selectStage);
  const selectCategory = useEnrollmentStore((state) => state.selectCategory);
  const [windows, setWindows] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [now, setNow] = useState(Date.now);
  const groups = useMemo(() => groupSchedule(windows || [], stage.id), [windows, stage.id]);

  useEffect(() => {
    let active = true;
    setLoadError('');
    enrollmentService.getWindows()
      .then((items) => { if (active) setWindows(items); })
      .catch((error) => { if (active) setLoadError(error.message || '报名时间加载失败'); });
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    // The API accepts submissions through the exact closing instant.
    const next = Math.min(...groups.flatMap(({ start, end }) => [start, end + 1]).filter((time) => time > now));
    if (!Number.isFinite(next)) return;
    const update = () => setNow(Date.now());
    const timer = setTimeout(update, Math.min(next - Date.now(), 86400000));
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [groups, now]);

  const openSchools = (category) => {
    selectStage(stage.id);
    selectCategory(category);
    navigate(`/enrollment/apply/${stage.id}`, { state: { fromSchedule: true } });
  };

  return (
    <div className="enrollment-page schedule-page">
      <header className="schedule-nav">
        <Link to="/enrollment"><LeftOutline />返回</Link><strong>报名时间</strong>
      </header>
      <section className="schedule-hero">
        <p>{year} · 入学服务</p>
        <h1>报名日程</h1>
      </section>
      <main className="enrollment-content">
        <div className="schedule-stage-tabs" role="group" aria-label="选择学段">
          {STAGES.map((item) => <button key={item.id} type="button" aria-pressed={item.id === stage.id}
            onClick={() => setParams({ stage: item.id }, { replace: true })}>{item.shortName}</button>)}
        </div>
        {loadError ? <div className="schedule-message" role="alert">{loadError}
          <button type="button" onClick={() => setRetry((value) => value + 1)}>重新加载</button>
        </div> : !windows ? <p className="schedule-message" role="status">正在加载报名时间…</p>
          : !groups.length && <p className="schedule-message" role="status">当前学段暂无报名时间安排。</p>}
        {groups.map((group, index) => {
          const status = scheduleStatus(group, now);
          const open = status === '报名中';
          return <section className="schedule-group" key={`${group.start}-${group.end}`}>
            <article className="schedule-card">
              <header>
                <h2>{stage.shortName}报名时间</h2>
                <span role="status" data-status={status}>{status}</span>
              </header>
              {renderScheduleTimes(group, year)}
            </article>
            <header className="schedule-schools-heading">
              <h2>适用学校</h2>
              {index === 0 && <Link to="/enrollment/policies" state={{ fromSchedule: true }}>招生政策<RightOutline /></Link>}
            </header>
            <div className="schedule-schools">
              {group.categories.map(({ id, name }) => <button key={id} type="button" disabled={!open} onClick={() => openSchools(id)}>
                <span className={`schedule-school-art schedule-school-art--${id}`} aria-hidden="true" />
                {name}{id !== 'private' && '公办'}学校
                {open && <RightOutline />}
              </button>)}
            </div>
          </section>;
        })}
        {groups.some((group) => scheduleStatus(group, now) === '报名中') && <p className="schedule-hint">
          <InformationCircleOutline />选择学校类别，查看可报名的学校。
        </p>}
      </main>
    </div>
  );
};

const PolicySchools = ({ stageId }) => {
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [schools, setSchools] = useState(null);
  const [school, setSchool] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setError('');
    enrollmentService.getSchools({ stage: stageId })
      .then((items) => { if (active) setSchools(items); })
      .catch((reason) => { if (active) setError(reason.message || '学校加载失败'); });
    return () => { active = false; };
  }, [stageId, retry]);

  useEffect(() => {
    document.getElementById(`policies-${stageId}`)?.scrollIntoView({ block: 'nearest' });
  }, [stageId, schools, error]);

  return <div className="policy-schools" id={`policies-${stageId}`}>
    {error ? <div role="alert">{error}<button type="button" onClick={() => setRetry((n) => n + 1)}>重新加载</button></div>
      : !schools ? <p role="status">正在加载学校…</p>
        : !schools.length ? <p role="status">当前学段暂无学校。</p>
          : schools.map((item) => (
            <button key={item.id} type="button" aria-haspopup="dialog" onClick={() => setSchool(item)}>
              <span>{item.name}</span><small>{getCategory(item.categoryId).name}</small><RightOutline />
            </button>
          ))}
    {school && <SchoolPolicyPopup school={school} year={year} onClose={() => setSchool(null)} />}
  </div>;
};

PolicySchools.propTypes = { stageId: PropTypes.string.isRequired };

export const PoliciesPage = () => {
  const navigate = useNavigate();
  const fromSchedule = useLocation().state?.fromSchedule;
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [policy, setPolicy] = useState();
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [expanded, setExpanded] = useState('');

  useEffect(() => {
    let active = true;
    setLoadError('');
    enrollmentService.getContents({ type: 'policy' })
      .then((contents) => { if (active) setPolicy(contents?.[0] || null); })
      .catch((error) => { if (active) setLoadError(error.message || '招生政策加载失败'); });
    return () => { active = false; };
  }, [retry]);

  const title = policy?.title?.replace(new RegExp(`^${year}\\s*年\\s*`), '') || '招生工作指引';
  const sections = policy?.content?.sections || [];
  return (
    <div className="enrollment-page policy-document-page">
      <header className="policy-nav">
        <button type="button" onClick={() => navigate(fromSchedule ? -1 : '/enrollment')}><LeftOutline />返回</button>
        <strong>招生政策</strong>
      </header>
      <section className="policy-hero">
        <p>{year} · 入学服务</p>
        <h1>{title}</h1>
      </section>
      <main className="enrollment-content">
        {loadError ? <div className="policy-document__body" role="alert">
          {loadError}<button type="button" onClick={() => setRetry((n) => n + 1)}>重新加载</button>
        </div> : !policy ? <p role="status">{policy === null ? '暂无招生政策。' : '正在加载招生政策…'}</p>
          : <article className="policy-document__body">
            {sections.map((section, index) => (
              <section key={index}>
                <header><h2>{section.title}</h2>{index === 0 && policy.summary && <span>{policy.summary}</span>}</header>
                {section.paragraphs?.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                {!!section.items?.length && <ul>{section.items.map((item, i) => <li key={i}>{item}</li>)}</ul>}
              </section>
            ))}
            {!sections.length && <p>{policy.summary || '暂无政策正文。'}</p>}
          </article>}
        <section className="policy-stages">
          <h2>各校招生政策</h2>
          <p>选择学段，再查看目标学校的招生政策。</p>
          <div className="policy-stage-list">
            {STAGES.map((stage) => (
              <div key={stage.id}>
                <button type="button" className="policy-stage" aria-expanded={expanded === stage.id}
                  onClick={() => setExpanded(expanded === stage.id ? '' : stage.id)}>
                  <StageArt stageId={stage.id} />
                  <strong>{stage.shortName}</strong>
                  {expanded === stage.id ? <DownOutline /> : <RightOutline />}
                </button>
                {expanded === stage.id && <PolicySchools stageId={stage.id} />}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export const FaqPage = () => {
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [source, setSource] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [expanded, setExpanded] = useState();

  useEffect(() => {
    let active = true;
    setLoadError('');
    enrollmentService.getFaqs()
      .then((items) => {
        if (active) setSource(items.map(({ id, title, content, summary }) => ({
          id, title, category: content?.category?.trim(), answer: content?.answer || summary,
        })));
      })
      .catch((error) => { if (active) setLoadError(error.message || '常见问答加载失败'); });
    return () => { active = false; };
  }, [retry]);

  const categories = [...new Set((source || []).map((item) => item.category).filter(Boolean))];
  const keyword = query.trim().toLowerCase();
  const items = (source || []).filter((item) => (
    (!category || item.category === category)
    && (!keyword || [item.title, item.answer].some((text) => text?.toLowerCase().includes(keyword)))
  ));
  const filter = (nextQuery, nextCategory) => {
    setQuery(nextQuery);
    setCategory(nextCategory);
    setExpanded(undefined);
  };

  let results;
  if (loadError) {
    results = <div className="faq-message" role="alert">
      {loadError}<button type="button" onClick={() => setRetry((value) => value + 1)}>重新加载</button>
    </div>;
  } else if (!source || !source.length) {
    results = <p className="faq-message" role="status">{source ? '暂无常见问答。' : '正在加载常见问答…'}</p>;
  } else if (!items.length) {
    results = <div className="faq-message" role="status">
      未找到匹配的问答。<button type="button" onClick={() => filter('', '')}>查看全部问答</button>
    </div>;
  } else {
    results = <div className="faq-list">
      {items.map((item, index) => {
        const open = expanded === undefined ? index === 0 : expanded === item.id;
        return <article className="faq-item" key={item.id}>
          <h2><button type="button" aria-expanded={open} aria-controls={`faq-answer-${item.id}`}
            onClick={() => setExpanded(open ? null : item.id)}>
            {item.title}<DownOutline aria-hidden="true" />
          </button></h2>
          <p className="faq-answer" id={`faq-answer-${item.id}`} hidden={!open}>{item.answer}</p>
        </article>;
      })}
    </div>;
  }

  return (
    <div className="enrollment-page faq-page">
      <header className="faq-nav">
        <Link to="/enrollment"><LeftOutline />返回</Link><strong>常见问答</strong>
      </header>
      <section className="faq-hero">
        <p>{year} · 入学服务</p>
        <h1>报名答疑</h1>
      </section>
      <main className="enrollment-content">
        <label className="faq-search">
          <SearchOutline aria-hidden="true" />
          <input type="search" aria-label="搜索问题或关键词" placeholder="搜索问题或关键词"
            value={query} onChange={(event) => filter(event.target.value, category)} />
        </label>
        {categories.length > 0 && <div className="faq-categories" role="group" aria-label="问答分类">
          {['', ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name}
              onClick={() => filter(query, name)}>{name || '全部'}</button>
          ))}
        </div>}
        {results}
        <ContactEntry variant="home" />
      </main>
    </div>
  );
};

export const PropertyDegreeLookupPage = () => {
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [mode, setMode] = useState('address');
  const [value, setValue] = useState('');
  const [result, setResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const input = useRef(null);
  const requestId = useRef(0);
  const byAddress = mode === 'address';
  const degree = result?.degree;

  const edit = (next) => {
    requestId.current += 1;
    setValue(next);
    setSearching(false);
    setResult(null);
    setSearchError('');
  };

  const search = async (event) => {
    event.preventDefault();
    if (searching) return;
    const keyword = value.trim();
    if (keyword.length < 2) {
      setSearchError(byAddress ? '请输入完整房产地址' : '请输入完整的不动产权证号');
      input.current.focus();
      return;
    }
    const id = ++requestId.current;
    setSearching(true);
    setResult(null);
    setSearchError('');
    try {
      const data = await enrollmentService.searchPropertyDegree({ type: mode, keyword });
      if (requestId.current === id) setResult(data);
    } catch (error) {
      if (requestId.current === id) setSearchError(error.message || '房产学位查询失败');
    } finally {
      if (requestId.current === id) setSearching(false);
    }
  };

  return (
    <div className="enrollment-page edit-page--paper property-degree-page">
      <header className="property-degree-nav">
        <Link to="/enrollment"><LeftOutline />返回</Link><strong>房产学位查询</strong>
      </header>
      <section className="property-degree-hero">
        <p>{year} · 入学服务</p>
        <h1>学位查询</h1>
      </section>
      <main className="enrollment-content">
        <form className="property-degree-form" onSubmit={search}>
          <Tabs className="service-tabs property-degree-tabs" activeKey={mode} onChange={(key) => { setMode(key); edit(''); }}>
            <Tabs.Tab title="房产地址" key="address" />
            <Tabs.Tab title="产权证号" key="certificate" />
          </Tabs>
          <div className="property-degree-field">
            {byAddress ? <EnvironmentOutline /> : <FileOutline />}
            <input ref={input} aria-label={byAddress ? '房产地址' : '不动产权证号'}
              placeholder={byAddress ? '请输入完整房产地址' : '请输入不动产权证号'}
              autoComplete="off" enterKeyHint="search" maxLength={500}
              value={value} onChange={(event) => edit(event.target.value)} />
            {value && <button type="button" aria-label="清空输入" onClick={() => { edit(''); input.current.focus(); }}>
              <CloseCircleFill />
            </button>}
          </div>
          <button type="submit" className="property-degree-submit" disabled={searching}>
            {searching ? '查询中…' : '查询学位占用情况'}
          </button>
        </form>
        {searchError && <p role="alert" className="property-degree-error">{searchError}</p>}
        {degree && (
          <section className="property-degree-result" aria-live="polite">
            <h2>查询结果</h2>
            <div className="property-degree-details">
              <strong className={`property-degree-status property-degree-status--${degree.status}`} role="status">
                {degree.status === 'occupied' ? <ExclamationCircleOutline /> :
                  degree.status === 'available' ? <CheckCircleFill /> : <InformationCircleOutline />}
                {degree.label}
              </strong>
              <p><span>查询方式</span>{byAddress ? '房产地址' : '产权证号'}</p>
              <p><span>{byAddress ? '房产地址' : '产权证号'}</span>{result.queryValue}</p>
              {degree.status === 'occupied' && <>
                <p><span>占用年度</span>{degree.year || '未提供'}</p>
                <p><span>占用学段</span>{degree.stage || '未提供'}</p>
              </>}
            </div>
          </section>
        )}
        <p className="property-degree-notice"><InformationCircleOutline />
          查询结果仅供参考，未查到记录不代表学位未占用。最终以教育主管部门核验结果为准。
        </p>
      </main>
    </div>
  );
};

const OperationGuide = () => {
  const [stageId, setStageId] = useState('primary');
  const [guides, setGuides] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoadError('');
    enrollmentService.getGuides()
      .then((data) => {
        if (active) setGuides(operationGuides(data));
      })
      .catch((error) => {
        if (active) setLoadError(error.message || '操作指南加载失败');
      });
    return () => { active = false; };
  }, [retry]);

  if (loadError) return <div role="alert" className="guide-message">
    {loadError}<button type="button" onClick={() => setRetry((count) => count + 1)}>重新加载</button>
  </div>;
  if (!guides) return <p className="guide-message" role="status">正在加载操作指南…</p>;

  const selected = guides.find(({ stage }) => stage === stageId) || guides[0];
  return (
    <>
      {guides.length > 1 && <label className="guide-stage">
        报名学段
        <select value={selected.stage} onChange={(event) => setStageId(event.target.value)}>
          {guides.map(({ stage }) => <option key={stage} value={stage}>{getStage(stage).shortName}</option>)}
        </select>
      </label>}
      {!selected?.steps.length ? <p className="guide-message" role="status">暂无操作指南。</p> : (
        <ol className="guide-steps" aria-label="报名步骤">
          {selected.steps.map(({ title, description, tip, art }, index) => (
            <li key={title}>
              <span className="guide-number" aria-hidden="true">{index + 1}</span>
              <div className="guide-copy">
                <h2>{title}</h2>
                {description && <p>{description.split(/(点击|「[^」]+」[。，、！？]?)/).map((part, i) =>
                  i % 2 ? <span key={i} className="guide-action-name">{part}</span> : part,
                )}</p>}
                {tip && <p className="guide-tip">{tip}</p>}
              </div>
              {art && <span className="guide-art" data-art={art} aria-hidden="true" />}
              {art === 'materials' && <p className="guide-property-note">
                自建房、拆迁安置房等请在「房产及居住信息」中选择「特殊房产」，手动录入。
              </p>}
            </li>
          ))}
        </ol>
      )}
    </>
  );
};

export const GuidePage = () => {
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'operation' ? 'operation' : 'business';

  return (
    <div className="enrollment-page guide-page">
      <header className="guide-nav">
        <Link to="/enrollment"><LeftOutline />返回</Link><strong>招生服务</strong>
      </header>
      <section className="guide-hero">
        <p>{year} · 入学服务</p>
        <h1>报名指南</h1>
      </section>
      <main className="enrollment-content">
        <Tabs className="guide-tabs" activeKey={tab} onChange={(key) => setParams({ tab: key }, { replace: true })}>
          <Tabs.Tab title="业务指南" key="business"><BusinessGuide /></Tabs.Tab>
          <Tabs.Tab title="操作指南" key="operation"><OperationGuide /></Tabs.Tab>
        </Tabs>
      </main>
    </div>
  );
};

export const PublicQueryPage = () => {
  const navigate = useNavigate();
  const year = useEnrollmentStore((state) => state.seasonYear);
  const { type } = useParams();
  const finalQuery = type === 'final';
  const [name, setName] = useState('');
  const [documentSuffix, setDocumentSuffix] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaInfo, setCaptchaInfo] = useState({ token: '', image: '' });
  const [captchaLoading, setCaptchaLoading] = useState(true);
  const [captchaError, setCaptchaError] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(false);
  const [resultData, setResultData] = useState(null);

  useEffect(() => {
    let active = true;
    enrollmentService.getCaptcha().then((data) => {
      if (!active) return;
      setCaptchaInfo(data);
      setCaptchaError('');
    }).catch((error) => {
      if (active) setCaptchaError(error.message || '验证码加载失败');
    }).finally(() => {
      if (active) setCaptchaLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setResult(false);
    setResultData(null);
    setCaptcha('');
  }, [type]);

  const search = async () => {
    if (!name.trim() || documentSuffix.trim().length !== 6 || !captcha.trim() || !captchaInfo.token) {
      showEnrollmentToast({ content: '未查询到匹配结果或信息有误' });
      return;
    }
    setSearching(true);
    setResult(false);
    try {
      const data = await enrollmentService.publicQuery(type, {
        studentName: name.trim(),
        studentIdLastSix: documentSuffix.trim(),
        captchaToken: captchaInfo.token,
        captchaCode: captcha.trim(),
      });
      setResultData(data);
      setResult(true);
    } catch {
      showEnrollmentToast({ content: '未查询到匹配结果或信息有误' });
      await refreshCaptcha();
    } finally {
      setSearching(false);
    }
  };

  const refreshCaptcha = async () => {
    setCaptchaLoading(true);
    setCaptchaError('');
    try {
      setCaptchaInfo(await enrollmentService.getCaptcha());
      setCaptcha('');
    } catch (error) {
      setCaptchaInfo({ token: '', image: '' });
      setCaptchaError(error.message || '验证码加载失败');
    } finally {
      setCaptchaLoading(false);
    }
  };

  const arrangement = resultData?.offlineArrangement;

  return (
    <div className="enrollment-page edit-page--paper public-query-page">
      <ServiceHero title={finalQuery ? '录取结果查询' : '初审公示查询'} subtitle={`${year}年招生报名`} />
      <main className="enrollment-content">
        <Card className="public-query-card">
          <SectionTitle>请输入学生信息</SectionTitle>
          <label>学生姓名<Input value={name} onChange={setName} placeholder="请输入学生姓名" /></label>
          <label>证件号码后六位<Input value={documentSuffix} onChange={setDocumentSuffix} maxLength={6} placeholder="请输入证件号后六位" /></label>
          <label>图形验证码
            <div className="captcha-row">
              <Input value={captcha} onChange={(value) => setCaptcha(value.toUpperCase())} maxLength={4} />
              <button type="button" className={`captcha-code${captchaInfo.image ? ' captcha-code--image' : ''}`} onClick={refreshCaptcha} disabled={captchaLoading}>
                {captchaInfo.image ? <AppImage src={captchaInfo.image} alt="图形验证码" /> : (captchaLoading ? '加载中' : '重新加载')}
              </button>
              <button type="button" onClick={refreshCaptcha} disabled={captchaLoading}>换一张</button>
            </div>
          </label>
          {captchaError && <CompactNotice type="warning">{captchaError}</CompactNotice>}
          <Button block color="primary" size="large" loading={searching} disabled={!captchaInfo.token} onClick={search}>查询</Button>
          <p><CheckShieldOutline /> 查询信息仅用于身份核验，请勿频繁尝试</p>
        </Card>

        {result && (
          <Card className="public-result-card">
            <SectionTitle>查询结果</SectionTitle>
            <div className="result-identity">
              <UserCircleOutline />
              <div><strong>{resultData?.studentName}</strong><span>{resultData?.studentIdNumber}</span></div>
            </div>
            {finalQuery ? (
              <div className="public-result-state"><CheckCircleFill /><h2>{resultData?.result}</h2><p>录取学校：{resultData?.schoolName}</p></div>
            ) : (
              <>
                <div className="public-result-state"><CheckCircleFill /><h2>{resultData?.result}</h2><p>初审通过不代表最终录取</p></div>
                <div className="offline-arrangement">
                  {arrangement?.status === 'pending' ? (
                    <p><CalendarOutline /><strong>线下审核</strong><span>{arrangement.message || '安排待公布'}</span></p>
                  ) : (
                    <>
                      <p><CalendarOutline /><strong>审核时间</strong><span>{formatDateRange(arrangement?.startsAt, arrangement?.endsAt)}</span></p>
                      <p><LocationOutline /><strong>审核地点</strong><span>{arrangement?.location || '待公布'}</span></p>
                      {arrangement?.materials && <p><FileOutline /><strong>携带材料</strong><span>{formatList(arrangement.materials)}</span></p>}
                      {arrangement?.notes && <p><ExclamationCircleOutline /><strong>注意事项</strong><span>{arrangement.notes}</span></p>}
                    </>
                  )}
                </div>
              </>
            )}
            {!finalQuery && <Button block color="primary" fill="outline" onClick={() => navigate('/enrollment/public/final')}>查看最终录取结果</Button>}
          </Card>
        )}
        <p className="public-query-footer">如信息有误，请联系报名学校</p>
      </main>
    </div>
  );
};
