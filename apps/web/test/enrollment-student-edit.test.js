import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    contents: `export { ClusterEditPage, ApplicationOverviewPage, ReviewSubmitPage } from './src/modules/enrollment/pages/ApplicationFormFlow.jsx';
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
const { ClusterEditPage, ApplicationOverviewPage, ReviewSubmitPage, store, MemoryRouter, Routes, Route, createElement: h, renderToStaticMarkup } = compiled.exports;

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

const renderDraft = (page, data, stage = 'primary', withPhoto = true) => {
  store.getState().hydrateDraftFromServer({
    data, stage, school: { name: '测试学校' }, studentName: '测试', studentIdNumber: 'TEST001',
    materials: withPhoto ? [{ id: 'photo', itemCode: 'student_photo' }] : [],
  });
  Object.assign(store.getInitialState(), store.getState());
  return renderToStaticMarkup(h(MemoryRouter, { initialEntries: ['/enrollment/' + page] },
    h(Routes, null, h(Route, { path: '/enrollment/overview', element: h(ApplicationOverviewPage) }),
      h(Route, { path: '/enrollment/review', element: h(ReviewSubmitPage) }),
      h(Route, { path: '/enrollment/edit/:cluster', element: h(ClusterEditPage) }))));
};

test('学生信息按必填项、学段和实际附件判定完善状态', () => {
  const student = { householdLocation: '户籍地', residenceAddress: '居住地' };
  const status = (...args) => renderDraft('overview', ...args).split('id="timeline-group-1"')[1].split('id="timeline-group-2"')[0];
  assert.match(status({ student }), /已完善/);
  assert.match(status({ student: { ...student, residenceAddress: ' ' } }), /待补充/);
  assert.match(status({ student }, 'primary', false), /待补充/);
  assert.match(status({ student }, 'middle'), /待补充/);
  assert.match(status({ student: { ...student, previousSchool: '测试小学', studentRecordNumber: 'A001' } }, 'middle'), /已完善/);
});

test('非户主时选择下方展示独立监护人，兼任户主时只编辑一次', () => {
  const family = { guardianName: '监护人甲', householdHeadName: '户主乙', guardianIsHouseholdHead: false };
  const separate = renderDraft('edit/family', { family }).split('监护人是否为户主')[1];
  assert.match(separate, /id="family-guardianName"[^>]*监护人甲/);
  assert.match(separate, /id="family-householdHeadName"[^>]*户主乙/);
  const same = renderDraft('edit/family', { family: { ...family, guardianIsHouseholdHead: true } });
  assert.doesNotMatch(same, /id="family-householdHeadName"/);
});

test('手填家庭房产不会被当作匹配记录，只有无房时填写居住地址', () => {
  const html = renderDraft('edit/property', { property: { ownerName: '产权人甲', address: '房产甲' } });
  assert.doesNotMatch(html, /property-edit-record"|property-residenceAddress/);
  assert.match(html, /id="property-address"[^>]*>房产甲/);
  for (const field of ['certificateNumber', 'usage', 'area']) assert.ok(html.includes('property-' + field));
  const none = renderDraft('edit/property', { property: { hasProperty: false, propertyMode: 'none' } });
  assert.match(none, /id="property-residenceAddress"/);
  assert.doesNotMatch(none, /id="property-address"/);
});

test('报名进度随证件照和学生必填信息更新', () => {
  const data = { student: { householdLocation: '户籍地', residenceAddress: '居住地' } };
  assert.match(renderDraft('overview', data), /<progress[^>]*max="4"[^>]*value="1"/);
  assert.match(renderDraft('overview', data, 'primary', false), /<progress[^>]*max="4"[^>]*value="0"/);
});

test('详情分项查看只展开指定资料，查看全部展开四项，只有提交预览可确认报名', () => {
  const expanded = (html) => [...html.matchAll(/id="review-(\w+)" class="review-section review-section--expanded"/g)].map((match) => match[1]);
  const names = ['student', 'family', 'property', 'materials'];
  for (const section of names) {
    const html = renderDraft('review?readonly=1&section=' + section, {});
    assert.deepEqual(expanded(html), [section]);
    assert.doesNotMatch(html, /真实性声明|确认提交报名/);
  }
  assert.deepEqual(expanded(renderDraft('review?readonly=1', {})), names);
  const preview = renderDraft('review', {});
  assert.deepEqual(expanded(preview), names);
  assert.match(preview, /真实性声明/);
  assert.match(preview, /确认提交报名/);
});

test('特殊房产提示自建房和拆迁安置房须手动录入，保留房产信息字段', () => {
  const html = renderDraft('edit/property', { property: { propertyMode: 'special', hasProperty: true, address: '安置房地址' } });
  assert.match(html, /自建房、拆迁安置房.*手动/);
  assert.match(html, /id="property-address"[^>]*>安置房地址/);
  assert.match(html, /id="property-ownerName"/);
  assert.doesNotMatch(html, /property-residenceAddress|选择报名房产/);
});
