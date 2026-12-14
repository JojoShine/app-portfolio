import PropTypes from 'prop-types';
import { LocationOutline } from 'antd-mobile-icons';

export default function MerchantIdentity({ store }) {
  const [name, ...branches] = (store?.name || '演示商家').split(' · ');
  return <section className="cv-merchant-identity">
    <h2>{name} {branches.length > 0 && <small>{branches.join(' · ')}</small>}</h2>
    {store && <>
      <p><LocationOutline /><span>{store.address?.split(/(?=（)/).map((part) => <span className="cv-address-part" key={part}>{part}</span>)}</span></p>
      <p><span>{store.status}</span>{store.hours}</p>
    </>}
  </section>;
}
MerchantIdentity.propTypes = { store: PropTypes.object };
