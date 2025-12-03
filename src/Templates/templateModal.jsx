import ProjectCard from "../components/projectCard";
import ContractEditor from "../Contracts/contractEditor";

export default function TemplatesModal({
  open,
  onClose,
  templates = [],
  mode = "list", // 'list' , 'new' , 'edit'
  selectedTemplate = null,
  onSelectTemplate,
  onCloseToList,
}) {
  if (!open) return null;

  const isList = mode === "list";
  const isNew = mode === "new";
  const isEdit = mode === "edit";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {isList && "اختر قالبًا"}
            {isNew && "بدء من الصفر"}
            {isEdit && `تحرير العقد — ${selectedTemplate?.title || ""}`}
          </h2>
          <div>
            {isEdit && (
              <button
                className="modal-back"
                onClick={() => {
                  onCloseToList();
                }}
                title="العودة إلى القائمة"
              >
                <i className="fa-solid fa-arrow-left" />
              </button>
            )}

            <button className="modal-close" onClick={onClose}>
              ×
            </button>
          </div>
        </div>

        <div className="modal-body">
          {isList && (
            <div className="templates-grid">
              {templates.map((t) => (
                <div key={t.id} className="template-card">
                  <ProjectCard
                    iconClass={t.iconClass}
                    title={t.title}
                    desc={t.prefill?.title || t.title}
                    onClick={() => onSelectTemplate(t)}
                  >
                    {t.prefill?.clauses?.length > 0 ? (
                      <p className="template-preview">
                        {(() => {
                          const firstClause =
                            t.prefill.clauses[0]?.clause_text || "";
                          // أخذ أول 8-9 كلمات من البند الأول
                          const words = firstClause.split(" ").slice(0, 9);
                          return (
                            words.join(" ") + (words.length === 9 ? "..." : "")
                          );
                        })()}
                      </p>
                    ) : (
                      <p className="muted">لمحة عن القالب...</p>
                    )}

                    <div className="template-button">
                      <button
                        className="btn btn--secondary btn--sm"
                        onClick={() => {
                          onSelectTemplate(t);
                        }}
                      >
                        استخدم القالب
                      </button>
                    </div>
                  </ProjectCard>
                </div>
              ))}
            </div>
          )}

          {(isNew || isEdit) && (
            <div>
              <ContractEditor
                template={isEdit ? selectedTemplate : null}
                onSaveDraft={(draft) => {
                  console.log("draft saved", draft);
                }}
                onSign={(data) => {
                  console.log("sign", data);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
