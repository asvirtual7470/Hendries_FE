import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import GlobalStyles from "./components/GlobalStyles";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import LoginSignupPage from "./pages/LoginSignupPage";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import CustomersPage from "./pages/customers/CustomersPage";
import SuppliersPage from "./pages/suppliers/SuppliersPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import TermsOfServicePage from "./pages/TermsOfServicePage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import CustomerOnboarding from "./pages/customers/CustomerOnboarding";
import Reservations from "./pages/customers/Reservations";
import BrowsePage from "./pages/customers/BrowsePage";
import ProfilePage from "./pages/customers/ProfilePage";
import ReservationQaPage from "./pages/customers/ReservationQaPage";
import SupplierOnboarding from "./pages/suppliers/SupplierOnboarding";
import SupplierProfile from "./pages/suppliers/SupplierProfile";
import SupplierDashboard from "./pages/suppliers/SupplierDashboard";
import SupplierAccountPage from "./pages/suppliers/SupplierAccountPage";
import SupplierProduct from "./pages/suppliers/SupplierProduct";
import AdminDashboard from "./pages/AdminDashboard";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

function AppRoutes() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const publicNavPaths = ["/", "/about", "/contact"];
  const hiddenNavPaths = ["/login", "/signup", "/supplier/signup", "/forgot-password", "/reset-password"];
  const showNavAndFooter =
    !hiddenNavPaths.includes(location.pathname) &&
    (isAuthenticated || publicNavPaths.includes(location.pathname));

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      <GlobalStyles />
      {showNavAndFooter && <Navigation />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginSignupPage />} />
        <Route path="/signup" element={<LoginSignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/get-started" element={<CustomerOnboarding />} />
        <Route
          path="/customers"
          element={
            <ProtectedRoute requiredType="customer">
              <CustomersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute requiredType="supplier">
              <SuppliersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/about"
          element={<AboutPage />}
        />
        <Route
          path="/contact"
          element={<ContactPage />}
        />
        <Route
          path="/terms"
          element={
            <ProtectedRoute>
              <TermsOfServicePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/privacy"
          element={
            <ProtectedRoute>
              <PrivacyPolicyPage />
            </ProtectedRoute>
          }
        />

        {/* Customer Routes */}
        <Route
          path="/reservations"
          element={
            <ProtectedRoute requiredType="customer">
              <Reservations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/browse"
          element={
            <ProtectedRoute requiredType="customer">
              <BrowsePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requiredType="customer">
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers/reservation-qa"
          element={
            <ProtectedRoute requiredType="customer">
              <ReservationQaPage />
            </ProtectedRoute>
          }
        />

        {/* Supplier Routes */}

        <Route path="/supplier/signup" element={<SupplierOnboarding />} />
        <Route
          path="/supplier/dashboard"
          element={
            <ProtectedRoute requiredType="supplier">
              <SupplierDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/supplier/profile"
          element={
            <ProtectedRoute requiredType="supplier">
              <SupplierProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/supplier/account"
          element={
            <ProtectedRoute requiredType="supplier">
              <SupplierAccountPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          name="productsAdd"
          element={
            <ProtectedRoute requiredType="supplier">
              <SupplierProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products/:id"
          name="productEdit"
          element={
            <ProtectedRoute requiredType="supplier">
              <SupplierProduct />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
      {showNavAndFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
