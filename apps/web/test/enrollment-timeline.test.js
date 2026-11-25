import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const source = await fs.readFile(new URL('../src/modules/enrollment/store/enrollmentStore.js', import.meta.url), 'utf8');
const { default: store } = await import(`data:text/javascript,${encodeURIComponent(source.replace("from 'zustand'", `from '${new URL('../node_modules/zustand/esm/index.mjs', import.meta.url).href}'`).replace("from '../domain/constants'", `from '${new URL('../src/modules/enrollment/domain/constants.js', import.meta.url).href}'`))}`);
const results = [{ type: 'property', status: 'success', data: { records: [
  { id: 'one', owner: 'First owner', address: 'First home', buildingArea: 80 },
  { id: 'two', owner: 'Second owner', address: 'Second home', buildingArea: 100 },
] } }];

test('multiple returned properties remain unselected until the parent chooses one', () => {
  store.getState().hydrateDraftFromServer({ data: {} }, results);
  const property = store.getState().draft.property;
  assert.equal(property.records.length, 2);
  assert.equal(property.selectedPropertyId, '');
  assert.equal(property.address, '');
});

test('resuming a draft preserves the chosen second property and declared values', () => {
  store.getState().hydrateDraftFromServer({ data: { property: { selectedPropertyId: 'two', address: 'Declared address' } } }, results);
  const property = store.getState().draft.property;
  assert.equal(property.selectedPropertyId, 'two');
  assert.equal(property.ownerName, 'Second owner');
  assert.equal(property.address, 'Declared address');
});
