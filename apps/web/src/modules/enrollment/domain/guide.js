// The directory can return short step names or detailed instructions, in the school's own order.
const instructions = [
  {
    art: 'school', title: '选择报名学校', aliases: ['选择报名类别和学校', '选择报名入口与学校'],
    description: '选择报名类别，找到孩子要报名的学校，点击「阅读招生政策」。',
  },
  {
    art: 'policy', title: '阅读招生政策', aliases: ['阅读并确认政策', '阅读并确认招生政策'],
    description: '核对招生范围和材料要求，勾选已阅读，点击「同意并继续」。',
  },
  {
    art: 'consent', title: '授权查询信息', aliases: ['授权查询共享数据', '查询并核对共享数据'],
    description: '填写基本信息，阅读并同意授权说明，点击「保存并匹配信息」。',
  },
  {
    art: 'materials', title: '补充信息和材料', aliases: ['分组填写信息和上传材料', '完善信息与上传材料'],
    description: '核对已获取的信息，补齐缺失项，按要求上传清晰的材料照片。',
  },
  {
    art: 'submit', title: '预览并提交', aliases: ['预览报名信息并提交'],
    description: '逐项核对报名信息，勾选声明后点击「确认提交报名」。提交后不能自行撤回。',
  },
  {
    art: 'result', title: '查看审核结果', aliases: ['在我的报名查看审核结果', '查看报名与审核结果'],
    description: '回到首页，打开「我的报名」查看进度。如需修改，请按审核意见补充后重新提交。',
  },
];

export const guideSteps = (steps = []) => steps.map((step) => {
  const item = typeof step === 'string' ? { title: step } : step;
  const match = instructions.find(({ title, aliases }) => title === item.title || aliases.includes(item.title));
  if (!match) return item;
  return { title: match.title, art: match.art, description: item.description || match.description, tip: item.tip };
});

// The same instructions are often published once per stage.
export const operationGuides = (guides) => {
  const options = guides.map(({ stage, content }) => ({ stage, steps: guideSteps(content?.steps) }));
  if (options.length < 2) return options;
  const first = JSON.stringify(options[0].steps);
  return options.every(({ steps }) => JSON.stringify(steps) === first) ? options.slice(0, 1) : options;
};
