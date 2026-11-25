import test from 'node:test';
import assert from 'node:assert/strict';

import { catalogMockApiAdapter } from '../src/features/catalog/mocks/mockApi.js';

const expectedNames = [
  '政策智能匹配', '图书馆服务', '通用答题', '积分商城', '消费券', '招生报名',
];

test('应用目录只保留已完成的六个可体验应用', async () => {
  const response = await catalogMockApiAdapter({ method: 'get', url: '/api/app/apps' });
  const applications = response.data.data;

  assert.deepEqual(applications.map(({ name }) => name), expectedNames);
  assert.equal(applications.length, 6);
});

test('可体验应用置顶并按建设时间倒序排列', async () => {
  const response = await catalogMockApiAdapter({ method: 'get', url: '/api/app/apps' });
  const applications = response.data.data;
  const activeApplications = applications.filter(({ status }) => status === 'active');

  assert.deepEqual(activeApplications.map(({ name }) => name), expectedNames.slice(0, 6));
  assert.ok(applications.slice(0, 6).every(({ status }) => status === 'active'));
  assert.ok(applications.every(({ status }) => status === 'active'));
  assert.deepEqual(applications.map(({ sort }) => sort), Array.from({ length: 6 }, (_, index) => index + 1));
});
