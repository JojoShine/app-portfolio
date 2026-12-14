import test from 'node:test';
import assert from 'node:assert/strict';
import { mockApiAdapter } from '../src/modules/enrollment/mocks/mockApi.js';
import { matchedRegion, orderSchools, demoAreas } from '../src/modules/enrollment/domain/district.js';

test('只有所有搜索结果明确指向同一个学区才选中范围', () => {
  const east = { districtIds: ['east'] };
  assert.equal(matchedRegion([east, east]), 'east');
  for (const items of [[], [east, {}], [east, { districtIds: [] }], [east, { districtIds: ['west'] }], [{ districtIds: ['east', 'west'] }]]) {
    assert.equal(matchedRegion(items), '');
  }
});

test('学校按照幼儿园、小学、初中排序，同学段保持原顺序', () => {
  const items = ['middle', 'primary', 'kindergarten', 'primary'].map((stage, id) => ({ stage, id }));
  assert.deepEqual(orderSchools(items).map(({ id }) => id), [2, 1, 3, 0]);
  assert.equal(items[0].id, 0);
});

test('演示边界仅挂载到指定的演示学区，坐标在底图范围内', () => {
  assert.deepEqual(Object.keys(demoAreas), ['demo-chaoyang', 'demo-qinghe']);
  for (const area of Object.values(demoAreas)) {
    assert.ok(area.points.length >= 3);
    assert.ok(area.points.every(([x, y]) => x >= 0 && x <= 716 && y >= 0 && y <= 444));
  }
});

test('演示查询按学区和地址筛选，跨区与无结果不指定范围', async () => {
  const search = async (params) => (await mockApiAdapter({ url: '/enrollment/districts', params })).data.data;
  const { regions } = await search({});
  assert.deepEqual(regions.map(({ id }) => id), Object.keys(demoAreas));
  for (const { id } of regions) {
    const { schools } = await search({ regionId: id });
    assert.equal(schools.length, 3);
    assert.equal(matchedRegion(schools), id);
  }
  assert.equal(matchedRegion((await search({ keyword: '青禾镇' })).schools), 'demo-qinghe');
  assert.equal(matchedRegion((await search({ keyword: '海州市' })).schools), '');
  assert.deepEqual((await search({ keyword: '未找到的道路' })).schools, []);
});
