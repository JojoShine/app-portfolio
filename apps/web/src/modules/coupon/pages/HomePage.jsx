import { useCountdown } from '../hooks/useCountdown';
import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RightOutline, LoopOutline, LeftOutline } from 'antd-mobile-icons';
import { merchantDemoEnabled } from '../services/merchant.service';
import { listActivities } from '../services/activity.service';
import { useCouponData } from '../hooks/useCouponData';
import { categories } from '../constants/options';
import { appConfig } from '../../../app/config/env';
import DataState from '../components/DataState';
import Artwork from '../components/Artwork';
import ActivityCard from '../components/ActivityCard';
import Sheet from '../components/Sheet';
export default function HomePage() {
  const inkFilterId = useId();
  const state = useCouponData(listActivities);
  const location = useLocation();
  const [category, setCategory] = useState(categories.includes(location.state?.category) ? location.state.category : '餐饮');
  const [region, setRegion] = useState('');
  const [panel, setPanel] = useState('');
  const rows = state.data?.filter((item) => item.category === category);
  const activity = rows?.[0];
  const nextBatch = activity?.nextBatchAt;
  const currentRegion = region || (activity?.region === '盐城市' ? '盐城市主会场' : '建湖县专区');
  const timer = useCountdown(nextBatch);
  const nextBatchDate = new Date(typeof nextBatch === 'string' && /^\d+$/.test(nextBatch) ? Number(nextBatch) : nextBatch);
  const hasBatch = timer.seconds > 0 && Number.isFinite(nextBatchDate.getTime());
  const batchLabel = hasBatch ? nextBatchDate.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : '时间待公布';
  const countdown = `${String(Math.floor(timer.seconds / 3600)).padStart(2, '0')}:${String(Math.floor(timer.seconds / 60) % 60).padStart(2, '0')}:${String(timer.seconds % 60).padStart(2, '0')}`;
  return <div className="cv-home" style={{ '--cv-category-ink-filter': `url(#${inkFilterId})` }}><svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}><defs><filter id={inkFilterId} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -4.252 -14.304 -1.444 0 19.2" /><feComposite in2="SourceGraphic" operator="in" /></filter><filter id="cv-category-active-color" colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="0.216" intercept="0.784" /><feFuncG type="linear" slope="0.675" intercept="0.325" /><feFuncB type="linear" slope="0.827" intercept="0.173" /></feComponentTransfer></filter></defs></svg><div className="cv-home-banner"><div className="cv-home-top"><Link className="cv-home-return" to="/"><LeftOutline />返回主页</Link><button onClick={() => setPanel('region')}>切换区域 <LoopOutline /></button>{appConfig.useMockApi && <button onClick={() => setPanel('demo')}>DEMO</button>}{merchantDemoEnabled && <Link className="cv-merchant-link" to="/coupon/merchant">商家端</Link>}</div><div className="cv-home-brand"><Artwork name="home-calligraphy" style={{ filter: `url(#${inkFilterId})` }} alt="大美湿地，盐城有礼" /></div>
    <section className="cv-home-hero"><h1>盐城惠民消费季</h1><div className="cv-home-region"><strong>{currentRegion}</strong><span>演示项目</span></div><div className="cv-home-release" aria-live="polite">
      {hasBatch ? <><span>下一场 {batchLabel}</span><time aria-live="off">{countdown}</time></> :
        activity && <span>{activity.status === 'active' ? activity.batches?.[0] || '本批次开放领取' : '活动暂未开放'}</span>}
    </div></section></div>
    <section className="cv-home-main"><div className="cv-category-tabs" aria-label="活动分类">{categories.map((item, index) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}><Artwork name={`icon-${['dining', 'shopping', 'travel', 'appliance'][index]}`} />{item}</button>)}</div><DataState {...state} />{rows?.map((activity) => <ActivityCard key={activity.id} activity={activity} />)}{rows?.length === 0 && <p className="cv-empty">该分类暂无活动</p>}<nav className="cv-shortcuts" aria-label="消费券服务"><Link to="/coupon/wallet"><div><strong>我的券包</strong><span>查看使用记录</span></div><RightOutline /></Link><Link to="/coupon/merchants" state={{ category, region: activity?.region }}><div><strong>适用商家</strong><span>附近好店</span></div><RightOutline /></Link><Link to="/coupon/rules"><div><strong>活动规则</strong><span>领用须知</span></div><RightOutline /></Link></nav></section>
    {panel && <Sheet title={panel === 'demo' ? '演示角色切换' : '切换活动区域'} onClose={() => setPanel('')}>{panel === 'demo' ? <><Link className="cv-sheet-option" to="/coupon/merchant">商家核销端 <RightOutline /></Link><Link className="cv-sheet-option" to="/coupon/select/store-1">模拟扫描商家码 <RightOutline /></Link><button className="cv-sheet-option" onClick={() => setPanel('')}>继续浏览用户端</button></> : ['建湖县专区', '盐城市主会场'].map((item) => <button key={item} className="cv-sheet-option" aria-pressed={currentRegion === item} onClick={() => { setRegion(item); setPanel(''); }}>{item}</button>)}</Sheet>}</div>;
}
