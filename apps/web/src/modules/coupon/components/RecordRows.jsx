import PropTypes from 'prop-types';
import { RightOutline, CheckCircleFill } from 'antd-mobile-icons';
import CouponValue from './CouponValue';

function recordTime(value) {
  const date = new Date(value);
  const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (date.toDateString() === new Date().toDateString()) return time;
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + ' ' + time;
}

export default function RecordRows({ records, onSelect, compact = false }) {
  return <div className={compact ? 'cv-record-rows' : 'cv-record-list'}>
    {records.map((record) => <button key={record.id} className="cv-record-row" onClick={() => onSelect(record)}>
      <div className="cv-record-who">
        <h3>{record.coupon.name}</h3>
        <p>{record.user}<time dateTime={record.createdAt}>{recordTime(record.createdAt)}</time></p>
      </div>
      <div className="cv-record-outcome">
        <CouponValue coupon={record.coupon} />
        <span><CheckCircleFill />核销成功</span>
      </div>
      <RightOutline />
    </button>)}
  </div>;
}
RecordRows.propTypes = { records: PropTypes.array.isRequired, onSelect: PropTypes.func.isRequired, compact: PropTypes.bool };
