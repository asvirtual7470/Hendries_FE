import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants";
import { updateFormField, resetFormData } from "../../store/vendorSlice";
import Step1CompanyForm from "../../components/supplier/onboardingSteps/Step1CompanyForm";
import Step2FacilityForm from "../../components/supplier/onboardingSteps/Step2FacilityForm";
import Step3ServicesForm from "../../components/supplier/onboardingSteps/Step3ServicesForm";
import Step4SecurityForm from "../../components/supplier/onboardingSteps/Step4SecurityForm";
import OtpVerificationModal from "../../components/supplier/OtpVerificationModal";

import {
  BUSINESS_TYPES,
  TEMPERATURE_ZONE_OPTIONS,
  SERVICE_OPTIONS,
  SERVICE_OPTIONS_BY_BUSINESS_TYPE,
  CERTIFICATION_OPTIONS,
  PRODUCT_CATEGORIES,
  inputStyle,
  labelStyle,
  sectionCard,
  sectionHeader,
  sectionTitle,
  checkboxRowStyle,
} from "../../components/supplier/onboardingSteps/onboardingStyleAndConstants.jsx";
import { validateStep, buildPayload, submitWithFormData } from "../../components/supplier/onboardingSteps/onboardingPayload";

// ─── Geocoding ───────────────────────────────────────────────────────────────
async function geocodeAddress(address, city, state, zip) {
  const tryFetch = async (params) => {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  };
  const parseCoords = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  };
  try {
    const fullParams = new URLSearchParams({ street: address || "", city: city || "", state: state || "", postalcode: zip || "", country: "US", format: "json", limit: "1" });
    const fullData = await tryFetch(fullParams);
    if (fullData.length > 0) { const coords = parseCoords(fullData[0]); if (coords) return coords; }
    await new Promise((r) => setTimeout(r, 1100));
    const cityParams = new URLSearchParams({ city: city || "", state: state || "", postalcode: zip || "", country: "US", format: "json", limit: "1" });
    const cityData = await tryFetch(cityParams);
    if (cityData.length > 0) { const coords = parseCoords(cityData[0]); if (coords) return coords; }
  } catch (err) {
    console.error("Geocoding error:", err);
  }
  return { lat: 0, lng: 0 };
}

export default function SupplierOnboarding() {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const { signupSupplier, verifyOtp, resendOtp } = useAuth();
  const formData  = useSelector((state) => state.vendor.formData);
  const vendorId  = useSelector((state) => state.vendor.vendorId);

  const [currentStep,         setCurrentStep]         = useState(1);
  const [maxStep,             setMaxStep]             = useState(1);
  const [isLoading,           setIsLoading]           = useState(false);
  const [showPassword,        setShowPassword]        = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAgreedError,     setShowAgreedError]     = useState(false);
  const [fieldErrors,         setFieldErrors]         = useState({});
  const [sameAsHQ,            setSameAsHQ]            = useState(false);
  const [captchaChecked,      setCaptchaChecked]      = useState(false);
  const [toast, setToast] = useState({ show: false, type: "success", message: "", id: 0 });
  const [showOtpModal,  setShowOtpModal]  = useState(false);
  const [otpLoading,    setOtpLoading]    = useState(false);
  const [otpError,      setOtpError]      = useState("");

  const lastSavedBusinessTypeRef = useRef(formData?.business_type);

  // ─── Effects ─────────────────────────────────────────────────────────────────
  useEffect(() => { if (!vendorId) dispatch(resetFormData()); }, [dispatch, vendorId]);

  useEffect(() => {
    try {
      const path   = window.location.pathname || "";
      const params = new URLSearchParams(window.location.search || "");
      if ((path.includes("/supplier/onboarding") || path.includes("/supplier/signup")) && params.get("edit") !== "true") {
        dispatch(resetFormData());
        ["company_name","first_name","last_name","title","email","phone","mobile_phone","office_phone","tax_id"]
          .forEach((f) => dispatch(updateFormField({ field: f, value: "" })));
      }
    } catch (e) { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (formData?.business_type === "PORTABLE_COLD_STORAGE") {
      const legacy   = Array.isArray(formData.business_served) ? formData.business_served : [];
      const portable = Array.isArray(formData.business_served_portable) ? formData.business_served_portable : [];
      if (legacy.length > 0 && portable.length === 0) {
        dispatch(updateFormField({ field: "business_served_portable", value: legacy }));
        dispatch(updateFormField({ field: "business_served", value: [] }));
      }
    }
  }, [formData?.business_type]);

  useEffect(() => {
    ["other_service","portable_container_service_other_name","portable_container_service_other_min_cost",
     "portable_container_service_other_included","transport_service_other_name",
     "transport_service_other_min_cost","transport_service_other_included"]
      .forEach((f) => dispatch(updateFormField({ field: f, value: f.endsWith("included") ? false : "" })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData?.business_type]);

  // ─── Toast ───────────────────────────────────────────────────────────────────
  const showToast = (message, type = "success") => {
    if (!message) return;
    setToast({ show: true, type, message, id: Date.now() });
  };
  useEffect(() => {
    if (!toast.show) return;
    const t = setTimeout(() => setToast((p) => ({ ...p, show: false })), 3500);
    return () => clearTimeout(t);
  }, [toast.show, toast.id]);

  // ─── Handlers ────────────────────────────────────────────────────────────────
  const clearFieldError = (field) => setFieldErrors((prev) => {
    if (!(field in prev)) return prev;
    const next = { ...prev }; delete next[field]; return next;
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const numericFields = ["estimated_pallets","facility_square_feet","facility_cubic_feet","min_pallet_order"];
    const finalValue = numericFields.includes(name) && value ? Math.max(0, parseInt(value) || 0).toString() : value;
    dispatch(updateFormField({ field: name, value: finalValue }));
    clearFieldError(name);
  };

  const handleCheckboxChange = (field, value) => {
    const current = Array.isArray(formData[field]) ? formData[field] : [];
    dispatch(updateFormField({ field, value: current.includes(value) ? current.filter((i) => i !== value) : [...current, value] }));
  };

  const formatPhone = (val) => {
    const d = val.replace(/\D/g, "");
    if (d.length <= 3) return d;
    if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`;
  };
  const handlePhoneChange  = (e) => dispatch(updateFormField({ field: "phone",        value: formatPhone(e.target.value) }));
  const handleMobileChange = (e) => { dispatch(updateFormField({ field: "mobile_phone", value: formatPhone(e.target.value) })); clearFieldError("mobile_phone"); };
  const handleOfficeChange = (e) => { dispatch(updateFormField({ field: "office_phone", value: formatPhone(e.target.value) })); clearFieldError("office_phone"); };

  const handleZipChange = async (e) => {
    const zip = e.target.value.replace(/\D/g, "").slice(0, 5);
    dispatch(updateFormField({ field: "zip_code", value: zip }));
    clearFieldError("zip_code");
    if (zip.length === 5) {
      try {
        const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
        if (res.ok) {
          const data = await res.json();
          if (data.places?.length) {
            dispatch(updateFormField({ field: "city",  value: data.places[0]["place name"] }));
            dispatch(updateFormField({ field: "state", value: data.places[0]["state abbreviation"] }));
            clearFieldError("city"); clearFieldError("state");
          }
        } else { showToast("Invalid ZIP code", "danger"); }
      } catch { showToast("Invalid ZIP code", "danger"); }
    }
  };

  const handleHqZipChange = async (e) => {
    const zip = e.target.value.replace(/\D/g, "").slice(0, 5);
    dispatch(updateFormField({ field: "hq_postal_code", value: zip }));
    clearFieldError("hq_postal_code");
    if (zip.length === 5) {
      try {
        const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
        if (res.ok) {
          const data = await res.json();
          if (data.places?.length) {
            dispatch(updateFormField({ field: "hq_city",  value: data.places[0]["place name"] }));
            dispatch(updateFormField({ field: "hq_state", value: data.places[0]["state abbreviation"] }));
            clearFieldError("hq_city"); clearFieldError("hq_state");
          }
        } else { showToast("Invalid ZIP code", "danger"); }
      } catch { showToast("Invalid ZIP code", "danger"); }
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { showToast("Logo must be under 2MB", "danger"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      dispatch(updateFormField({ field: "company_logo_file",    value: file }));
      dispatch(updateFormField({ field: "company_logo_preview", value: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  // ─── Navigation ──────────────────────────────────────────────────────────────
  const runValidate = (step) => validateStep(step, { formData, captchaChecked, setFieldErrors, setShowAgreedError, showToast });

  const handleNext = async () => {
    if (!runValidate(currentStep)) return;
    if (formData?.business_type !== lastSavedBusinessTypeRef.current) {
      const resetFields = {
        suite_unit:"", facility_square_feet:"", facility_cubic_feet:"", estimated_pallets:"",
        facility_measurement: undefined, store_stack_able_pallets: undefined,
        temperature_zone:[], services_offered:[], certifications:[], facility_business:[],
        business_served:[], business_served_portable:[], shipping_services:[], facility_security:[],
        container_type:"", container_types:[], container_temperature_zone:[],
        container_services_offered:"", portable_container_services:[],
        container_requires_electrician:"", container_emergency_dropOff_available:"",
        service_radius:"", regulatory_orgs:[], regulatory_orgs_other:"", regulatory_compliance:[],
        loading_bay: undefined, chain_facility:"No", store_number:"",
        base_rate:"", rate_unit:"pallet", min_pallet_order:"",
      };
      Object.entries(resetFields).forEach(([field, value]) => dispatch(updateFormField({ field, value })));
      lastSavedBusinessTypeRef.current = formData?.business_type;
    }
    setCurrentStep((p) => { const next = p + 1; setMaxStep((m) => Math.max(m, next)); return next; });
    setTimeout(() => { if (window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" }); }, 50);
  };

  const handleBack = () => {
    setFieldErrors({});
    setCurrentStep((p) => Math.max(1, p - 1));
    setTimeout(() => { if (window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" }); }, 50);
  };

  // ─── Submit — signup first (backend sends OTP automatically) ─────────────────
  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!runValidate(currentStep)) return;
    setIsLoading(true);
    try {
      const { lat: siteLat, lng: siteLng } = await geocodeAddress(formData.street_address, formData.city, formData.state, formData.zip_code).catch(() => ({ lat: 0, lng: 0 }));
      await new Promise((r) => setTimeout(r, 1300));
      const { lat: hqLat, lng: hqLng } = await geocodeAddress(formData.hq_street_address, formData.hq_city, formData.hq_state, formData.hq_postal_code).catch(() => ({ lat: 0, lng: 0 }));

      const payload = buildPayload(formData, { siteLat, siteLng, hqLat, hqLng });

      // Signup — backend sends OTP to email automatically
      if (formData.company_logo_file) {
        await submitWithFormData(payload, formData.company_logo_file, signupSupplier);
      } else {
        await signupSupplier(payload);
      }

      // Show OTP modal after successful signup
      setShowOtpModal(true);
    } catch (err) {
      console.error("Registration error:", err);
      showToast(err.message || "Registration failed. Please try again.", "danger");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── OTP verified — navigate to login ────────────────────────────────────────
  const handleOtpVerify = async (otp) => {
    setOtpLoading(true);
    setOtpError("");
    try {
      await verifyOtp(formData.email, otp);
      setShowOtpModal(false);
      showToast("Registration successful! Redirecting...", "success");
      setTimeout(() => navigate("/login", { state: { preferredRole: "supplier" } }), 1200);
    } catch (err) {
      console.error("OTP verify error:", err);
      setOtpError(err.message || "Invalid OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpResend = async () => {
    try {
      await resendOtp(formData.email);
      showToast("OTP resent to your email", "success");
    } catch (err) {
      showToast(err.message || "Failed to resend OTP", "danger");
    }
  };

  // ─── Derived options ──────────────────────────────────────────────────────────
  const currentServiceOptions = SERVICE_OPTIONS_BY_BUSINESS_TYPE[formData.business_type] || SERVICE_OPTIONS;

  // ─── Step indicator ───────────────────────────────────────────────────────────
  const renderStepIndicator = () => (
    <div style={{ display:"flex", justifyContent:"center", alignItems:"center", marginBottom:"40px", gap:"20px" }}>
      {[1, 2, 3, 4].map((step) => (
        <React.Fragment key={step}>
          <div
            style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"8px", cursor: step <= maxStep && step !== currentStep ? "pointer" : "default" }}
            onClick={() => { if (step <= maxStep && step !== currentStep) { setFieldErrors({}); setCurrentStep(step); } }}
          >
            <div style={{ width:"40px", height:"40px", borderRadius:"50%", backgroundColor: currentStep >= step ? colors.polynesianBlue : colors.gray[300], color:"white", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:"bold", fontSize:"16px", transition:"all 0.3s ease" }}>
              {currentStep > step ? <CheckCircle2 size={20} /> : step}
            </div>
            <span style={{ fontSize:"12px", color: currentStep >= step ? colors.oxfordBlue : colors.gray[500], fontWeight: currentStep === step ? "bold" : "normal" }}>
              {step === 1 ? "Account" : step === 2 ? "Sites" : step === 3 ? "Services" : "Review"}
            </span>
          </div>
          {step < 4 && (
            <div style={{ width:"60px", height:"2px", position:"relative", top:"-10px", backgroundColor: currentStep > step ? colors.polynesianBlue : colors.gray[300], transition:"all 0.3s ease" }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  // ─── Step renderers ───────────────────────────────────────────────────────────
  const dispatchField = (field, value) => { dispatch(updateFormField({ field, value })); clearFieldError(field); };

  const renderStep1 = () => (
    <Step1CompanyForm
      colors={colors} sectionCard={sectionCard} sectionHeader={sectionHeader} sectionTitle={sectionTitle}
      labelStyle={labelStyle} inputStyle={inputStyle} formData={formData}
      handleInputChange={handleInputChange} handlePhoneChange={handlePhoneChange}
      handleMobileChange={handleMobileChange} handleOfficeChange={handleOfficeChange}
      handleHqZipChange={handleHqZipChange} handleLogoUpload={handleLogoUpload}
      updateFormField={dispatchField}
      captchaChecked={captchaChecked}
      setCaptchaChecked={(updater) => { setCaptchaChecked(updater); clearFieldError("captcha"); }}
      businessTypes={BUSINESS_TYPES} fieldErrors={fieldErrors}
    />
  );

  const renderStep2 = () => (
    <Step2FacilityForm
      colors={colors} sectionCard={sectionCard} sectionHeader={sectionHeader} sectionTitle={sectionTitle}
      labelStyle={labelStyle} inputStyle={inputStyle} formData={formData}
      businessType={formData.business_type} handleInputChange={handleInputChange}
      handleZipChange={handleZipChange} fieldErrors={fieldErrors}
      sameAsHQ={sameAsHQ} setSameAsHQ={setSameAsHQ}
    />
  );

  const renderStep3 = () => (
    <Step3ServicesForm
      colors={colors} sectionCard={sectionCard} sectionHeader={sectionHeader} sectionTitle={sectionTitle}
      labelStyle={labelStyle} inputStyle={inputStyle} checkboxRowStyle={checkboxRowStyle}
      formData={formData} businessType={formData.business_type}
      handleCheckboxChange={handleCheckboxChange} handleInputChange={handleInputChange}
      temperatureZoneOptions={TEMPERATURE_ZONE_OPTIONS} serviceOptions={currentServiceOptions}
      certificationOptions={CERTIFICATION_OPTIONS} productCategories={PRODUCT_CATEGORIES}
      stepMode="services"
    />
  );

  const renderStep4 = () => (
    <Step4SecurityForm
      colors={colors} sectionCard={sectionCard} sectionHeader={sectionHeader} sectionTitle={sectionTitle}
      labelStyle={labelStyle} inputStyle={inputStyle} checkboxRowStyle={checkboxRowStyle}
      formData={formData} businessType={formData.business_type} businessTypes={BUSINESS_TYPES}
      showPassword={showPassword} setShowPassword={setShowPassword}
      showConfirmPassword={showConfirmPassword} setShowConfirmPassword={setShowConfirmPassword}
      handleCheckboxChange={handleCheckboxChange} handleInputChange={handleInputChange}
      showAgreedError={showAgreedError} setShowAgreedError={setShowAgreedError}
      temperatureZoneOptions={TEMPERATURE_ZONE_OPTIONS} serviceOptions={SERVICE_OPTIONS}
      certificationOptions={CERTIFICATION_OPTIONS} productCategories={PRODUCT_CATEGORIES}
      stepMode="products" fieldErrors={fieldErrors}
      goToStep={(step) => {
        setCurrentStep(step);
        setTimeout(() => { const el = document.querySelector(".step-content"); if (el) el.scrollIntoView({ behavior:"smooth", block:"start" }); }, 80);
      }}
    />
  );

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:"100vh", backgroundColor: colors.aliceBlue, padding:"40px 20px" }}>
      <style>{`
        @keyframes toastIn { from { opacity:0; transform:translateY(-8px) scale(0.98); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes stepIn  { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .step-content { animation: stepIn 0.3s cubic-bezier(0.22,1,0.36,1) both; }
        .biz-card:hover { border-color: ${colors.polynesianBlue} !important; box-shadow: 0 0 0 3px ${colors.polynesianBlue}18 !important; }
        input:focus, select:focus { border-color: ${colors.polynesianBlue} !important; box-shadow: 0 0 0 3px ${colors.polynesianBlue}18 !important; outline: none; }
      `}</style>

      <div style={{ maxWidth:"800px", margin:"0 auto", backgroundColor:"white", borderRadius:"20px", padding:"40px", boxShadow:"0 8px 32px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)" }}>
        <div style={{ textAlign:"center", marginBottom:"40px" }}>
          <h1 style={{ fontSize:"32px", fontWeight:"bold", color: colors.oxfordBlue, marginBottom:"8px" }}>Supplier Registration</h1>
          <p style={{ fontSize:"16px", color: colors.gray[600] }}>Join the Hendries network and connect with customers</p>
        </div>

        {renderStepIndicator()}

        {/* Toast */}
        {toast.show && (
          <div style={{ position:"fixed", top:"30px", right:"20px", zIndex:2500, minWidth:"300px", maxWidth:"460px", borderRadius:"0.8rem", border: toast.type === "danger" ? "1px solid rgba(220,38,38,0.25)" : "1px solid rgba(22,163,74,0.25)", background: toast.type === "danger" ? "linear-gradient(135deg,#fff6f6 0%,#ffeaea 100%)" : "linear-gradient(135deg,#f3fff6 0%,#eaffef 100%)", color: toast.type === "danger" ? "#991b1b" : "#166534", boxShadow:"0 14px 30px rgba(0,0,0,0.16)", display:"flex", alignItems:"center", gap:"0.75rem", padding:"0.9rem 1rem", animation:"toastIn 0.28s ease-out" }}>
            <div style={{ width:"28px", height:"28px", borderRadius:"999px", display:"flex", alignItems:"center", justifyContent:"center", background: toast.type === "danger" ? "rgba(220,38,38,0.14)" : "rgba(22,163,74,0.14)", flexShrink:0 }}>
              {toast.type === "danger" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            </div>
            <div style={{ flex:1, minWidth:0, fontSize:"0.9rem", fontWeight:600, lineHeight:1.4, letterSpacing:"-0.01em" }}>{toast.message}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="step-content" key={currentStep}>
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>

          <div style={{ display:"flex", justifyContent:"space-between", marginTop:"40px", gap:"16px" }}>
            {currentStep > 1 && (
              <button type="button" onClick={handleBack}
                style={{ padding:"14px 32px", backgroundColor:"white", color: colors.polynesianBlue, border:`2px solid ${colors.polynesianBlue}`, borderRadius:"8px", fontSize:"16px", fontWeight:"600", cursor:"pointer" }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = colors.aliceBlue)}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "white")}
              >Back</button>
            )}
            {currentStep < 4 ? (
              <button type="button" onClick={handleNext}
                style={{ marginLeft:"auto", padding:"14px 32px", backgroundColor: colors.polynesianBlue, color:"white", border:"none", borderRadius:"8px", fontSize:"16px", fontWeight:"600", cursor:"pointer" }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = colors.oxfordBlue)}
                onMouseLeave={(e) => (e.target.style.backgroundColor = colors.polynesianBlue)}
              >Next</button>
            ) : (
              <button type="button" disabled={isLoading} onClick={handleSubmit}
                style={{ marginLeft:"auto", padding:"14px 32px", backgroundColor: isLoading ? colors.gray[400] : colors.sunglow, color: colors.oxfordBlue, border:"none", borderRadius:"8px", fontSize:"16px", fontWeight:"600", cursor: isLoading ? "not-allowed" : "pointer" }}
                onMouseEnter={(e) => { if (!isLoading) e.target.style.backgroundColor = colors.orange; }}
                onMouseLeave={(e) => { if (!isLoading) e.target.style.backgroundColor = colors.sunglow; }}
              >{isLoading ? "Creating Account..." : "Complete Registration"}</button>
            )}
          </div>
        </form>

        <div style={{ textAlign:"center", marginTop:"24px", fontSize:"14px", color: colors.gray[600] }}>
          Already have an account?{" "}
          <a href="/signup" style={{ color: colors.polynesianBlue, textDecoration:"none", fontWeight:"600" }}>Sign in</a>
        </div>
      </div>

      {/* Full-screen loader overlay */}
      {isLoading && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 4000, gap: "16px" }}>
          <div style={{ width: "52px", height: "52px", borderRadius: "50%", border: `4px solid rgba(255,255,255,0.25)`, borderTopColor: "white", animation: "spin 0.8s linear infinite" }} />
          <span style={{ color: "white", fontSize: "15px", fontWeight: "600", letterSpacing: "0.01em" }}>Creating your account…</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {showOtpModal && (
        <OtpVerificationModal
          email={formData.email}
          onVerify={handleOtpVerify}
          onResend={handleOtpResend}
          onBack={() => { setShowOtpModal(false); setOtpError(""); }}
          isLoading={otpLoading}
          error={otpError}
          colors={colors}
        />
      )}
    </div>
  );
}
