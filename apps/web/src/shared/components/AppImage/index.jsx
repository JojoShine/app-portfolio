import { forwardRef, useState } from 'react';
import PropTypes from 'prop-types';
import { resolveApiResourceUrl } from '../../utils/image';
import './style.css';

const placeholder = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="100%" height="100%" fill="#f1f2f3"/><text x="50%" y="52%" text-anchor="middle" fill="#69737b" font-size="22">暂无图片</text></svg>'
);

// 保持单个 img，保留现有的子元素选择器、图片查看器 ref 和原生加载行为。
const AppImage = forwardRef(function AppImage({
  src, alt = '', fallback, loading, decoding = 'async', onError, ...props
}, ref) {
  const url = resolveApiResourceUrl(src);
  const [failed, setFailed] = useState(null);
  const missing = !url || failed === url;
  if (missing && fallback != null) return fallback;

  const lazy = !missing && /^https?:/.test(url) && props.fetchpriority !== 'high';
  return (
    <img
      {...props}
      ref={ref}
      alt={alt}
      loading={loading ?? (lazy ? 'lazy' : 'eager')}
      decoding={decoding}
      data-image-fallback={missing || undefined}
      src={missing ? placeholder : url}
      onError={missing ? undefined : event => {
        setFailed(url);
        onError?.(event);
      }}
    />
  );
});

AppImage.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  fallback: PropTypes.node,
  loading: PropTypes.oneOf(['eager', 'lazy']),
  decoding: PropTypes.oneOf(['auto', 'async', 'sync']),
  onError: PropTypes.func,
  fetchpriority: PropTypes.string,
};

export default AppImage;
