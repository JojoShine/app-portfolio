const test = require('node:test');
const assert = require('node:assert/strict');
const {advisor} = require('../src/modules/policy-match/validations/policy.validation');
const {messages, parseAdvice} = require('../src/modules/policy-match/domain/advisor');

const policies = [{
  id:'graduate', title:'高校毕业生就业支持', subjectType:'personal', benefit:'最高3万元',
  rules:[{field:'education',label:'本科及以上'}, {field:'graduationYear',label:'2024年及以后毕业'}, {field:'age',label:'18至35岁'}],
  endsAt:new Date('2099-12-31'), internalNotes:'INTERNAL_ONLY',
}];
const input = {subjectType:'personal', message:'我刚大学毕业，可以申请什么？'};
const result = {policyId:'graduate', reply:'请逐项确认', answers:{education:'本科',graduationYear:2025}};

test('只接受有界问题和合法追问，拒绝明显敏感信息', () => {
  for (const message of ['', ' ', false, '字'.repeat(161), '示例 138 0000 0000', 'sample@example.org']) {
    assert.throws(() => advisor({...input,message}), {statusCode:400});
  }
  assert.throws(() => advisor({...input,policyId:'graduate'}), {statusCode:400});
  assert.throws(() => advisor({...input,policyId:'graduate',field:'unknown'}), {statusCode:400});
  assert.deepEqual(advisor({...input, extra:'discard'}), input);
});

test('模型只接收政策摘要和本次提问，不包含已保存资料、附件或内部数据', () => {
  const prompt = messages({...input,profile:{name:'PRIVATE'},file:'PRIVATE'},policies);
  assert.equal(prompt[1].content,input.message);
  assert.doesNotMatch(JSON.stringify(prompt), /PRIVATE|INTERNAL_ONLY/);
});

test('忽略额外字段和错误类型，追问只允许建议当前字段', () => {
  const raw = JSON.stringify({...result, subjectType:'company',
    answers:{...result.answers,age:121,region:'x',phone:'x',company:'x'}});
  assert.deepEqual(parseAdvice(raw,policies),{...result,subjectType:'personal'});
  assert.deepEqual(parseAdvice(raw,policies,'education').answers,{education:'本科'});
  const invalid = JSON.stringify({...result,answers:{education:'虚构选项',age:'abc',graduationYear:2025.5}});
  assert.deepEqual(parseAdvice(invalid,policies).answers,{});
});

test('拒绝未知政策、畸形结果、外链和不相关的追问响应', () => {
  for (const value of ['bad json', '{}', JSON.stringify({...result,policyId:'unknown'}),JSON.stringify({...result,reply:'https://example.org'})]) {
    assert.throws(() => parseAdvice(value,policies));
  }
  const clarification = {policyId:null,reply:'请说明你关注的方向。'};
  assert.deepEqual(parseAdvice(JSON.stringify(clarification),policies),clarification);
  assert.throws(() => parseAdvice(JSON.stringify(clarification),policies,'age'));
});
