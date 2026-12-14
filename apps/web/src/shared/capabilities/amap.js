let mapLoader;
export const loadMap = () => {
  if (window.AMap) return Promise.resolve(window.AMap);
  const key = import.meta.env.VITE_AMAP_JS_KEY;
  if (!key) return Promise.reject(new Error('地图暂不可用，可直接填写发生地址。'));
  if (!mapLoader) mapLoader = new Promise((resolve, reject) => {
    window._AMapSecurityConfig = { securityJsCode: import.meta.env.VITE_AMAP_SECURITY_CODE || '' };
    const script = document.createElement('script');
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}`;
    const timer = setTimeout(() => reject(new Error('地图加载超时，请手动填写地址')), 10000);
    script.onload = () => { clearTimeout(timer); window.AMap ? resolve(window.AMap) : reject(new Error('地图加载失败')); };
    script.onerror = () => { clearTimeout(timer); reject(new Error('地图加载失败，请手动填写地址')); };
    document.head.appendChild(script);
  }).catch((error) => { mapLoader = null; throw error; });
  return mapLoader;
};
