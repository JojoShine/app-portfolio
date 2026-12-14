import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { LeftOutline } from 'antd-mobile-icons';

export default function PageHeader({ title, back = '/coupon', scenic = false, action }) {
  return <header className={scenic ? 'cv-header cv-header--scenic' : 'cv-header'}>
    <Link to={back}><LeftOutline />返回</Link>
    <strong>{title}</strong>
    {action}
  </header>;
}
PageHeader.propTypes = { title: PropTypes.string.isRequired, back: PropTypes.string, scenic: PropTypes.bool, action: PropTypes.node };
