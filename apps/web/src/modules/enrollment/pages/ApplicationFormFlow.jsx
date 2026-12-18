import AppImage from '../../../shared/components/AppImage';
import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Button,
  Checkbox,
  ImageUploader,
  Input,
  Picker,
  TextArea,
} from 'antd-mobile';
import {
  CameraOutline,
  CheckCircleFill,
  ContentOutline,
  DownOutline,
  ExclamationCircleOutline,
  FileOutline,
  LeftOutline,
  UpOutline,
  UserCircleOutline,
} from 'antd-mobile-icons';
import { getCategory, getStage } from '../domain/constants';
import { confirmEnrollment, showEnrollmentToast } from '../components/feedback';
import useEnrollmentStore from '../store/enrollmentStore';
import enrollmentService from '../services';
import { fileCapability } from '../../../shared/capabilities';
import {
  CompactNotice,
  FixedActionBar,
  SourceTag,
  SummaryRows,
  TimelineCluster,
} from '../components';
import { useMaterialFiles } from '../hooks/useMaterialFiles';
import { StudentEditForm } from '../components/StudentEditForm';
import { FamilyEditForm } from '../components/FamilyEditForm';
import { PropertyEditForm } from '../components/PropertyEditForm';

const StudentPhoto = () => {
  const { files, error } = useMaterialFiles('student_photo');
  const hasPhoto = useEnrollmentStore((state) => state.serverMaterials.some((item) => item.itemCode === 'student_photo'));
  return files[0] ? <AppImage src={files[0].url} alt="学生证件照" /> : <span>{error || (hasPhoto ? '正在加载证件照…' : '尚未上传证件照')}</span>;
};

const studentRows = (student) => [
  { label: '学生姓名', value: student.name },
  { label: '证件类型', value: student.documentType },
  { label: '证件号码', value: student.documentNumber },
  { label: '户籍所在地', value: student.householdLocation },
  { label: '当前居住地址', value: student.residenceAddress },
  { label: '原就读学校', value: student.previousSchool },
  { label: '学籍号', value: student.studentRecordNumber },
];

const familyRows = (family) => [
  { label: family.guardianIsHouseholdHead ? '监护人兼户主' : '当前监护人', value: `${family.guardianName || '待补充'}${family.guardianRelation ? `（${family.guardianRelation}）` : ''}` },
  { label: '监护人证件号码', value: family.guardianDocument },
  { label: '监护人联系电话', value: family.guardianPhone },
  ...(family.guardianIsHouseholdHead ? [] : [
    { label: '户主', value: family.householdHeadName },
    { label: '户主证件号码', value: family.householdHeadDocument },
    { label: '户主联系电话', value: family.householdHeadPhone },
    { label: '户主与学生关系', value: family.householdHeadRelation },
  ]),
  { label: '户籍地址', value: family.householdAddress },
];

const propertyRows = (property) => property.hasProperty === false
  ? [
    { label: '报名依据', value: '家庭无房产' },
    { label: '当前居住地址', value: property.residenceAddress },
  ]
  : [
    { label: '报名依据', value: property.propertyMode === 'special' ? '特殊房产' : '家庭房产' },
    { label: '不动产权利人', value: property.ownerName },
    { label: '权利人证件号码', value: property.ownerDocument },
    { label: '与学生关系', value: property.relation },
    { label: '不动产权证号', value: property.certificateNumber },
    { label: '房产地址', value: property.address },
    { label: '房产用途', value: property.usage },
    { label: '建筑面积', value: property.area ? `${property.area} ㎡` : '待补充' },
  ];

const materialRows = (materials, hasProperty) => [
  { label: '户口簿', value: materials.householdBook ? '已上传' : '待补充' },
  ...(hasProperty === false ? [] : [{ label: '房产证明', value: materials.propertyProof ? '已上传' : '待补充' }]),
  { label: '监护人身份证', value: materials.guardianId ? '已上传' : '待补充' },
  { label: '学生证件照', value: materials.studentPhoto ? '已上传' : '待补充' },
  { label: '学籍证明', value: materials.studentRegistrationProof ? '已上传' : '' },
  { label: '社保材料', value: materials.socialSecurity ? '已上传' : '按需补充' },
  { label: '营业执照', value: materials.businessLicense ? '已上传' : '按需补充' },
  { label: '父辈无房证明', value: materials.parentNoProperty ? '已上传' : '按需补充' },
  { label: '社保核验对象', value: materials.socialEnabled ? materials.socialPerson : '' },
  { label: '参保地区／状态', value: materials.socialEnabled ? `${materials.socialRegion} · ${materials.socialStatus}` : '' },
  { label: '连续缴纳月数', value: materials.socialEnabled ? `${materials.socialMonths}个月` : '' },
  { label: '营业执照主体', value: materials.businessEnabled ? materials.businessName : '' },
  { label: '统一社会信用代码', value: materials.businessEnabled ? materials.businessCreditCode : '' },
  { label: '父亲无房核验', value: materials.noPropertyEnabled ? materials.fatherNoPropertyResult : '' },
  { label: '母亲无房核验', value: materials.noPropertyEnabled ? materials.motherNoPropertyResult : '' },
];

const filled = (values, fields) => fields.every((key) => String(values[key] ?? '').trim());

export const ApplicationOverviewPage = () => {
  const navigate = useNavigate();
  const flow = useEnrollmentStore((state) => state.flow);
  const school = useEnrollmentStore((state) => state.selectedSchool);
  const draft = useEnrollmentStore((state) => state.draft);
  const materials = useEnrollmentStore((state) => state.serverMaterials);
  const [expanded, setExpanded] = useState({});
  const stage = getStage(flow.stageId);
  const uploadedCodes = new Set(materials.map((item) => item.itemCode));
  const photoUploaded = uploadedCodes.has('student_photo');
  const studentReady = photoUploaded && filled(draft.student, [
    'name', 'documentType', 'documentNumber', 'householdLocation', 'residenceAddress',
    ...(flow.stageId === 'middle' ? ['previousSchool', 'studentRecordNumber'] : []),
  ]);
  const guardianReady = filled(draft.family, [
    'guardianName', 'guardianDocument', 'guardianRelation', 'guardianPhone', 'householdAddress',
    'householdHeadName', 'householdHeadDocument', 'householdHeadPhone', 'householdHeadRelation',
    ...(draft.family.siblingEnabled ? ['siblingName', 'siblingDocument'] : []),
  ]);
  const propertyNeedsSelection = draft.property.hasProperty !== false && draft.property.propertyMode !== 'special'
    && draft.property.records.length > 1 && !draft.property.selectedPropertyId;
  const propertyReady = filled(draft.property, draft.property.hasProperty === false
    ? ['residenceAddress']
    : ['ownerName', 'ownerDocument', 'relation', 'address', 'area', 'usage', 'certificateNumber']);
  const requiredCodes = (school?.formRules?.requiredMaterialItems || school?.formRules?.materialItems || [
    'student_photo', 'household_book', 'guardian_id',
    ...(draft.property.hasProperty !== false ? ['property_certificate'] : []),
    ...(flow.stageId === 'middle' ? ['student_registration'] : []),
  ]).filter((code) => {
    if (code === 'property_certificate') return draft.property.hasProperty !== false;
    if (code === 'parents_no_property_proof') return draft.materials.noPropertyEnabled
      || (school?.formRules?.parentsNoPropertyRequiredWhenGrandparentProperty && /[祖外]/.test(draft.property.relation));
    if (code === 'social_security_proof') return Boolean(draft.materials.socialEnabled);
    if (code === 'business_license') return Boolean(draft.materials.businessEnabled);
    return true;
  });
  const materialReady = photoUploaded && requiredCodes.every((code) => uploadedCodes.has(code));
  if (!school) return <Navigate to="/enrollment/applications" replace />;

  const complete = [studentReady, guardianReady, propertyReady && !propertyNeedsSelection, materialReady].filter(Boolean).length;
  const toggle = (key, number) => {
    const opening = !expanded[key];
    setExpanded((current) => ({ ...current, [key]: !current[key] }));
    if (opening) requestAnimationFrame(() => {
      document.getElementById(`timeline-group-${number}`)?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    });
  };
  const edit = (key) => navigate(`/enrollment/edit/${key}`);
  const propertySummary = propertyNeedsSelection
    ? `已获取 ${draft.property.records.length} 套房产，请选择报名使用房产`
    : draft.property.hasProperty === false
      ? (propertyReady ? '家庭无房产，已填写居住地址' : '居住信息待补充')
      : propertyReady ? '报名房产信息已填写' : '房产信息待补充';

  return <div className="enrollment-page application-overview-page">
    <header className="timeline-nav"><button type="button" onClick={() => navigate('/enrollment') }><LeftOutline />返回</button><strong>报名信息</strong><span /></header>
    <p className="timeline-context">{school.name} · {stage.shortName}</p>
    <section className="timeline-hero">
      <h1>核对报名信息</h1>
      <div className="timeline-progress"><span>已完善 <strong>{complete}</strong> / 4 项</span>
        <progress aria-label="报名信息填写进度" max="4" value={complete} />
      </div>
    </section>
    <main className="enrollment-content">
      <div className="information-timeline">
        <TimelineCluster number={1} title="学生信息" status={studentReady ? '已完善' : '待补充'} statusTone={studentReady ? 'default' : 'warning'}
          expanded={Boolean(expanded.student)} onToggle={() => toggle('student', 1)} onEdit={() => edit('student')} actionLabel={studentReady ? '修改信息' : '补充信息'}
          summary={`${draft.student.name ? `${draft.student.name.slice(0, 1)}*${draft.student.name.slice(-1)}` : '学生信息待补充'} · ${photoUploaded ? '证件照已上传' : '证件照待上传'}`}>
          <div className="timeline-photo-row"><StudentPhoto /></div>
          <SummaryRows rows={[
            { label: '学生姓名', value: draft.student.name || '待补充' },
            { label: '身份证号', value: maskDocument(draft.student.documentNumber) || '待补充' },
            { label: '户籍所在地', value: draft.student.householdLocation || '待补充' },
            { label: '当前居住地址', value: draft.student.residenceAddress || '待补充' },
            ...(flow.stageId === 'middle' || draft.student.previousSchool ? [{ label: '原就读学校', value: draft.student.previousSchool || '待补充' }] : []),
            ...(flow.stageId === 'middle' || draft.student.studentRecordNumber ? [{ label: '学籍号', value: draft.student.studentRecordNumber || '待补充' }] : []),
          ]} />
        </TimelineCluster>
        <TimelineCluster number={2} title="家庭及户籍信息" status={guardianReady ? '已完善' : '待补充'} statusTone={guardianReady ? 'default' : 'warning'}
          expanded={Boolean(expanded.family)} onToggle={() => toggle('family', 2)} onEdit={() => edit('family')} actionLabel={guardianReady ? '修改信息' : '补充信息'}
          summary={<>{guardianReady ? '家庭及户籍信息已填写' : '请补充监护人和户籍资料'}{draft.family.siblingEnabled && <><br />长幼随学：已填写在校生信息</>}</>}>
          <SummaryRows rows={familyRows(draft.family).map((row) => ({
            ...row,
            value: /证件号码/.test(row.label) ? maskDocument(row.value) || '待补充' : row.value || '待补充',
          }))} />
          {draft.family.siblingEnabled && <div className="timeline-data-section"><h3>长幼随学</h3><SummaryRows rows={[
            { label: '在校生姓名', value: draft.family.siblingName || '待补充' },
            { label: '在校生身份证号', value: maskDocument(draft.family.siblingDocument) || '待补充' },
          ]} /></div>}
          {draft.family.modifiedReason && <p className="timeline-source-note">共享信息已修改，请核对</p>}
        </TimelineCluster>
        <TimelineCluster number={3} title="房产及居住信息" status={propertyNeedsSelection ? '待选择' : propertyReady ? '已完善' : '待补充'} statusTone={propertyNeedsSelection || !propertyReady ? 'warning' : 'default'}
          expanded={Boolean(expanded.property)} onToggle={() => toggle('property', 3)} onEdit={() => edit('property')} actionLabel={propertyNeedsSelection ? '选择房产' : propertyReady ? '修改信息' : '补充信息'} summary={propertySummary}>
          {propertyNeedsSelection ? <p className="timeline-pending-note">{propertySummary}。</p> : <SummaryRows rows={propertyRows(draft.property).map((row) => ({ ...row, value: row.value || '待补充' }))} />}
          {draft.property.modifiedReason && <p className="timeline-source-note">共享信息已修改，请核对</p>}
        </TimelineCluster>
        <TimelineCluster number={4} title="材料上传" status={materialReady ? '已完善' : '待补充'} statusTone={materialReady ? 'default' : 'warning'}
          expanded={Boolean(expanded.materials)} onToggle={() => toggle('materials', 4)} onEdit={() => edit('materials')} actionLabel={materialReady ? '查看材料' : '补充材料'}
          summary={materialReady ? '所需材料已上传，请核对' : photoUploaded ? '证件照已上传，其他材料待补充' : `已上传 ${uploadedCodes.size} 项，所需材料待补充`}>
          <SummaryRows rows={materialRows(draft.materials, draft.property.hasProperty)} />
        </TimelineCluster>
      </div>
    </main>
    <footer className="timeline-actions"><button type="button" onClick={() => navigate('/enrollment')}>暂存退出</button><button type="button" onClick={() => navigate('/enrollment/review')}>预览报名信息</button></footer>
  </div>;
};

const Field = ({ label, required = false, source = '', children, hint = '' }) => (
  <label className="edit-field" data-required={required ? 'true' : 'false'}>
    <span className="edit-field__label">{label}{required && <em aria-hidden="true">*</em>}{source === 'department' && <SourceTag type={source} />}</span>
    <div className="edit-field__control">
      {children}
    </div>
    {hint && <small>{hint}</small>}
  </label>
);

Field.propTypes = {
  label: PropTypes.string.isRequired,
  required: PropTypes.bool,
  source: PropTypes.string,
  children: PropTypes.node.isRequired,
  hint: PropTypes.string,
};

const PickerControl = ({ options, value = '', onChange, id, label, popupClassName = 'student-edit-picker' }) => {
  const selectedIndex = options.findIndex((option) => Object.is(option.value, value));
  const pickerOptions = options.map((option, index) => ({ label: option.label, value: String(index) }));
  return (
    <Picker
      popupClassName={popupClassName}
      columns={[pickerOptions]}
      value={[String(Math.max(0, selectedIndex))]}
      onConfirm={(next) => onChange(options[Number(next[0])]?.value)}
    >
      {(items, actions) => (
        <button type="button" id={id} aria-label={label} className="edit-picker-control" onClick={actions.open}>
          <span>{selectedIndex < 0 ? '请选择' : items[0]?.label || options[selectedIndex].label}</span><DownOutline />
        </button>
      )}
    </Picker>
  );
};

PickerControl.propTypes = {
  options: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.node.isRequired, value: PropTypes.any })).isRequired,
  value: PropTypes.any,
  onChange: PropTypes.func.isRequired,
  id: PropTypes.string,
  label: PropTypes.string,
  popupClassName: PropTypes.string,
};

const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error || new Error('图片预览生成失败'));
  reader.readAsDataURL(file);
});

const ImageMaterial = ({
  title,
  itemCode,
  required = false,
  onChange,
  onUpload,
  onRemove,
  description = '',
}) => {
  const { files: savedFiles, error } = useMaterialFiles(itemCode);
  const [files, setFiles] = useState([]);
  useEffect(() => { setFiles(savedFiles); }, [savedFiles]);
  const upload = async (file) => {
    try {
      const material = await onUpload(file, itemCode);
      return { url: await readFileAsDataUrl(file), materialId: material.id };
    } catch (error) {
      showEnrollmentToast({ content: error.message || '图片上传失败，请重试' });
      throw error;
    }
  };
  return (
    <section className="material-upload-card">
      <div className="material-upload-card__head">
        <span><strong>{title}</strong>{required && <em>必传</em>}{files.length > 0 && <span className="material-count">已上传 {files.length} 张</span>}</span>
        {description && <small>{description}</small>}
      </div>
      <div className="material-upload-card__control">
        <ImageUploader
          value={files}
          onChange={(next) => {
            setFiles(next);
            onChange(next.length > 0);
          }}
          upload={upload}
          onDelete={async (item) => {
            if (item.materialId) await onRemove(item.materialId);
            return true;
          }}
          multiple
          maxCount={10}
          accept="image/*"
        >
          <div className="custom-upload-button"><CameraOutline /><span>{files.length ? '继续上传' : '上传图片'}</span></div>
        </ImageUploader>

        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  );
};

ImageMaterial.propTypes = {
  title: PropTypes.string.isRequired,
  itemCode: PropTypes.string.isRequired,
  required: PropTypes.bool,
  value: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  onUpload: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  description: PropTypes.string,
};

const guardianAsHead = (family) => ({
  householdHeadName: family.guardianName,
  householdHeadDocument: family.guardianDocument,
  householdHeadPhone: family.guardianPhone,
  householdHeadRelation: family.guardianRelation,
});

export const ClusterEditPage = () => {
  const navigate = useNavigate();
  const { cluster } = useParams();
  const flow = useEnrollmentStore((state) => state.flow);
  const selectedSchool = useEnrollmentStore((state) => state.selectedSchool);
  const draft = useEnrollmentStore((state) => state.draft);
  const originalDraft = useEnrollmentStore((state) => state.originalDraft);
  const savedAt = useEnrollmentStore((state) => state.savedAt);
  const updateCluster = useEnrollmentStore((state) => state.updateCluster);
  const serverApplicationId = useEnrollmentStore((state) => state.serverApplicationId);
  const serverVersion = useEnrollmentStore((state) => state.serverVersion);
  const syncServerApplication = useEnrollmentStore((state) => state.syncServerApplication);
  const initialData = draft[cluster] || draft.student;
  const [values, setValues] = useState(() => initialData.guardianIsHouseholdHead
    ? { ...initialData, ...guardianAsHead(initialData) }
    : { ...initialData });
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const serverMaterials = useEnrollmentStore((state) => state.serverMaterials);
  const departmentFields = initialData._departmentFields || [];
  const originalCluster = originalDraft[cluster] || originalDraft.student;
  const propertySwitched = cluster === 'property' && values.selectedPropertyId !== originalCluster.selectedPropertyId;
  const hasDepartmentModifications = !propertySwitched && departmentFields.some((field) => values[field] !== originalCluster[field]);
  const stage = getStage(flow.stageId);
  const school = selectedSchool;
  const parentsNoPropertyApplicable = Boolean(
    school?.formRules?.parentsNoPropertyRequiredWhenGrandparentProperty
    && /[祖外]/.test(String(draft.property.relation || ''))
  );
  const propertyRecords = values.records || [];
  const separateHead = useRef(values.guardianIsHouseholdHead ? {
    householdHeadName: '', householdHeadDocument: '', householdHeadPhone: '', householdHeadRelation: '',
  } : null);
  const paperEditor = ['student', 'family', 'property', 'materials'].includes(cluster);
  const editorTitle = { student: '学生信息', family: '家庭及户籍信息', property: '房产及居住信息', materials: '材料上传' }[cluster];
  const editorHeading = { student: '核对学生信息', family: '核对家庭与户籍', property: '核对房产与居住', materials: '上传报名材料' }[cluster];

  if (!school) {
    return <Navigate to="/enrollment/applications" replace />;
  }

  const setFields = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    updateCluster(cluster, patch);
  };

  const setField = (field, value) => {
    const patch = { [field]: value };
    if (cluster === 'family' && values.guardianIsHouseholdHead && field.startsWith('guardian')) {
      Object.assign(patch, guardianAsHead({ ...values, ...patch }));
    }
    setFields(patch);
  };

  const setGuardianAsHouseholdHead = (checked) => {
    if (checked === values.guardianIsHouseholdHead) return;
    if (checked) {
      const { householdHeadName, householdHeadDocument, householdHeadPhone, householdHeadRelation } = values;
      separateHead.current = { householdHeadName, householdHeadDocument, householdHeadPhone, householdHeadRelation };
    }
    setFields({
      guardianIsHouseholdHead: checked,
      ...(checked ? guardianAsHead(values) : separateHead.current),
    });
  };

  const selectProperty = (property) => {
    setFields({
      selectedPropertyId: property.id,
      ownerName: property.ownerName,
      ownerDocument: property.ownerDocument,
      relation: property.relation,
      certificateNumber: property.certificateNumber,
      address: property.address,
      usage: property.usage,
      area: property.area,
      modifiedReason: '',
    });
  };

  const setPropertyMode = (mode) => {
    if (mode === 'none') {
      setFields({ propertyMode: mode, hasProperty: false });
      return;
    }
    if (mode === 'family') {
      const property = propertyRecords.find((item) => item.id === values.selectedPropertyId)
        || (propertyRecords.length === 1 ? propertyRecords[0] : null);
      setFields({
        propertyMode: mode,
        hasProperty: true,
        ...(property ? {
          selectedPropertyId: property.id,
          ownerName: property.ownerName,
          ownerDocument: property.ownerDocument,
          relation: property.relation,
          certificateNumber: property.certificateNumber,
          address: property.address,
          usage: property.usage,
          area: property.area,
        } : {}),
      });
      return;
    }
    setFields({
      propertyMode: mode,
      hasProperty: true,
      selectedPropertyId: '',
      ownerName: '',
      ownerDocument: '',
      relation: '',
      certificateNumber: '',
      address: '',
      usage: '住宅',
      area: '',
    });
  };

  const uploadMaterial = async (file, itemCode) => {
    if (!serverApplicationId) throw new Error('报名草稿尚未创建');
    const uploaded = await fileCapability.upload(file);
    const material = await enrollmentService.addMaterial(serverApplicationId, {
      fileId: uploaded.id,
      itemCode,
      sort: 0,
    });
    useEnrollmentStore.getState().addServerMaterial(material);
    syncServerApplication({ id: serverApplicationId, version: material.version });
    return material;
  };

  const removeMaterial = async (materialId) => {
    const result = await enrollmentService.removeMaterial(serverApplicationId, materialId);
    useEnrollmentStore.getState().removeServerMaterial(materialId);
    syncServerApplication({ id: serverApplicationId, version: result.version });
  };

  const updatePhotoStatus = () => {
    const uploaded = useEnrollmentStore.getState().serverMaterials.some((item) => item.itemCode === 'student_photo');
    setField('photoName', uploaded ? '已上传' : '');
    updateCluster('materials', { studentPhoto: uploaded });
  };

  const uploadStudentPhoto = async (file) => {
    if (photoBusy) return;
    setPhotoBusy(true);
    try {
      await uploadMaterial(file, 'student_photo');
      updatePhotoStatus();
    } catch (error) {
      showEnrollmentToast({ content: error.message || '证件照上传失败，请重试' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const removeStudentPhoto = async () => {
    if (photoBusy) return;
    setPhotoBusy(true);
    try {
      for (const photo of serverMaterials.filter((item) => item.itemCode === 'student_photo')) await removeMaterial(photo.id);
    } catch (error) {
      showEnrollmentToast({ content: error.message || '证件照删除失败，请重试' });
    } finally {
      updatePhotoStatus();
      setPhotoBusy(false);
    }
  };

  const save = async () => {
    const patchValues = { ...values };
    delete patchValues.modifiedReason;
    delete patchValues._departmentFields;
    if (cluster === 'materials') {
      if (!values.socialEnabled) {
        ['socialPerson', 'socialDocument', 'socialRegion', 'socialStatus', 'socialFirstDate', 'socialMonths'].forEach((key) => delete patchValues[key]);
      }
      if (!values.businessEnabled) {
        ['businessOwnerRelation', 'businessCreditCode', 'businessName', 'businessOperator', 'businessType', 'businessAddress', 'businessEstablishedDate', 'businessStatus'].forEach((key) => delete patchValues[key]);
      }
      if (!parentsNoPropertyApplicable) patchValues.noPropertyEnabled = false;
      if (!parentsNoPropertyApplicable || !values.noPropertyEnabled) {
        ['noPropertyRegion', 'fatherNoPropertyResult', 'motherNoPropertyResult'].forEach((key) => delete patchValues[key]);
      }
    }
    if (hasDepartmentModifications && !values.modifiedReason?.trim()) {
      showEnrollmentToast({ content: '修改部门数据需填写修改原因' });
      return;
    }
    const reason = values.modifiedReason?.trim();
    const reasonTypes = {
      student: ['household'],
      family: ['household'],
      property: ['property'],
      materials: [
        ...(values.socialEnabled ? ['social_security'] : []),
        ...(values.businessEnabled ? ['business_license'] : []),
        ...(parentsNoPropertyApplicable && values.noPropertyEnabled ? ['parents_no_property'] : []),
      ],
    }[cluster] || [];
    const modificationReasons = reason
      ? Object.fromEntries(reasonTypes.map((type) => [type, reason]))
      : {};

    setSaving(true);
    try {
      const application = await enrollmentService.saveDraft(
        serverApplicationId,
        serverVersion,
        { [cluster]: patchValues },
        cluster === 'student'
          ? { studentName: values.name, studentIdNumber: values.documentNumber }
          : {},
        modificationReasons
      );
      updateCluster(cluster, values);
      syncServerApplication(application);
      showEnrollmentToast({ icon: 'success', content: '已保存' });
      navigate('/enrollment/overview');
    } catch (error) {
      showEnrollmentToast({ content: error.message || '保存失败，请重试' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`enrollment-page enrollment-page--with-actions edit-page edit-page--${cluster}${paperEditor ? ' edit-page--paper' : ''}`}>
      {paperEditor ? <>
        <header className="student-edit-nav"><button type="button" onClick={() => navigate('/enrollment/overview')}><LeftOutline />返回</button><strong>{editorTitle}</strong><span /></header>
        <p className="student-edit-context">{school.name} · {stage.shortName}</p>
        <section className="student-edit-heading"><h1>{editorHeading}</h1><p>{cluster === 'materials' ? '每项最多 10 张，单张不超过 10 MB' : '带 * 的项目为必填项'}</p></section>
      </> : <div className="edit-page__meta">
        <span>{draft.student.name.slice(0, 1)}*{draft.student.name.slice(-1)} <i>·</i> {school.name} <i>·</i> {stage.name}</span>
        <em><CheckCircleFill /> {savedAt ? `本次编辑 ${savedAt}` : '已加载报名信息'}</em>
      </div>}
      <main className="enrollment-content">
        {!paperEditor && <CompactNotice type="info">共享数据已自动带入，请核对并补充</CompactNotice>}

        {cluster === 'student' && (
          <StudentEditForm values={values} originalValues={originalCluster} departmentFields={departmentFields}
            stageId={flow.stageId} hasModifications={hasDepartmentModifications} onChange={setField}
            photos={serverMaterials.filter((item) => item.itemCode === 'student_photo')} photoBusy={photoBusy}
            onPhotoUpload={uploadStudentPhoto} onPhotoRemove={removeStudentPhoto}
            documentTypeControl={<PickerControl id="student-documentType" label="证件类型" popupClassName="student-edit-picker"
                options={[{ label: '居民身份证', value: '居民身份证' }, { label: '其他证件', value: '其他证件' }]}
                value={values.documentType}
                onChange={(value) => setField('documentType', value)}
              />} />
        )}

        {cluster === 'family' && (
          <FamilyEditForm values={values} originalValues={originalCluster} departmentFields={departmentFields}
            hasModifications={hasDepartmentModifications} onChange={setField} onHouseholdHeadChange={setGuardianAsHouseholdHead}
            guardianRelationControl={<PickerControl id="family-guardianRelation" label="监护人与学生关系" popupClassName="student-edit-picker" options={['父亲', '母亲', '其他法定监护人'].map((item) => ({ label: item, value: item }))} value={values.guardianRelation} onChange={(value) => setField('guardianRelation', value)} />}
            householdRelationControl={<PickerControl id="family-householdHeadRelation" label="户主与学生关系" popupClassName="student-edit-picker" options={['父亲', '母亲', '祖父母', '其他'].map((item) => ({ label: item, value: item }))} value={values.householdHeadRelation} onChange={(value) => setField('householdHeadRelation', value)} />} />
        )}

        {cluster === 'property' && (
          <PropertyEditForm values={values} originalValues={originalCluster} departmentFields={departmentFields}
            hasModifications={hasDepartmentModifications} records={propertyRecords} onChange={setField} onModeChange={setPropertyMode} onSelect={selectProperty}
            relationControl={<PickerControl id="property-relation" label="产权人与学生关系" popupClassName="student-edit-picker" options={['父亲', '母亲', '祖父', '祖母', '外祖父', '外祖母', '其他'].map((item) => ({ label: item, value: item }))} value={values.relation} onChange={(value) => setField('relation', value)} />}
            usageControl={<PickerControl id="property-usage" label="房产用途" popupClassName="student-edit-picker" options={[{ label: '住宅', value: '住宅' }, { label: '其他', value: '其他' }]} value={values.usage} onChange={(value) => setField('usage', value)} />} />
        )}

        {cluster === 'materials' && (
          <div className="material-list">
            <ImageMaterial title="户口簿" itemCode="household_book" required value={values.householdBook} onChange={(value) => setField('householdBook', value)} onUpload={uploadMaterial} onRemove={removeMaterial} description="户主页、学生页及监护人页" />
            {draft.property.hasProperty !== false && <ImageMaterial title="房产证明" itemCode="property_certificate" required value={values.propertyProof} onChange={(value) => setField('propertyProof', value)} onUpload={uploadMaterial} onRemove={removeMaterial} description="不动产权证或其他合法住房证明" />}
            <ImageMaterial title="监护人身份证" itemCode="guardian_id" required value={values.guardianId} onChange={(value) => setField('guardianId', value)} onUpload={uploadMaterial} onRemove={removeMaterial} />
            {flow.stageId === 'middle' && <ImageMaterial title="学籍证明" itemCode="student_registration" required value={values.studentRegistrationProof} onChange={(value) => setField('studentRegistrationProof', value)} onUpload={uploadMaterial} onRemove={removeMaterial} />}
            <section className="conditional-materials">
              <h3><FileOutline /> 条件性材料</h3>
              <p>仅在外来人员无房无户籍，或使用祖辈房产且学校要求时补充。</p>
              <div className="conditional-group">
                <Checkbox checked={values.socialEnabled} onChange={(value) => setField('socialEnabled', value)}>需要补充社保信息</Checkbox>
                {values.socialEnabled && (
                  <div className="conditional-group__fields">
                    <Field label="参保人" required><PickerControl options={['父亲', '母亲', '其他法定监护人'].map((item) => ({ label: item, value: item }))} value={values.socialPerson} onChange={(value) => setField('socialPerson', value)} /></Field>
                    <Field label="参保人证件号码" required source={departmentFields.includes('socialDocument') ? 'department' : 'manual'}><Input value={values.socialDocument} onChange={(value) => setField('socialDocument', value)} /></Field>
                    <Field label="参保地区" required source={departmentFields.includes('socialRegion') ? 'department' : 'manual'}><Input value={values.socialRegion} onChange={(value) => setField('socialRegion', value)} /></Field>
                    <Field label="参保状态" required source={departmentFields.includes('socialStatus') ? 'department' : 'manual'}><Input value={values.socialStatus} onChange={(value) => setField('socialStatus', value)} /></Field>
                    <Field label="首次参保时间" required source={departmentFields.includes('socialFirstDate') ? 'department' : 'manual'}><Input value={values.socialFirstDate} onChange={(value) => setField('socialFirstDate', value)} placeholder="YYYY-MM" /></Field>
                    <Field label="连续缴纳月数" required source={departmentFields.includes('socialMonths') ? 'department' : 'manual'}><Input type="number" value={values.socialMonths} onChange={(value) => setField('socialMonths', value)} /></Field>
                    <ImageMaterial title="社保证明图片" itemCode="social_security_proof" value={values.socialSecurity} onChange={(value) => setField('socialSecurity', value)} onUpload={uploadMaterial} onRemove={removeMaterial} />
                  </div>
                )}
              </div>
              <div className="conditional-group">
                <Checkbox checked={values.businessEnabled} onChange={(value) => setField('businessEnabled', value)}>需要补充营业执照信息</Checkbox>
                {values.businessEnabled && (
                  <div className="conditional-group__fields">
                    <Field label="经营主体与学生关系" required><PickerControl options={['父亲', '母亲', '其他法定监护人'].map((item) => ({ label: item, value: item }))} value={values.businessOwnerRelation} onChange={(value) => setField('businessOwnerRelation', value)} /></Field>
                    <Field label="统一社会信用代码" required source={departmentFields.includes('businessCreditCode') ? 'department' : 'manual'}><Input value={values.businessCreditCode} onChange={(value) => setField('businessCreditCode', value)} /></Field>
                    <Field label="市场主体名称" required source={departmentFields.includes('businessName') ? 'department' : 'manual'}><Input value={values.businessName} onChange={(value) => setField('businessName', value)} /></Field>
                    <Field label="经营者或法定代表人" required source={departmentFields.includes('businessOperator') ? 'department' : 'manual'}><Input value={values.businessOperator} onChange={(value) => setField('businessOperator', value)} /></Field>
                    <Field label="主体类型" required source={departmentFields.includes('businessType') ? 'department' : 'manual'}><Input value={values.businessType} onChange={(value) => setField('businessType', value)} /></Field>
                    <Field label="注册地址" required source={departmentFields.includes('businessAddress') ? 'department' : 'manual'}><TextArea autoSize={{ minRows: 2, maxRows: 4 }} value={values.businessAddress} onChange={(value) => setField('businessAddress', value)} /></Field>
                    <Field label="成立日期" required source={departmentFields.includes('businessEstablishedDate') ? 'department' : 'manual'}><Input value={values.businessEstablishedDate} onChange={(value) => setField('businessEstablishedDate', value)} placeholder="YYYY-MM-DD" /></Field>
                    <Field label="登记状态" required source={departmentFields.includes('businessStatus') ? 'department' : 'manual'}><Input value={values.businessStatus} onChange={(value) => setField('businessStatus', value)} /></Field>
                    <ImageMaterial title="营业执照图片" itemCode="business_license" value={values.businessLicense} onChange={(value) => setField('businessLicense', value)} onUpload={uploadMaterial} onRemove={removeMaterial} />
                  </div>
                )}
              </div>
              {parentsNoPropertyApplicable && <div className="conditional-group">
                <Checkbox checked={values.noPropertyEnabled} onChange={(value) => setField('noPropertyEnabled', value)}>使用祖辈房产并需父辈无房证明</Checkbox>
                {values.noPropertyEnabled && (
                  <div className="conditional-group__fields">
                    <Field label="核验区域" required source={departmentFields.includes('noPropertyRegion') ? 'department' : 'manual'}><Input value={values.noPropertyRegion} onChange={(value) => setField('noPropertyRegion', value)} /></Field>
                    <Field label="父亲名下房产核验结果" required source={departmentFields.includes('fatherNoPropertyResult') ? 'department' : 'manual'}><PickerControl options={['无房', '有房', '未查到结果'].map((item) => ({ label: item, value: item }))} value={values.fatherNoPropertyResult} onChange={(value) => setField('fatherNoPropertyResult', value)} /></Field>
                    <Field label="母亲名下房产核验结果" required source={departmentFields.includes('motherNoPropertyResult') ? 'department' : 'manual'}><PickerControl options={['无房', '有房', '未查到结果'].map((item) => ({ label: item, value: item }))} value={values.motherNoPropertyResult} onChange={(value) => setField('motherNoPropertyResult', value)} /></Field>
                    <ImageMaterial title="父辈无房证明图片" itemCode="parents_no_property_proof" value={values.parentNoProperty} onChange={(value) => setField('parentNoProperty', value)} onUpload={uploadMaterial} onRemove={removeMaterial} description="父母双方分别提供，特殊情况可上传说明材料" />
                  </div>
                )}
              </div>}
            </section>
            {hasDepartmentModifications && (
            <Field label="修改原因" required hint="修改了共享信息，请说明原因。">
              <Input value={values.modifiedReason} onChange={(value) => setField('modifiedReason', value)} placeholder="例如：部门数据与实际情况不一致" />
            </Field>
            )}
            <Field label="补充说明（选填）"><TextArea autoSize={{ minRows: 3, maxRows: 6 }} value={values.note} onChange={(value) => setField('note', value)} placeholder="如有特殊情况可在此说明" /></Field>
          </div>
        )}
      </main>
      <FixedActionBar>
        <div className="save-action">
          {!paperEditor && <span><CheckCircleFill /> 已自动保存 {savedAt}</span>}
          <Button color="primary" size="large" loading={saving} disabled={cluster === 'student' && photoBusy} onClick={save}>保存并返回</Button>
        </div>
      </FixedActionBar>
    </div>
  );
};

const ReviewSection = ({ name, title, expanded, onToggle, children }) => (
  <section id={`review-${name}`} className={`review-section${expanded ? ' review-section--expanded' : ''}`}>
    <h2 className="review-section__head">
      <button type="button" onClick={onToggle} aria-expanded={expanded} aria-label={expanded ? `收起${title}` : `展开${title}`}>
        {title}{expanded ? <UpOutline /> : <DownOutline />}
      </button>
    </h2>
    {expanded && <div className="review-section__card">{children}</div>}
  </section>
);

ReviewSection.propTypes = {
  name: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  expanded: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

const maskDocument = (value = '') => value.length > 8
  ? `${value.slice(0, 4)}${'*'.repeat(Math.max(4, value.length - 8))}${value.slice(-4)}`
  : value;

const maskPhone = (value = '') => value.length >= 7
  ? `${value.slice(0, 3)}****${value.slice(-4)}`
  : value;

export const ReviewSubmitPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const readOnly = searchParams.get('readonly') === '1';
  const flow = useEnrollmentStore((state) => state.flow);
  const selectedSchool = useEnrollmentStore((state) => state.selectedSchool);
  const draft = useEnrollmentStore((state) => state.draft);
  const submitApplication = useEnrollmentStore((state) => state.submitApplication);
  const serverApplicationId = useEnrollmentStore((state) => state.serverApplicationId);
  const serverVersion = useEnrollmentStore((state) => state.serverVersion);
  const syncServerApplication = useEnrollmentStore((state) => state.syncServerApplication);
  const year = useEnrollmentStore((state) => state.seasonYear);
  const [declared, setDeclared] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const selected = readOnly ? searchParams.get('section') : null;
  const [expanded, setExpanded] = useState(() => {
    const sections = ['student', 'family', 'property', 'materials'];
    return Object.fromEntries(sections.map((key) => [key, !sections.includes(selected) || selected === key]));
  });
  useEffect(() => {
    if (!selected) return;
    const frame = requestAnimationFrame(() => document.getElementById(`review-${selected}`)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [selected]);
  const stage = getStage(flow.stageId);
  const category = getCategory(flow.categoryId);
  const school = selectedSchool;
  const toggle = (key) => setExpanded((value) => ({ ...value, [key]: !value[key] }));
  const uploadedMaterialNames = [
    ['householdBook', '户口簿'],
    ['propertyProof', '房产证明'],
    ['guardianId', '监护人身份证'],
    ['studentPhoto', '学生证件照'],
    ['studentRegistrationProof', '学籍证明'],
    ['socialSecurity', '社保证明'],
    ['businessLicense', '营业执照'],
    ['parentNoProperty', '父辈无房证明'],
  ].filter(([key]) => draft.materials[key]).map(([, label]) => label);

  if (!school) {
    return <Navigate to="/enrollment/applications" replace />;
  }

  const submit = async () => {
    if (!declared) {
      showEnrollmentToast({ content: '请先勾选真实性声明' });
      return;
    }
    const confirmed = await confirmEnrollment({
      title: '确认提交报名？',
      content: <>提交后不能自行撤回。<br />请确认报名信息真实、完整。</>,
      confirmText: '确认提交',
    });
    if (!confirmed) return;
    setSubmitting(true);
    try {
      const serverApplication = await enrollmentService.submitApplication(serverApplicationId, serverVersion);
      syncServerApplication(serverApplication);
      submitApplication(serverApplication);
      navigate('/enrollment/success', { replace: true });
    } catch (error) {
      showEnrollmentToast({ content: error.message || '提交失败，请核对报名信息' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="enrollment-page review-page edit-page--paper">
      <header className="student-edit-nav"><button type="button" onClick={() => readOnly ? navigate(-1) : navigate('/enrollment/overview')}><LeftOutline />返回</button><strong>{readOnly ? '报名信息' : '报名信息预览'}</strong><span /></header>
      <p className="student-edit-context">{school.name} · {stage.shortName}</p>
      <section className="student-edit-heading"><h1>{readOnly ? '报名资料' : '提交前核对'}</h1><p>{year} · {category.name}</p></section>
      <main className="enrollment-content">

        <div className="review-sections">
          <ReviewSection name="student" title="学生信息" expanded={expanded.student} onToggle={() => toggle('student')}>
            <div className="review-photo"><span>学生证件照</span><StudentPhoto /></div>
            <SummaryRows rows={studentRows(draft.student).map((row) => row.label === '证件号码' ? { ...row, value: maskDocument(row.value) } : row)} />
            {draft.student.modifiedReason && (
              <div className="data-compare">
                <strong>当前居住地址 <SourceTag type="modified" /></strong>
                <p><span>本次申报值</span>{draft.student.residenceAddress}</p>
                <small>修改原因：{draft.student.modifiedReason}</small>
              </div>
            )}
          </ReviewSection>

          <ReviewSection name="family" title="家庭及户籍信息" expanded={expanded.family} onToggle={() => toggle('family')}>
            {!draft.family.guardianIsHouseholdHead && <div className="review-person-group">
              <h3><UserCircleOutline /> 户主{draft.family.householdHeadRelation && `（${draft.family.householdHeadRelation}）`}</h3>
              <SummaryRows rows={[
                { label: '姓名', value: draft.family.householdHeadName },
                { label: '证件号码', value: maskDocument(draft.family.householdHeadDocument) },
                { label: '联系电话', value: maskPhone(draft.family.householdHeadPhone) },
                { label: '与学生关系', value: draft.family.householdHeadRelation },
              ]} />
            </div>}
            <div className="review-person-group review-person-group--guardian">
              <h3><UserCircleOutline /> 监护人{draft.family.guardianIsHouseholdHead && '兼户主'}{draft.family.guardianRelation && `（${draft.family.guardianRelation}）`}</h3>
              <SummaryRows rows={[
                { label: '姓名', value: draft.family.guardianName },
                { label: '证件号码', value: maskDocument(draft.family.guardianDocument) },
                { label: '联系电话', value: maskPhone(draft.family.guardianPhone) },
                { label: '与学生关系', value: draft.family.guardianRelation },
                { label: '户籍地址', value: draft.family.householdAddress },
              ]} />
            </div>
            {draft.family.modifiedReason && <p className="modified-note"><SourceTag type="modified" /> 修改原因：{draft.family.modifiedReason}</p>}
          </ReviewSection>

          <ReviewSection name="property" title="房产及居住信息" expanded={expanded.property} onToggle={() => toggle('property')}>
            <SummaryRows rows={propertyRows(draft.property).map((row) => row.label === '权利人证件号码' ? { ...row, value: maskDocument(row.value) } : row)} />
            {draft.property.modifiedReason && <p className="modified-note"><SourceTag type="modified" /> 修改原因：{draft.property.modifiedReason}</p>}
          </ReviewSection>

          <ReviewSection name="materials" title="材料上传" expanded={expanded.materials} onToggle={() => toggle('materials')}>
            <SummaryRows rows={materialRows(draft.materials, draft.property.hasProperty)} />
            {uploadedMaterialNames.length > 0 && (
              <p className="review-uploaded-note">已上传：{uploadedMaterialNames.join('、')}</p>
            )}
            {draft.materials.modifiedReason && <p className="modified-note"><SourceTag type="modified" /> 修改原因：{draft.materials.modifiedReason}</p>}
          </ReviewSection>
        </div>

        {!readOnly && (
          <section className="truth-declaration">
            <h3><ContentOutline /> 真实性声明</h3>
            <Checkbox checked={declared} onChange={setDeclared}>
              本人确认以上报名信息及材料真实、准确、完整，并同意学校按招生政策进行审核。
            </Checkbox>
            <p><ExclamationCircleOutline /> 初审通过不代表最终录取，录取结果以统一发布信息为准。</p>
          </section>
        )}

        {!readOnly && (
          <div className="review-submit-action">
            <Button block color="primary" size="large" loading={submitting} disabled={!declared} onClick={submit}>确认提交报名</Button>
          </div>
        )}
      </main>
    </div>
  );
};

export const SubmitSuccessPage = () => {
  const navigate = useNavigate();
  const application = useEnrollmentStore((state) => state.application);
  return (
    <div className="enrollment-page success-page edit-page--paper">
      <header className="student-edit-nav"><button type="button" onClick={() => navigate('/enrollment')}><LeftOutline />首页</button><strong>报名结果</strong><span /></header>
      <main className="enrollment-content">
        <div className="success-mark" aria-hidden="true"><CheckCircleFill /></div>
        <h1>报名已提交</h1>
        <p>可在“我的报名”查看审核进度。</p>
        {application ? (
          <>
            <div className="success-receipt">
              <h2>报名回执</h2>
              <SummaryRows rows={[
                { label: '报名编号', value: application.applicationNumber || application.id },
                { label: '学生', value: application.studentName },
                { label: '学校', value: application.schoolName },
                { label: '当前状态', value: application.status },
              ]} />
            </div>
          </>
        ) : <div className="success-receipt success-receipt--empty"><h2>查看报名回执</h2><p>请前往“我的报名”查看具体记录与审核状态。</p></div>}
        <section className="success-reminder"><h2>审核提醒</h2><p>如学校要求补充材料，请按提示及时完善。<br />初审通过不代表最终录取，结果以统一发布为准。</p></section>
        <div className="success-actions">
          <Button block color="primary" size="large" onClick={() => navigate(application ? `/enrollment/applications/${application.id}` : '/enrollment/applications')}>{application ? '查看报名详情' : '查看我的报名'}</Button>
          <Button block fill="none" onClick={() => navigate('/enrollment')}>返回招生报名首页</Button>
        </div>
      </main>
    </div>
  );
};
