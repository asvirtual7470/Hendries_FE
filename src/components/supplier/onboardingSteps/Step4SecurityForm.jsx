import React, { useState, useEffect } from "react";
import { Eye, EyeOff, Shield } from "lucide-react";

const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
    <path d="M8.5 1.5l2 2-6 6H2.5v-2l6-6z" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function Step4SecurityForm({
  colors,
  sectionCard,
  sectionHeader,
  sectionTitle,
  labelStyle,
  inputStyle,
  formData,
  handleInputChange,
  goToStep,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  businessTypes,
  showAgreedError,
  setShowAgreedError,
  fieldErrors = {},
}) {
  const errStyle = { color: "#dc2626", fontSize: "11px", marginTop: "4px" };
  const [agreedToTerms,      setAgreedToTerms]      = useState(!!formData.agreed_to_terms);
  const [agreedToOwnership,  setAgreedToOwnership]  = useState(!!formData.agreed_to_ownership);
  const [showTermsBox,       setShowTermsBox]        = useState(false);

  // sync local agreed state with parent formData changes
  useEffect(() => {
    setAgreedToTerms(!!formData.agreed_to_terms);
    setAgreedToOwnership(!!formData.agreed_to_ownership);
  }, [formData.agreed_to_terms, formData.agreed_to_ownership]);

  // ── derived values ──────────────────────────────────────────────────────────
  const bizLabel      = businessTypes?.find((b) => b.value === formData.business_type)?.label || "—";
  const contactName   = [formData.first_name, formData.last_name].filter(Boolean).join(" ") || "—";
  const hqLocation    = [formData.hq_street_address, formData.hq_city, formData.hq_state, formData.hq_postal_code].filter(Boolean).join(", ") || "—";
  const siteLocation  = [formData.street_address || formData.city, formData.state || formData.hq_state].filter(Boolean).join(", ") || "—";
  const palletsNum    = (formData.estimated_pallets || formData.estimated_total_pallet_capacity)
    ? Number(formData.estimated_pallets || formData.estimated_total_pallet_capacity).toLocaleString()
    : null;
  const isPortableOrTransport = formData.business_type === "PORTABLE_COLD_STORAGE" || formData.business_type === "COLD_STORAGE_TRANSPORT";
  const tempZoneList  = isPortableOrTransport
    ? (Array.isArray(formData.container_temperature_zone) ? formData.container_temperature_zone : [])
    : [];
  const tempZones     = isPortableOrTransport ? tempZoneList.length : (Array.isArray(formData.temperature_zone) ? formData.temperature_zone.length : 0);
  const businessServedField = formData.business_type === "PORTABLE_COLD_STORAGE" ? "business_served_portable"
    : formData.business_type === "COLD_STORAGE_TRANSPORT" ? "business_served_transport"
    : "business_served";
  const acceptedProd  = Array.isArray(formData[businessServedField]) ? formData[businessServedField].length : 0;
  // Services count: support warehouse/pallet (services_offered array) and
  // portable/transport which use row objects with `included` flags.
  let servicesCount = 0;
  if (formData.business_type === 'PORTABLE_COLD_STORAGE') {
    // portable services use `enabled` flag; the "Other" row lives at the end of the same array
    servicesCount = Array.isArray(formData.portable_container_services)
      ? formData.portable_container_services.filter((r) => r && r.enabled).length
      : 0;
  } else if (formData.business_type === 'COLD_STORAGE_TRANSPORT') {
    servicesCount = 0;
    if (Array.isArray(formData.transport_services)) {
      servicesCount = formData.transport_services.filter((r) => {
        if (!r) return false;
        if (r.included) return true;
        // only count if min_cost (or similar non-name field) has a written value
        const min = r.min_cost;
        if (typeof min === 'string' && min.trim() !== '') return true;
        if (typeof min === 'number' && !Number.isNaN(min)) return true;
        return false;
      }).length;
    }
    if (formData.transport_service_other_name && String(formData.transport_service_other_name).trim()) servicesCount += 1;
  } else {
    servicesCount = Array.isArray(formData.services_offered)  ? formData.services_offered.length  : 0;
    if (formData.other_service && String(formData.other_service).trim()) servicesCount += 1;
  }
  const fleetCount = Array.isArray(formData.transport_fleet_safety) ? formData.transport_fleet_safety.length : 0;
  const certsCount    = Array.isArray(formData.certifications)    ? formData.certifications.length    : 0;
  const companyName   = formData.company_name || "ABC Cold Storage";

  // ── sub-styles ──────────────────────────────────────────────────────────────
  const summaryCard = {
    backgroundColor: "#f0f4f8",   
    border: `1px solid #d1dce8`,
    borderRadius: "12px",
    padding: "18px 20px 12px",
  };

  const groupLbl = {
    fontSize: "9px",
    fontWeight: "800",
    color: "rgb(17, 71, 134)",
    letterSpacing: "0.09em",
    textTransform: "uppercase",
    margin: "10px 0 2px",
    padding: 0,
    paddingRight: "0px",
    paddingLeft: "8px",
  };

  const Row = ({ label, value, noBorder }) => (
    <div
      style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "7px 0",
        fontWeight: "600",
        borderBottom: "none",
        paddingLeft: "8px",
        cursor: "pointer",
      }}
      onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
      onMouseLeave={e => e.currentTarget.style.opacity = "1"}
    >
      <span style={{ fontSize: "12.5px", color: "#475569" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <span style={{ fontSize: "12.5px", fontWeight: "600", color: "#000", textAlign: "right" }}>{value}</span>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>

      {/* ── Account Security header ── */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ width: "32px", height: "32px", borderRadius: "8px", backgroundColor: `${colors.polynesianBlue}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Shield size={16} color={colors.polynesianBlue} />
        </div>
        <h2 style={{ fontSize: "18px", fontWeight: "700", color: colors.oxfordBlue, margin: 0 }}>Account Security</h2>
      </div>

      {/* ── Profile Summary card ── */}
      <div style={summaryCard}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
          <span style={{ fontSize: "16px", fontWeight: "700", color: colors.oxfordBlue }}>Profile Summary</span>
        </div>

        {/* ACCOUNT & COMPANY */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <p style={groupLbl}>Account &amp; Company</p>
              <button type="button" onClick={() => goToStep && goToStep(1)} style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }} aria-label="Edit Account & Company">
                <EditIcon />
              </button>
          </div>
        </div>
        <div style={{ paddingLeft: 0, borderBottom: "1px solid #e2eaf2", paddingBottom: "8px" }}>
          <Row label="Company"       value={companyName} />
          <Row label="Business Type" value={bizLabel} />
          <Row label="Contact"       value={contactName} />
          <Row label="Email"         value={formData.email || "—"} />
          <Row label="Headquarters"  value={hqLocation} />
        </div>

        {/* SITES */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <p style={groupLbl}>Sites (2)</p>
            <button type="button" onClick={() => goToStep && goToStep(2)} style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }} aria-label="Edit Sites">
              <EditIcon />
            </button>
          </div>
        </div>
        <div style={{ paddingLeft: 0, borderBottom: "1px solid #e2eaf2", paddingBottom: "8px" }}>
          <Row label={companyName} value={palletsNum ? `${siteLocation} — ${palletsNum} pallets` : siteLocation} />
          {isPortableOrTransport && (
            <Row label="Temperature Zones" value={tempZoneList.length > 0 ? tempZoneList.join(", ") : "—"} />
          )}
        </div>

        {/* PRODUCTS & EMERGENCY */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <p style={groupLbl}>Products &amp; Emergency</p>
            <button type="button" onClick={() => goToStep && goToStep(2)} style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }} aria-label="Edit Products & Emergency">
              <EditIcon />
            </button>
          </div>
        </div>
        <div style={{ paddingLeft: 0, borderBottom: "1px solid #e2eaf2", paddingBottom: "8px" }}>
          <Row label="Typical Business Served"  value={`${acceptedProd} selected`} />
          {/* <Row label="Specialty Products" value="-" /> */}
          {formData.business_type !== "DEDICATED_PALLET" && (
            <Row label="Emergency Storage" value={
              isPortableOrTransport
                ? `${tempZones} zone${tempZones !== 1 ? "s" : ""} `
                : palletsNum ? `${palletsNum} pallets` : "—"
            } />
          )}
        </div>

        {/* SERVICES & CERTIFICATIONS */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <p style={groupLbl}>Services &amp; Certifications</p>
            <button type="button" onClick={() => goToStep && goToStep(3)} style={{ border: "none", background: "transparent", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }} aria-label="Edit Services & Certifications">
              <EditIcon />
            </button>
          </div>
        </div>
        <div style={{ paddingLeft: 0, paddingBottom: "8px" }}>
          <Row label="Services"       value={`${servicesCount} selected`} />
          {formData.business_type === 'COLD_STORAGE_TRANSPORT' && (
            <Row label="Fleet Safety & Tracking" value={`${fleetCount} selected`} />
          )}
          {(formData.business_type === 'COLD_STORAGE_WAREHOUSE' || formData.business_type === 'DEDICATED_PALLET') && (
            <Row label="Certifications" value={certsCount > 0 ? (certsCount > 4 ? <>{formData.certifications.slice(0,4).join(", ")} <span onClick={() => { goToStep && goToStep(3); setTimeout(() => { const el = document.getElementById("cert-section"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 300); }} style={{ color: colors.polynesianBlue, fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}>+{certsCount - 4} more</span></> : formData.certifications.join(", ")) : "—"} />
          )}
        </div>
      </div>

      {/* ── Password fields ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div>
          <label style={labelStyle}>Create Password <span style={{ color: "#dc2626" }}>*</span></label>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              name="password" value={formData.password || ""}
              onChange={handleInputChange}
              placeholder="Min. 8 characters"
              style={{ ...inputStyle, paddingRight: "44px", ...(fieldErrors.password ? { borderColor: "#dc2626" } : {}) }}
              required
            />
            <button type="button" onClick={() => setShowPassword(p => !p)}
              style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", cursor: "pointer", color: colors.gray[500], display: "flex", padding: 0 }}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.password
            ? <p style={errStyle}>{fieldErrors.password}</p>
            : <p style={{ fontSize: "12px", color: colors.gray[500], marginTop: "5px", marginBottom: 0 }}>Must be at least 8 characters with one uppercase letter and one special character</p>
          }
        </div>

        <div>
          <label style={labelStyle}>Confirm Password <span style={{ color: "#dc2626" }}>*</span></label>
          <div style={{ position: "relative" }}>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirm_password" value={formData.confirm_password || ""}
              onChange={handleInputChange}
              placeholder="Re-enter password"
              style={{ ...inputStyle, paddingRight: "44px", ...(fieldErrors.confirm_password ? { borderColor: "#dc2626" } : {}) }}
              required
            />
            <button type="button" onClick={() => setShowConfirmPassword(p => !p)}
              style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", cursor: "pointer", color: colors.gray[500], display: "flex", padding: 0 }}>
              {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.confirm_password && <p style={errStyle}>{fieldErrors.confirm_password}</p>}
        </div>
      </div>

      {/* ── Terms — checkbox style matching screenshot ── */}
      <div style={{
        border: `1px solid #d1dce8`,
        borderRadius: "10px",
        padding: "16px 18px",
        backgroundColor: "#f8fafc",
        display: "flex", flexDirection: "column", gap: "12px",
      }}>
        <p style={{ fontSize: "12.5px", color: colors.gray[600], margin: 0, lineHeight: "1.5" }}>
          Before you can complete your registration, you must accept the Hendries Terms of Service.
        </p>

        {/* Ownership confirmation checkbox */}
        <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer", userSelect: "none" }}>
          <div
            onClick={() => {
              const next = !agreedToOwnership;
              setAgreedToOwnership(next);
              handleInputChange && handleInputChange({ target: { name: "agreed_to_ownership", value: next } });
            }}
            style={{
              width: "18px", height: "18px", borderRadius: "4px", flexShrink: 0, marginTop: "2px",
              border: `2px solid ${agreedToOwnership ? colors.polynesianBlue : "#94a3b8"}`,
              backgroundColor: agreedToOwnership ? colors.polynesianBlue : "white",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
              boxShadow: agreedToOwnership ? `0 0 0 3px ${colors.polynesianBlue}22` : "none",
            }}
          >
            {agreedToOwnership && (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1.5 5l2.5 2.5 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <span style={{ fontSize: "13px", color: colors.gray[700], lineHeight: "1.55" }}>
            I confirm that the products and/or services I list with Hendrie's are fully owned and operated by myself or the company I represent and are not lease, sub-leased, or owned by another party.
          </span>
        </label>

        {fieldErrors.agreed_to_ownership && !agreedToOwnership && (
          <div style={{ color: "#dc2626", fontSize: "13px", paddingLeft: "4px" }}>
            {fieldErrors.agreed_to_ownership}
          </div>
        )}

        {/* I Agree — checkbox row */}
        <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", userSelect: "none" }}>
            <div
            onClick={() => {
              const next = !agreedToTerms;
              setAgreedToTerms(next);
              // propagate to parent form state
              handleInputChange && handleInputChange({ target: { name: 'agreed_to_terms', value: next } });
              // clear inline error when user toggles
              setShowAgreedError && setShowAgreedError(false);
            }}
            style={{
              width: "18px", height: "18px", borderRadius: "4px", flexShrink: 0,
              border: `2px solid ${agreedToTerms ? colors.polynesianBlue : "#94a3b8"}`,
              backgroundColor: agreedToTerms ? colors.polynesianBlue : "white",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
              boxShadow: agreedToTerms ? `0 0 0 3px ${colors.polynesianBlue}22` : "none",
            }}
          >
            {agreedToTerms && (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1.5 5l2.5 2.5 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <span style={{ fontSize: "13.5px", fontWeight: "500", color: colors.polynesianBlue }}>I Agree</span>
        </label>

        {showAgreedError && !agreedToTerms && (
          <div style={{ color: "#dc2626", fontSize: "13px", marginTop: "6px", paddingLeft: "4px" }}>
            Please accept the Terms of Service to continue.
          </div>
        )}

        {/* View Terms link */}
        <button
          type="button"
          onClick={() => setShowTermsBox(v => !v)}
          style={{ background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left", fontSize: "13.5px", color: colors.polynesianBlue, fontWeight: "400", textDecoration: "underline" }}
        >
          View Terms
        </button>

        {/* Expandable terms text */}
        {showTermsBox && (
          <div style={{ fontSize: "12px", color: colors.gray[600], lineHeight: "1.6", backgroundColor: "white", border: `1px solid #e2eaf2`, borderRadius: "8px", padding: "12px 14px", maxHeight: "120px", overflowY: "auto" }}>
            By registering as a supplier on the Hendries platform, you agree to provide accurate and up-to-date information about your facilities and services. You agree to fulfill quote requests in good faith and maintain the certifications and capabilities listed. Hendries reserves the right to suspend accounts for inaccurate information or failure to meet service commitments.
          </div>
        )}
      </div>

      {/* ── Disclaimer ── */}
      <p style={{ fontSize: "13px", color: colors.gray[600], lineHeight: "1.6", margin: 0 }}>
        By creating an account, you agree to receive quote requests from customers looking for cold storage solutions.
        You can manage your notification preferences in your account settings.
      </p>

    </div>
  );
}