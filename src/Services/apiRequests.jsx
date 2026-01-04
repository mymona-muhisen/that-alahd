import api from "../api/axios";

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
      error:
        data?.error ||        
        data?.message ||      
        "حدث خطأ في الخادم",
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
