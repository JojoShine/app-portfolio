import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Popup } from 'antd-mobile';
import { CheckCircleFill, InformationCircleFill, LeftOutline, RightOutline, SearchOutline } from 'antd-mobile-icons';
import { SchoolPolicyPopup } from '../components/SchoolPolicyPopup';
import { CATEGORIES, STAGES, getCategory, getStage } from '../domain/constants';
import useEnrollmentStore from '../store/enrollmentStore';
import enrollmentService from '../services';

export const SchoolListPage = () => {
  const navigate = useNavigate();
  const { stageId } = useParams();
  const flow = useEnrollmentStore((state) => state.flow);
  const selectStage = useEnrollmentStore((state) => state.selectStage);
  const selectCategory = useEnrollmentStore((state) => state.selectCategory);
  const selectSchool = useEnrollmentStore((state) => state.selectSchool);
  const acceptPolicy = useEnrollmentStore((state) => state.acceptPolicy);
  const year = useEnrollmentStore((state) => state.seasonYear);
  const stage = getStage(stageId || flow.stageId);
  const category = getCategory(flow.categoryId);
  const filterKey = `${stage.id}:${category.id}`;
  const [query, setQuery] = useState('');
  const [stagePickerOpen, setStagePickerOpen] = useState(false);
  const [policySchool, setPolicySchool] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: '', schools: [], loading: true, error: '' });

  useEffect(() => {
    if (stage.id !== flow.stageId) selectStage(stage.id);
  }, [stage.id, flow.stageId, selectStage]);

  useEffect(() => {
    let active = true;
    setResult({ key: filterKey, schools: [], loading: true, error: '' });
    enrollmentService.getSchools({ stage: stage.id, category: category.id })
      .then((schools) => {
        if (active) setResult({ key: filterKey, schools, loading: false, error: '' });
      })
      .catch((error) => {
        if (active) setResult({ key: filterKey, schools: [], loading: false, error: error.message || '学校列表加载失败' });
      });
    return () => { active = false; };
  }, [stage.id, category.id, filterKey, reloadKey]);

  // Never display or submit a previous filter's response while the next one is loading.
  const loading = result.key !== filterKey || result.loading;
  const schoolSource = loading ? [] : result.schools;
  const schools = schoolSource.filter((school) => school.name.includes(query.trim()));
  const selectedSchool = stage.id === flow.stageId
    ? schoolSource.find((school) => school.id === flow.schoolId)
    : null;

  const changeStage = (nextStage) => {
    setStagePickerOpen(false);
    if (nextStage === stage.id) return;
    setQuery('');
    selectStage(nextStage);
    navigate(`/enrollment/apply/${nextStage}`, { replace: true });
  };

  const changeCategory = (nextCategory) => {
    if (nextCategory === category.id) return;
    setQuery('');
    selectCategory(nextCategory);
  };

  const viewPolicy = (school) => {
    if (!school || loading) return;
    selectSchool(school);
    setPolicySchool(school);
  };

  return (
    <div className="enrollment-page school-selection">
      <header className="school-selection__nav">
        <Link to="/enrollment"><LeftOutline />返回</Link>
        <strong>选择学校</strong>
      </header>

      <section className="school-selection__hero">
        <p className="school-selection__eyebrow">{year} · 入学报名</p>
        <h1>为孩子选择报名学校</h1>
        <div className="school-selection__stage">
          <button type="button" aria-label={`当前学段：${stage.shortName}，点击切换`} aria-haspopup="dialog" aria-expanded={stagePickerOpen} onClick={() => setStagePickerOpen(true)}>
            <span>当前学段：</span><strong>{stage.shortName}</strong><RightOutline />
          </button>
        </div>
      </section>

      <main className="school-selection__content">
        <div className="school-selection__categories" role="group" aria-label="学校类别">
          {CATEGORIES.map((item) => (
            <button type="button" key={item.id} aria-pressed={category.id === item.id} onClick={() => changeCategory(item.id)}>
              {item.name}
            </button>
          ))}
        </div>
        <div className="school-selection__description">
          <p>{category.id === 'private' ? '民办学校' : `${category.name}公办学校`}</p>
          <small>请根据实际情况选择学校，报名条件以招生政策为准。</small>
        </div>
        <label className="school-selection__search">
          <SearchOutline aria-hidden="true" />
          <input type="search" aria-label="搜索学校名称" placeholder="搜索学校名称" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="school-selection__list-title">
          <h2>选择学校</h2>
          {!loading && !result.error && <span aria-live="polite">共 {schools.length} 所</span>}
        </div>
        <div className="school-selection__list" aria-busy={loading}>
          {loading ? <p className="school-selection__empty" role="status">正在加载学校…</p> : result.error ? (
            <div className="school-selection__empty" role="alert">
              <p>{result.error}</p>
              <button type="button" onClick={() => setReloadKey((value) => value + 1)}>重新加载</button>
            </div>
          ) : schools.length ? schools.map((school) => (
            <article key={school.id} className={`school-choice${selectedSchool?.id === school.id ? ' is-selected' : ''}`}>
              <label className="school-choice__select">
                <input type="radio" name="enrollment-school" value={school.id} checked={selectedSchool?.id === school.id} onChange={() => selectSchool(school)} aria-label={`选择${school.name}`} />
                <div className="school-choice__head">
                  <div><h3>{school.name}</h3><span>{school.categoryLabel || (category.id === 'private' ? '民办' : `${category.name}公办`)}</span></div>
                  <CheckCircleFill className="school-choice__check" aria-hidden="true" />
                </div>
                <dl className="school-choice__facts">
                  <div><dt>学校地址</dt><dd>{school.address || '待公布'}</dd></div>
                  <div><dt>招生范围</dt><dd>{school.scope || '以招生政策为准'}</dd></div>
                  <div><dt>报名时间</dt><dd>{school.dates || '待公布'}</dd></div>
                </dl>
              </label>
              <button type="button" className="school-choice__policy" onClick={() => viewPolicy(school)}>查看招生政策 <RightOutline /></button>
            </article>
          )) : <p className="school-selection__empty" role="status">{query.trim() ? '未找到匹配的学校，请尝试其他名称' : '该类别暂未配置学校'}</p>}
        </div>
        <aside className="school-selection__notice">
          <InformationCircleFill aria-hidden="true" />
          <div><h2>报名前请确认</h2><p>请根据户籍、居住地及招生范围选择学校。<br />具体报名条件以学校招生政策为准。</p></div>
        </aside>
      </main>

      <footer className="school-selection__footer">
        <p aria-live="polite">{selectedSchool ? <>已选： <strong>{selectedSchool.name}</strong></> : '请先选择报名学校'}</p>
        <button type="button" disabled={!selectedSchool || loading} onClick={() => viewPolicy(selectedSchool)}>下一步 · 阅读招生政策 <RightOutline /></button>
      </footer>

      {policySchool && <SchoolPolicyPopup school={policySchool} year={year} onClose={() => setPolicySchool(null)} onConfirm={(policy) => {
        selectSchool(policy);
        acceptPolicy(true);
        navigate('/enrollment/preprocess');
      }} />}

      <Popup visible={stagePickerOpen} showCloseButton onClose={() => setStagePickerOpen(false)} onMaskClick={() => setStagePickerOpen(false)} getContainer={() => document.querySelector('.enrollment-app')} bodyClassName="school-stage-popup">
        <section role="dialog" aria-modal="true" aria-labelledby="school-stage-title">
          <h2 id="school-stage-title">切换报名学段</h2>
          <p>切换学段后，请重新选择报名学校</p>
          <div role="group" aria-label="报名学段">
            {STAGES.map((item) => <button type="button" key={item.id} aria-pressed={stage.id === item.id} onClick={() => changeStage(item.id)}><span>{item.shortName}<small>{item.description}</small></span>{stage.id === item.id && <CheckCircleFill />}</button>)}
          </div>
        </section>
      </Popup>
    </div>
  );
};
