import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ClockCircleOutline, AppstoreOutline } from 'antd-mobile-icons';

export default function ActivityCard({ activity }) {
  const ticket = activity.tickets[0];
  const threshold = ticket.threshold || ticket.rule?.match(/满(\d+)/)?.[1];
  const isMoney = ticket.unit === '元';
  return <article className="cv-activity-card" data-category={activity.category}>
    <h2>{activity.name}</h2>
    <p>{activity.subtitle}</p>
    <div className="cv-activity-offer">
      <div>{isMoney && '¥'}<strong>{ticket.value}</strong>{!isMoney && ticket.unit}</div>
      <span>{threshold ? `满${threshold}元可用` : ticket.rule}</span>
    </div>
    <div className="cv-activity-info">
      {ticket.stock && <span><AppstoreOutline />库存{ticket.stock}</span>}
      {ticket.days && <span><ClockCircleOutline />领取后 {ticket.days} 天有效</span>}
    </div>
    <Link className="cv-primary" to={`/coupon/activities/${activity.id}`}>
      {activity.status === 'active' ? '立即抢券' : '查看活动'}
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </Link>
  </article>;
}
ActivityCard.propTypes = { activity: PropTypes.object.isRequired };
