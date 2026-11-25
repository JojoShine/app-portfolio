import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ClockCircleOutline, AppstoreOutline } from 'antd-mobile-icons';
import CouponValue from './CouponValue';
export default function ActivityCard({ activity }) {
  const ticket = activity.tickets[0];
  const threshold = ticket.threshold || ticket.rule?.match(/满(\d+)/)?.[1] || '';
  const wideAmount = String(threshold).length + String(ticket.value).length > 5;
  return <article className="cv-activity-card"><div className="cv-activity-content"><h2>{activity.name}</h2><p>{activity.subtitle}</p><div className={`cv-activity-offer${threshold ? ' is-threshold' : ''}${wideAmount ? ' is-wide' : ''}`}><CouponValue coupon={ticket} /></div><div className="cv-activity-info"><span><AppstoreOutline /> 库存{ticket.stock}</span><span><ClockCircleOutline /> {activity.nextBatchLabel || '9月12日 10:00开抢'}</span></div><Link className="cv-primary" to={`/coupon/activities/${activity.id}`}>{activity.status === 'active' ? '立即抢券' : '查看活动'}<svg className="cv-activity-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></Link></div></article>;
}
ActivityCard.propTypes = { activity: PropTypes.object.isRequired };
