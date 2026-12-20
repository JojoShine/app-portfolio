import test from 'node:test';
import assert from 'node:assert/strict';

import { catalogMockApiAdapter } from '../src/features/catalog/mocks/mockApi.js';

const expectedNames = [
  '海安美食', '乐游海安', 'AI智能报价', '洗车养护', '幸福食堂', '动场', '宠物生活服务', '舞房预约', '租房服务',
  '急救手册', '智慧社区', '消费券-通用场景', '橙邻到家', '雀喜自助麻将', '政策智能匹配', '图书馆服务', '通用答题', '积分商城', '消费券-专项场景', '招生报名',
];

test('应用目录只保留已完成的可体验应用', async () => {
  const response = await catalogMockApiAdapter({ method: 'get', url: '/api/app/apps' });
  const applications = response.data.data;

  assert.deepEqual(applications.map(({ name }) => name), expectedNames);
  assert.equal(applications.length, expectedNames.length);
  assert.deepEqual(applications.slice(0, 14).map(app => app.path), ['/haian-food', '/haian-tour', '/ai-quote', '/car-care', '/canteen', '/sports', '/pet-service', '/dance-studio', '/rental', '/first-aid', '/smart-community', '/city-coupon', '/home-service', '/mahjong']);
  assert.equal(applications.find(app => app.name === '消费券-专项场景').path, '/coupon');
});

test('可体验应用置顶并按建设时间倒序排列', async () => {
  const response = await catalogMockApiAdapter({ method: 'get', url: '/api/app/apps' });
  const applications = response.data.data;
  const activeApplications = applications.filter(({ status }) => status === 'active');

  assert.deepEqual(activeApplications.map(({ name }) => name), expectedNames);
  assert.ok(applications.every(({ status }) => status === 'active'));
  assert.deepEqual(applications.map(({ sort }) => sort), expectedNames.map((_, index) => index + 1));
});
