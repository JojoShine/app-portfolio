const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const database = require('./config/database');
const env = require('./config/env');
const errorHandler = require('./common/middleware/errorHandler');
const requestContext = require('./common/middleware/requestContext');
const response = require('./common/response');
const {NotFoundError} = require('./common/utils/error');

const system = require('./system');
const enrollment = require('./modules/enrollment');
const coupon = require('./modules/coupon');
const library = require('./modules/library');

const app = express();

// 安全中间件
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: false,
}));

app.disable('x-powered-by');
// 默认仅信任本机反向代理；多层代理时由部署环境显式配置跳数。
app.set('trust proxy', env.TRUST_PROXY_HOPS > 0 ? env.TRUST_PROXY_HOPS : 'loopback');
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.includes(origin) || env.CORS_ORIGINS.includes('*')) {
      return callback(null, true);
    }
    return callback(null, false);
  },
}));
app.use(requestContext);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// 健康检查端点
app.get('/health', (req, res) => {
  res.json(response.success({ status: 'ok', timestamp: new Date().toISOString() }));
});

app.get('/ready', async (req, res, next) => {
  try {
    await database.$queryRaw`SELECT 1`;
    res.json(response.success({ status: 'ready', timestamp: new Date().toISOString() }));
  } catch (error) {
    next(error);
  }
});

// API 路由
app.use('/api/auth', system.auth.routes);
app.use('/api/users', system.user.routes);
app.use('/api/files', system.file.routes);
app.use('/api/app', system.app.routes);
app.use('/api/enrollment', enrollment.routes);
app.use('/api/coupon', coupon.routes);
app.use('/api/city-coupon', require('./modules/city-coupon').routes);
app.use('/api/library', library.routes);
app.use('/api/policy-match', require('./modules/policy-match').routes);
app.use('/api/ai-quote', require('./modules/ai-quote').routes);
app.use('/api/green-points', require('./modules/green-points').routes);
app.use('/api/quiz', require('./modules/quiz').routes);
app.use('/api/mahjong', require('./modules/mahjong').routes);
app.use('/api/home-service', require('./modules/home-service').routes);
app.get('/api/display-images/:app', require('./common/utils/displayImages').displayImages);
const catalogImage = require('./common/utils/catalogImage');
app.get('/api/rental/assets/:slot', catalogImage('rental'));
for (const name of ['car-care', 'canteen', 'sports', 'pet-service', 'dance-studio', 'artwork']) {
  app.get('/api/' + name + '/assets/:slot', catalogImage(name, /^image-[a-zA-Z0-9-]{1,40}$/));
}

// 404 处理
app.use((req, res, next) => next(new NotFoundError()));

// 错误处理中间件（必须放在最后）
app.use(errorHandler);

module.exports = app;
