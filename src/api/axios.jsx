import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
const storedAuth = localStorage.getItem("auth");
if (storedAuth) {
  const { token } = JSON.parse(storedAuth);
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
}

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const storedAuth = localStorage.getItem("auth");

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      storedAuth
    ) {
      originalRequest._retry = true;

      try {
        const { refreshToken } = JSON.parse(storedAuth);

        const res = await axios.post(
          "http://localhost:8000/api/auth/refresh",
          { refreshToken }
        );

        const newAuth = {
          ...JSON.parse(storedAuth),
          token: res.data.token,
          refreshToken: res.data.refreshToken,
        };

        localStorage.setItem("auth", JSON.stringify(newAuth));
        setAuthToken(res.data.token);

        originalRequest.headers.Authorization = `Bearer ${res.data.token}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem("auth");
        setAuthToken(null);
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
