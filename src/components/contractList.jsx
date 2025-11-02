import React, { useState } from "react";
import { ContractsData } from "./ContractsData";
import ProjectCard from "./projectCard";
import TemplatesModal from "./templateModal";
import { TemplatesData } from "./templatesData";  // ✅ استيراد من ملف منفصل

export default function ContractList() {
  const [modalOpen, setModalOpen] = useState(false);

  function handleCardClick(item) {
    if (item.id === "template") {
      setModalOpen(true);
      return;
    }

    // لو أردت لاحقًا فتح محرر من "البدء من الصفر" يمكنك هنا فعل ذلك
    if (item.id === "new") {
      // افتح محرر (حالياً نفتح نفس المودال كمثال أو يمكن فتح مودال آخر)
      setModalOpen(true);
      return;
    }
  }

  return (
    <>
      <div className="contract-list">
        {ContractsData.map((item) => (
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

      <div>
        <TemplatesModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        templates={TemplatesData}
      />
      </div>
      
    </>
  );
}
