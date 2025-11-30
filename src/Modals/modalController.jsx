import TemplatesModal from "../Templates/templateModal";
import DraftsModal from "../Modals/draftsModal";

export default function ModalController({
  modalState,
  setModalState,
  selectedTemplate,
  setSelectedTemplate,
  templates,
}) {
  return (
    <>
      <TemplatesModal
        open={
          modalState === "templates_list" ||
          modalState === "new" ||
          modalState === "edit"
        }
        mode={
          modalState === "templates_list"
            ? "list"
            : modalState === "new"
            ? "new"
            : "edit"
        }
        selectedTemplate={selectedTemplate}
        templates={templates}
        onClose={() => setModalState(null)}
        onSelectTemplate={(t) => {
          setSelectedTemplate(t);
          setModalState("edit");
        }}
        onCloseToList={() => setModalState("templates_list")}
      />

      <DraftsModal
        open={modalState === "drafts"}
        onClose={() => setModalState(null)}
        onOpenDraft={(d) => {
          setSelectedTemplate(d);
          setModalState("edit");
        }}
      />
    </>
  );
}
