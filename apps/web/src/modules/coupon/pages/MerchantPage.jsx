import PageHeader from '../components/PageHeader';
import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ScanCodeOutline, LoopOutline, ClockCircleOutline, RightOutline } from 'antd-mobile-icons';
import { listDemoStores } from '../services/merchant.service';
import { listVerifications, listPendingRequests } from '../services/verification.service';
import { useCouponData } from '../hooks/useCouponData';
import Artwork, { WetlandFooter } from '../components/Artwork';
import MerchantIdentity from '../components/MerchantIdentity';
import RecordRows from '../components/RecordRows';
import Sheet from '../components/Sheet';
import PromptSound from '../components/PromptSound';
import DataState from '../components/DataState';
export default function MerchantPage() {
  const stores = useCouponData(listDemoStores);
  const [storeId, setStoreId] = useState(() => sessionStorage.getItem('coupon-store') || 'store-1');
  const [switching, setSwitching] = useState(false);
  const records = useCouponData(useCallback(() => listVerifications(storeId), [storeId]));
  const pending = useCouponData(useCallback(() => listPendingRequests(storeId), [storeId]));
  const navigate = useNavigate();
  const store = stores.data?.find((item) => item.id === storeId);
  const today = records.data?.filter((item) => new Date(item.createdAt).toDateString() === new Date().toDateString()).length || 0;
  function switchStore(id) {
    sessionStorage.setItem('coupon-store', id);
    setStoreId(id);
    setSwitching(false);
  }

  return <div className="cv-merchant-home">
    <PageHeader title="商家核销" action={
      <button className="cv-switch-store" onClick={() => setSwitching(true)} aria-haspopup="dialog">
        <LoopOutline />切换门店
      </button>
    } />
    <DataState {...stores} />
    <MerchantIdentity store={store} />
    <div className="cv-page-padding">
      <section className="cv-merchant-actions">
        <div className="cv-verify-methods">
          <Link className="cv-scan-entry" to="/coupon/merchant/scan"><ScanCodeOutline />扫码核销</Link>
          <Link className="cv-manual-entry" to="/coupon/merchant/manual"><Artwork name="merchant-keyboard" />手输券码</Link>
        </div>
        <div className="cv-pending-strip">
          <Link to="/coupon/merchant/pending">
            <ClockCircleOutline />待确认申请<strong>{pending.data?.length || 0}</strong><RightOutline />
          </Link>
          <PromptSound />
        </div>
      </section>
      <section className="cv-merchant-stats">
        <div><p>今日核销</p><strong>{today}</strong> 笔</div>
        <div><p>累计核销</p><strong>{records.data?.length || 0}</strong> 笔</div>
      </section>
      <section className="cv-recent-records">
        <header>
          <h2>最近核销记录</h2>
          <Link to="/coupon/merchant/records">查看全部 <RightOutline /></Link>
        </header>
        <DataState {...records} />
        {records.data && <RecordRows records={records.data.slice(0, 4)} compact onSelect={(item) => navigate(`/coupon/merchant/result/${item.id}`)} />}
        {records.data?.length === 0 && <p className="cv-empty">暂无核销记录</p>}
      </section>
    </div>
    <WetlandFooter />
    {switching && <Sheet title="切换演示门店" className="cv-store-sheet" onClose={() => setSwitching(false)}>
      {stores.data?.map((item) => <button key={item.id} className="cv-sheet-option" aria-pressed={item.id === storeId} onClick={() => switchStore(item.id)}>
        <span>{item.name}<small>{item.address}</small></span>
        {item.id !== storeId && <RightOutline />}
      </button>)}
      <Link className="cv-sheet-option" to="/coupon">切换到用户端<RightOutline /></Link>
    </Sheet>}
  </div>;
}
