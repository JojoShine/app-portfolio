import PropTypes from 'prop-types';
const images = import.meta.glob('../assets/*.png', { eager: true, query: '?url', import: 'default' });
export default function Artwork({ name, className = '', alt = '', ...props }) {
  return <img className={`cv-art ${className}`} src={images[`../assets/${name}.png`]} alt={alt} draggable="false" {...props} />;
}
Artwork.propTypes = { name: PropTypes.string.isRequired, className: PropTypes.string, alt: PropTypes.string };

export function WetlandBanner() {
  return <div className="cv-wetland-banner" aria-hidden="true" />;
}

export function WetlandFooter({ children }) {
  return <footer className="cv-footer cv-wetland-footer"><span>{children || '大美湿地　幸福盐城'}</span></footer>;
}

WetlandFooter.propTypes = { children: PropTypes.node };

export function ShorelineFooter() {
  return <div className="cv-footer cv-shoreline-footer" aria-hidden="true" />;
}
