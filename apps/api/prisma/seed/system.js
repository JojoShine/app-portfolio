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
  ['149', '图书馆服务', '支持馆藏查询、借阅续借、座位预约和阅读活动', 'BookOpen', '/library', 'active', '004', 1],
  ['127', '通用答题', '主题活动挑战、即时答案反馈、成绩回顾与排行榜', 'Content', '/quiz', 'active', '006', 2],
  ['126', '积分商城', '绿色签到、积分好礼与城市权益兑换', 'Shopbag', '/green-points', 'active', '003', 3],
  ['125', '消费券', '覆盖消费券发放、领取、查看与核销的全流程服务', 'Coupon', '/coupon', 'active', '002', 4],
  ['116', '招生报名', '幼儿园入学、幼升小和小升初报名服务', 'GraduationCap', '/enrollment', 'active', '004', 5],
  ['155', '政策智能匹配', '根据个人与企业情况智能匹配可申报政策', 'Zap', '/policy-match', 'active', '008', 7],
].sort((left, right) => left[7] - right[7]).map((row, index) => [...row.slice(0, 7), index + 1]);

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
