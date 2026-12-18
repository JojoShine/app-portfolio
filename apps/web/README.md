# App Portfolio Frontend

React + Vite 移动端聚合容器，使用 Ant Design Mobile 承载标准交互组件，Tailwind CSS 承载布局和品牌样式。

## 分层规则

- `app`：只处理容器级配置、路由和模块注册。
- `features`：聚合平台自身功能，例如应用目录。
- `shared`：可被所有应用复用的请求、会话、能力和组件。
- `modules`：业务应用，不得直接依赖其他业务应用。

应用目录由后端数据控制，应用路由必须在 `src/app/registry/applications.js` 显式注册。这样可以动态管理展示状态，同时不允许后端数据注入未经审核的前端代码。

## 图片规范

智慧社区暂时沿用原实现。其他应用按用途选择写法。

- 商品、门店、人员、封面、轮播和用户照片统一用 `AppImage`。传入 `alt`，装饰图用空字符串。用 CSS 或宽高属性预留空间，按场景选择 `object-fit`。首屏大图显式设置 `loading="eager"`。
- 展示图通过 `src/shared/utils/image.js` 的 `catalogImageUrl`、`catalogSlotUrl` 等读取 OSS 地址。用户上传保留私有接口和鉴权，禁止拼成公开地址。
- 固定装饰写在 CSS，远端用 `artwork(name)`，本地用 `url(...)`。可换图的背景用 `className="image-background"` 和 `style={imageBackground(url)}`，位置、尺寸和渐变写在 CSS。差异化裁切用类名或 `data-image`。
- 功能图标优先复用图标组件或 SVG。本地只保留必要的界面素材，SVG 不超过 10 KB，WebP 不超过 100 KB。提交前运行 `pnpm lint` 和 `pnpm build`。
