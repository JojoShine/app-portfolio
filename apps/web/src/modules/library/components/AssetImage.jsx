import AppImage from '../../../shared/components/AppImage';
import PropTypes from 'prop-types';
import { artworkUrl, libraryImageUrl } from '../../../shared/utils/image';

const homeCommunity = artworkUrl('library-home-community-ink');
const hero = artworkUrl('library-hero-v4');

// 失败时不冒用其他业务图片。
const assets = { hero, homeCommunity };

export default function AssetImage({ remote, fallback, alt = '', ...props }) {
  return <AppImage {...props} src={remote ? libraryImageUrl(remote) : assets[fallback]} alt={alt} />;
}

AssetImage.propTypes = {
  remote: PropTypes.string,
  fallback: PropTypes.string,
  alt: PropTypes.string,
};
