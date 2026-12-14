import test from 'node:test';
import assert from 'node:assert/strict';
import { mockApiAdapter } from '../src/modules/enrollment/mocks/mockApi.js';

test('房产地址和产权证号返回同一学位状态，未命中时不推断未占用', async () => {
  const lookup = async (type, keyword) => {
    const response = await mockApiAdapter({ url: '/enrollment/property-degrees', params: { type, keyword } });
    const { queryType, queryValue, degree } = response.data.data;
    assert.equal(queryType, type);
    assert.equal(queryValue, keyword);
    return degree;
  };
  for (const [address, certificate, status] of [
    ['示例市朝阳路 90 号', 'DEMO-2026-0002', 'occupied'],
    ['示例市朝阳路 88 号', 'DEMO-2026-0001', 'available'],
    ['示例市未登记路 26 号', 'DEMO-2026-9999', 'unknown'],
  ]) {
    const degree = await lookup('address', address);
    assert.equal(degree.status, status);
    assert.deepEqual(await lookup('certificate', certificate), degree);
    assert.equal(degree.year, status === 'occupied' ? '2026年' : undefined);
    assert.equal(degree.stage, status === 'occupied' ? '小学学段' : undefined);
  }
  assert.equal((await lookup('certificate', '示例市朝阳路 90 号')).status, 'unknown');
});
