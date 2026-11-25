import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    contents: `export { ClusterEditPage } from './src/modules/enrollment/pages/ApplicationFormFlow.jsx';
      export { default as store } from './src/modules/enrollment/store/enrollmentStore.js';
      export { MemoryRouter, Routes, Route } from 'react-router-dom';
      export { createElement } from 'react';
      export { renderToStaticMarkup } from 'react-dom/server';`,
    resolveDir: new URL('..', import.meta.url).pathname,
  },
  bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic',
  define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"production"' },
  loader: { '.png': 'dataurl', '.css': 'empty' },
});
const compiled = { exports: {} };
new Function('module', 'exports', 'require', outputFiles[0].text)(compiled, compiled.exports, createRequire(import.meta.url));
const { ClusterEditPage, store, MemoryRouter, Routes, Route, createElement: h, renderToStaticMarkup } = compiled.exports;

const renderStudent = (student = {}, stageId = 'primary', materials = [{ id: 'photo-one', itemCode: 'student_photo', fileId: 'file-one' }]) => {
  store.getState().hydrateDraftFromServer({ data: { student }, materials }, []);
  store.setState({ flow: { ...store.getState().flow, stageId }, selectedSchool: { name: '测试学校' } });
  Object.assign(store.getInitialState(), store.getState());
  return renderToStaticMarkup(h(MemoryRouter, { initialEntries: ['/enrollment/edit/student'] },
    h(Routes, null, h(Route, { path: '/enrollment/edit/:cluster', element: h(ClusterEditPage) }))));
};

test('an attached student photo offers deletion, not a second upload beside it', () => {
  const html = renderStudent({ name: '测试学生', photoName: '' });
  assert.match(html, /aria-label="删除学生证件照"/);
  assert.doesNotMatch(html, /type="file"/);
});

test('a stale photo flag without an attachment still offers uploading', () => {
  const html = renderStudent({ photoName: '已上传' }, 'primary', []);
  assert.match(html, /type="file"/);
  assert.doesNotMatch(html, /aria-label="删除学生证件照"/);
});

test('a changed shared field requires its own labelled reason field', () => {
  renderStudent({ householdLocation: '原地址' });
  const state = store.getState();
  store.setState({
    draft: { ...state.draft, student: { ...state.draft.student, householdLocation: '新地址', _departmentFields: ['householdLocation'] } },
  });
  Object.assign(store.getInitialState(), store.getState());
  const html = renderToStaticMarkup(h(MemoryRouter, { initialEntries: ['/enrollment/edit/student'] },
    h(Routes, null, h(Route, { path: '/enrollment/edit/:cluster', element: h(ClusterEditPage) }))));
  assert.match(html, /for="student-modifiedReason"/);
  assert.match(html, /id="student-modifiedReason"[^>]*aria-required="true"/);
  assert.match(html, /已修改/);
});

test('student fields still follow the selected school stage', () => {
  assert.doesNotMatch(renderStudent({}, 'kindergarten'), /原幼儿园|原小学|学籍号/);
  assert.match(renderStudent({}, 'primary'), /原幼儿园（选填）/);
  const middle = renderStudent({}, 'middle');
  assert.match(middle, /原小学/);
  assert.match(middle, /学籍号/);
  assert.doesNotMatch(middle, /原幼儿园/);
});
