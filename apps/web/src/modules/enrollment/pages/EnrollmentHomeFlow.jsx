import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Checkbox,
  Toast,
} from 'antd-mobile';
import {
  CheckCircleFill,
  LeftOutline,
  QuestionCircleOutline,
  RightOutline,
} from 'antd-mobile-icons';
import {
  STAGES,
  getCategory,
  getStage,
} from '../domain/constants';
import useEnrollmentStore from '../store/enrollmentStore';
import enrollmentService from '../services';
import {
  CompactNotice,
  ContactEntry,
  FixedActionBar,
  ServiceHero,
  SectionTitle,
  StatusTag,
} from '../components';
import { HomeServiceIcon } from '../components/HomeServiceIcon';

export const EnrollmentHomePage = () => {
  const navigate = useNavigate();
  const portalYear = useEnrollmentStore((state) => state.seasonYear);
  const portalServices = useEnrollmentStore((state) => state.portalServices);
  const application = useEnrollmentStore((state) => state.application);
  const [latestApplication, setLatestApplication] = useState(null);
  const [applicationLoadError, setApplicationLoadError] = useState('');
  const selectStage = useEnrollmentStore((state) => state.selectStage);

  useEffect(() => {
    enrollmentService.listApplications()
      .then((items) => setLatestApplication(items[0] || null))
      .catch((error) => setApplicationLoadError(error.message || '报名记录加载失败'));
  }, []);
  const currentApplication = latestApplication || application;

  const start = (stageId) => {
    selectStage(stageId);
    navigate(`/enrollment/apply/${stageId}`);
  };

  return (
    <div className="enrollment-page enrollment-home">
      <header className="enrollment-home__nav">
        <Link className="enrollment-home__return" to="/"><LeftOutline />返回主页</Link>
        <span>招生报名</span>
        <Link className="enrollment-home__help" to="/enrollment/faq" aria-label="报名帮助"><QuestionCircleOutline /></Link>
      </header>
      <section className="enrollment-home__hero">
        <p className="enrollment-home__eyebrow">{portalYear} · 入学服务</p>
        <h1>新学期，从这里开始</h1>
        <p className="enrollment-home__subtitle">选好学段，安心办理每一步</p>
      </section>

      <main className="enrollment-home__content">
        <section className="enrollment-home__stages" aria-label="选择报名学段">
        <SectionTitle action={<Link className="home-section-action" to="/enrollment/guide">报名指南 <RightOutline /></Link>}>选择报名学段</SectionTitle>
        <div className="stage-entry-grid">
          {STAGES.map((stage) => (
            <button
              key={stage.id}
              className="stage-entry"
              type="button"
              onClick={() => start(stage.id)}
            >
              <span className={`stage-entry__art stage-entry__art--${stage.id}`} aria-hidden="true" />
              <span className="stage-entry__copy">
                <strong>{stage.shortName}</strong>
                <small>{stage.description}</small>
              </span>
              <RightOutline />
            </button>
          ))}
        </div>
        </section>

        <SectionTitle action={(
          <button className="home-section-action" type="button" onClick={() => navigate('/enrollment/applications')}>
            {currentApplication?.hasUpdate && <span>有更新</span>}
            全部记录 <RightOutline />
          </button>
        )}>
          我的报名
        </SectionTitle>
        {currentApplication ? (
          <>
            <Card className="application-summary" onClick={() => navigate(`/enrollment/applications/${currentApplication.id}`)}>
              <div className="application-summary__top">
                <strong>{currentApplication.maskedStudentName} <span>·</span> {currentApplication.schoolName}</strong>
                <StatusTag status={currentApplication.status} />
              </div>
              {currentApplication.status === '退回修改' ? (
                <div className="application-summary__action">
                  <span>请按老师意见补充报名信息</span>
                  <Button size="mini" color="primary" fill="outline">去修改</Button>
                </div>
              ) : (
                <p>{currentApplication.status === '初审通过' ? (currentApplication.offlineArrangement ? '线下审核安排已公布' : '线下审核安排待公布') : `${currentApplication.stageName} · ${currentApplication.categoryName}`}</p>
              )}
            </Card>
          </>
        ) : applicationLoadError ? (
          <CompactNotice type="warning">{applicationLoadError}</CompactNotice>
        ) : (
          <div className="application-summary application-summary--empty">
            <HomeServiceIcon name="empty" />
            <div><strong>还没有报名记录</strong><p>选择上方学段，<br />开始办理入学报名</p></div>
          </div>
        )}

        <SectionTitle>招生服务</SectionTitle>
        <div className="service-entry-grid">
          {portalServices.map((entry) => (
              <button key={entry.id} type="button" onClick={() => navigate(`/enrollment/${entry.id}`)}>
                <HomeServiceIcon name={entry.id} />
                <strong>{entry.id === 'property-degree' ? '房产学位' : entry.title}</strong>
              </button>
          ))}
        </div>
        <ContactEntry variant="home" />
      </main>
    </div>
  );
};

export { SchoolListPage, SchoolListPage as CategoryPage } from './SchoolListPage';

export const SchoolPolicyPage = () => {
  const navigate = useNavigate();
  const { schoolId } = useParams();
  const flow = useEnrollmentStore((state) => state.flow);
  const storedSchool = useEnrollmentStore((state) => state.selectedSchool);
  const selectSchool = useEnrollmentStore((state) => state.selectSchool);
  const acceptPolicy = useEnrollmentStore((state) => state.acceptPolicy);
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [school, setSchool] = useState(
    storedSchool?.id === (schoolId || flow.schoolId)
      ? storedSchool
      : { id: schoolId || flow.schoolId, name: '学校信息加载中', policyVersion: '', scope: '' }
  );
  const stage = getStage(flow.stageId);
  const category = getCategory(flow.categoryId);
  const [checked, setChecked] = useState(flow.policyAccepted && school.id === flow.schoolId);
  const [policyLoaded, setPolicyLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    enrollmentService.getSchoolPolicy(schoolId || flow.schoolId).then((policySchool) => {
      setSchool(policySchool);
      selectSchool(policySchool);
      setPolicyLoaded(true);
      setLoadError('');
    }).catch((error) => {
      setPolicyLoaded(false);
      setLoadError(error.message || '学校政策加载失败');
    });
  }, [flow.schoolId, schoolId, selectSchool]);

  const proceed = () => {
    if (!policyLoaded) {
      Toast.show({ content: '学校政策尚未加载完成' });
      return;
    }
    if (!checked) {
      Toast.show({ content: '请勾选已阅读招生政策' });
      return;
    }
    acceptPolicy(true);
    navigate('/enrollment/preprocess');
  };

  return (
    <div className="enrollment-page enrollment-page--with-actions policy-page edit-page--paper">
      <ServiceHero title={school.name} subtitle={`${year}年 · ${stage.name} · ${category.name}`} />
      <main className="enrollment-content">
        {loadError && <CompactNotice type="warning">{loadError}</CompactNotice>}
        <article className="policy-article">
          <header>
            <h1>{school.policyTitle || `${school.name}${year}年招生报名须知`}</h1>
            <p>适用年度：{year}年 <span /> 政策版本：{school.policyVersion}</p>
          </header>
          {(school.policyContent?.sections || []).map((section, index) => (
            <section key={`${section.title}-${index}`}>
              <h2>{section.title}</h2>
              {(section.paragraphs || []).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {(section.items || []).length > 0 && (
                <ol>{section.items.map((item) => <li key={item}>{item}</li>)}</ol>
              )}
            </section>
          ))}
          {policyLoaded && (school.policyContent?.sections || []).length === 0 && <CompactNotice type="info">该学校暂无补充政策内容。</CompactNotice>}
          {policyLoaded && <div className="policy-read-end"><CheckCircleFill /> 已阅读至底部</div>}
        </article>
      </main>
      <FixedActionBar>
        <div className="policy-confirm">
          <Checkbox checked={checked} onChange={setChecked}>我已阅读并理解上述招生政策</Checkbox>
          <Button block color="primary" size="large" disabled={!policyLoaded} onClick={proceed}>同意并继续</Button>
        </div>
      </FixedActionBar>
    </div>
  );
};
