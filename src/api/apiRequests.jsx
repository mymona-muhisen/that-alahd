import api from "./axios";

const handleApiError = (error) => {
  if (error.response) {
    const { status, data } = error.response;
    
    const message = data?.message || 
                   data?.error || 
                   getDefaultMessage(status);
    
    return {
      success: false,
      message, 
      status,
      hasFieldErrors: !!data?.errors 
    };
  }

  if (error.request) {
    return {
      success: false,
      message: 'تعذر الاتصال بالخادم',
      status: null,
      hasFieldErrors: false
    };
  }

  return {
    success: false,
    message: 'حدث خطأ غير متوقع',
    status: null,
    hasFieldErrors: false
  };
};

const getDefaultMessage = (status) => {
  const messages = {
    400: 'البيانات المدخلة غير صحيحة',
    401: 'غير مصرح لك بالدخول',
    403: 'غير مصرح لك بتنفيذ هذا الإجراء',
    404: 'لم يتم العثور على المورد المطلوب',
    422: 'البيانات غير صالحة',
    500: 'حدث خطأ في الخادم',
    503: 'الخدمة غير متاحة حالياً'
  };
  
  return messages[status] || 'حدث خطأ في الخادم';
};

const apiResponse = (success, data, error = null) => ({
  success,
  data,
  error
});
export const loginRequest = async (email, password) => {
  try {
    const res = await api.post("/users/login/", { email, password });
    return apiResponse(true, res.data);
  } catch (error) {
    return apiResponse(false, null, handleApiError(error, "login"));
  }
};


export const register = async (payload) => {
  try {
    const res = await api.post("/users/register/", payload);
    return apiResponse(true, res.data);
  } catch (error) {
    return apiResponse(false, null, handleApiError(error, "register"));
  }
}; 

  export const logoutRequest = async (refresh) => {
  try {
    await api.post("/users/logout/", { refresh });
    return apiResponse(true);
  } catch (error) {
    return apiResponse(false, null, handleApiError(error, "logout"));
  }
};

export const getStoredAuth = () => {
  const data = localStorage.getItem("auth");
  return data ? JSON.parse(data) : null;
};

export const clearAuthStorage = () => {
  localStorage.removeItem("auth");
};
export const getProfileRequest = async () => {
  try {
    const res = await api.get("/users/profile/");
    return apiResponse(true, res.data.data || res.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getProfileRequest');
    return apiResponse(false, null, processedError);
  }
};

export const getUserContracts = async (status = null) => {
  try {
    const url = status
      ? `/contracts/contracts/?status=${status}`
      : "/contracts/contracts/";

    const res = await api.get(url);
    return apiResponse(true, res.data.data || res.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getUserContracts');
    return apiResponse(false, null, processedError);
  }
};

export const createContract = async (contractData) => {
  try {
    const res = await api.post("/contracts/create/", contractData);
    return apiResponse(true, res.data.data || res.data);
  } catch (error) {
    const processedError = handleApiError(error, 'createContract');
    return apiResponse(false, null, processedError);
  }
};

export const updateContract = async (contractId, updates) => {
  try {
    const res = await api.put(
      `/contracts/contracts/${contractId}/update/`,
      updates
    );
    return apiResponse(true, res.data.data || res.data);
  } catch (error) {
    const processedError = handleApiError(error, 'updateContract');
    return apiResponse(false, null, processedError);
  }
};

export const deleteContract = async (contractId) => {
  try {
    const res = await api.delete(`/contracts/contracts/${contractId}/delete/`);
    return apiResponse(true, res.data.data || res.data);
  } catch (error) {
    const processedError = handleApiError(error, 'deleteContract');
    return apiResponse(false, null, processedError);
  }
};

export const getDangerousClausesExamples = async () => {
  try {
    const res = await api.get("/contracts/dangerous-examples/");
    return apiResponse(true, res.data.data || res.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getDangerousClausesExamples');
    return apiResponse(false, null, processedError);
  }
};

export const initiatePayment = async (contractId) => { 
  try {
    const res = await api.post(`/payments/stripe/${contractId}/`);
    return apiResponse(true, {
      checkoutUrl: res.data?.stripe_checkout_url,
      sessionId: res.data?.session_id,
      paymentId: res.data?.payment_id,
    });
  } catch (error) {
    const processedError = handleApiError(error, 'initiatePayment');
    return apiResponse(false, null, processedError);
  }
};

export const successPayment = async (sessionId) => {
  try {
    const res = await api.get(
      `/payments/stripe-success/?session_id=${sessionId}`
    );
    return apiResponse(true, res.data);
  } catch (error) {
    const processedError = handleApiError(error, "successPayment");
    return apiResponse(false, null, processedError);
  }
};

export const getSignedContracts = async () => {
  return await getUserContracts("signed");
};

export const getDrafts = async () => {
  return await getUserContracts("draft");
};

export const getUserDailyReport = async () => {
  try {
    const response = await api.get("/analyticsforusers/daily/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getUserDailyReport');
    return apiResponse(false, null, processedError);
  }
};

export const getUserFinancialReport = async () => {
  try {
    const response = await api.get("/analyticsforusers/financial/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getUserFinancialReport');
    return apiResponse(false, null, processedError);
  }
};

export const getUserActivityReport = async () => {
  try {
    const response = await api.get("/analyticsforusers/activity/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getUserActivityReport');
    return apiResponse(false, null, processedError);
  }
};



export const analyzeAllClauses = async (clauses) => {
  try {
    const newAnalysis = {};

    for (let index = 0; index < clauses.length; index++) {
      const clause = clauses[index];

      if (!clause.clause_text?.trim()) {
        newAnalysis[index] = {
          risk_level: "low",
          warning_message: "نص البند فارغ",
          similarity_score: 0.0,
          matched_clause: "",
          warning_type: "info",
        };
        continue;
      }

      try {
        const response = await api.post("/contracts/analyze-clause/", {
          clause_text: clause.clause_text,
        });

        if (response.data?.success) {
          newAnalysis[index] = {
            risk_level: response.data.risk_level || "low",
            warning_message: response.data.warning_message || "",
            similarity_score: response.data.similarity_score || 0.0,
            matched_clause: response.data.matched_clause || "",
            warning_type: response.data.warning_type || "info",
          };
        } else {
          newAnalysis[index] = {
            risk_level: "low",
            warning_message: "فشل تحليل البند",
            similarity_score: 0.0,
            matched_clause: "",
            warning_type: "error",
          };
        }
      // eslint-disable-next-line no-unused-vars
      } catch (clauseError) {
        newAnalysis[index] = {
          risk_level: "low",
          warning_message: "فشل الاتصال بالخادم",
          similarity_score: 0.0,
          matched_clause: "",
          warning_type: "error",
        };
      }
    }

    return apiResponse(true, newAnalysis);
  } catch (error) {
    const processedError = handleApiError(error, 'analyzeAllClauses');
    return apiResponse(false, null, processedError);
  }
};

export const saveContractToBackend = async (contractData, status = "draft") => {
  try {
    const auth = getStoredAuth();
    if (!auth?.token) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    const payload = {
      ...contractData,
      status,
    };

    const response = await api.post("/contracts/create/", payload, {
      headers: {
        Authorization: `Bearer ${auth.token}`,
        "Content-Type": "application/json",
      },
    });

    const responseData = response.data;
    let contractId = null;

    if (responseData.id) {
      contractId = responseData.id;
    } else if (responseData.contract?.id) {
      contractId = responseData.contract.id;
    } else if (responseData.data?.id) {
      contractId = responseData.data.id;
    }

    if (!contractId) {
      throw new Error("لم يرجع السيرفر معرف العقد");
    }

    return apiResponse(true, {
      ...responseData,
      id: contractId,
    });
  } catch (error) {
    const processedError = handleApiError(error, 'saveContractToBackend');
    return apiResponse(false, null, processedError);
  }
};
export const getMySignature = async () => {
  try {
    const auth = getStoredAuth();
    const token = auth?.token;

    if (!token) {
      return apiResponse(false, null, {
        message: "يجب تسجيل الدخول أولاً",
        code: "NO_TOKEN"
      });
    }

    const response = await api.get('/signatures/my-signature/', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log('Signature API Response:', response.data);
    
    const signatureData = response.data;
    
    return apiResponse(true, {
      display_name: signatureData.display_name || "",
      public_key: signatureData.public_key || "",
      created_at: signatureData.created_at || new Date().toISOString(),
      rawData: signatureData, 
    });
    
  } catch (error) {
    console.error('getMySignature error details:', error.response || error);
    
    const processedError = handleApiError(error, 'getMySignature');
    
    if (error.response?.status === 404) {
      processedError.message = "ليس لديك توقيع مسجل";
      processedError.code = "NO_SIGNATURE";
    }
    
    return apiResponse(false, null, processedError);
  }
};
export const signContract = async (contractId) => {
  try {
    const auth = getStoredAuth();
    const token = auth?.token;

    if (!token) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    const response = await api.post(
      `/signatures/sign/`,
      {
        contract_id: contractId,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'signContract');
    return apiResponse(false, null, processedError);
  }
};

export const updateContractStatus = async (contractId, status) => {
  try {
    const auth = getStoredAuth();
    const token = auth?.token;

    if (!token) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    let endpoint = "";
    let method = "";

    switch (status) {
      case "signed":
        endpoint = `/contracts/contracts/${contractId}/sign/`;
        method = "POST";
        break;
      case "draft":
        endpoint = `/contracts/contracts/${contractId}/save-draft/`;
        method = "POST";
        break;
      default:
        endpoint = `/contracts/contracts/${contractId}/update/`;
        method = "PUT";
    }

    const response = await api({
      method: method,
      url: endpoint,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: method === "PUT" ? { status: status } : {},
    });

    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'updateContractStatus');
    return apiResponse(false, null, processedError);
  }
};

export const changePasswordRequest = async (data) => {
  try {
    const auth = getStoredAuth();
    const token = auth?.token;
    
    if (!token) {
      return apiResponse(false, null, {
        message: "يجب تسجيل الدخول أولاً",
        code: "NO_TOKEN"
      });
    }

    const res = await api.post('/users/change-password/', data);
    
    return apiResponse(true, res.data);
    
  } catch (error) {
    const processedError = handleApiError(error, 'changePasswordRequest');
    
    if (error.response?.status === 400 && error.response?.data?.old_password) {
      processedError.message = "كلمة المرور القديمة غير صحيحة";
    }
    
    return apiResponse(false, null, processedError);
  }
};

export const getAdminDailyStats = async () => {
  try {
    const response = await api.get("/analytics/daily/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getAdminDailyStats');
    return apiResponse(false, null, processedError);
  }
};

export const getAdminMonthlyStats = async () => {
  try {
    const response = await api.get("/analytics/monthly/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getAdminMonthlyStats');
    return apiResponse(false, null, processedError);
  }
};

export const getAdminGeneralStats = async () => {
  try {
    const response = await api.get("/analytics/general/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getAdminGeneralStats');
    return apiResponse(false, null, processedError);
  }
};

export const getUserTypes = async () => {
  try {
    const response = await api.get("/users/user-types/");
    return apiResponse(true, response.data);
  } catch (error) {
    const processedError = handleApiError(error, 'getUserTypes');
    return apiResponse(false, null, processedError);
  }
};


export const createInvoice = async (contractId, amount) => {
  try {
    const res = await api.post("/reports/create/", {
      contract_id: contractId,
      amount: amount,
    });

    return {
      success: true,
      data: res.data,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.error ||
        error.response?.data?.message ||
        "فشل إنشاء الفاتورة",
    };
  }
};

export const listInvoices = async () => {
  try {
    const res = await api.get("/reports/list/");

    return {
      success: true,
      data: res.data.invoices,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.error ||
        "تعذر جلب الفواتير",
    };
  }
};

