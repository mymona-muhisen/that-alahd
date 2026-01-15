export default function ContractDetailsModal({ open, contract, onClose }) {
  if (!open || !contract) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content view-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{contract.title || "تفاصيل العقد"}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body modal-details">
          <div className="modal-detail-row">
            <span>رقم العقد</span>
            <strong>{contract.id}</strong>
          </div>

          <div className="modal-detail-row">
            <span>القيمة</span>
            <strong>
              {contract.value || contract.contract_value || 0}{" "}
              {contract.currency || "SYP"}
            </strong>
          </div>

          {contract.created_at && (
            <div className="modal-detail-row">
              <span>تاريخ الإنشاء</span>
              <strong>
                {new Date(contract.created_at).toLocaleDateString("ar-SA")}
              </strong>
            </div>
          )}

          <div className="modal-detail-row">
            <span>الحالة</span>
            <strong className="signed">موقّع</strong>
          </div>

          <div className="modal-detail-row">
            <span>الطرف الأول</span>
            <strong>{contract.firstParty}</strong>
          </div>
          <div className="modal-detail-row">
            <span>الطرف الثاني</span>
            <strong>{contract.secondParty}</strong>
          </div>

          {contract.clauses && contract.clauses.length > 0 && (
            <div className="contract-content">
              <h4>بنود العقد</h4>
              <ol>
                {contract.clauses.map((clause, i) => (
                  <li key={i}>{clause.clause_text}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
