import catalog from '../../../../../packages/catalog/catalog.json' with { type: 'json' };
import { appConfig } from '../../app/config/env.js';

const oss = 'https://tbtparent-app-portfolio.oss-cn-hangzhou.aliyuncs.com';
const slots = new Map();
const imageApps = catalog.applications.filter(app => app.displayImages).map(app => app.id);

// 只读取当前应用的图片绑定，运营换图后无需重新打包。旧版 API 没有清单时沿用原配图接口。
export async function loadDisplayImages(app) {
  if (!imageApps.includes(app)) return;
  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/display-images/${app}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return;
    const { data } = await response.json();
    for (const [slot, key] of Object.entries(data)) {
      slots.set(`/api/${app}/assets/${slot}`, `${oss}/${key}`);
    }
  } catch {
    // 清单请求失败时仍可通过原配图接口加载。
  }
}

export function resolveApiResourceUrl(url) {
  if (!url?.startsWith('/api/')) return url;
  return slots.get(url.split('?')[0]) || appConfig.apiBaseUrl + url.slice(4);
}

export const catalogSlotUrl = (app, slot) =>
  resolveApiResourceUrl(`/api/${app}/assets/${encodeURIComponent(slot)}`);

export const catalogImageUrl = (app, name) => catalogSlotUrl(app, 'image-' + name);
export const artworkUrl = (name) => `${oss}/artwork/catalog/${encodeURIComponent(name)}.webp`;
export const libraryImageUrl = path => /^\/library\/media\/library\/[\w-]+\.webp$/.test(path)
  ? oss + path.slice('/library/media'.length)
  : appConfig.apiBaseUrl + path;

export const imageBackground = url => ({ '--image-url': `url(${JSON.stringify(url)})` });
