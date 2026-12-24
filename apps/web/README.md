# App Portfolio Frontend

React + Vite 移动端聚合容器，使用 Ant Design Mobile 承载标准交互组件，Tailwind CSS 承载布局和品牌样式。

## 分层规则

- `app`：只处理容器级配置、路由和模块注册。
- `features`：聚合平台自身功能，例如应用目录。
- `shared`：可被所有应用复用的请求、会话、能力和组件。
- `modules`：业务应用，不得直接依赖其他业务应用。

应用目录由后端数据控制，应用路由必须在 `src/app/registry/applications.js` 显式注册。这样可以动态管理展示状态，同时不允许后端数据注入未经审核的前端代码。

## 会话与公开入口

新增应用请先阅读[接入指南](../../docs/app-onboarding.md)。应用可以自行设计页面、交互、状态管理和服务流程。平台只负责装配入口和建立会话。

在前端注册项声明访问方式，路由容器按声明处理。应用内的公开路径使用相对路径，例如 `publicPaths: ['share']` 仅跳过当前应用分享页的登录初始化。

| `access` | 使用场景 |
| --- | --- |
| 省略 | 沿用已有应用约定。开发 Mock 和公共演示启动会话，正式环境有宿主凭证时先核验，未传凭证时由应用决定访客体验。 |
| `required` | 必须取得用户后才挂载。正式环境未传凭证时提示登录。 |
| `optional` | 允许本地 Mock 无后端启动。宿主传入凭证时仍先核验，公共演示仍使用平台会话。 |
| `public` | 整个应用无需等待身份，例如急救手册。 |

宿主在加载前设置 `window.__APP_CONTEXT__.accessToken`，兼容 `window.__APP_PORTFOLIO__.accessToken`。应用内切换账号使用 `identityCapability.provideAccessToken(token)`，登出使用 `identityCapability.clearSession()`。平台在挂载前通过 `/auth/me` 确认身份，宿主凭证无效时由宿主重新登录。业务代码从 `useSessionStore` 读取用户，使用共享 API 客户端发请求，无需自行签发或重试令牌。

本地模拟接口可以在注册项提供 `mock`，异步返回该应用的 Axios 适配器，未匹配的请求返回 `null`。后端仍须对所有受保护的操作校验身份与权限。

## 图片规范

智慧社区暂时沿用原实现。其他应用按用途选择写法。

- 商品、门店、人员、封面、轮播和用户照片统一用 `AppImage`。传入 `alt`，装饰图用空字符串。用 CSS 或宽高属性预留空间，按场景选择 `object-fit`。首屏大图显式设置 `loading="eager"`。
- 展示图通过 `src/shared/utils/image.js` 的 `catalogImageUrl`、`catalogSlotUrl` 等读取 OSS 地址。用户上传保留私有接口和鉴权，禁止拼成公开地址。
- 固定装饰写在 CSS，远端用 `artwork(name)`，本地用 `url(...)`。可换图的背景用 `className="image-background"` 和 `style={imageBackground(url)}`，位置、尺寸和渐变写在 CSS。差异化裁切用类名或 `data-image`。
- 功能图标优先复用图标组件或 SVG。本地只保留必要的界面素材，SVG 不超过 10 KB，WebP 不超过 100 KB。提交前运行 `pnpm lint` 和 `pnpm build`。
