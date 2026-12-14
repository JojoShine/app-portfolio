import PropTypes from 'prop-types';

export const PropertyEditForm = ({ values, originalValues, departmentFields, hasModifications, records, onChange, onModeChange, onSelect, relationControl, usageControl }) => {
  const mode = values.hasProperty === false ? 'none' : values.propertyMode || 'family';
  const manualProperty = mode === 'special' || (mode === 'family' && records.length === 0);
  const instructions = {
    family: records.length ? '请选择用于本次报名的房产，并核对产权信息。' : '未匹配到房产记录，请按不动产权证填写房产信息。',
    special: '自建房、拆迁安置房等特殊房产无法自动匹配，请手动填写产权人和房产信息。',
    none: '请填写当前居住地址，所需材料以学校要求为准。',
  };
  const field = (name, label, control) => {
    const source = departmentFields.includes(name) ? (values[name] === originalValues[name] ? '共享数据' : '已修改') : '';
    return <div className="student-edit-field">
      <div className="student-edit-field__label">
        <label htmlFor={`property-${name}`}>{label}<em aria-hidden="true">*</em></label>
        {source && <span className={`student-edit-source${source === '已修改' ? ' student-edit-source--modified' : ''}`}>{source}</span>}
      </div>
      {control}
    </div>;
  };
  const input = (name, label, type = 'text') => field(name, label,
    <input id={`property-${name}`} type={type} step={type === 'number' ? 'any' : undefined} aria-required="true" value={values[name] ?? ''} onChange={(event) => onChange(name, event.target.value)} />);
  const address = (name, label) => field(name, label,
    <textarea id={`property-${name}`} aria-required="true" rows={2} value={values[name] || ''} onChange={(event) => onChange(name, event.target.value)} />);
  return <div className="property-edit-form">
    <section className="property-edit-basis" aria-labelledby="property-basis-heading">
      <h2 id="property-basis-heading">报名依据</h2>
      <div className="property-edit-modes" role="group" aria-labelledby="property-basis-heading">
        {[{ value: 'family', label: '家庭房产' }, { value: 'special', label: '特殊房产' }, { value: 'none', label: '家庭无房产' }].map((item) =>
          <button key={item.value} type="button" aria-pressed={mode === item.value} onClick={() => mode !== item.value && onModeChange(item.value)}>{item.label}</button>)}
      </div>
      <p>{instructions[mode]}</p>
    </section>
    {mode === 'family' && records.length > 0 && <section className="property-edit-section" aria-labelledby="property-choice-heading">
      <div className="property-edit-section__heading"><h2 id="property-choice-heading">选择报名房产</h2><span>共 {records.length} 套</span></div>
      <div className="property-edit-records" role="group" aria-labelledby="property-choice-heading">
        {records.map((record) => <button key={record.id} type="button" className="property-edit-record" aria-pressed={values.selectedPropertyId === record.id} onClick={() => onSelect(record)}>
          <span className="property-edit-record__heading"><strong>{record.address || '房产地址待补充'}</strong><span>{values.selectedPropertyId === record.id ? '已选择' : '选择'}</span></span>
          <span className="property-edit-record__details">
            <span>产权证号<strong>{record.certificateNumber || '未获取'}</strong></span>
            <span>房产用途<strong>{record.usage || '未获取'}</strong></span>
            <span>建筑面积<strong>{record.area != null && record.area !== '' ? `${record.area} ㎡` : '未获取'}</strong></span>
          </span>
        </button>)}
      </div>
    </section>}
    {mode !== 'none' && <section className="property-edit-section" aria-labelledby="property-owner-heading">
      <h2 id="property-owner-heading">产权人信息</h2>
      {input('ownerName', '产权人姓名')}
      {input('ownerDocument', '产权人身份证号')}
      {field('relation', '产权人与学生关系', relationControl)}
    </section>}
    {manualProperty && <section className="property-edit-section" aria-labelledby="property-detail-heading">
      <h2 id="property-detail-heading">房产信息</h2>
      {input('certificateNumber', '产权证号')}
      {address('address', '房产地址')}
      {field('usage', '房产用途', usageControl)}
      {input('area', '建筑面积（㎡）', 'number')}
    </section>}
    {mode === 'none' && <section className="property-edit-section" aria-labelledby="property-residence-heading">
      <h2 id="property-residence-heading">居住信息</h2>
      {address('residenceAddress', '当前居住地址')}
    </section>}
    {hasModifications && <div className="student-edit-reason"><p>修改了共享信息，请说明原因。</p>
      {field('modifiedReason', '修改原因', <textarea id="property-modifiedReason" aria-required="true" rows={2} value={values.modifiedReason || ''} onChange={(event) => onChange('modifiedReason', event.target.value)} placeholder="请说明与共享信息不一致的原因" />)}
    </div>}
  </div>;
};

PropertyEditForm.propTypes = {
  values: PropTypes.object.isRequired, originalValues: PropTypes.object.isRequired,
  departmentFields: PropTypes.arrayOf(PropTypes.string).isRequired, hasModifications: PropTypes.bool.isRequired,
  records: PropTypes.arrayOf(PropTypes.object).isRequired, onChange: PropTypes.func.isRequired,
  onModeChange: PropTypes.func.isRequired, onSelect: PropTypes.func.isRequired,
  relationControl: PropTypes.node.isRequired, usageControl: PropTypes.node.isRequired,
};
