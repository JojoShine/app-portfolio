// 仅挂载显式注册的业务路由。目录上架、下架不改变服务端的鉴权范围。
module.exports = Object.freeze({
  enrollment: require('./enrollment').routes,
  coupon: require('./coupon').routes,
  'city-coupon': require('./city-coupon').routes,
  library: require('./library').routes,
  'policy-match': require('./policy-match').routes,
  'ai-quote': require('./ai-quote').routes,
  'green-points': require('./green-points').routes,
  quiz: require('./quiz').routes,
  mahjong: require('./mahjong').routes,
  'home-service': require('./home-service').routes,
});
