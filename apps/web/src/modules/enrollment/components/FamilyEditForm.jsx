import PropTypes from 'prop-types';

export const FamilyEditForm = ({ values, originalValues, departmentFields, hasModifications, onChange, onHouseholdHeadChange, guardianRelationControl, householdRelationControl }) => {
  const field = (name, label, control, required = true) => {
    const source = departmentFields.includes(name) ? (values[name] === originalValues[name] ? '共享数据' : '已修改') : '';
    return <div className="student-edit-field">
      <div className="student-edit-field__label">
        <label htmlFor={`family-${name}`}>{label}{required && <em aria-hidden="true">*</em>}</label>
        {source && <span className={`student-edit-source${source === '已修改' ? ' student-edit-source--modified' : ''}`}>{source}</span>}
      </div>
      {control}
    </div>;
  };
  const input = (name, label, type = 'text') => field(name, label,
    <input id={`family-${name}`} type={type} aria-required="true" value={values[name] || ''} onChange={(event) => onChange(name, event.target.value)} />);
  return <div className="family-edit-form">
    <section className="family-edit-section" aria-labelledby="family-guardian-heading">
      <h2 id="family-guardian-heading">监护人信息</h2>
      <div className="family-edit-choice" role="group" aria-labelledby="family-household-choice">
        <span id="family-household-choice">监护人是否为户主</span>
        <div>{[{ label: '是', value: true }, { label: '否', value: false }].map((option) => <button key={option.label} type="button" aria-pressed={values.guardianIsHouseholdHead === option.value} onClick={() => onHouseholdHeadChange(option.value)}>{option.label}</button>)}</div>
        {values.guardianIsHouseholdHead && <small>已同步监护人信息，修改监护人信息时会同步更新。</small>}
      </div>
      {input('guardianName', values.guardianIsHouseholdHead ? '户主姓名（监护人）' : '监护人姓名')}
      {input('guardianDocument', '监护人证件号码')}
      {input('guardianPhone', '监护人联系电话', 'tel')}
      {field('guardianRelation', '监护人与学生关系', guardianRelationControl)}
    </section>
    <section className="family-edit-section" aria-labelledby="family-household-heading">
      <h2 id="family-household-heading">户籍信息</h2>
      {!values.guardianIsHouseholdHead && <>
        {input('householdHeadName', '户主姓名')}
        {input('householdHeadDocument', '户主证件号码')}
        {input('householdHeadPhone', '户主联系电话', 'tel')}
        {field('householdHeadRelation', '户主与学生关系', householdRelationControl)}
      </>}
      {field('householdAddress', '户籍地址', <textarea id="family-householdAddress" aria-required="true" rows={2} value={values.householdAddress || ''} onChange={(event) => onChange('householdAddress', event.target.value)} />)}
    </section>
    {hasModifications && <div className="student-edit-reason">
      <p>修改了共享信息，请说明原因。</p>
      {field('modifiedReason', '修改原因', <textarea id="family-modifiedReason" aria-required="true" rows={2} value={values.modifiedReason || ''} onChange={(event) => onChange('modifiedReason', event.target.value)} placeholder="请说明与共享信息不一致的原因" />)}
    </div>}
  </div>;
};

FamilyEditForm.propTypes = {
  values: PropTypes.object.isRequired, originalValues: PropTypes.object.isRequired,
  departmentFields: PropTypes.arrayOf(PropTypes.string).isRequired,
  hasModifications: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired,
  onHouseholdHeadChange: PropTypes.func.isRequired,
  guardianRelationControl: PropTypes.node.isRequired, householdRelationControl: PropTypes.node.isRequired,
};
