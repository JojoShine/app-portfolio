const db = require('../db');
const env = require('../../../config/env');
const {ServiceUnavailableError, ValidationError} = require('../../../common/utils/error');
const {messages, parseAdvice} = require('../domain/advisor');

exports.ask = async input => {
  if (!env.DEEPSEEK_API_KEY) throw new ServiceUnavailableError('智能顾问暂不可用');
  const where = {active:true, endsAt:{gt:new Date()}};
  if (input.policyId) Object.assign(where, {id:input.policyId, subjectType:input.subjectType});
  const policies = await db.policyDefinition.findMany({
    where,
    select:{id:true, title:true, subjectType:true, benefit:true, channel:true, rules:true, endsAt:true},
    orderBy:{id:'asc'},
  });
  if (input.field && !policies[0]?.rules.some(r => r.field === input.field)) {
    throw new ValidationError('当前政策没有这项条件或已截止');
  }
  if (!policies.length) return {policyId:null, reply:'当前没有开放申报的政策。'};
  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(15000),
      headers:{Authorization:'Bearer ' + env.DEEPSEEK_API_KEY, 'Content-Type':'application/json'},
      body:JSON.stringify({
        model:env.DEEPSEEK_MODEL, thinking:{type:'disabled'}, max_tokens:400,
        response_format:{type:'json_object'}, messages:messages(input, policies),
      }),
    });
    if (!response.ok) throw new ServiceUnavailableError('智能顾问暂不可用');
    const result = await response.json();
    return parseAdvice(result.choices?.[0]?.message?.content, policies, input.field);
  } catch (error) {
    // Never forward upstream response bodies or request credentials to application logs.
    if (error instanceof ServiceUnavailableError) throw error;
    throw new ServiceUnavailableError(error.name === 'TimeoutError' ? '智能顾问响应超时' : '未能获取有效的政策建议');
  }
};
