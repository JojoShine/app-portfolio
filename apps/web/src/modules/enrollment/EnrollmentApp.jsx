import { useEffect, useState } from 'react';
import { identityCapability } from '../../shared/capabilities/identity';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  CategoryPage,
  EnrollmentHomePage,
  SchoolListPage,
  SchoolPolicyPage,
} from './pages/EnrollmentHomeFlow';
import {
  ApplicationOverviewPage,
  ClusterEditPage,
  ReviewSubmitPage,
  SubmitSuccessPage,
} from './pages/ApplicationFormFlow';
import {
  ApplicationDetailPage,
  ApplicationListPage,
  FaqPage,
  GuidePage,
  PoliciesPage,
  PropertyDegreeLookupPage,
  PublicQueryPage,
  SchedulePage,
} from './pages/PortalPages';
import { EnrollmentLayout } from './components/LayoutComponents';
import { portalService } from './services/portal.service';
import useEnrollmentStore from './store/enrollmentStore';
import './styles/index.css';
import { DistrictLookupPage } from './pages/DistrictLookupPage';
import { PreprocessPage } from './pages/PreprocessPage';

const EnrollmentApp = () => {
  const { pathname } = useLocation();
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState('');
  const [sessionAttempt, setSessionAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setSessionError('');
    identityCapability.ensureLocalSession()
      .then(() => portalService.getPortal())
      .then((portal) => {
        if (!active) return;
        if (!portal?.season) throw new Error('招生信息尚未配置');
        useEnrollmentStore.getState().setPortalData(portal);
        setSessionReady(true);
      }).catch((error) => { if (active) setSessionError(error.message); });
    return () => { active = false; };
  }, [sessionAttempt]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#fafbf9');
    document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
      ?.setAttribute('content', 'default');
  }, [pathname]);

  if (!sessionReady) return <EnrollmentLayout>
    <div className="enrollment-page edit-page--paper enrollment-session-page">
      <section className="enrollment-session-state" role={sessionError ? 'alert' : 'status'} aria-busy={!sessionError}>
        <span className="enrollment-session-state__label">招生报名</span>
        <h1>{sessionError ? '暂时无法加载' : '正在加载招生服务'}</h1>
        <p>{sessionError || '正在准备报名信息，请稍候。'}</p>
        {sessionError && <button type="button" onClick={() => setSessionAttempt((attempt) => attempt + 1)}>重新加载</button>}
      </section>
    </div>
  </EnrollmentLayout>;

  return <EnrollmentLayout><Routes>
    <Route index element={<EnrollmentHomePage />} />
    <Route path="apply/:stageId" element={<CategoryPage />} />
    <Route path="schools" element={<SchoolListPage />} />
    <Route path="policy/:schoolId" element={<SchoolPolicyPage />} />
    <Route path="preprocess" element={<PreprocessPage />} />
    <Route path="overview" element={<ApplicationOverviewPage />} />
    <Route path="edit/:cluster" element={<ClusterEditPage />} />
    <Route path="review" element={<ReviewSubmitPage />} />
    <Route path="success" element={<SubmitSuccessPage />} />
    <Route path="applications" element={<ApplicationListPage />} />
    <Route path="applications/:applicationId" element={<ApplicationDetailPage />} />
    <Route path="schedule" element={<SchedulePage />} />
    <Route path="policies" element={<PoliciesPage />} />
    <Route path="faq" element={<FaqPage />} />
    <Route path="district" element={<DistrictLookupPage />} />
    <Route path="property-degree" element={<PropertyDegreeLookupPage />} />
    <Route path="guide" element={<GuidePage />} />
    <Route path="public/:type" element={<PublicQueryPage />} />
    <Route path="*" element={<Navigate to="/enrollment" replace />} />
  </Routes></EnrollmentLayout>;
};

export default EnrollmentApp;
