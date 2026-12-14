import PageHeader from '../components/PageHeader';
import { useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PromptSound from '../components/PromptSound';
import { appConfig } from '../../../app/config/env';
import { listPendingRequests } from '../services/verification.service';
import { useCouponData } from '../hooks/useCouponData';
import { ShorelineFooter } from '../components/Artwork';
import PendingRequestCard from '../components/PendingRequestCard';
import DataState from '../components/DataState';
export default function PendingListPage() {
  const storeId = sessionStorage.getItem('coupon-store') || 'store-1';
  const state = useCouponData(useCallback(() => listPendingRequests(storeId), [storeId]));
  useEffect(() => { const timer = setInterval(state.reload, 10000); return () => clearInterval(timer); }, [state.reload]);
  return <div className="cv-pending-list">
    <PageHeader title="待确认申请" back="/coupon/merchant" scenic />
    <div className="cv-page-padding">
      <header className="cv-pending-list-title">
        <strong>{state.data && `待确认 ${state.data.length} 笔`}</strong>
        <PromptSound />
      </header>
      <DataState {...state} />
      {state.data?.map((entry) => <PendingRequestCard key={entry.id} request={entry} />)}
      {state.data?.length === 0 && <div className="cv-empty">
        <h2>暂无待确认申请</h2>
        <p>本店的新申请会显示在这里。</p>
        {appConfig.useMockApi && <Link className="cv-outline" to={`/coupon/select/${storeId}`}>体验用户申请</Link>}
      </div>}
      {state.data?.length > 0 && <p className="cv-timeout-note">申请超时后自动失效，消费券同步解锁</p>}
    </div>
    <ShorelineFooter />
  </div>;
}
