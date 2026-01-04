// import api from "../api/axios";

// /* =========================
//    AUTH REQUESTS
// ========================= */
// export const loginRequest = async (email, password) => {
//   try {
//     const res = await api.post("/users/login/", { email, password });
//     return res.data;
//   } catch (error) {
//     handleApiError(error);
//   }
// };

// export const register = async (payload) => {
//   try {
//     const res = await api.post("/users/register/", payload);
//     return res.data;
//   } catch (error) {
//     handleApiError(error);
//   }
// };

// /* =========================
//    USER TYPES
// ========================= */

// export const getUserTypes = async () => {
//   try {
//     const res = await api.get("/users/user-types/");
//     return {
//       success: true,
//       data: res.data.data,
//     };
//   } catch {
//     return { success: false };
//   }
// };

// /* =========================
//    STORAGE
// ========================= */

// export const getStoredAuth = () => {
//   const data = localStorage.getItem("auth");
//   return data ? JSON.parse(data) : null;
// };

// export const clearAuthStorage = () => {
//   localStorage.removeItem("auth");
// };

// /* =========================
//    ERROR HANDLER
// ========================= */
// const handleApiError = (error) => {
//   if (error.response) {
//     const data = error.response.data;

//     throw {
//       status: error.response.status,
//       error:
//         data?.error ||
//         data?.message ||
//         "حدث خطأ في الخادم",
//       fieldErrors: data?.errors || null,
//     };
//   }

//   if (error.request) {
//     throw {
//       error: "تعذر الاتصال بالخادم",
//     };
//   }

//   throw {
//     error: "حدث خطأ غير متوقع",
//   };
// };

// export const logoutRequest = async () => {
//   const auth = JSON.parse(localStorage.getItem("auth"));

//   if (!auth?.refreshToken) return;

//   await api.post("/users/logout/", {
//     refresh: auth.refreshToken,
//   });
// };

import api from "./axios";

/* =========================
   AUTH REQUESTS
========================= */
export const loginRequest = async (email, password) => {
  try {
    const res = await api.post("/users/login/", { email, password });
    return res.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const register = async (payload) => {
  try {
    const res = await api.post("/users/register/", payload);
    return res.data;
  } catch (error) {
    handleApiError(error);
  }
};

/* =========================
   USER TYPES
========================= */

export const getUserTypes = async () => {
  try {
    const res = await api.get("/users/user-types/");
    return {
      success: true,
      data: res.data.data,
    };
  } catch {
    return { success: false };
  }
};

/* =========================
   USER PROFILE
========================= */

export const getProfileRequest = async () => {
  try {
    const res = await api.get("/users/profile/");
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    handleApiError(error);
  }
};

/* =========================
   CONTRACTS REQUESTS - مع المسارات الصحيحة
========================= */

// جلب جميع عقود المستخدم (مع فلتر اختياري)
export const getUserContracts = async (status = null) => {
  try {
    // المسار الصحيح: /api/contracts/contracts/
    const url = status
      ? `/contracts/contracts/?status=${status}`
      : "/contracts/contracts/";

    const res = await api.get(url);
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error fetching contracts:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// جلب عقد محدد
export const getContractDetail = async (contractId) => {
  try {
    // المسار الصحيح: /api/contracts/contracts/{id}/
    const res = await api.get(`/contracts/contracts/${contractId}/`);
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error fetching contract detail:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// إنشاء عقد جديد
export const createContract = async (contractData) => {
  try {
    // المسار الصحيح: /api/contracts/create/
    const res = await api.post("/contracts/create/", contractData);
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error creating contract:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// تحديث عقد
export const updateContract = async (contractId, updates) => {
  try {
    // المسار الصحيح: /api/contracts/contracts/{id}/update/
    const res = await api.put(
      `/contracts/contracts/${contractId}/update/`,
      updates
    );
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error updating contract:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// حفظ كمسودة
export const saveAsDraft = async (contractId, draftData) => {
  try {
    // المسار الصحيح: /api/contracts/contracts/{id}/save-draft/
    const res = await api.post(
      `/contracts/contracts/${contractId}/save-draft/`,
      draftData
    );
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error saving draft:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// توقيع العقد
export const signContract = async (contractId, signatureData) => {
  try {
    // المسار الصحيح: /api/contracts/contracts/{id}/sign/
    const res = await api.post(
      `/contracts/contracts/${contractId}/sign/`,
      signatureData
    );
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error signing contract:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// حذف عقد/مسودة
export const deleteContract = async (contractId) => {
  try {
    // المسار الصحيح: /api/contracts/contracts/{id}/delete/
    const res = await api.delete(`/contracts/contracts/${contractId}/delete/`);
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error deleting contract:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// تحليل البنود في الوقت الحقيقي
export const analyzeClauseRealtime = async (clauseText) => {
  try {
    // المسار الصحيح: /api/contracts/analyze-clause/
    const res = await api.post("/contracts/analyze-clause/", {
      clause: clauseText,
    });
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error analyzing clause:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// جلب أمثلة البنود الخطرة
export const getDangerousClausesExamples = async () => {
  try {
    // المسار الصحيح: /api/contracts/dangerous-examples/
    const res = await api.get("/contracts/dangerous-examples/");
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error fetching dangerous clauses:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

/* =========================
   PAYMENTS REQUESTS
========================= */

// بدء عملية الدفع
export const initiatePayment = async (contractId, paymentData) => {
  try {
    // المسار الصحيح: /api/payments/contract/{id}/create/
    const res = await api.post(
      `/payments/contract/${contractId}/create/`,
      paymentData
    );
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error initiating payment:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// تأكيد نجاح الدفع
export const successPayment = async (paymentId) => {
  try {
    // المسار الصحيح: /api/payments/success/
    const res = await api.post("/payments/success/", { payment_id: paymentId });
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error confirming payment success:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

/* =========================
   HELPER FUNCTIONS
========================= */

// دالات مساعدة لجلب أنواع محددة من العقود
export const getSignedContracts = async () => {
  return await getUserContracts("signed");
};

export const getUnsignedContracts = async () => {
  return await getUserContracts("pending");
};

export const getDrafts = async () => {
  return await getUserContracts("draft");
};

// دالة لتحديث ملف المستخدم
export const updateUserProfile = async (profileData) => {
  try {
    const res = await api.put("/users/profile/update/", profileData);
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error updating profile:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

// دالة لتغيير كلمة المرور
export const changePassword = async (oldPassword, newPassword) => {
  try {
    const res = await api.post("/users/change-password/", {
      old_password: oldPassword,
      new_password: newPassword,
    });
    return {
      success: true,
      data: res.data.data || res.data,
    };
  } catch (error) {
    console.error("Error changing password:", error);
    return {
      success: false,
      error: error.response?.data?.error || error.message,
    };
  }
};

/* =========================
   STORAGE
========================= */

export const getStoredAuth = () => {
  const data = localStorage.getItem("auth");
  return data ? JSON.parse(data) : null;
};

export const clearAuthStorage = () => {
  localStorage.removeItem("auth");
};

/* =========================
   ERROR HANDLER
========================= */
const handleApiError = (error) => {
  if (error.response) {
    const data = error.response.data;

    throw {
      status: error.response.status,
      error: data?.error || data?.message || "حدث خطأ في الخادم",
      fieldErrors: data?.errors || null,
    };
  }

  if (error.request) {
    throw {
      error: "تعذر الاتصال بالخادم",
    };
  }

  throw {
    error: "حدث خطأ غير متوقع",
  };
};

export const logoutRequest = async () => {
  const auth = JSON.parse(localStorage.getItem("auth"));

  if (!auth?.refreshToken) return;

  await api.post("/users/logout/", {
    refresh: auth.refreshToken,
  });
};

export const analyzeAllClauses = async (clauses) => {
  const newAnalysis = {};

  for (let index = 0; index < clauses.length; index++) {
    const clause = clauses[index];

    if (!clause.clause_text?.trim()) continue;

    try {
      const response = await api.post("/contracts/analyze-clause/", {
        clause_text: clause.clause_text,
      });

      if (response.data?.success) {
        newAnalysis[index] = {
          risk_level: response.data.risk_level,
          warning_message: response.data.warning_message,
          similarity_score: response.data.similarity_score,
          matched_clause: response.data.matched_clause,
          warning_type: response.data.warning_type,
        };
      }
    } catch (error) {
      console.error(`⚠️ تحليل البند ${index} فشل:`, error);
      newAnalysis[index] = {
        risk_level: "low",
        warning_message: "فشل التحليل",
        similarity_score: 0.0,
        matched_clause: "",
        warning_type: "error",
      };
    }
  }

  return newAnalysis;
};

// api/apiRequests.js
export const saveContractToBackend = async (contractData, status = "draft") => {
  try {
    // 1. التحقق من الصلاحية (اختياري إذا كان لديك interceptor)
    const auth = JSON.parse(localStorage.getItem("auth"));
    if (!auth?.token) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    // 2. إنشاء payload آمن
    const payload = structuredClone({
      ...contractData,
      status,
    });

    // 3. إرسال الطلب
    const response = await api.post("/contracts/create/", payload, {
      headers: {
        Authorization: `Bearer ${auth.token}`,
        "Content-Type": "application/json",
      },
    });

    // 4. 🔥 التحقق من وجود الـ id في الرد
    const responseData = response.data;
    
    if (!responseData) {
      throw new Error("لم يرجع السيرفر أي بيانات");
    }

    // 🔍 البحث عن الـ id في هياكل مختلفة محتملة
    let contractId = null;
    
    if (responseData.id) {
      contractId = responseData.id; // الهيكل المباشر: { id: 123, ... }
    } else if (responseData.contract?.id) {
      contractId = responseData.contract.id; // الهيكل المتداخل: { contract: { id: 123, ... } }
    } else if (responseData.data?.id) {
      contractId = responseData.data.id; // هيكل مع data: { data: { id: 123, ... } }
    }

    if (!contractId) {
      console.warn("⚠️ السيرفر أعاد بيانات بدون id:", responseData);
      throw new Error("لم يرجع السيرفر معرف العقد");
    }

    // 5. 🔥 إرجاع الكامل + الـ id بشكل واضح
    return {
      ...responseData,
      id: contractId, // تأكيد وجود id في المكان المتوقع
    };

  } catch (error) {
    console.error("❌ فشل حفظ العقد:", error);
    
    // معالجة الأخطاء مع الحفاظ على الرسالة
    if (error.response) {
      // ... معالجة الأخطاء كما هي
    }
    
    throw error; // 🔥 أعد Error للتعامل معه في المكون
  }
};