import React, { useEffect, useState } from "react";

export default function DraftsModal({ open, onClose, onOpenDraft }) {
  const [drafts, setDrafts] = useState([]);

  useEffect(() => {
    if (!open) return;
    const key = "contract_drafts_v1";
        
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      setDrafts(list);
    
  }, [open]);

  function removeDraft(id) {
    const key = "contract_drafts_v1";
    const newDrafts = drafts.filter((d) => d.id !== id);
    localStorage.setItem(key, JSON.stringify(newDrafts));
    setDrafts(newDrafts);
  }

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>المسودات</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div>
          {drafts.length === 0 && <p>لا توجد مسودات.</p>}
          {drafts.map((d) => (
            <div className="draft-items" key={d.id}>
              <div>
                <strong>{d.title || "بدون عنوان"}</strong>
                <div className="draft-date" >{new Date(d.savedAt || d.lastUpdated || d.createdAt).toLocaleString()}</div>
              </div>

              <div style={{ display: "flex", gap: 13 }}>
                <button className="draft-button" onClick={() => { if (onOpenDraft) onOpenDraft(d); }} style={{ padding: "6px 10px" }}>فتح</button>
                <button className="draft-button" onClick={() => removeDraft(d.id)} style={{ padding: "6px 10px" }}>حذف</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
