const success = (data) => ({ code: 0, message: '操作成功', data });

const categories = [
  { id: '004', name: '教育服务', sort: 1 },
  { id: '002', name: '营销服务', sort: 2 },
  { id: '003', name: '商城服务', sort: 3 },
  { id: '005', name: '社区服务', sort: 4 },
  { id: '006', name: '通用服务', sort: 5 },
  { id: '007', name: '便民服务', sort: 6 },
  { id: '008', name: '智能服务', sort: 7 },
  { id: '009', name: '生活服务', sort: 8 },
];

const applications = [
  { id: '171', name: '海安美食', description: '街巷探店、美食榜单、地图找店与到店团购', icon: 'ForkKnife', path: '/haian-food', status: 'active', categoryId: '009', sort: -16 },
  { id: '170', name: '乐游海安', description: '水乡漫游、景区门票、非遗研学与行程规划', icon: 'Compass', path: '/haian-tour', status: 'active', categoryId: '009', sort: -15 },
  { id: '168', name: 'AI智能报价', description: '语音整理需求、核对明细并导出或分享版本报价单', icon: 'Microphone', path: '/ai-quote', status: 'active', categoryId: '008', sort: -14 },
  { id: '166', name: '洗车养护', description: '附近门店比价、养车预约、排队与取车服务', icon: 'CarProfile', path: '/car-care', status: 'active', categoryId: '009', sort: -12 },
  { id: '165', name: '幸福食堂', description: '社区食堂配餐、预约取餐、配送与助老补贴服务', icon: 'BowlFood', path: '/canteen', status: 'active', categoryId: '009', sort: -11 },
  { id: '164', name: '动场', description: '海安运动场馆预订、约球、私教与赛事报名', icon: 'Basketball', path: '/sports', status: 'active', categoryId: '009', sort: -10 },
  { id: '163', name: '宠物生活服务', description: '爪邻 · 洗护、喂养、寄养、遛狗与接送预约', icon: 'PawPrint', path: '/pet-service', status: 'active', categoryId: '009', sort: -9 },
  { id: '162', name: '舞房预约', description: '零拍舞蹈工作室团课、私教预约和舞房租赁演示', icon: 'MusicNotes', path: '/dance-studio', status: 'active', categoryId: '009', sort: -8 },
  { id: '161', name: '租房服务', description: '海安找房、预约看房、在线签约与租后服务', icon: 'Key', path: '/rental', status: 'active', categoryId: '009', sort: -7 },
  { id: '160', name: '急救手册', description: '成人急救速查、现场处理步骤和 120 呼救指南', icon: 'FirstAidKit', path: '/first-aid', status: 'active', categoryId: '007', sort: -6 },
  { id: '159', name: '智慧社区', description: '云栖花园访客通行、物业缴费、报修和邻里生活', icon: 'Home', path: '/smart-community', status: 'active', categoryId: '005', sort: -5 },
  { id: '158', name: '消费券-通用场景', description: '城市好券分时领取、适用商户查询和到店用券', icon: 'Coupon', path: '/city-coupon', status: 'active', categoryId: '002', sort: -4 },
  { id: '157', name: '橙邻到家', description: '家庭保洁、家电清洗与上门服务预约', icon: 'Home', path: '/home-service', status: 'active', categoryId: '009', sort: -3 },
  { id: '156', name: '雀喜自助麻将', description: '包间预约、订单管理、自助开门与续时', icon: 'Shopbag', path: '/mahjong', status: 'active', categoryId: '009', sort: -2 },
  { id: '149', name: '图书馆服务', description: '支持馆藏查询、借阅续借、座位预约和阅读活动', icon: 'BookOpen', path: '/library', status: 'active', categoryId: '004', sort: 1 },
  { id: '127', name: '通用答题', description: '主题活动挑战、即时答案反馈、成绩回顾与排行榜', icon: 'Content', path: '/quiz', status: 'active', categoryId: '006', sort: 2 },
  { id: '126', name: '积分商城', description: '绿色签到、积分好礼与城市权益兑换', icon: 'Shopbag', path: '/green-points', status: 'active', categoryId: '003', sort: 3 },
  { id: '125', name: '消费券-专项场景', description: '覆盖消费券发放、领取、查看与核销的全流程服务', icon: 'Coupon', path: '/coupon', status: 'active', categoryId: '002', sort: 4 },
  { id: '116', name: '招生报名', description: '幼儿园入学、幼升小和小升初报名服务', icon: 'GraduationCap', path: '/enrollment', status: 'active', categoryId: '004', sort: 5 },
  { id: '155', name: '政策智能匹配', description: '个人与企业画像、可解释政策匹配与申报办理', icon: 'Zap', path: '/policy-match', status: 'active', categoryId: '008', sort: -1 },
].sort((left, right) => left.sort - right.sort).map((app, index) => ({ ...app, sort: index + 1 }));

const response = (config, data) => Promise.resolve({
  data: success(data),
  status: 200,
  statusText: 'OK',
  headers: { 'x-mock-api': 'true' },
  config,
  request: { mock: true },
});

export const catalogMockApiAdapter = (config) => {
  const method = String(config.method || 'get').toLowerCase();
  const path = new URL(config.url || '/', 'http://mock.local').pathname.replace(/^\/app-portfolio\/api|^\/api/, '');

  if (method === 'get' && path === '/app/apps') return response(config, applications);
  if (method === 'get' && path === '/app/categories') return response(config, categories);
  return null;
};
