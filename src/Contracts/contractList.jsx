import React, { useState } from "react";
import { createContractData } from "../Contracts/createContractData";
import ProjectCard from "../components/projectCard";
import { TemplatesData } from "../Templates/templatesData";
import ModalController from "../Modals/modalController";
import { getDangerousClausesExamples } from "../api/apiRequests"; 

export default function ContractList() {
  const [modalState, setModalState] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showExamplesModal, setShowExamplesModal] = useState(false);
  const [dangerousExamples, setDangerousExamples] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [loadingExamples, setLoadingExamples] = useState(false);

  const loadDangerousExamples = async () => {
    setLoadingExamples(true);
    try {
      const result = await getDangerousClausesExamples();
      if (result.success) {
        setDangerousExamples(result.data || []);
        setShowExamplesModal(true);
      }
    } catch (error) {
      console.error("خطأ في تحميل الأمثلة:", error);
    } finally {
      setLoadingExamples(false);
    }
  };

  function handleCardClick(item) {
    if (item.id === "template") {
      setModalState("templates_list");
      return;
    } else if (item.id === "new") {
      setModalState("new");
      return;
    } else if (item.id === "dangerous-examples") {
      loadDangerousExamples(); // معالجة النوع الجديد
      return;
    }
  }

  return (
    <>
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
            badge={item.id === "dangerous-examples" ? {
              text: "جديد",
              type: "warning"
            } : null}
          />
        ))}
      </div>

      {showExamplesModal && (
        <div className="modal-overlay" onClick={() => setShowExamplesModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <i className="fas fa-exclamation-triangle" style={{ color: "var(--color-danger)", marginLeft: "8px" }}></i>
                أمثلة البنود الخطرة في العقود
              </h3>
              <button 
                className="modal-close" 
                onClick={() => setShowExamplesModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="modal-body">
              <div className="alert alert-warning">
                <i className="fas fa-info-circle"></i>
                هذه أمثلة للبنود التي قد تكون خطرة أو غير متوازنة. راجعها قبل صياغة عقودك لتجنب المخاطر.
              </div>

              <div className="dangerous-examples-grid">
                {dangerousExamples.map((example, index) => (
                  <div 
                    key={index} 
                    className="example-card"
                    style={{
                      borderLeft: `4px solid ${
                        example.risk_level === 'high' ? 'var(--color-danger)' : 
                        example.risk_level === 'medium' ? 'var(--color-warning)' : 'var(--color-success)'
                      }`
                    }}
                  >
                    <div className="example-header">
                      <span className={`risk-badge risk-${example.risk_level}`}>
                        {example.risk_level === 'high' ? 'خطير' : 
                         example.risk_level === 'medium' ? 'متوسط' : 'منخفض'}
                      </span>
                      <h4>{example.type}</h4>
                    </div>
                    
                    <div className="example-content">
                      <p className="clause-text">"{example.clause}"</p>
                      
                      <div className="example-tips">
                        <i className="fas fa-lightbulb"></i>
                        <span>
                          {example.risk_level === 'high' ? 
                            "تجنب هذا النوع من الصياغة - يعطي صلاحيات غير متوازنة" :
                           example.risk_level === 'medium' ?
                            "يمكن استخدامه مع تعديلات وشروط واضحة" :
                            "آمن نسبياً ولكن يمكن تحسينه"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="modal-actions" style={{ marginTop: "20px" }}>
                <button 
                  className="btn btn--secondary btn--lg"
                  onClick={() => {
                    setShowExamplesModal(false);
                    setModalState("new");
                  }}
                >
                  <i className="fas fa-file-contract"></i>
                  البدء في إنشاء عقد جديد
                </button>
                
                <button 
                  className="btn btn--secondary btn--lg"
                  onClick={() => setShowExamplesModal(false)}
                >
                  <i className="fas fa-check"></i>
                  فهمت، شكراً
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ModalController
        modalState={modalState}
        setModalState={setModalState}
        selectedTemplate={selectedTemplate}
        setSelectedTemplate={setSelectedTemplate}
        templates={TemplatesData}
      />
    </>
  );
}