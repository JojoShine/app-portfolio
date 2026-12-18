import PageHeader from '../components/PageHeader';
import { useCallback, useId, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarOutline, LocationFill, RightOutline, CouponOutline, BillOutline, ShopbagOutline } from 'antd-mobile-icons';
import { getActivity } from '../services/activity.service';
import { claimCoupon } from '../services/wallet.service';
import { useCouponData } from '../hooks/useCouponData';
import Artwork, { WetlandFooter } from '../components/Artwork';
import CouponValue from '../components/CouponValue';
import ClaimResult from '../components/ClaimResult';
import DataState from '../components/DataState';
const formatDate = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
});

export default function ActivityPage() {
  const { id } = useParams();
  const inkFilterId = useId();
  const state = useCouponData(useCallback(() => getActivity(id), [id]));
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const ticket = state.data?.tickets.find((item) => item.id === selected) || state.data?.tickets[0];
  async function claim() {
    if (busy || !ticket) return;
    setBusy(true);
    try { setResult({ coupon: await claimCoupon(ticket.id) }); }
    catch (error) { setResult({ title: '暂时无法领取', message: error.message }); }
    finally { setBusy(false); }
  }
  const activity = state.data;
  return <div className="cv-activity-page"><PageHeader title="活动详情" /><svg width="0" height="0" aria-hidden="true" className="cv-filter-defs"><defs><filter id={inkFilterId} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -4.252 -14.304 -1.444 0 19.2" /><feComposite in2="SourceGraphic" operator="in" /></filter></defs></svg><DataState {...state} />
    {activity && <>
      <div className="cv-page-padding">
        <section className="cv-activity-hero">
          <h1>{activity.name.replace(/（仅演示）$/, '')}</h1>
          <p>{activity.subtitle}</p>
          <div className="cv-activity-hero-badges"><span><LocationFill />{activity.region}专区</span><span>演示项目</span></div>
        </section>
        {activity.startsAt && activity.endsAt && <div className="cv-activity-dates">
          <CalendarOutline />
          <div><time dateTime={activity.startsAt}>{formatDate.format(new Date(activity.startsAt))}</time> 至 <time dateTime={activity.endsAt}>{formatDate.format(new Date(activity.endsAt))}</time></div>
        </div>}
        {(activity.batchRows?.length || activity.batches?.length) > 0 && <section className="cv-paper-panel cv-batches">
          <header><h2><Artwork name="activity-batch-icon" className="cv-filtered" style={{ '--cv-art-filter': `url(#${inkFilterId})` }} />发放批次</h2></header>
          {activity.batchRows?.length ? activity.batchRows.map((batch) => <div className="cv-batch" key={batch.name}>
            <i /><strong>{batch.name}</strong><span>{batch.date}</span>
            <b className={batch.stock === '已抢光' ? 'is-muted' : batch.stock === '库存紧张' ? 'is-limited' : ''}>{batch.stock}</b>
          </div>) : activity.batches.map(label => <div className="cv-batch" key={label}><i />{label}</div>)}
        </section>}
        <section className="cv-paper-panel cv-ticket-choices">
          <header><h2><CouponOutline />选择消费券</h2></header>
          <div>{activity.tickets.map((item) => <button key={item.id} className={ticket?.id === item.id ? 'is-selected' : ''} aria-pressed={ticket?.id === item.id} onClick={() => setSelected(item.id)}>
            <CouponValue coupon={item} /><p>{item.name || activity.name}</p>
          </button>)}</div>
        </section>
        <nav className="cv-link-rows">
          <Link to="/coupon/rules"><BillOutline /><strong>活动规则</strong><small>领取与使用说明</small><RightOutline /></Link>
          <Link to="/coupon/merchants" state={{ category: activity.category, region: activity.region }}><ShopbagOutline /><strong>适用商家</strong><small>查看{activity.category}门店</small><RightOutline /></Link>
        </nav>
        <button className="cv-primary cv-claim-button" disabled={busy || !ticket || activity.status !== 'active'} onClick={claim}>
          <CouponOutline />{busy ? '领取中…' : activity.status === 'active' ? '立即领取' : '暂未开放'}
        </button>
      </div>
      <WetlandFooter>{activity.category === '餐饮' && activity.region === '建湖县' && '食在建湖　遇见美好生活'}</WetlandFooter>
    </>}
    {result && <ClaimResult result={result} onClose={() => setResult(null)} />}
  </div>;
}
