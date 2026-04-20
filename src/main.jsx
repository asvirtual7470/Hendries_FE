import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store/store";
import App from "./App.jsx";
import axios from "axios";

// axios.defaults.baseURL = "http://localhost:5000/api/";
axios.defaults.baseURL = import.meta.env.VITE_BACKENDURL_API_KEY;
// axios.defaults.baseURL = "https://3.239.245.113/api";

// Add axios interceptor to include token in all requests
axios.interceptors.request.use(
  (config) => {
    try {
      const rawUser = localStorage.getItem("user");
      if (!rawUser || rawUser === "undefined" || rawUser === "null") {
        return config;
      }

      const parsedUser = JSON.parse(rawUser);
      const token = parsedUser?.token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);
