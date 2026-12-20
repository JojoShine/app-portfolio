const categoryRows = [
  ['550e8400-e29b-41d4-a716-446655440002', '营销服务', 1],
  ['550e8400-e29b-41d4-a716-446655440003', '商城服务', 2],
  ['550e8400-e29b-41d4-a716-446655440004', '教育服务', 3],
  ['550e8400-e29b-41d4-a716-446655440005', '社区服务', 4],
  ['550e8400-e29b-41d4-a716-446655440006', '通用服务', 5],
  ['550e8400-e29b-41d4-a716-446655440007', '便民服务', 6],
  ['550e8400-e29b-41d4-a716-446655440008', '智能服务', 7],
  ['550e8400-e29b-41d4-a716-446655440009', '生活服务', 8],
];

const appRows = [
  ['171', '海安美食', '街巷探店、美食榜单、地图找店与到店团购', 'ForkKnife', '/haian-food', 'active', '009', -14],
  ['170', '乐游海安', '水乡漫游、景区门票、非遗研学与行程规划', 'Compass', '/haian-tour', 'active', '009', -13],
  ['168', 'AI智能报价', '语音整理需求、核对明细并导出或分享版本报价单', 'Microphone', '/ai-quote', 'active', '008', -12],
  ['166', '洗车养护', '附近门店比价、养车预约、排队与取车服务', 'CarProfile', '/car-care', 'active', '009', -10],
  ['165', '幸福食堂', '社区食堂配餐、预约取餐、配送与助老补贴服务', 'BowlFood', '/canteen', 'active', '009', -9],
  ['164', '动场', '海安运动场馆预订、约球、私教与赛事报名', 'Basketball', '/sports', 'active', '009', -8],
  ['163', '宠物生活服务', '爪邻 · 洗护、喂养、寄养、遛狗与接送预约', 'PawPrint', '/pet-service', 'active', '009', -7],
  ['162', '舞房预约', '零拍舞蹈工作室团课、私教预约和舞房租赁演示', 'MusicNotes', '/dance-studio', 'active', '009', -6],
  ['161', '租房服务', '海安找房、预约看房、在线签约与租后服务', 'Key', '/rental', 'active', '009', -5],
  ['160', '急救手册', '成人急救速查、现场处理步骤和 120 呼救指南', 'FirstAidKit', '/first-aid', 'active', '007', -4],
  ['159', '智慧社区', '云栖花园访客通行、物业缴费、报修和邻里生活', 'Home', '/smart-community', 'active', '005', -3],
  ['158', '消费券-通用场景', '城市好券分时领取、适用商户查询和到店用券', 'Coupon', '/city-coupon', 'active', '002', -2],
  ['157', '橙邻到家', '家庭保洁、家电清洗与上门服务预约', 'Home', '/home-service', 'active', '009', -1],
  ['156', '雀喜自助麻将', '包间预约、订单管理、自助开门与续时', 'Shopbag', '/mahjong', 'active', '009', 0],
  ['149', '图书馆服务', '支持馆藏查询、借阅续借、座位预约和阅读活动', 'BookOpen', '/library', 'active', '004', 1],
  ['127', '通用答题', '主题活动挑战、即时答案反馈、成绩回顾与排行榜', 'Content', '/quiz', 'active', '006', 2],
  ['126', '积分商城', '绿色签到、积分好礼与城市权益兑换', 'Shopbag', '/green-points', 'active', '003', 3],
  ['125', '消费券-专项场景', '覆盖消费券发放、领取、查看与核销的全流程服务', 'Coupon', '/coupon', 'active', '002', 4],
  ['116', '招生报名', '幼儿园入学、幼升小和小升初报名服务', 'GraduationCap', '/enrollment', 'active', '004', 5],
  ['155', '政策智能匹配', '根据个人与企业情况智能匹配可申报政策', 'Zap', '/policy-match', 'active', '008', 7],
].sort((left, right) => left[7] - right[7]).map((row, index) => [...row.slice(0, 7), index - 13]);

async function seedSystem(prisma) {
  for (const [id, name, sort] of categoryRows) {
    await prisma.category.upsert({ where: { id }, update: {}, create: { id, name, sort } });
  }
  for (const [suffix, name, description, icon, path, status, categorySuffix, sort] of appRows) {
    const id = `550e8400-e29b-41d4-a716-446655440${suffix}`;
    const data = { name, description, icon, path, status, categoryId: `550e8400-e29b-41d4-a716-446655440${categorySuffix}`, isScenario: false, sort };
    await prisma.app.upsert({ where: { id }, update: {}, create: { id, ...data } });
  }
}


module.exports = { seedSystem };
