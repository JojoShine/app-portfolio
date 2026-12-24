# 新应用接入标准

平台负责目录、入口加载、会话和 API 挂载。各应用在自己的模块内维护页面、样式、交互、业务规则和数据模型。纯前端应用只需完成前两步和验收。

## 1. 登记应用

在 [共享目录](../packages/catalog/catalog.json) 的 `applications` 数组顶部添加一项。以下示例复用已有分类和图标。

```json
{
  "id": "sample-app",
  "code": "172",
  "name": "示例应用",
  "description": "浏览示例内容并管理个人记录",
  "icon": "Home",
  "path": "/sample-app",
  "status": "active",
  "categoryCode": "009",
  "seedSort": -14
}
```

- 使用唯一的小写短横线分隔 ID。前端目录、API 注册名和角色作用域都使用这个 ID。路径为 `/<id>`，体验说明页自动生成在 `/showcase/<id>`。
- `code` 为未使用的三位数字字符串，决定数据库种子 UUID 和 Mock 编号。已有编号不可复用。分类编码须在 `categories` 中存在。
- Mock 按数组顺序展示。数据库初始排序使用唯一整数 `seedSort`，置顶时取现有最小值减一。保留已有的 Mock 排序和文案兼容字段即可。
- `status` 可取 `active`、`developing`、`offline`。数据库控制线上目录，隐藏入口不会撤销访问权限。确认目标数据库后用 `pnpm --filter @app-portfolio/api db:seed:system` 补齐新记录，已有记录保持原值。
- 使用新图标时在 [图标映射](../apps/web/src/app/registry/applicationIcons.js) 中注册一次。清单会进入浏览器，请勿写入密钥。

## 2. 注册前端入口和访问方式

在 `apps/web/src/modules/sample-app` 默认导出应用组件。在 [前端注册表](../apps/web/src/app/registry/applications.js) 的 `applicationRegistrations` 添加编译期入口。

```js
{
  id: 'sample-app',
  access: 'required',
  publicPaths: ['share'],
  load: () => import('../../modules/sample-app'),
  profile: {
    tagline: '一句话介绍',
    businessIntroduction: '说明应用服务的用户和场景',
    problemStatement: '说明解决的问题和体验限制',
    features: ['浏览内容', '查看详情', '管理个人记录'],
  },
},
```

- 需要先登录选 `required`，支持本地离线 Mock 选 `optional`，整个应用无需身份选 `public`。只有特定页面允许匿名时，用 `publicPaths` 列出相对路径。没有公开页就省略该字段。
- 从 `useSessionStore` 读取当前用户，通过共享 API 客户端发起请求。宿主负责提供正式登录凭证。应用自己的 Mock 适配器通过注册项的 `mock` 加载，示例见 `coupon`。详见[会话约定](../apps/web/README.md#会话与公开入口)。
- 用到平台展示图时，在清单中增加 `displayImages`。命名图槽如 `image-cover` 用 `named`，编号图槽如 `shop-1` 用 `slots`。纯前端应用自动挂载公开配图接口。有业务 API 的应用在模块中按需挂载 `catalogImage`，示例见 `home-service`。配图绑定与业务种子按需在 `apps/api/prisma/seed.js` 注册。`legacy` 仅供已有独立图片接口使用。

## 3. 按需挂载业务 API

在 `apps/api/src/modules/sample-app` 导出 Express 路由 `routes`，然后在 [后端注册表](../apps/api/src/modules/index.js) 增加 `'sample-app': require('./sample-app').routes`。平台自动挂载到 `/api/sample-app`。

受保护的操作先执行 `requireAuth`，使用 `req.user.id` 确认数据归属。需要角色时追加 `requireRole`。应用角色来自宿主签发的 [appRoles](../apps/api/README.md#身份接入)，省略该声明的旧凭证沿用全局角色。服务端独立检查权限，前端的访问声明只控制页面加载。

## 4. 验收

在仓库根目录运行以下检查。新增上架应用时同步更新 `apps/web/test/catalog-applications.test.js` 的预期名单。如有业务 API，补充模块测试并在独立测试数据库验证未登录、无权限和正常访问。

```sh
node --test apps/api/test/catalog-metadata.test.js apps/api/test/seed.test.js
pnpm --filter @app-portfolio/api check
pnpm --filter @app-portfolio/web lint
(cd apps/web && node --test test/*.test.js)
pnpm --filter @app-portfolio/web build
```

分别检查目录、说明页和直接访问应用地址。登录应用还需检查同一浏览器切换账号、失效凭证、匿名页面和其他应用的同名角色。
