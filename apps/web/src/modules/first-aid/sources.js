export const reviewed = '2026-12-16';

const handbook = 'https://www.ifrc.org/sites/default/files/2026-03/IFRC%20International%20First%20Aid,%20Resuscitation%20and%20Education%20Guidelines%202025.pdf';
export const mainland = {
  title: '国家卫生健康委 · 中国公民健康素养（2024 年版）',
  url: 'https://www.nhc.gov.cn/xcs/c100122/202405/f251e896a50a49ff8c632b4b3da93126/files/1734001844015_12363.pdf#page=50',
};
export const federation = {
  title: '红十字会与红新月会国际联合会 · 国际急救、复苏与教育指南（2025）',
  url: handbook,
};
const nhs = (name, slug, section = 'conditions') => ({
  title: '英国国家医疗服务体系（NHS）· ' + name,
  url: 'https://www.nhs.uk/' + section + '/' + slug + '/',
});
export const references = {
  bls: {
    title: '英国复苏委员会 · 成人基础生命支持（2025）',
    url: 'https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-basic-life-support-guidelines',
  },
  rescue: {
    title: '英国复苏委员会 · 急救指南（2025）',
    url: 'https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines',
  },
  stroke: {
    title: '澳大利亚卒中基金会 · 等待救护车期间的处置',
    url: 'https://strokefoundation.org.au/about-stroke/learn/signs-of-stroke/what-to-do-while-you-wait-for-an-ambulance',
  },
  pads: {
    title: '英国复苏委员会 · 除颤电极片位置（2025）',
    url: 'https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines',
  },
  choke: {
    title: '美国心脏协会 · 成人气道异物梗阻流程图（2025）',
    url: 'https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-BLS-Adult-FBAO-250630.pdf',
  },
  aha: {
    title: '美国心脏协会与美国红十字会 · 急救指南（2024）',
    url: 'https://cpr.heart.org/en/resuscitation-science/2024-first-aid-guidelines',
  },
  burn: {
    title: '英国红十字会 · 烧烫伤急救',
    url: 'https://www.redcross.org.uk/first-aid/learn-first-aid/burns',
  },
  who: { title: '世界卫生组织 · 狂犬病', url: 'https://www.who.int/zh/news-room/fact-sheets/detail/rabies/' },
  rabies: {
    title: '国家疾控局、国家卫生健康委 · 狂犬病暴露预防处置工作规范（2023 年版）',
    url: 'https://www.ndcpa.gov.cn/jbkzzx/c100081/common/content/content_1715172596229992448.html',
  },
  shock: { title: '圣约翰救护机构 · 触电', url: 'https://www.sja.org.uk/first-aid-advice/electrocution/' },
  side: { title: '圣约翰救护机构 · 恢复体位', url: 'https://www.sja.org.uk/first-aid-advice/recovery-position/' },
  asthma: nhs('哮喘', 'asthma'),
  faint: nhs('晕厥', 'fainting', 'symptoms'),
  fluids: nhs('脱水', 'dehydration'),
  stomach: nhs('呕吐腹泻', 'diarrhoea-and-vomiting', 'symptoms'),
  cuts: nhs('割伤与擦伤', 'cuts-and-grazes'),
  sprain: nhs('扭伤与拉伤', 'sprains-and-strains'),
  head: nhs('头部受伤与脑震荡', 'head-injury-and-concussion'),
  acid: nhs('酸与化学品灼伤', 'acid-and-chemical-burns'),
  eye: nhs('眼外伤', 'eye-injuries'),
  nose: nhs('鼻出血', 'nosebleed'),
  tooth: nhs('牙齿脱落', 'knocked-out-tooth'),
  hot: nhs('热衰竭与热射病', 'heat-exhaustion-heatstroke'),
  cold: nhs('低体温', 'hypothermia'),
  frost: nhs('冻伤', 'frostbite'),
  bugs: nhs('虫咬与蜇伤', 'insect-bites-and-stings'),
  snake: nhs('蛇咬伤', 'snake-bites'),
  poison: nhs('中毒', 'poisoning'),
  gas: nhs('一氧化碳中毒', 'carbon-monoxide-poisoning'),
};

export function sourcesFor(topic) {
  if (!topic) return [mainland, federation, ...Object.values(references)];
  const sources = topic.refs.map((id) => references[id]);
  if (topic.page) sources.push({
    title: '国际急救、复苏与教育指南（2025）· 第 ' + topic.page + ' 页起',
    url: handbook + '#page=' + topic.page,
  });
  return [...sources, mainland];
}
