import { useEffect, useState } from "react";
import axiosClient from "../components/axiosClient";
import { useNavigate } from "react-router-dom";

export default function ContractEditor({
  template = null,
  onSaveDraft = null,
}) {
  // ---- (form state) -----=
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
  });
  const navigate = useNavigate();
  const [clauses, setClauses] = useState([]);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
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

  // ----- إدارة البنود ---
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

  async function analyzeAllClauses() {
    try {
      const analysisClauses = clauses.map(async (clause, index) => {
        if (!clause.clause_text || !clause.clause_text.trim()) {
          return { index, analysis: null };
        }

        try {
          const response = await axiosClient.post("/api/analyze-clause/", {
            clause_text: clause.clause_text,
          });

          if (response.data && response.data.success) {
            return { index, analysis: response.data };
          }
        } catch (error) {
          console.error(` تحليل البند ${index} فشل:`, error);
        }
        return { index, analysis: null };
      });

      const results = await Promise.all(analysisClauses);

      setClauses((prev) =>
        prev.map((clause, index) => ({
          ...clause,
          analysis: results[index]?.analysis || null,
        }))
      );

      console.log(" تم تحليل البنود وتحديث البنود");
      setShowAnalysis(true);

      return results;
    } catch (error) {
      console.error(" تحليل البنود فشل:", error);
      return [];
    }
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

  // التوقيع
  async function handleSign() {
    if (!validateForm()) {
      return;
    }

    try {
      // تحليل البنود أولًا
      await analyzeAllClauses();

      // عدّ البنود المتوسطة/العالية
      const mediumHigh = clauses.filter(
        (c) =>
          c.analysis?.risk_level === "medium" ||
          c.analysis?.risk_level === "high"
      );

      if (mediumHigh.length > 0) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const ok = confirm(
          `⚠️ يوجد ${mediumHigh.length} بند(بنود) متوسطة/عالية الخطورة. هل تريد المتابعة والتوقيع؟`
        );
        if (!ok) return;
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      navigate("/checkout", {
        state: {
          contract: {
            id: null,
            title: form.title,
            value: form.cost,
            currency: form.currency,
            clausesCount: clauses.length,
            firstParty: form.firstParticipent,
            secondParty: form.secondParticipent,
            fullContractData: contractPayload(),
          },
        },
      });
    } catch (err) {
      console.error("مشكلة في التوقيع :", err);
    }
  }

  function contractPayload() {
    return {
      title: form.title,
      contract_type: form.category,
      first_party_name: form.firstParticipent,
      second_party_name: form.secondParticipent,
      clauses: clauses.map((clause) => ({ ...clause })),
      currency: form.currency || "SYP",
      contract_value: Number(form.cost) || 0,
    };
  }

  // حفظ العقد على السيرفر
  async function saveContractToBackend() {
    if (!validateForm()) {
      return;
    }

    try {
      const results = await analyzeAllClauses();
      // طباعة البنود عالية و متوسطة الخطر
      const dangerousResults = results.filter(
        (r) =>
          r.analysis &&
          (r.analysis.risk_level === "high" ||
            r.analysis.risk_level === "medium")
      );
      // ثانيتين حتى ياخد فكرة عن التحذيرات
      if (dangerousResults.length > 0) {
        await new Promise((res) => setTimeout(res, 2000));
        const ok = confirm(
          `⚠️ يوجد ${dangerousResults.length} بند (متوسط/عالي المخاطر). هل تريد المتابعة؟`
        );
        if (!ok) return;
      }
      // 4. احفظ
      const payload = contractPayload();
      const response = await axiosClient.post("/api/create/", payload);
      alert("تم الحفظ بنجاح!");
      console.log("تم إنشاء العقد بنجاح:", response.data);
    } catch (error) {
      console.error("فشل الحفظ:", error);
      const message = error.response?.data || "فشل في حفظ العقد على الخادم.";
      setGeneralError(message);
    }
  }

  // ----- المسودة --------
  function createDraftObject() {
    const currentDate = dateToYYYYMMDD(new Date()); // ⏰ تاريخ اليوم الحقيقي

    return {
      id: Date.now().toString(),
      ...form,
      clauses: clauses.map((c) => ({ ...c })), // المصفوفة الموحدة محفوظة هنا
      lastUpdated: currentDate, // ⏰ تحديث تاريخ التعديل
      savedAt: currentDate, // ⏰ تاريخ الحفظ الحقيقي
      signed: false,
    };
  }

  function saveToLocalDrafts(draft) {
    try {
      const key = "contract_drafts_v1";
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      arr.unshift(draft);
      localStorage.setItem(key, JSON.stringify(arr));
      return true;
    } catch (err) {
      console.warn("saveToLocalDrafts failed", err);
      return false;
    }
  }

  function handleSaveDraft() {
    if (!validateForm()) {
      alert("لا يمكنك حفظ المسودة قبل تصحيح الأخطاء.");
      return;
    }
    const draft = createDraftObject();
    const ok = saveToLocalDrafts(draft);
    if (ok) {
      onSaveDraft?.(draft);
      alert("تم حفظ المسودة.");
    } else {
      alert("فشل في حفظ المسودة.");
    }
  }

  // ------------------  الواجهة ------
  return (
    <div className="contract-form">
      <div className="contract-form-items">
        <form>
          {generalError && <div className="general-error"><i className="fas fa-exclamation-circle"></i> {generalError}</div>}

          {/* عنوان + فئة */}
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

          {/* الأطراف */}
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

          {/* التاريخ والمدة والقيمة */}
          <div className="form-row form-row-three">
            <div className="form-field">
              <label htmlFor="startDate">تاريخ البدء *</label>
              <input
                id="startDate"
                type="date"
                min={dateToYYYYMMDD(new Date())} // ⏰ اليوم الحقيقي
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

                  {showAnalysis &&
                    clause.analysis?.is_analyzed &&
                    (clause.analysis?.risk_level === "medium" ||
                      clause.analysis?.risk_level === "high") && (
                      <div
                        className={`analysis-alert risk-${clause.analysis?.risk_level}`}
                      >
                        <div className="alert-content">
                          <span className="alert-icon">
                            {clause.analysis.risk_level === "high" && (
                              <i
                                className="fa-solid fa-triangle-exclamation"
                                style={{ fontSize: "20px", color: "red" }}
                              ></i>
                            )}
                            {clause.analysis.risk_level === "medium" && (
                              <i
                                className="fa-solid fa-triangle-exclamation"
                                style={{ fontSize: "20px", color: "red" }}
                              ></i>
                            )}
                          </span>
                          <div className="alert-text">
                            <strong>
                              {clause.analysis.risk_level === "high" &&
                                "تحذير عالي"}
                              {clause.analysis.risk_level === "medium" &&
                                "تنبيه متوسط"}
                            </strong>
                            {clause.analysis.warning_message && (
                              <span> - {clause.analysis.warning_message}</span>
                            )}
                            {clause.analysis?.similarity_percentage > 0 && (
                              <span className="similarity-score">
                                {" "}
                                (تشابه: {clause.analysis.similarity_percentage}
                                %)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                </div>
              ))}

              {/* رسائل أخطاء البنود */}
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

          {/* الأزرار الرئيسية */}
          <div className="contract-buttons">
            <div className="contract-save-buttons">
              <button
                type="button"
                className="btn btn--lg"
                onClick={saveContractToBackend}
              >
                حفظ العقد على الخادم
              </button>
              <div>
                <button
                  type="button"
                  className="btn btn--lg"
                  onClick={handleSaveDraft}
                >
                  حفظ كمسودة
                </button>
              </div>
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

          {/* معلومات أسفل الكرت */}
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
