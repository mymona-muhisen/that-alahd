import { useState, useCallback } from 'react';

export const useContractForm = (template = null) => {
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
  
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);

  const dateToYYYYMMDD = useCallback((d = new Date()) => {
    return d.toLocaleDateString("en-CA");
  }, []);

  const initializeForm = useCallback(() => {
    const currentDate = dateToYYYYMMDD();

    if (!template) {
      return {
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
      };
    }

    const p = template.prefill ?? template;
    return {
      ...p,
      createdAt: p.createdAt || currentDate,
      lastUpdated: currentDate,
    };
  }, [template, dateToYYYYMMDD]);

  const updateField = useCallback((key, value) => {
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
  }, [dateToYYYYMMDD]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    let hasErrors = false;

    if (!form.title?.trim()) {
      newErrors.title = "يجب إدخال عنوان العقد.";
      hasErrors = true;
    }

    if (!form.category) {
      newErrors.category = "يجب اختيار فئة العقد.";
      hasErrors = true;
    }

    if (!form.firstParticipent?.trim()) {
      newErrors.firstParticipent = "يجب إدخال اسم طالب الخدمة.";
      hasErrors = true;
    }

    if (!form.secondParticipent?.trim()) {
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

    setErrors(newErrors);
    return { hasErrors, errors: newErrors };
  }, [form]);

  return {
    form,
    setForm,
    errors,
    setErrors,
    generalError,
    setGeneralError,
    updateField,
    validateForm,
    dateToYYYYMMDD,
    initializeForm,
  };
};  