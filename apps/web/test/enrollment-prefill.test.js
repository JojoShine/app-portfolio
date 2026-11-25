import test from 'node:test';
import assert from 'node:assert/strict';
import * as domain from '../src/modules/enrollment/domain/constants.js';

test('school questions require explicit configuration, not data source presence', () => {
  assert.deepEqual(domain.getPrefillQuestions?.({ verificationTypes: ['household', 'property'] }), []);
  assert.deepEqual(domain.getPrefillQuestions?.({ prefillFields: ['guardianIsPropertyOwner'] }), ['guardianIsPropertyOwner']);
});

test('matching summary exposes status only, including missing and failed queries', () => {
  assert.deepEqual(domain.summarizeMatches?.(['property', 'household', 'social_security'], [
    { type: 'property', status: 'success', data: { records: [{ address: 'private' }, {}] }, summary: 'private' },
    { type: 'household', status: 'failed' },
  ]), [
    { type: 'property', label: '房产信息', status: '已获取' },
    { type: 'household', label: '户籍信息', status: '未获取' },
    { type: 'social_security', label: '社保信息', status: '未获取' },
  ]);
});
