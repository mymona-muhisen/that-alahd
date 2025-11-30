import ProjectCard from "../components/projectCard";
import ContractEditor from "../Contracts/contractEditor";

export default function TemplatesModal({
  open,
  onClose,
  templates = [],
  mode = "list", // 'list' , 'new' , 'edit'
  selectedTemplate = null,
  onSelectTemplate,
  onCloseToList, // to set list mode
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
                    desc={
                      /*t.prefill ?*/ t.prefill.title /*|| t.title : t.title*/
                    }
                    onClick={() => onSelectTemplate(t)}
                  >
                    {t.prefill.term ? (
                      <p className="template-preview">
                        {t.prefill.term
                          .split("\n")
                          .slice(0, 2)
                          .map((line, index) => (
                            <span key={index}>
                              {line}
                              <br />
                            </span>
                          ))}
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
