import React, { useState } from "react";
import { createContractData } from "../Contracts/createContractData";
import ProjectCard from "../components/projectCard";
import { TemplatesData } from "../Templates/templatesData";
import ModalController from "../Modals/modalController";

export default function ContractList() {
  // templates_list , new , edit , drafts , null
  const [modalState, setModalState] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  function handleCardClick(item) {
    if (item.id === "template") {
      setModalState("templates_list");
      return;
    } else if (item.id === "new") {
      setModalState("new");
      return;
    }
  }

  function handleOpenDrafts() {
    setModalState("drafts");
  }

  function handleOpenDraft(draft) {
    setSelectedTemplate(draft);
    setModalState("edit");
  }

  return (
    <>
      <div style={{ padding: 16 }}>
        <button
          className="btn draft-btn btn--sm"
          onClick={handleOpenDrafts}
          title=" المسودات "
        >
          <i className="fa-solid fa-inbox"></i>
        </button>
      </div>

      <div className="contract-list">
        {createContractData.map((item) => (
          <ProjectCard
            key={item.id}
            className={`contract-${item.id}`}
            iconClass={item.iconClass}
            title={item.title}
            desc={item.desc}
            text={item.text}
            onClick={() => handleCardClick(item)}
          />
        ))}
      </div>

      <ModalController
        modalState={modalState}
        setModalState={setModalState}
        selectedTemplate={selectedTemplate}
        setSelectedTemplate={setSelectedTemplate}
        templates={TemplatesData}
        onOpenDraft={(d) => handleOpenDraft(d)}
      />
    </>
  );
}
