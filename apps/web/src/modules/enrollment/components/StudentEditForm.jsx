import AppImage from '../../../shared/components/AppImage';
import PropTypes from 'prop-types';
import { CameraOutline, CloseOutline, PictureOutline } from 'antd-mobile-icons';
import { useMaterialFiles } from '../hooks/useMaterialFiles';

const StudentField = ({ name, label, required = false, source = '', children, hint = '' }) => (
  <div className="student-edit-field">
    <div className="student-edit-field__label">
      <label htmlFor={`student-${name}`}>{label}{required && <em aria-hidden="true">*</em>}</label>
      {source && <span className={`student-edit-source${source === '已修改' ? ' student-edit-source--modified' : ''}`}>{source}</span>}
    </div>
    {children}
    {hint && <small>{hint}</small>}
  </div>
);

StudentField.propTypes = {
  name: PropTypes.string.isRequired, label: PropTypes.string.isRequired,
  required: PropTypes.bool, source: PropTypes.string, children: PropTypes.node.isRequired, hint: PropTypes.string,
};

export const StudentEditForm = ({ values, originalValues, departmentFields, stageId, hasModifications, onChange, documentTypeControl, photos, photoBusy, onPhotoUpload, onPhotoRemove }) => {
  const { files, error } = useMaterialFiles('student_photo');
  const photo = files.find((file) => photos.some((item) => item.id === file.materialId));
  const source = (field) => departmentFields.includes(field)
    ? values[field] !== originalValues[field] ? '已修改' : '共享数据'
    : '';
  const input = (name, label, required = false, hint = '') => (
    <StudentField name={name} label={label} required={required} source={source(name)} hint={hint}>
      <input id={`student-${name}`} aria-required={required} value={values[name] || ''} onChange={(event) => onChange(name, event.target.value)} />
    </StudentField>
  );
  const choosePhoto = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onPhotoUpload(file);
  };

  return <div className="student-edit-form">
    <section className="student-edit-photo" aria-labelledby="student-photo-label" aria-busy={photoBusy}>
      <span id="student-photo-label">学生证件照 <em aria-hidden="true">*</em></span>
      {photos.length > 0 ? <div className="student-edit-photo__preview">
        {photo ? <AppImage src={photo.url} alt="学生证件照" /> : <span role="status">{error || '正在加载证件照…'}</span>}
        <button type="button" className="student-edit-photo__remove" aria-label="删除学生证件照" disabled={photoBusy} onClick={onPhotoRemove}><CloseOutline /></button>
      </div> : <div className="student-edit-photo__empty">
        <div><CameraOutline /><span>上传证件照</span></div>
        <small>近期正面免冠照，建议纯色背景</small>
        <div className="student-edit-photo__actions">
          <label><CameraOutline />拍照<input aria-label="拍照上传学生证件照" type="file" accept="image/*" capture="user" disabled={photoBusy} onChange={choosePhoto} /></label>
          <label><PictureOutline />从相册选择<input aria-label="从相册上传学生证件照" type="file" accept="image/*" disabled={photoBusy} onChange={choosePhoto} /></label>
        </div>
      </div>}
      {photoBusy && <small role="status">正在处理证件照…</small>}
    </section>
    {input('name', '学生姓名', true)}
    <StudentField name="documentType" label="证件类型" required source={source('documentType')}>{documentTypeControl}</StudentField>
    {input('documentNumber', '证件号码', true)}
    <section className="student-edit-household" aria-labelledby="student-household-heading">
      <h2 id="student-household-heading">户籍与居住</h2>
      <p>{departmentFields.some((field) => ['householdLocation', 'residenceAddress'].includes(field)) ? '已获取的信息可核对修改。' : '未获取的户籍与居住信息，请手动补充。'}</p>
      {input('householdLocation', '户籍所在地', true)}
      <StudentField name="residenceAddress" label="当前居住地址" required source={source('residenceAddress')}>
        <textarea id="student-residenceAddress" aria-required="true" rows={2} value={values.residenceAddress || ''} onChange={(event) => onChange('residenceAddress', event.target.value)} />
      </StudentField>
      {hasModifications && <div className="student-edit-reason">
        <p>修改了共享信息，请说明原因。</p>
        <StudentField name="modifiedReason" label="修改原因" required>
          <textarea id="student-modifiedReason" aria-required="true" rows={2} value={values.modifiedReason || ''} onChange={(event) => onChange('modifiedReason', event.target.value)} placeholder="请说明与共享信息不一致的原因" />
        </StudentField>
      </div>}
      {stageId !== 'kindergarten' && <div className="student-edit-school">
        {input('previousSchool', stageId === 'middle' ? '原小学' : '原幼儿园（选填）', stageId === 'middle', '请以实际就读信息为准。')}
        {stageId === 'middle' && input('studentRecordNumber', '学籍号', true)}
      </div>}
    </section>
  </div>;
};

StudentEditForm.propTypes = {
  values: PropTypes.object.isRequired, originalValues: PropTypes.object.isRequired,
  departmentFields: PropTypes.arrayOf(PropTypes.string).isRequired, stageId: PropTypes.string.isRequired,
  hasModifications: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired,
  documentTypeControl: PropTypes.node.isRequired, photos: PropTypes.arrayOf(PropTypes.object).isRequired,
  photoBusy: PropTypes.bool.isRequired, onPhotoUpload: PropTypes.func.isRequired, onPhotoRemove: PropTypes.func.isRequired,
};
