import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContractForm } from "./contractForm";
import { ContractFormFields } from "./contractFormFields";
import { ClausesManager } from "./clausesManager";
import {
  analyzeAllClauses,
  saveContractToBackend,
} from "../api/apiRequests";

export default function ContractEditorSimplified({ template = null }) {
  const navigate = useNavigate();
  
  const {
    form,
    errors,
    setErrors,
    updateField,
    validateForm,
    } = useContractForm(template);
  
  const [clauses, setClauses] = useState([]);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [clausesAnalysis, setClausesAnalysis] = useState({});
  const [generalError, setGeneralError] = useState(null);

  useEffect(() => {
    if (template) {
      setClauses(template.clauses || []);
    }
  }, [template]);

  const addClause = () => {
    setClauses([...clauses, { clause_text: "" }]);
  };

  const updateClause = (index, value) => {
    const newClauses = [...clauses];
    newClauses[index] = { ...newClauses[index], clause_text: value };
    setClauses(newClauses);
  };

  const removeClause = (index) => {
    setClauses(clauses.filter((_, i) => i !== index));
  };

  const validateFullForm = () => {
    const formValid = validateForm();
    
    const clauseErrors = {};
    let hasClauseErrors = false;
    
    if (clauses.length === 0) {
      clauseErrors.clauses = "يجب إضافة بند واحد على الأقل.";
      hasClauseErrors = true;
    } else {
      clauses.forEach((clause, index) => {
        const text = clause.clause_text?.trim() || "";
        if (!text) {
          clauseErrors[`clauses_${index}`] = `البند رقم ${index + 1} لا يمكن أن يكون فارغاً.`;
          hasClauseErrors = true;
        } else if (text.length < 10) {
          clauseErrors[`clauses_${index}`] = `البند رقم ${index + 1} قصير جداً (يجب ألا يقل عن 10 أحرف).`;
          hasClauseErrors = true;
        }
      });
    }
    
    setErrors(prev => ({ ...prev, ...clauseErrors }));
    
    return formValid && !hasClauseErrors;
  };

  const handleAnalyzeAllClauses = async () => {
    try {
      const newAnalysis = await analyzeAllClauses(clauses);
      setClausesAnalysis(newAnalysis);
      setShowAnalysis(true);
      return newAnalysis;
    } catch (error) {
      setGeneralError(`فشل في تحليل البنود: ${error.message}`);
      throw error;
    }
  };

  const handleSaveToBackend = async () => {
    if (!validateFullForm()) {
      setGeneralError("توجد أخطاء في النموذج. يرجى تصحيحها أولاً.");
      return;
    }
    
    try {
      const contractData = {
        title: form.title,
        contract_type: form.category,
        first_party_name: form.firstParticipent,
        second_party_name: form.secondParticipent,
        clauses: clauses.map(c => ({ clause_text: c.clause_text })),
        currency: form.currency,
        amount: form.amount || 10.0,
        duration_months: Number(form.duration) || 1,
        start_date: form.startDate
      };
      
      const result = await saveContractToBackend(contractData, "draft");
      
      if (result?.success && result.data?.id) {
        setGeneralError(" تم حفظ العقد بنجاح!");
      } else {
        setGeneralError(" فشل في حفظ العقد");
      }
    } catch (error) {
      setGeneralError(` خطأ: ${error.message}`);
    }
  };

  const handleSign = async () => {
    if (!validateFullForm()) return;
    
    try {
      const analysis = await handleAnalyzeAllClauses();
      
      const riskyClauses = Object.values(analysis || {}).filter(
        a => a && (a.risk_level === "medium" || a.risk_level === "high")
      );
      
      if (riskyClauses.length > 0) {
        const proceed = confirm(`يوجد ${riskyClauses.length} بند(بنود) متوسطة/عالية الخطورة. هل تريد المتابعة؟`);
        if (!proceed) return;
      }
      
      const contractData = {
        title: form.title,
        contract_type: form.category,
        first_party_name: form.firstParticipent,
        second_party_name: form.secondParticipent,
        clauses: clauses.map(c => ({ clause_text: c.clause_text })),
        currency: form.currency,
        amount: form.amount || 10.0,
        duration_months: Number(form.duration) || 1,
        start_date: form.startDate
      };
      
      const saveResult = await saveContractToBackend(contractData, "draft");
      
      if (!saveResult.success) {
        setGeneralError(" فشل في حفظ العقد");
        return;
      }
      
      alert(" تم توقيع العقد بنجاح!");
      navigate(`/contracts/${saveResult.data.id}`);
      
    } catch (error) {
      setGeneralError(` خطأ أثناء التوقيع: ${error.message}`);
    }
  };

  return (
    <div className="contract-form">
      <div className="contract-form-items">
        <form>
          {generalError && (
            <div className={`general-error ${generalError.includes('✅') ? 'success' : ''}`}>
              <i className="fas fa-exclamation-circle"></i> {generalError}
            </div>
          )}
          
          <ContractFormFields 
            form={form} 
            errors={errors} 
            onFieldChange={updateField} 
          />
          
          <div className="form-row">
            <ClausesManager
              clauses={clauses}
              onAddClause={addClause}
              onUpdateClause={updateClause}
              onRemoveClause={removeClause}
              errors={errors}
              showAnalysis={showAnalysis}
              clausesAnalysis={clausesAnalysis}
            />
          </div>
          
          <div className="contract-buttons">
            <button
              type="button"
              className="btn btn--lg btn--secondary"
              onClick={handleSaveToBackend}
            >
              حفظ العقد
            </button>
            
            <button
              type="button"
              className="btn btn--lg btn--primary"
              onClick={handleAnalyzeAllClauses}
            >
              تحليل البنود
            </button>
            
            <button
              type="button"
              className="btn btn--lg btn--success"
              onClick={handleSign}
            >
              توقيع العقد
            </button>
          </div>
          
          <div className="form-info">
            <div>تاريخ الإنشاء: <span>{form.createdAt}</span></div>
            <div>آخر تعديل: <span>{form.lastUpdated}</span></div>
            <div>عدد البنود: <span>{clauses.length}</span></div>
          </div>
        </form>
      </div>
    </div>
  );
}