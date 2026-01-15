export default function InvoiceDetailsModal({ open, invoice, onClose }) {
  if (!open || !invoice) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content invoice-modal" onClick={(e) => e.stopPropagation()}>
        
        <div className="modal-header">
          <h2>فاتورة #{invoice.id}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body modal-details">
          <div className="modal-detail-row">
            <span>الحالة</span>
            <strong className={invoice.status}>
              {invoice.status === "pending" ? "قيد الانتظار" : "مدفوعة"}
            </strong>
          </div>

          <div className="modal-detail-row">
            <span>رقم العقد</span>
            <strong>{invoice.contract_id}</strong>
          </div>

          <div className="modal-detail-row">
            <span>المبلغ</span>
            <strong>{invoice.amount} USD</strong>
          </div>

          <div className="modal-detail-row">
            <span>تاريخ الإنشاء</span>
            <strong>
              {new Date(invoice.created_at).toLocaleDateString("ar-SA")}
            </strong>
          </div>

          {invoice.description && (
            <div className="modal-description">
              <h4>الوصف</h4>
              <p>{invoice.description}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
