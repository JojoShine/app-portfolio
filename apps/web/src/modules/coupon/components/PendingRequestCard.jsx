import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { LocationFill, UserOutline } from 'antd-mobile-icons';
import { useCountdown } from '../hooks/useCountdown';
import CouponValue from './CouponValue';
export default function PendingRequestCard({ request }) {
  const { label, seconds } = useCountdown(request.expiresAt);
  return <article className="cv-pending-card"><header><span className="cv-user-avatar"><UserOutline /></span><div><h3>{request.user}</h3><p><time dateTime={new Date(request.createdAt).toISOString()}>{new Date(request.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })} 申请</time></p></div><aside>剩余时间<strong>{label}</strong></aside></header><div><section><h3>{request.coupon.name}</h3><CouponValue coupon={request.coupon} /><p><LocationFill /> {request.store.branch || request.store.name}</p></section>{seconds ? <Link className="cv-primary" to={`/coupon/merchant/confirm?pending=${request.id}`}>去确认</Link> : <span>已超时</span>}</div></article>;
}
PendingRequestCard.propTypes = { request: PropTypes.object.isRequired };
