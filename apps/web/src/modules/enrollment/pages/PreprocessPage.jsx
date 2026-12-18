import AppImage from '../../../shared/components/AppImage';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Popup } from 'antd-mobile';
import { AddOutline, LeftOutline, CheckCircleFill, CloseOutline, InformationCircleOutline } from 'antd-mobile-icons';
import { fileCapability, identityCapability } from '../../../shared/capabilities';
import { getStage, getPrefillQuestions, summarizeMatches } from '../domain/constants';
import enrollmentService from '../services';
import { showEnrollmentToast } from '../components/feedback';
import useEnrollmentStore from '../store/enrollmentStore';

export const PreprocessPage = () => {
  const navigate = useNavigate();
  const school = useEnrollmentStore((state) => state.selectedSchool);
  const flow = useEnrollmentStore((state) => state.flow);
  const session = useRef(useEnrollmentStore.getState().prefillSession);
  const initial = session.current?.schoolId === school?.id ? session.current : null;
  const [values, setValues] = useState(initial?.values || { name: '', document: '', guardianName: '', guardianPhone: '', guardianDocument: '', guardianIsHouseholdHead: '', guardianIsPropertyOwner: '', siblingEnabled: false, siblingName: '', siblingDocument: '' });
  const [photo, setPhoto] = useState(initial?.photo || null);
  const [preview, setPreview] = useState('');
  const [authorized, setAuthorized] = useState(initial?.authorized || false);
  const [authorizationOpen, setAuthorizationOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [matched, setMatched] = useState(null);
  const [resultOpen, setResultOpen] = useState(false);
  const draftRef = useRef(initial?.application || null);
  const uploadedRef = useRef(initial?.uploaded || null);
  const running = useRef(false);
  const questions = getPrefillQuestions(school?.formRules);
  useEffect(() => {
    if (school) useEnrollmentStore.setState({ prefillSession: { schoolId: school.id, values, photo, authorized, application: draftRef.current, uploaded: uploadedRef.current } });
  }, [school, values, photo, authorized]);
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  const setField = (key, value) => { setValues((current) => ({ ...current, [key]: value })); setMatched(null); };
  const removePhoto = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const uploaded = uploadedRef.current;
      const application = draftRef.current;
      if (uploaded && application) {
        const result = await enrollmentService.removeMaterial(application.id, uploaded.material.id);
        draftRef.current = { ...application, version: result.version };
        uploadedRef.current = null;
        const store = useEnrollmentStore.getState();
        store.syncServerApplication(draftRef.current);
        store.removeServerMaterial(uploaded.material.id);
      }
      setPhoto(null);
      setPreview('');
      setMatched(null);
    } catch (reason) {
      showEnrollmentToast({ content: reason.message || '删除失败，请重试' });
    } finally { setBusy(false); }
  };
  if (!school) return <Navigate to="/enrollment" replace />;

  const runMatch = async (event) => {
    event.preventDefault();
    if (running.current) return;
    if (!photo) return showEnrollmentToast('请上传学生证件照');
    if (!authorized) return showEnrollmentToast('请先阅读并同意数据查询授权说明');
    if (questions.some((key) => values[key] === '')) return showEnrollmentToast('请选择监护人是否为户主／产权人');
    if (matched) { setResultOpen(true); return; }
    running.current = true;
    setBusy(true);
    setError('');
    const sync = (application) => {
      draftRef.current = application;
      useEnrollmentStore.getState().syncServerApplication(application);
      useEnrollmentStore.setState({ prefillSession: { schoolId: school.id, values, photo, authorized, application, uploaded: uploadedRef.current } });
      return application;
    };
    try {
      await identityCapability.ensureLocalSession();
      let application = draftRef.current;
      if (!application) application = sync(await enrollmentService.createDraft({ schoolId: school.id, studentName: values.name.trim(), studentIdNumber: values.document.trim().toUpperCase() }));
      application = sync(await enrollmentService.confirmPolicy(application.id, school.policyVersion));
      // Save declarations before querying; a query must not replace the user's answers.
      application = sync(await enrollmentService.saveDraft(application.id, application.version, {
        student: { name: values.name.trim(), documentNumber: values.document.trim().toUpperCase(), photoName: photo.name },
        family: {
          guardianName: values.guardianName.trim(), guardianPhone: values.guardianPhone.trim(), guardianDocument: values.guardianDocument.trim().toUpperCase(),
          ...(!application.data?.family ? { guardianRelation: '', householdHeadRelation: '' } : {}),
          ...(questions.includes('guardianIsHouseholdHead') && values.guardianIsHouseholdHead === 'yes' ? { householdHeadName: values.guardianName.trim(), householdHeadDocument: values.guardianDocument.trim().toUpperCase(), householdHeadPhone: values.guardianPhone.trim() } : {}),
          ...Object.fromEntries(questions.map((key) => [key, values[key] === 'yes'])),
          siblingEnabled: values.siblingEnabled,
          siblingName: values.siblingEnabled ? values.siblingName.trim() : '',
          siblingDocument: values.siblingEnabled ? values.siblingDocument.trim().toUpperCase() : '',
        },
      }, { studentName: values.name.trim(), studentIdNumber: values.document.trim().toUpperCase() }, { household: '家长在预填页重新核对并填写监护人信息' }));
      if (uploadedRef.current?.file !== photo) {
        const file = await fileCapability.upload(photo);
        const material = await enrollmentService.addMaterial(application.id, { fileId: file.id, itemCode: 'student_photo', sort: 0 });
        const previous = uploadedRef.current;
        uploadedRef.current = { file: photo, material };
        application = sync({ ...application, version: material.version });
        if (previous) {
          const removed = await enrollmentService.removeMaterial(application.id, previous.material.id);
          application = sync({ ...application, version: removed.version });
        }
      }
      const types = school.formRules?.verificationTypes || [];
      let result;
      try {
        result = await enrollmentService.runVerifications(application.id, types);
      } catch (reason) {
        if ([401, 403].includes(reason.status)) throw reason;
        // Keep a saved draft accessible even when the shared-data provider is unavailable.
        result = { application: await enrollmentService.getApplication(application.id), results: [] };
      }
      application = sync(await enrollmentService.getApplication(application.id));
      const results = result.results || [];
      useEnrollmentStore.getState().hydrateDraftFromServer(application, results);
      setMatched(summarizeMatches(types, results));
      setResultOpen(true);
    } catch (error) {
      setError(error.message || '保存失败，请重试');
      showEnrollmentToast({ content: error.message || '保存失败，请重试' });
      if (draftRef.current) {
        try { sync(await enrollmentService.getApplication(draftRef.current.id)); } catch { /* Keep the last confirmed version for retry. */ }
      }
    } finally { running.current = false; setBusy(false); }
  };
  const field = (key, label, placeholder, id = false, phone = false) => <label className="prefill-field" key={key}><span>{label}</span><input required name={key} value={values[key]} onChange={(event) => setField(key, event.target.value)} placeholder={placeholder} maxLength={id ? 18 : phone ? 11 : 80} pattern={id ? '[0-9]{17}[0-9Xx]' : phone ? '1[0-9]{10}' : '.*\\S.*'} title={id ? '请输入18位身份证号' : phone ? '请输入11位手机号码' : '请填写姓名'} inputMode={phone ? 'tel' : 'text'} autoComplete="off" /></label>;

  return <div className="enrollment-page prefill-page">
    <header className="prefill-nav"><button type="button" disabled={busy} onClick={() => navigate('/enrollment/schools')}><LeftOutline />返回</button><strong>信息预填</strong><span /></header>
    <div className="prefill-heading"><p>{school.name} · {getStage(flow.stageId).shortName}</p><h1>填写基本信息</h1></div>
    <form onSubmit={runMatch}>
      <fieldset disabled={busy} className="prefill-fields">
        <section className="prefill-section"><h2>学生信息</h2><div className="prefill-student">
          {photo ? <div className="prefill-photo prefill-photo--uploaded">
            <div className="prefill-photo__preview">
              {preview && <AppImage src={preview} alt="学生证件照预览" />}
              <button className="prefill-photo__remove" type="button" aria-label="删除学生证件照" disabled={busy} onClick={removePhoto}><CloseOutline aria-hidden="true" /></button>
            </div>
          </div> : <label className="prefill-photo"><AddOutline /><span>上传照片</span><input type="file" title="" accept="image/jpeg,image/png,image/webp" aria-label="学生证件照" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { showEnrollmentToast('请选择10MB以内的JPG、PNG或WebP图片'); event.target.value = ''; return; } setPhoto(file); setMatched(null); }} /></label>}
          <div className="prefill-photo-guide"><strong>学生证件照</strong><p>近期正面免冠照</p><p>JPG、PNG 或 WebP<br />不超过 10 MB</p></div>
        </div>
          {field('name', '学生姓名', '请输入姓名')}
          {field('document', '身份证号', '请输入身份证号', true)}
        </section>
        <section className="prefill-section"><h2>监护人信息</h2>
          {field('guardianName', '监护人姓名', '请输入姓名')}{field('guardianPhone', '联系电话', '请输入手机号码', false, true)}{field('guardianDocument', '身份证号', '请输入身份证号', true)}
          {questions.map((key) => <div className="prefill-choice" key={key} role="group" aria-label={key === 'guardianIsHouseholdHead' ? '是否为户主' : '是否为产权人'}><span>{key === 'guardianIsHouseholdHead' ? '是否为户主' : '是否为产权人'}</span><div>{[['yes', '是'], ['no', '否']].map(([value, label]) => <label key={value}><input type="radio" required name={key} value={value} checked={values[key] === value} onChange={() => setField(key, value)} />{label}</label>)}</div></div>)}
        </section>
        <section className="prefill-section"><h2>其他信息（可选）</h2><label className="prefill-check"><input type="checkbox" checked={values.siblingEnabled} onChange={(event) => setField('siblingEnabled', event.target.checked)} /><span>长幼随学<small>家中已有孩子在本校就读时勾选</small></span></label>
          {values.siblingEnabled && <div className="prefill-sibling">{field('siblingName', '在校生姓名', '请输入在校生姓名')}{field('siblingDocument', '在校生身份证号', '请输入身份证号', true)}</div>}
        </section>
      </fieldset>
      {error && <p className="prefill-error" role="alert">{error}</p>}
      <footer className="prefill-actions"><div className="prefill-consent"><label><input type="checkbox" checked={authorized} disabled={busy} onChange={(event) => setAuthorized(event.target.checked)} />我已阅读并同意</label><button type="button" onClick={() => setAuthorizationOpen(true)}>《数据查询授权说明》</button></div><button className="prefill-primary" disabled={busy} type="submit">{busy ? '正在保存并匹配…' : '保存并匹配信息'}</button></footer>
    </form>
    <Popup visible={resultOpen} showCloseButton onClose={() => setResultOpen(false)} onMaskClick={() => setResultOpen(false)} getContainer={() => document.querySelector('.enrollment-app')} bodyClassName="school-policy-popup">
      <section className="school-policy-sheet prefill-result" role="dialog" aria-modal="true" aria-labelledby="match-title"><header><h2 id="match-title">数据匹配结果</h2><p>可在下一步核对和补充信息</p></header><div className="school-policy-sheet__body"><p>{school.name}</p><div className="prefill-results">{matched?.map((item) => <div key={item.type}><span>{item.label}</span><em className={item.status === '已获取' ? 'is-found' : ''}>{item.status === '已获取' ? <CheckCircleFill /> : <InformationCircleOutline />}{item.status}</em></div>)}{values.siblingEnabled && <div><span>长幼随学</span><em><InformationCircleOutline />待核对</em></div>}</div>{!matched?.length && <p>暂未获取共享信息，可继续手工补充。</p>}<p className="prefill-result-note">匹配结果不代表资格审核通过。请核对已获取的信息，并手动补充缺失项。</p></div><footer><button type="button" onClick={() => { useEnrollmentStore.getState().completePreprocess(); navigate('/enrollment/overview', { replace: true }); }}>继续填写</button></footer></section>
    </Popup>
    <Popup visible={authorizationOpen} showCloseButton onClose={() => setAuthorizationOpen(false)} onMaskClick={() => setAuthorizationOpen(false)} getContainer={() => document.querySelector('.enrollment-app')} bodyClassName="school-policy-popup"><section className="school-policy-sheet"><header><h2>数据查询授权说明</h2></header><div className="school-policy-sheet__body"><p>为辅助本次入学报名，在你同意后，将使用填写的身份信息，按所选学校要求查询户籍、房产等共享信息，并带入报名草稿。</p><p>查询结果仅用于辅助填写，不代表资格审核结论。未获取或存在异议的信息，可在报名时间轴中补充、核对和说明。</p><p>请确认你有权提供学生、监护人及在校生的信息。未经勾选同意，不会发起共享数据查询。</p></div><footer><button type="button" onClick={() => setAuthorizationOpen(false)}>我知道了</button></footer></section></Popup>
  </div>;
};
