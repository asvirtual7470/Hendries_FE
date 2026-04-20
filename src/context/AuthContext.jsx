import { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quotes, setQuotes] = useState([]);

  const hasValidToken = (userData) => {
    if (!userData || typeof userData !== "object") return false;
    const token =
      userData.token ||
      userData.access_token ||
      userData.accessToken ||
      userData?.data?.token ||
      userData?.data?.access_token ||
      userData?.data?.accessToken;
    return Boolean(token);
  };

  const parseStoredJson = (rawValue, fallback = null) => {
    if (!rawValue || rawValue === "undefined" || rawValue === "null") {
      return fallback;
    }

    try {
      return JSON.parse(rawValue);
    } catch (error) {
      return fallback;
    }
  };

  const getStoredProfileEmail = () => {
    const profile = parseStoredJson(localStorage.getItem("customerProfile"));
    return profile?.email || null;
  };

  const getStoredUserEmail = () => {
    const storedUser = parseStoredJson(localStorage.getItem("user"));
    return storedUser?.email || null;
  };

  const getQuoteStorageKey = () => {
    const email =
      user?.email || getStoredUserEmail() || getStoredProfileEmail();
    return email ? `user_quotes_${email}` : "user_quotes_guest";
  };

  const loadQuotes = () => {
    const stored = localStorage.getItem(getQuoteStorageKey());
    const parsedQuotes = parseStoredJson(stored, []);
    setQuotes(Array.isArray(parsedQuotes) ? parsedQuotes : []);
  };

  const persistQuotes = (nextQuotes) => {
    try {
      localStorage.setItem(getQuoteStorageKey(), JSON.stringify(nextQuotes));
    } catch (error) {
      console.error("Failed to save quotes:", error);
    }
  };

  // Check if user is already logged in (from localStorage)
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedUserType = localStorage.getItem("userType");
    if (storedUser) {
      const parsedUser = parseStoredJson(storedUser);
      if (parsedUser && hasValidToken(parsedUser)) {
        setUser(parsedUser);
        const restoredToken = extractToken(parsedUser);
        if (restoredToken) setupToken(restoredToken);
        if (storedUserType) {
          setUserType(storedUserType);
        }
      } else {
        localStorage.removeItem("user");
        localStorage.removeItem("userType");
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadQuotes();
  }, [user]);

  const extractToken = (data) =>
    data?.token ||
    data?.data?.token ||
    data?.access_token ||
    data?.accessToken ||
    data?.data?.access_token ||
    data?.data?.accessToken ||
    null;

  const login = async (email, password, role) => {
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    if (!role) {
      throw new Error("Role is required for login");
    }

    try {
      // Send role in UPPERCASE - backend expects 'SUPPLIER' or 'CUSTOMER'
      const response = await axios.post("auth/login", {
        email,
        password,
        role: role.toUpperCase(),
      });

      const token = extractToken(response.data);
      const userData = { ...response.data.data, token };

      if (!hasValidToken(userData)) {
        throw new Error("Login failed. Missing authentication token.");
      }

      setUser(userData);
      setupToken(token);
      setUserType(role);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("userType", role);
      loadQuotes();
      return response;
    } catch (error) {
      console.error("Login error:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.msg ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.response?.data?.error ||
        error?.message ||
        "Login failed. Please try again.";
      const err = new Error(message);
      err.status = error?.response?.status;
      err.data = error?.response?.data;
      throw err;
    }
  };

  const signup = async (profileData) => {
    if (!profileData.email || !profileData.password) {
      throw new Error("Username, email and password are required");
    }

    if (profileData.password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }

    try {
      const response = await axios.post("customer/signup", {
        ...profileData,
      });
      console.log("Signup successful:", response.data);
      const token = extractToken(response.data);
      const userData = { ...response.data.data, token };
      setUser(userData);
      setUserType("customer");
      localStorage.setItem(
        "customerProfile",
        JSON.stringify(response.data.data),
      );
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("userType", "customer");
      localStorage.setItem("lastRegisteredRole", "customer");
      loadQuotes();
      return response;
    } catch (error) {
      console.error("Signup error:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.msg ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.response?.data?.error ||
        error?.message ||
        "Sign up failed. Please try again.";
      const err = new Error(message);
      err.status = error?.response?.status;
      err.data = error?.response?.data;
      throw err;
    }
  };

  const setupToken = (token) => {
    axios.interceptors.request.use(
      (config) => {
        try {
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
  };

  const signupSupplier = async (supplierData) => {
    // If supplierData is FormData (multipart), extract email/password via get()
    let email;
    let password;
    if (typeof FormData !== "undefined" && supplierData instanceof FormData) {
      email = supplierData.get("email");
      password = supplierData.get("password");
    } else {
      email = supplierData?.email;
      password = supplierData?.password;
    }

    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    if ((password || "").length < 6) {
      throw new Error("Password must be at least 6 characters");
    }

    try {
      let response;
      if (typeof FormData !== "undefined" && supplierData instanceof FormData) {
        // Let axios set the multipart boundary header automatically
        response = await axios.post("supplier/signup", supplierData);
      } else {
        response = await axios.post("supplier/signup", {
          ...supplierData,
        });
      }
      console.log("Supplier signup successful:", response.data);
      const token = extractToken(response.data);
      const userData = { ...response.data.data, token };
      setUser(userData);
      setUserType("supplier");
      localStorage.setItem(
        "supplierProfile",
        JSON.stringify(response.data.data),
      );
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("userType", "supplier");
      localStorage.setItem("lastRegisteredRole", "supplier");
      loadQuotes();
      return response;
    } catch (error) {
      console.error("Supplier signup error:", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.msg ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.response?.data?.error ||
        error?.message ||
        "Supplier registration failed. Please try again.";
      const err = new Error(message);
      err.status = error?.response?.status;
      err.data = error?.response?.data;
      throw err;
    }
  };

  const verifyOtp = async (email, otp) => {
    try {
      const response = await axios.post("/verify-otp", { email, otp: String(otp) });
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.msg ||
        error?.message ||
        "Invalid OTP. Please try again.";
      const err = new Error(message);
      err.status = error?.response?.status;
      throw err;
    }
  };

  const resendOtp = async (email) => {
    try {
      const response = await axios.post("/resend-otp", { email });
      return response;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.msg ||
        error?.message ||
        "Failed to resend OTP. Please try again.";
      const err = new Error(message);
      err.status = error?.response?.status;
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    setQuotes([]);
    localStorage.removeItem("user");
    localStorage.removeItem("userType");
    localStorage.removeItem("supplierProfile");
    localStorage.removeItem("customerProfile");
  };

  const addQuote = (quote) => {
    const newQuote = {
      id:
        quote?.id ||
        `quote_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      status: quote?.status || "pending",
      createdAt: quote?.createdAt || new Date().toISOString(),
      ...quote,
    };

    setQuotes((prev) => {
      const nextQuotes = [newQuote, ...prev];
      persistQuotes(nextQuotes);
      return nextQuotes;
    });
  };

  const updateQuoteStatus = (quoteId, status) => {
    setQuotes((prev) => {
      const nextQuotes = prev.map((quote) =>
        quote.id === quoteId ? { ...quote, status } : quote,
      );
      persistQuotes(nextQuotes);
      return nextQuotes;
    });
  };

  const value = {
    user,
    loading,
    login,
    signup,
    signupSupplier,
    verifyOtp,
    resendOtp,
    quotes,
    addQuote,
    updateQuoteStatus,
    logout,
    userType,
    isAuthenticated: hasValidToken(user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
