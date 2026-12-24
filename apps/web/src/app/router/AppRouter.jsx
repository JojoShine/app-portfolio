import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, matchPath } from 'react-router-dom';
import { DotLoading, ErrorBlock } from 'antd-mobile';
import { appConfig } from '../config/env';
import { loadDisplayImages } from '../../shared/utils/image';
import { applicationModules } from '../registry/applications';
import ApplicationShell from '../layouts/ApplicationShell';
import CatalogPage from '../../features/catalog/pages/CatalogPage';
import ApplicationOverviewPage from '../../features/catalog/pages/ApplicationOverviewPage';
import useSessionStore from '../../shared/auth/sessionStore';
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

const ApplicationRoutes = () => {
  const { pathname } = useLocation();
  const application = registeredRoutes.find(({ path }) => matchPath(path + '/*', pathname));
  const anonymous = application?.access === 'public'
    || application?.publicPaths?.some(path => matchPath(application.path + '/' + path, pathname));
  const { accessToken, source, user, revision } = useSessionStore();
  const [failure, setFailure] = useState(null);
  const needsSession = !anonymous && !user && (
    !!accessToken || source === 'host' || application?.access === 'required' || appConfig.publicDemo
    || (appConfig.useMockApi && !!application && application.access !== 'optional')
  );

  useEffect(() => {
    if (!needsSession) return;
    let active = true;
    identityCapability.ensureLocalSession().catch(error => {
      if (active) setFailure({ revision, message: error.message });
    });
    return () => { active = false; };
  }, [needsSession, revision]);

  if (needsSession) {
    if (failure?.revision !== revision) return <ApplicationShell><RouteLoading /></ApplicationShell>;
    return <ApplicationShell>
      <ErrorBlock title="登录暂不可用" description={failure.message} />
      <button type="button" onClick={() => window.location.reload()}>重新尝试</button>
    </ApplicationShell>;
  }

  return <>
    <ScrollToTop />
    <ApplicationShell>
      {!application && appConfig.publicDemo && (
        <div className="public-demo-notice" role="note">公共演示 · 测试账号数据共享，请勿提交真实信息或敏感材料</div>
      )}
      <Suspense key={user?.id} fallback={<RouteLoading />}>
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
