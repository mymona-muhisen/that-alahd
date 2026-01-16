import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  analyzeAllClauses,
  saveContractToBackend,
  signContract,
  updateContractStatus,
  updateContract
  
} from "../api/apiRequests";
import { createInvoice } from "../api/apiRequests";
export default function ContractEditor({
  template = null,
}) {
  const [form, setForm] = useState({
    title: "",
    category: "",
    firstParticipent: "",
    secondParticipent: "",
    startDate: "",
    duration: "",
    cost: "",
    currency: "",
    createdAt: null,
    lastUpdated: null,
    amount: 10.0,
  });
  const navigate = useNavigate();
  const [clauses, setClauses] = useState([]);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [clausesAnalysis, setClausesAnalysis] = useState({});

  function dateToYYYYMMDD(d = new Date()) {
    return d.toLocaleDateString("en-CA");
  }

  useEffect(() => {
    const currentDate = dateToYYYYMMDD();

    if (!template) {
      setForm({
        title: "",
        category: "",
        firstParticipent: "",
        secondParticipent: "",
        startDate: "",
        duration: "",
        cost: "",
        currency: "",
        createdAt: currentDate,
        lastUpdated: currentDate,
      });
      setClauses([]);
      return;
    }

    const p = template.prefill ?? template;

    setForm({
      ...p,
      createdAt: p.createdAt || currentDate,
      lastUpdated: currentDate,
    });

    setClauses(p.clauses || []);
  }, [template]);

  function updateField(key, value) {
    const currentDate = dateToYYYYMMDD(new Date());

    setForm((prev) => ({
      ...prev,
      [key]: value,
      lastUpdated: currentDate,
    }));
    setErrors((prev) => {
      const errs = { ...prev };
      delete errs[key];
      return errs;
    });
    setGeneralError(null);
  }

  function addClause() {
    const currentDate = dateToYYYYMMDD(new Date());

    setClauses([...clauses, { clause_text: "", analysis: null }]);
    setForm((prev) => ({
      ...prev,
      lastUpdated: currentDate,
    }));
  }

  function updateClause(key, value) {
    const newClauses = clauses.map((clause, i) =>
      i === key ? { ...clause, clause_text: value } : clause
    );

    updateClauses(newClauses);

    setErrors((err) => {
      const copy = { ...err };
      delete copy[`clauses_${key}`];
      delete copy.clauses;
      return copy;
    });
  }

  function updateClauses(newClauses) {
    const currentDate = dateToYYYYMMDD(new Date());

    setClauses(newClauses);
    setForm((prev) => ({
      ...prev,
      lastUpdated: currentDate,
    }));
  }

  function removeClause(index) {
    const newClauses = clauses.filter((_, i) => i !== index);

    updateClauses(newClauses);

    setErrors((err) => {
      const copy = { ...err };
      delete copy[`clauses_${index}`];
      delete copy.clauses;
      return copy;
    });
  }

  function validateForm() {
    const newErrors = {};
    let hasErrors = false;
    const title = form.title || "";
    if (!title.trim()) {
      newErrors.title = "يجب إدخال عنوان العقد.";
      hasErrors = true;
    }

    if (!form.category) {
      newErrors.category = "يجب اختيار فئة العقد.";
      hasErrors = true;
    }

    const firstParticipent = form.firstParticipent || "";
    const secondParticipent = form.secondParticipent || "";

    if (!firstParticipent.trim()) {
      newErrors.firstParticipent = "يجب إدخال اسم طالب الخدمة.";
      hasErrors = true;
    }

    if (!secondParticipent.trim()) {
      newErrors.secondParticipent = "يجب إدخال اسم الطرف الثاني.";
      hasErrors = true;
    }

    if (!form.startDate) {
      newErrors.startDate = "يجب اختيار تاريخ البدء.";
      hasErrors = true;
    }

    const duration = form.duration || "";
    if (!duration.toString().trim()) {
      newErrors.duration = "يجب إدخال مدة العقد.";
      hasErrors = true;
    } else {
      const durationNum = Number(duration);
      if (isNaN(durationNum) || durationNum < 1) {
        newErrors.duration = "مدة العقد يجب أن تكون شهراً على الأقل.";
        hasErrors = true;
      }
    }

    const cost = form.cost || "";
    if (!cost.toString().trim()) {
      newErrors.cost = "يجب إدخال قيمة العقد.";
      hasErrors = true;
    } else {
      const costNum = Number(cost);
      if (isNaN(costNum) || costNum <= 0) {
        newErrors.cost = "قيمة العقد يجب أن تكون موجبة.";
        hasErrors = true;
      }
    }

    if (!form.currency) {
      newErrors.currency = "يجب اختيار العملة.";
      hasErrors = true;
    }

    const hasClauses = clauses && clauses.length > 0;

    if (!hasClauses) {
      newErrors.clauses = "يجب إضافة بند واحد على الأقل.";
      hasErrors = true;
    } else {
      clauses.forEach((clause, term) => {
        const clauseText = (clause?.clause_text || "").toString().trim();
        if (!clauseText) {
          newErrors[`clauses_${term}`] = `البند رقم ${
            term + 1
          } لا يمكن أن يكون فارغاً.`;
          hasErrors = true;
        } else if (clauseText.length < 10) {
          newErrors[`clauses_${term}`] = `البند رقم ${
            term + 1
          } قصير جداً، يجب أن لا يقل عن 10 أحرف.`;
          hasErrors = true;
        }
      });
    }
    setErrors(newErrors);

    if (hasErrors) {
      const errorMessage =
        Object.keys(newErrors).length === 0
          ? "توجد أخطاء في النموذج."
          : `توجد ${Object.keys(newErrors).length} أخطاء في النموذج.`;

      setGeneralError(errorMessage);
    } else {
      setGeneralError(null);
    }

    return !hasErrors;
  }

async function handleAnalyzeAllClauses() {
  try {
    const result = await analyzeAllClauses(clauses);

    if (!result.success || !result.data) {
      throw new Error("فشل تحليل البنود");
    }

    setClausesAnalysis(result.data);
    setShowAnalysis(true);

    return result.data;
  } catch (error) {
    console.error(error);
    return null;
  }
}


async function handleSign() {
  if (!validateForm()) return;

  try {
    const newAnalysis = await handleAnalyzeAllClauses();

    setClausesAnalysis(newAnalysis);
    setShowAnalysis(true);

    const mediumHigh = Object.values(newAnalysis || {}).filter(
      (a) => a && (a.risk_level === "medium" || a.risk_level === "high")
    );

    if (mediumHigh.length > 0) {
      const ok = confirm(
        `يوجد ${mediumHigh.length} بند(بنود) متوسطة/عالية الخطورة. هل تريد المتابعة والتوقيع؟`
      );
      if (!ok) return;
    }

    const contractData = contractPayload();
    const saveResult = await saveContractToBackend(contractData, "draft");

    if (!saveResult.success || !saveResult.data?.id) {
      alert("فشل حفظ العقد: " + (saveResult.error?.message || "لا يوجد معرف"));
      return;
    }

    const savedContract = saveResult.data;
    setForm((prev) => ({ ...prev, id: savedContract.id }));

    const signatureResponse = await signContract(savedContract.id);

    if (!signatureResponse.success) {
      alert(
        "تم حفظ العقد، ولكن هناك مشكلة في التوقيع. يمكنك التوقيع لاحقاً.\n" +
          (signatureResponse.error?.message || "")
      );
      navigate(`/contracts/${savedContract.id}`);
      return;
    }

    const successMessage =
      signatureResponse.data?.message ||
      signatureResponse.data?.detail ||
      "تم توقيع العقد بنجاح!";

    await updateContractStatus(savedContract.id, "signed");

    const invoiceResponse = await createInvoice(
      savedContract.id,
      form.amount || 10.0
    );

    if (!invoiceResponse.success) {
      console.error("فشل إنشاء الفاتورة من الخادم:", invoiceResponse.error);
      alert(
        "تم توقيع العقد لكن فشل إنشاء الفاتورة. يرجى المحاولة لاحقاً أو التواصل مع الدعم."
      );
      navigate(`/contracts/${savedContract.id}`, {
        state: { invoiceCreationFailed: true },
      });
      return;
    }

    const invoiceData = {
  ...invoiceResponse.data,
  id: invoiceResponse.data.invoice_id, 
};


    alert(`${successMessage}\n\nسيتم توجيهك إلى صفحة الدفع الآن.`);

    navigate("/checkout", {
      state: {
        contract: {
          id: savedContract.id,
          title: form.title,
          value: form.amount || 10.0,
          amount: form.amount || 10.0,
          currency: form.currency || "USD",
          firstParty: form.firstParticipent,
          secondParty: form.secondParticipent,
          clausesCount: clauses.length,
          isSigned: true,
          isPaid: false,
          signatureData: signatureResponse.data,
          signatureDate: new Date().toISOString(),
        },
        invoice: invoiceData, 
      },
    });
  } catch (err) {
    console.error("خطأ عام في handleSign:", err);

    let errorMessage = "حدث خطأ أثناء محاولة التوقيع.";

    if (err.response?.data) {
      const data = err.response.data;
      if (data.detail) errorMessage = data.detail;
      else if (data.error) errorMessage = data.error;
      else if (data.message) errorMessage = data.message;
      else if (typeof data === "string") errorMessage = data;
    } else if (err.message) {
      errorMessage = err.message;
    }

    alert(` ${errorMessage}`);
  }
}
  function contractPayload() {
    const cleanForm = {
      title: form.title || "",
      category: form.category || "",
      firstParticipent: form.firstParticipent || "",
      secondParticipent: form.secondParticipent || "",
      startDate: form.startDate || "",
      duration: form.duration || "",
      cost: form.cost || "",
      currency: form.currency || "",
      createdAt: form.createdAt || "",
      lastUpdated: form.lastUpdated || "",
    };

    const cleanClauses = clauses.map((clause) => ({
      clause_text: clause.clause_text || "",
    }));

    return {
      title: cleanForm.title,
      contract_type: cleanForm.category || "other",
      first_party_name: cleanForm.firstParticipent,
      second_party_name: cleanForm.secondParticipent,
      clauses: cleanClauses,
      currency: cleanForm.currency || "usd",
    amount: form.amount ?? 10.0,
      duration_months: Number(cleanForm.duration) || 1,
      start_date: cleanForm.startDate || null,
    };
  }

  async function handleSaveToBackend() {
  if (!validateForm()) return;

  try {
    const contractData = contractPayload();
    let response;

    if (form.id) {
      response = await updateContract(form.id, contractData);
    } else {
      response = await saveContractToBackend(contractData, "draft");
    }

    if (!response.success) {
      alert(response.error?.message || "فشل حفظ العقد");
      return;
    }

    const savedId =
      response.data?.contract?.id ||
      response.data?.id;

    if (savedId && !form.id) {
      setForm((prev) => ({ ...prev, id: savedId }));
    }

    alert(
      response.data?.message ||
      "تم حفظ العقد بنجاح"
    );
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    alert("خطأ أثناء حفظ العقد");
  }
}



  return (
    <div className="contract-form">
      <div className="contract-form-items">
        <form>
          {generalError && (
            <div className="general-error">
              <i className="fas fa-exclamation-circle"></i> {generalError}
            </div>
          )}

          <div className="form-row form-row-two">
            <div className="form-field">
              <label htmlFor="title">عنوان العقد *</label>
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="مثال: عقد عمل"
              />
              {errors.title && (
                <div className="field-error">{errors.title}</div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="category">فئة العقد *</label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
              >
                <option value="">— اختر الفئة —</option>
                <option value="employment">عقد عمل</option>
                <option value="rental">عقد إيجار</option>
                <option value="sale">عقد بيع</option>
                <option value="other">عقد آخر</option>
              </select>
              {errors.category && (
                <div className="field-error">{errors.category}</div>
              )}
            </div>
          </div>

          <div className="form-row form-row-two">
            <div className="form-field">
              <label htmlFor="firstParticipent">
                الطرف الأول (طالب الخدمة) *
              </label>
              <input
                id="firstParticipent"
                type="text"
                value={form.firstParticipent}
                onChange={(e) =>
                  updateField("firstParticipent", e.target.value)
                }
                placeholder="اسم الطرف الأول"
              />
              {errors.firstParticipent && (
                <div className="field-error">{errors.firstParticipent}</div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="secondParticipent">
                الطرف الثاني (مقدّم الخدمة) *
              </label>
              <input
                id="secondParticipent"
                type="text"
                value={form.secondParticipent}
                onChange={(e) =>
                  updateField("secondParticipent", e.target.value)
                }
                placeholder="اسم الطرف الثاني"
              />
              {errors.secondParticipent && (
                <div className="field-error">{errors.secondParticipent}</div>
              )}
            </div>
          </div>

          <div className="form-row form-row-three">
            <div className="form-field">
              <label htmlFor="startDate">تاريخ البدء *</label>
              <input
                id="startDate"
                type="date"
                min={dateToYYYYMMDD(new Date())}
                value={form.startDate}
                onChange={(e) => updateField("startDate", e.target.value)}
              />
              {errors.startDate && (
                <div className="field-error">{errors.startDate}</div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="duration">مدة العقد -بالأشهر- *</label>
              <input
                id="duration"
                type="number"
                min="1"
                placeholder="مثال: 6 أشهر"
                value={form.duration}
                onChange={(e) => updateField("duration", e.target.value)}
              />
              {errors.duration && (
                <div className="field-error">{errors.duration}</div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="cost">قيمة العقد *</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  id="cost"
                  type="number"
                  placeholder="المبلغ"
                  value={form.cost}
                  onChange={(e) => updateField("cost", e.target.value)}
                />
                <select
                  value={form.currency}
                  onChange={(e) => updateField("currency", e.target.value)}
                >
                  <option value="">اختر عملة</option>
                  <option value="SYP">SYP</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
              {errors.cost && <div className="field-error">{errors.cost}</div>}
              {errors.currency && (
                <div className="field-error">{errors.currency}</div>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-field full-width">
              <label>بنود العقد *</label>

              {clauses.length === 0 && (
                <div className="clauses">
                  لا توجد بنود بعد — أضف بندًا جديدًا.
                </div>
              )}

              {clauses.map((clause, i) => (
                <div className="clause-container" key={i}>
                  <div className="clauses-field">
                    <div className="clauses-numbers">{i + 1}</div>
                    <input
                      type="text"
                      value={clause.clause_text}
                      onChange={(e) => updateClause(i, e.target.value)}
                      className="clauses-input"
                      placeholder={`البند رقم ${i + 1}`}
                    />
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => removeClause(i)}
                    >
                      ✕
                    </button>
                  </div>
                  {showAnalysis && clausesAnalysis[i] && clausesAnalysis[i].risk_level!="low" && (
                    <div
                      className={`analysis-alert risk-${clausesAnalysis[i].risk_level}`}
                    >
                      <div className="alert-content">
                        <span className="alert-icon">
                          {clausesAnalysis[i].risk_level === "high" && (
                            <i
                              className="fa-solid fa-triangle-exclamation"
                              style={{ color: "red" }}
                            ></i>
                          )}
                          {clausesAnalysis[i].risk_level === "medium" && (
                            <i
                              className="fa-solid fa-triangle-exclamation"
                              style={{ color: "orange" }}
                            ></i>
                          )}
                          {clausesAnalysis[i].risk_level === "low" && (
                            <i
                              className="fa-solid fa-circle-check"
                              style={{ color: "green" }}
                            ></i>
                          )}
                        </span>
                        <div className="alert-text">
                          <strong>
                            {clausesAnalysis[i].risk_level === "high" &&
                              "تحذير عالي"}
                            {clausesAnalysis[i].risk_level === "medium" &&
                              "تنبيه متوسط"}
                            {clausesAnalysis[i].risk_level === "low" && "آمن"}
                          </strong>
                          {clausesAnalysis[i].warning_message && (
                            <span> - {clausesAnalysis[i].warning_message}</span>
                          )}
                          {clausesAnalysis[i].similarity_score > 0 && (
                            <span className="similarity-score">
                              (تشابه:{" "}
                              {Math.round(
                                clausesAnalysis[i].similarity_score * 100
                              )}
                              %)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {errors.clauses && (
                <div className="field-error">{errors.clauses}</div>
              )}
              {clauses.map((_, i) =>
                errors[`clauses_${i}`] ? (
                  <div key={`err-${i}`} className="field-error">
                    {errors[`clauses_${i}`]}
                  </div>
                ) : null
              )}

              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={addClause}
                >
                  + إضافة بند جديد
                </button>
              </div>
            </div>
          </div>

          <div className="contract-buttons">
            <div >
              <button
                type="button"
                className="btn btn--lg btn--secondary"
                onClick={handleSaveToBackend}
              >
                حفظ العقد على الخادم
              </button>
            </div>
            <div className="contract-sign-buttons">
              <button
                type="button"
                className="btn btn--secondary btn--lg"
                onClick={handleSign}
              >
                توقيع
              </button>
            </div>
          </div>

          <div className="form-info">
            <div>
              تاريخ الإنشاء: <span>{form.createdAt}</span>
            </div>
            <div>
              آخر تعديل: <span>{form.lastUpdated}</span>
            </div>
            <div>
              عدد البنود: <span>{clauses.length}</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}