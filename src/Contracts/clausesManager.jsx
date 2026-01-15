
export const ClausesManager = ({ 
  clauses, 
  onAddClause, 
  onUpdateClause, 
  onRemoveClause, 
  errors,
  showAnalysis,
  clausesAnalysis 
}) => {
  const handleClauseChange = (index, value) => {
    onUpdateClause(index, value);
  };

  const handleRemoveClause = (index) => {
    onRemoveClause(index);
  };

  return (
    <div className="form-field full-width">
      <label>بنود العقد *</label>

      {clauses.length === 0 && (
        <div className="clauses">
          لا توجد بنود بعد — أضف بندًا جديدًا.
        </div>
      )}

      {clauses.map((clause, index) => (
        <div className="clause-container" key={index}>
          <ClauseItem
            index={index}
            clause={clause}
            onChange={handleClauseChange}
            onRemove={handleRemoveClause}
          />
          
          {showAnalysis && clausesAnalysis[index] && (
            <ClauseAnalysis analysis={clausesAnalysis[index]} />
          )}
        </div>
      ))}

      {errors.clauses && (
        <div className="field-error">{errors.clauses}</div>
      )}
      {clauses.map((_, index) =>
        errors[`clauses_${index}`] ? (
          <div key={`err-${index}`} className="field-error">
            {errors[`clauses_${index}`]}
          </div>
        ) : null
      )}

      <div style={{ marginTop: 8 }}>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onAddClause}
        >
          + إضافة بند جديد
        </button>
      </div>
    </div>
  );
};