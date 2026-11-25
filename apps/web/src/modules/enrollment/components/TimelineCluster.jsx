import PropTypes from 'prop-types';
import { Tag } from 'antd-mobile';
import { DownOutline, RightOutline, UpOutline } from 'antd-mobile-icons';

export const TimelineCluster = ({
  number,
  title,
  status,
  statusTone,
  expanded,
  editable = true,
  onToggle,
  onEdit = null,
  actionLabel = '核对信息',
  summary,
  children,
}) => (
  <section id={`timeline-group-${number}`} className={`timeline-cluster${expanded ? ' timeline-cluster--expanded' : ''}`}>
    <div className="timeline-cluster__rail"><span>{number}</span></div>
    <div className="timeline-cluster__main">
      <div className="timeline-cluster__head">
        <button type="button" className="timeline-cluster__title" aria-expanded={expanded} onClick={onToggle}>
          <strong>{title}</strong>
          <Tag className={`timeline-status timeline-status--${statusTone}`} color={statusTone}>{status}</Tag>
        </button>
        <button type="button" className="icon-button" onClick={onToggle} aria-label={expanded ? `收起${title}` : `展开${title}`}>
          {expanded ? <UpOutline /> : <DownOutline />}
        </button>
      </div>
      <div className="timeline-cluster__body">
        {expanded ? children : <p className="timeline-cluster__summary">{summary}</p>}
      </div>
      {editable && <button type="button" className="timeline-cluster__edit" onClick={onEdit}>{expanded && actionLabel === '核对信息' ? '修改信息' : actionLabel}<RightOutline /></button>}
    </div>
  </section>
);

TimelineCluster.propTypes = {
  number: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  statusTone: PropTypes.string.isRequired,
  expanded: PropTypes.bool.isRequired,
  editable: PropTypes.bool,
  onToggle: PropTypes.func.isRequired,
  onEdit: PropTypes.func,
  actionLabel: PropTypes.string,
  summary: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
};
