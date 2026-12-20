const trimSlashes = (value) => String(value || '').replace(/^\/+|\/+$/g, '');

export const resolveApplicationAddress = (applicationPath, {
  publicSiteUrl,
  currentOrigin,
  basePath,
}) => {
  const normalizedPath = `/${trimSlashes(applicationPath)}`;
  const normalizedBasePath = trimSlashes(basePath) ? `/${trimSlashes(basePath)}` : '';
  const configuredBase = String(publicSiteUrl || '').replace(/\/+$/, '');
  const runtimeBase = `${String(currentOrigin || '').replace(/\/+$/, '')}${normalizedBasePath}`;
  const copyUrl = `${configuredBase || runtimeBase}${normalizedPath}`;
  let isLocalPreview = false;

  try {
    const hostname = new URL(currentOrigin).hostname;
    isLocalPreview = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  } catch {
    isLocalPreview = false;
  }

  return {
    displayUrl: !configuredBase && isLocalPreview ? `${normalizedBasePath}${normalizedPath}` : copyUrl,
    copyUrl,
  };
};

/**
 * 编译期应用注册表。数据库目录决定“展示什么”，此处决定“前端真正能运行什么”。
 * 新应用必须显式注册，避免后端数据可以注入任意前端路由。
 *
 * 示例：
 * {
 *   id: 'sample',
 *   path: '/sample',
 *   load: () => import('../../modules/sample'),
 * }
 */
export const applicationModules = Object.freeze([
  {
    id: 'haian-food', path: '/haian-food', overviewPath: '/showcase/haian-food',
    load: () => import('../../modules/haian-food'),
    profile: {
      logo: 'ForkKnife', name: '海安美食', tagline: '从第一笼早茶到街巷夜宵',
      businessIntroduction: '跟着榜单和探店手记找店，体验团购、核销和评价。这款美食应用以开发者居住的海安为例。',
      problemStatement: '本机演示，商户、价格与地图为示例，无法用于实际消费、导航或核销。请勿提交个人信息。',
      features: ['风味榜单与地图找店', '街巷探店与手记发布', '到店团购与售后', '商家验券和核销记录'],
    },
  },
  {
    id: 'haian-tour', path: '/haian-tour', overviewPath: '/showcase/haian-tour',
    load: () => import('../../modules/haian-tour'),
    profile: {
      logo: 'Compass', name: '乐游海安', tagline: '从早到晚，逛一座城',
      businessIntroduction: '按时段挑选景点，跟着手绘地图打卡，规划一天的行程。这款旅游应用以开发者居住的海安为例。',
      problemStatement: '本机演示，配图、地图、票价和预约均为示例，无法用于真实导航、交易或入园。请勿填写真实个人信息。',
      features: ['三时段城市漫游', '景点购票与研学报名', '小店打卡与特产选购', '行程规划与旅行印记'],
    },
  },
  {
    id: 'ai-quote', path: '/ai-quote', overviewPath: '/showcase/ai-quote',
    load: () => import('../../modules/ai-quote'),
    profile: {
      logo: 'Microphone', name: 'AI智能报价', tagline: '说出客户需求，核对每一笔报价',
      businessIntroduction: '支持语音、文字与文档录入，按价目表核算服务明细，生成可分享的报价单。',
      problemStatement: '由 DeepSeek 整理需求与改价指令，确认后保存版本。请勿提交敏感资料。',
      features: ['语音转写与多轮追问', '按项核价与版本对比', '长图、PDF 和 Excel 导出', '访问码分享与客户反馈'],
    },
  },
  {
    id: 'car-care', path: '/car-care', overviewPath: '/showcase/car-care',
    load: () => import('../../modules/car-care'),
    profile: {
      logo: 'CarProfile', name: '洗车养护', tagline: '找好店，少等候',
      businessIntroduction: '查看海安附近门店的价格与等候时间，预约洗车、保养、美容和轮胎服务，到店签到后跟进施工并验收取车。',
      problemStatement: '本机演示，位置、门店、库存、支付与核销均为模拟。请使用示例车辆和联系方式。',
      features: ['地图找店与同项对比', '分时预约与即时排队', '电子工单与取车验收', '车辆档案和养护提醒'],
    },
  },
  {
    id: 'canteen', path: '/canteen', overviewPath: '/showcase/canteen',
    load: () => import('../../modules/canteen'),
    profile: {
      logo: 'BowlFood', name: '幸福食堂', tagline: '家门口的热乎饭',
      businessIntroduction: '选择附近社区食堂，自选配餐或订套餐，预约堂食、自提、送餐到家，也能为家人点餐。',
      problemStatement: '本机演示，订单、支付、配送和补贴均为模拟。请勿提交真实个人资料。',
      features: ['自选配餐与套餐', '堂食、自提和配送', '家人代订与助老补贴', '大字关怀和语音读菜单'],
    },
  },
  {
    id: 'sports', path: '/sports', overviewPath: '/showcase/sports',
    load: () => import('../../modules/sports'),
    profile: {
      logo: 'Basketball', name: '动场', tagline: '下班了，上场吧！',
      businessIntroduction: '探索海安运动场馆，发起或加入附近球局，预约教练、报名赛事，与同城伙伴一起运动。',
      problemStatement: '本机体验版，场地、支付、消息、审核与导航均为模拟。请使用示例身份信息。',
      features: ['场馆选时与惠券抵扣', '组局、审核与 AA 分摊', '私教预约与赛事报名', '运动课程与本地社群'],
    },
  },
  {
    id: 'pet-service', path: '/pet-service', overviewPath: '/showcase/pet-service',
    load: () => import('../../modules/pet-service'),
    profile: {
      logo: 'PawPrint', name: '宠物生活服务', tagline: '爪邻 · 陪伴每一天',
      businessIntroduction: '为猫狗预约洗护美容、上门喂养、寄养、遛狗与接送，查看服务动态和照护报告。',
      problemStatement: '订单、支付、退款与服务进度均为模拟。数据仅保存在本机，请勿填写真实地址、联系方式或入户密码。',
      features: ['切换宠物与管理档案', '五项服务预约', '交接确认、报告与评价', '照护日历与提醒'],
    },
  },
  {
    id: 'dance-studio', path: '/dance-studio', overviewPath: '/showcase/dance-studio',
    load: () => import('../../modules/dance-studio'),
    profile: {
      logo: 'MusicNotes', name: '舞房预约', tagline: '零拍舞蹈工作室',
      businessIntroduction: '查看虚构场馆星轨店的课表，预约团课、私教或租用舞房，管理会员卡和签到记录。',
      problemStatement: '演示日期为 2026 年 11 月 29 日。预约、支付、签到和通知均为模拟，记录仅保存在本机，请勿填写真实个人信息。',
      features: ['团课筛选、预约与候补', '私教选时与模拟支付', '舞房分时租赁', '家庭学员与会员卡管理'],
    },
  },
  {
    id: 'rental', path: '/rental', overviewPath: '/showcase/rental',
    load: () => import('../../modules/rental'),
    profile: {
      logo: 'Key', name: '租房服务', tagline: '在海安，安个家',
      businessIntroduction: '按区域、预算和户型挑选房源，预约看房，核对费用和租赁合同。',
      problemStatement: '租客端演示，房源、身份、签名和款项均为模拟数据。记录只保存在当前浏览器，请勿输入真实个人信息。',
      features: ['列表与地图找房', '预约看房与改约', '模拟签约与合同 PDF 下载', '租金账单、维修报事与续退租'],
    },
  },
  {
    id: 'first-aid', path: '/first-aid', overviewPath: '/showcase/first-aid',
    load: () => import('../../modules/first-aid'),
    profile: {
      logo: 'FirstAidKit', name: '急救手册', tagline: '成人急救，按症状和意外情况速查',
      businessIntroduction: '查找成人常见急症与意外的现场处理步骤、危险信号和急救指南原文。',
      problemStatement: '面向中国大陆公众，紧急情况请立即拨打 120，按调度员指引施救。本手册不能替代专业救治或实操培训。',
      features: ['六项紧急速查', '按症状和场景搜索', '处理步骤朗读和本机收藏', '120 呼救指南与逐条资料来源'],
    },
  },
  {
    id: 'smart-community', path: '/smart-community', overviewPath: '/showcase/smart-community',
    load: () => import('../../modules/smart-community'),
    profile: {
      logo: 'Home', name: '智慧社区', tagline: '云栖花园，邻里好生活',
      businessIntroduction: '在手机上管理访客通行、查看物业账单、预约维修，也能和邻居分享闲置物品、报名社区活动。',
      problemStatement: '首页集中显示待办，方便住户跟进报修和缴费。演示数据仅保存在当前浏览器，请勿填写真实个人信息。',
      features: ['模拟开门与访客邀请', '模拟缴费、报修与进度查询', '邻里交流、活动报名和失物招领', '房屋认证演示与家庭成员管理'],
    },
  },
  {
    id: 'city-coupon', path: '/city-coupon', overviewPath: '/showcase/city-coupon',
    load: () => import('../../modules/city-coupon'),
    profile: {
      logo: 'Coupon', name: '消费券-通用场景', tagline: '城市好券，全城通用',
      businessIntroduction: '每天分三场发放城市消费券，可在合作餐馆、商超、书店等门店使用。',
      problemStatement: '按场次查看可领的券，出发前确认适用门店和满减条件，到店出示券码。',
      features: ['分时领券与开抢提醒', '个人券包和用券记录', '适用商户查询与导航', '动态示意券码与模拟核销'],
    },
  },
  {
    id: 'home-service', path: '/home-service', overviewPath: '/showcase/home-service',
    load: () => import('../../modules/home-service'),
    profile: {
      logo: 'Home', name: '橙邻到家', tagline: '好服务，送到家',
      businessIntroduction: '挑选附近的保洁、收纳和维修服务人员，预约合适的上门时间。',
      problemStatement: '提前了解服务范围、费用和可约时段，随时跟进服务进度与售后。',
      features: ['附近服务人员与项目搜索', '分时预约与优惠券抵扣', '模拟收银、沟通及进度跟踪', '地址管理、服务评价和售后'],
    },
  },
  {
    id: 'mahjong', path: '/mahjong', overviewPath: '/showcase/mahjong',
    load: () => import('../../modules/mahjong'),
    profile: {
      logo: 'Shopbag', name: '雀喜自助麻将', tagline: '好手气，开一局！',
      businessIntroduction: '查看门店包间、空闲时段与价格，提前预约或到店即用。',
      problemStatement: '让选房、核对费用、到店开门和包间续时都能在手机上完成。',
      features: ['切换门店与房型', '分时预订与冲突检测', '模拟支付与自助开门', '订单查询、取消与续时'],
    },
  },
  {
    id: 'policy-match', path: '/policy-match', overviewPath: '/showcase/policy-match',
    load: () => import('../../modules/policy-match'),
    profile: {
      logo: 'Zap', name: '政策智能匹配', tagline: '好政策，主动找到你',
      businessIntroduction: '根据个人与企业画像，逐项核对政策条件，提供可解释匹配与申报办理服务。',
      problemStatement: '让政策条件易理解、申报材料有清单、办理进度可追踪。',
      features: ['个人与企业画像及智能匹配', '政策条件解释、收藏与对比', '站内模拟申报与材料上传', '外部办理指南和申报进度记录'],
    },
  },
  {
    id: 'quiz',
    path: '/quiz',
    overviewPath: '/showcase/quiz',
    load: () => import('../../modules/quiz'),
    profile: {
      logo: 'Content',
      name: '通用答题',
      tagline: '让主题活动从出题到复盘形成完整闭环',
      businessIntroduction: '面向知识宣传、主题竞赛和培训考核场景，提供一套可快速组织线上答题活动的轻量应用。',
      problemStatement: '解决线下答题组织成本高、参与过程缺少即时反馈、活动结束后难以沉淀成绩与复盘数据的问题。',
      features: ['主题活动展示与状态筛选', '单选、多选和判断题在线作答', '即时判题与答案解析', '成绩回顾、参与记录与排行榜'],
    },
  },
  {
    id: 'green-points',
    path: '/green-points',
    overviewPath: '/showcase/green-points',
    load: () => import('../../modules/green-points'),
    profile: {
      logo: 'Shopbag',
      name: '积分商城',
      tagline: '把绿色行为转化为看得见、用得上的城市权益',
      businessIntroduction: '围绕会员积分运营搭建签到、任务、兑换和订单服务，帮助运营方用持续激励连接用户与城市生活权益。',
      problemStatement: '解决积分来源不清晰、权益触达分散、兑换流程割裂，以及用户缺少持续参与动力的问题。',
      features: ['每日签到与积分明细', '商品和城市权益兑换', '优惠券、订单与地址管理', '收藏足迹和客服反馈'],
    },
  },
  {
    id: 'coupon',
    path: '/coupon',
    overviewPath: '/showcase/coupon',
    load: () => import('../../modules/coupon'),
    profile: {
      logo: 'Coupon',
      name: '消费券-专项场景',
      tagline: '连接活动运营、用户领券与商户核销',
      businessIntroduction: '为促消费活动提供从券包发放到门店核销的完整移动端服务，兼顾消费者使用体验与商户操作效率。',
      problemStatement: '解决活动信息分散、券状态难查询、适用商户不直观，以及人工核销效率低且记录难追溯的问题。',
      features: ['消费券活动浏览与领取', '个人券包和使用规则查看', '适用商户查询', '扫码、手动核销与核销记录'],
    },
  },
  {
    id: 'library',
    path: '/library',
    overviewPath: '/showcase/library',
    load: () => import('../../modules/library'),
    profile: {
      logo: 'BookOpen',
      name: '图书馆服务',
      tagline: '把馆藏、空间与阅读活动装进一站式服务入口',
      businessIntroduction: '面向公共图书馆读者整合图书检索、借阅服务、座位预约和阅读活动，让常用服务在手机上即可完成。',
      problemStatement: '解决读者需要在多个入口间查找服务、馆藏与座位信息不易获取、活动报名和个人借阅记录分散的问题。',
      features: ['馆藏检索与图书详情', '借阅、续借和预约管理', '馆舍服务与座位预约', '阅读活动、消息和阅读计划'],
    },
  },
  {
    id: 'enrollment',
    path: '/enrollment',
    overviewPath: '/showcase/enrollment',
    load: () => import('../../modules/enrollment'),
    profile: {
      logo: 'GraduationCap',
      name: '招生报名',
      tagline: '让入学报名流程更清楚，材料提交更省心',
      businessIntroduction: '服务幼儿园入学、幼升小和小升初报名，覆盖政策查询、学校选择、信息填报、材料提交与审核结果查询。',
      problemStatement: '解决招生政策理解成本高、报名材料反复填写、办理进度不透明，以及学校审核信息难统一的问题。',
      features: ['招生政策与学校信息查询', '分步骤报名信息填报', '材料上传与数据授权核验', '报名记录、审核进度与结果查询'],
    },
  },
]);

export const registeredApplicationPaths = new Set(
  applicationModules.map((application) => application.path)
);

export const applicationByPath = new Map(
  applicationModules.map((application) => [application.path, application])
);
