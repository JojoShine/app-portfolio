import {steps} from '../constants/questions.js';

export const topics = {
  personal: [
    ['graduate', 'cap', '刚毕业，能申请哪些补贴？', /毕业|应届|大学生|高校/],
    ['housing', 'house', '在本地租房，有住房补贴吗？', /安居|住房|租房|房租|买房|购房|租金|房补/],
    ['startup', 'business', '第一次创业，有哪些扶持政策？', /创业|开店|开公司/],
    ['skills', 'book', '考了职业证书，有补贴吗？', /技能|职业资格|考证|证书/],
    ['flexible', 'clock', '灵活就业能领社保补贴吗？', /灵活就业|自由职业|社保补贴|个体户/],
    ['youth', 'user', '青年人才可以申请哪些支持？', /人才|青年|已就业|上班|在职/],
  ],
  company: [
    ['research', 'search', '初创企业能申请研发补助吗？', /研发|初创/],
    ['jobs', 'business', '企业扩大招聘有什么补贴？', /扩岗|招聘|稳岗|新增就业|招人/],
    ['hightech', 'company', '高新技术企业有什么扶持？', /高企|高新/],
    ['patent', 'document', '专利转化能获得哪些支持？', /知识产权|专利|成果转化/],
    ['small', 'company', '中小企业数字化有补贴吗？', /数字化|中小企业|小微企业/],
    ['research', 'search', '研发投入占比要达到多少？', /研发投入/],
  ],
};

export function findTopic(text, type) {
  const other = type === 'personal' ? 'company' : 'personal';
  for (const subject of [type, other]) {
    // A concrete need (for instance rent) takes precedence over background like graduation.
    const matches = topics[subject].filter(([, , , pattern]) => pattern.test(text));
    const match = matches.find(([id]) => !['graduate','youth'].includes(id)) || matches[0];
    if (match) return {subject, id:match[0]};
  }
  return null;
}

export const units = {
  age:'岁', graduationYear:'年', years:'年', socialMonths:'个月', startupYears:'年', rdRatio:'%',
  employees:'人', newJobs:'人', patents:'项',
};

const questions = {
  education:'你的最高学历是？', graduationYear:'你是哪一年毕业的？', age:'你今年多大了？',
  employment:'你目前的就业状态是？', socialMonths:'你连续缴纳了几个月社保？',
  startup:'你已经创办企业了吗？', startupYears:'企业创办了几年？', qualification:'你有哪些资质？',
  years:'企业成立几年了？', taxStatus:'企业纳税状态如何？', rdRatio:'研发投入占营收的百分比是多少？',
  employees:'目前有多少名员工？', newJobs:'企业新增了多少个就业岗位？', qualifications:'企业有哪些有效资质？',
  patents:'企业有几项有效知识产权？', projectStage:'项目目前处于什么阶段？',
};

export function questionsFor(policy) {
  const fields = steps[policy.subjectType].flatMap(step => step.fields);
  return Object.keys(questions).filter(key => policy.rules.some(r => r.field === key))
    .map(key => ({...fields.find(f => f.key === key), question:questions[key]}));
}

// Free text is never saved as profile data. Accept only an unambiguous answer to this field.
export function parseAnswer(field, text) {
  const input = text.trim();
  if (/^(不确定|不知道|跳过|暂不确定)$/.test(input)) return null;
  if (field.options) {
    if (field.key === 'startup') {
      if (/^(没|还没|未|没有|否|不是|尚未)(有)?(创业|创办企业)?$/.test(input)) return '否';
      if (/^(是|是的|已创业|创业了|已创办企业)$/.test(input)) return '是';
    }
    if (field.key === 'qualifications' && /^(无|没有|暂无)$/.test(input)) return [];
    if (field.key === 'education' && /^(大专|专科|高中|中专|初中|小学)$/.test(input)) return '大专及以下';
    const answer = input.replace(/^(?:我是|我有|我的学历是|我目前是|目前是|企业是|纳税|属于)/, '').replace(/[。！]$/, '');
    if (field.type === 'multi') {
      const choices = [...new Set(answer.split(/[、,，和]/).map(s => s.trim()))];
      return choices.every(item => field.options.includes(item)) ? choices : undefined;
    }
    return field.options.find(option => option === answer);
  }
  const decimal = field.key === 'rdRatio';
  const alternative = {socialMonths:'月',graduationYear:'年毕业',rdRatio:'％',employees:'名',newJobs:'个'};
  const suffixes = [units[field.key], alternative[field.key]];
  const match = /^(?:我|今年|我今年|已缴|成立|有)?\s*(\d+(?:\.\d+)?)\s*(.*)$/.exec(input);
  if (!match || (match[2] && !suffixes.includes(match[2]))) return undefined;
  const value = Number(match[1]);
  const max = {age:120,rdRatio:100,graduationYear:2100,years:300,startupYears:120,socialMonths:1440}[field.key] ?? 100000000;
  const min = field.key === 'graduationYear' ? 1900 : field.key === 'age' ? 1 : 0;
  if (value < min || value > max || (!decimal && !Number.isInteger(value))) return undefined;
  return value;
}
