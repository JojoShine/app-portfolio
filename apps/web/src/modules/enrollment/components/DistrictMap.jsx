import { artworkUrl } from '../../../shared/utils/image';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { loadMap } from '../../../shared/capabilities/amap';
import { demoAreas } from '../domain/district';

const chaoyang = artworkUrl('enrollment-district-chaoyang');
const qinghe = artworkUrl('enrollment-district-qinghe');

const streets = { 'demo-chaoyang': chaoyang, 'demo-qinghe': qinghe };

export const DistrictMap = ({ region }) => {
  const area = demoAreas[region.id];
  const container = useRef(null);
  const scroller = useRef(null);
  const map = useRef(null);
  const [live, setLive] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!area) return;
    let active = true;
    loadMap().then((AMap) => {
      if (!active) return;
      const instance = new AMap.Map(container.current, { center: area.center, zoom: 16, viewMode: '2D' });
      map.current = instance;
      // Anchor the illustration in geographic coordinates once, so panning and zooming move both layers.
      const center = new AMap.LngLat(...area.center);
      const path = area.points.map(([x, y]) => center.offset(x - 358, 222 - y));
      const boundary = new AMap.Polygon({
        path, strokeColor: '#087968', strokeWeight: 2, fillColor: '#0fad8a', fillOpacity: 0.21,
      });
      instance.add([boundary, new AMap.Marker({ position: area.center })]);
      instance.setFitView([boundary], true, [40, 36, 32, 36]);
      instance.on('complete', () => { if (active) setLive(true); });
    }).catch(() => {
      map.current?.destroy();
      map.current = null;
    });
    return () => {
      active = false;
      map.current?.destroy();
      map.current = null;
    };
  }, [area]);

  useLayoutEffect(() => {
    const viewport = scroller.current;
    if (!viewport) return;
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
  }, [scale]);

  if (!area) return <p className="district-message">{region.description || '该学区暂未提供范围地图。'}</p>;
  const zoom = (step) => {
    if (live) map.current.setZoom(map.current.getZoom() + step);
    else setScale(scale + step / 2);
  };

  const drag = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId) && event.pointerType === 'mouse') {
      event.currentTarget.scrollBy(-event.movementX, -event.movementY);
    }
  };

  return (
    <section className="district-map" aria-label={`${region.name}范围示意`}>
      <div ref={container} className="district-map-live" />
      {!live && <div className="district-map-static" ref={scroller}
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && scale > 1) event.currentTarget.setPointerCapture(event.pointerId);
        }} onPointerMove={drag}>
        <svg viewBox="0 0 716 400" style={{ width: `${scale * 100}%` }} role="img" aria-label="高德地图静态底图和演示学区范围">
          <image href={streets[region.id]} width="716" height="444" />
          <polygon points={area.points.join(' ')} fill="#0fad8a" fillOpacity=".21" stroke="#087968"
            strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>}
      {!live && <svg className="district-map-credit" viewBox="0 400 716 44" aria-hidden="true">
        <image href={streets[region.id]} width="716" height="444" />
      </svg>}
      <span className="district-legend">{live ? '演示范围' : '演示范围 · 静态底图'}</span>
      <div className="district-zoom">
        <button type="button" aria-label="放大地图" disabled={!live && scale >= 2.5} onClick={() => zoom(1)}>+</button>
        <button type="button" aria-label="缩小地图" disabled={!live && scale <= 1} onClick={() => zoom(-1)}>−</button>
      </div>
    </section>
  );
};

DistrictMap.propTypes = { region: PropTypes.shape({
  id: PropTypes.string.isRequired, name: PropTypes.string.isRequired, description: PropTypes.string,
}).isRequired };
