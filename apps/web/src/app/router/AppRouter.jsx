import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useMatch } from 'react-router-dom';
import { DotLoading, ErrorBlock } from 'antd-mobile';
import { appConfig } from '../config/env';
import { loadDisplayImages } from '../../shared/utils/image';
import { applicationModules } from '../registry/applications';
import ApplicationShell from '../layouts/ApplicationShell';
import CatalogPage from '../../features/catalog/pages/CatalogPage';
import ApplicationOverviewPage from '../../features/catalog/pages/ApplicationOverviewPage';
import { identityCapability } from '../../shared/capabilities/identity';

const registeredRoutes = applicationModules.map((application) => ({
  ...application,
  Component: lazy(async () => {
    const [page] = await Promise.all([application.load(), loadDisplayImages(application.id)]);
    return page;
  }),
}));

const RouteLoading = () => (
  <div className="page-state" aria-label="页面加载中">
    <DotLoading color="primary" />
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
};

const DemoNotice = () => {
  const enrollment = useMatch('/enrollment/*');
  const coupon = useMatch('/coupon/*');
  const cityCoupon = useMatch('/city-coupon/*');
  const library = useMatch('/library/*');
  const greenPoints = useMatch('/green-points/*');
  const quiz = useMatch('/quiz/*');
  const policyMatch = useMatch('/policy-match/*');
  const mahjong = useMatch('/mahjong/*');
  const homeService = useMatch('/home-service/*');
  const community = useMatch('/smart-community/*');
  const rental = useMatch('/rental/*');
  const dance = useMatch('/dance-studio/*');
  const petService = useMatch('/pet-service/*');
  const sports = useMatch('/sports/*');
  const canteen = useMatch('/canteen/*');
  const carCare = useMatch('/car-care/*');
  const quote = useMatch('/ai-quote/*');
  const tour = useMatch('/haian-tour/*');
  const food = useMatch('/haian-food/*');
  if (quote || tour || food) return null;
  if (carCare || canteen || sports || petService || dance || rental || community || enrollment || coupon || cityCoupon || library || greenPoints || quiz || policyMatch || mahjong || homeService) return null;
  return <div className="public-demo-notice" role="note">公共演示 · 测试账号数据共享，请勿提交真实信息或敏感材料</div>;
};

const ApplicationRoutes = () => {
  // 静态手册不读取用户数据，演示服务不可用时也能直接查询。
  const handbook = useMatch('/first-aid/*');
  const quoteShare = useMatch('/ai-quote/share');
  const anonymous = !!(handbook || quoteShare);
  const [sessionReady, setSessionReady] = useState(!appConfig.useMockApi && !appConfig.publicDemo);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    if (anonymous || sessionReady) return;
    const session = appConfig.publicDemo ? identityCapability.ensureLocalSession() : identityCapability.ensureDevelopmentUser();
    session.catch(error => { setSessionError(error.message); })
      .finally(() => setSessionReady(true));
  }, [anonymous, sessionReady]);

  if (!anonymous && !sessionReady) return <ApplicationShell><RouteLoading /></ApplicationShell>;
  if (!anonymous && sessionError) return <ApplicationShell><ErrorBlock title={appConfig.publicDemo ? '演示登录暂不可用' : '本地登录暂不可用'} description={sessionError} /><button type="button" onClick={() => window.location.reload()}>重新尝试</button></ApplicationShell>;

  return <>
    <ScrollToTop />
    <ApplicationShell>
      {!anonymous && appConfig.publicDemo && <DemoNotice />}
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/showcase/:applicationId" element={<ApplicationOverviewPage />} />
          {registeredRoutes.map(({ id, path, Component }) => (
            <Route key={id} path={`${path}/*`} element={<Component />} />
          ))}
          <Route path="*" element={<ErrorBlock status="empty" title="页面不存在" />} />
        </Routes>
      </Suspense>
    </ApplicationShell>
  </>;
};

export default function AppRouter() {
  return <BrowserRouter basename={appConfig.routerBaseName}><ApplicationRoutes /></BrowserRouter>;
}
