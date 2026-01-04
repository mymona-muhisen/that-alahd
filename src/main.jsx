import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./assets/all.min.css";
import { AuthProvider } from "./Login/AuthStatus.jsx";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
