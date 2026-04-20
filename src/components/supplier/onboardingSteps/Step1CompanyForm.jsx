import React from "react";
import { Building2, User } from "lucide-react";

export default function Step1CompanyForm({
  colors,
  sectionCard,
  sectionHeader,
  sectionTitle,
  labelStyle,
  inputStyle,
  formData,
  handleInputChange,
  handlePhoneChange,
  handleMobileChange,
  handleOfficeChange,
  handleHqZipChange,
  handleLogoUpload,
  updateFormField,
  captchaChecked,
  setCaptchaChecked,
  businessTypes,
  fieldErrors = {},
}) {
  const errStyle = { color: "#dc2626", fontSize: "11px", marginTop: "4px" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Building2 size={18} color={colors.polynesianBlue} />
          </div>
          <h2 style={sectionTitle}>Company Information</h2>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label style={labelStyle}>Company Name <span style={{ color: "#dc2626" }}>*</span></label>
          <input type="text" name="company_name" value={formData.company_name} onChange={handleInputChange} placeholder="ABC Cold Storage Inc." style={{ ...inputStyle, ...(fieldErrors.company_name ? { borderColor: "#dc2626" } : {}) }} required />
          {fieldErrors.company_name && <p style={errStyle}>{fieldErrors.company_name}</p>}
        </div>

        <div style={{ marginBottom: "18px" }} data-error="business_type">
          <label style={labelStyle}>Business Type <span style={{ color: "#dc2626" }}>*</span></label>
          <div style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
            {businessTypes.map((bt) => {
              const selected = formData.business_type === bt.value;
              return (
                <button
                  key={bt.value}
                  type="button"
                  onClick={() => updateFormField("business_type", bt.value)}
                  style={{
                    flex: "1 1 0",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "10px",
                    padding: "14px 16px",
                    borderRadius: "10px",
                    cursor: "pointer",
                    border: `2px solid ${selected ? colors.polynesianBlue : colors.gray[200]}`,
                    backgroundColor: selected ? `${colors.polynesianBlue}08` : "white",
                    color: colors.oxfordBlue,
                    transition: "border-color 0.18s, background-color 0.18s, box-shadow 0.18s",
                    boxShadow: selected ? `0 0 0 3px ${colors.polynesianBlue}22` : "0 1px 3px rgba(0,0,0,0.06)",
                    textAlign: "left",
                  }}
                >
                  <div style={{ width: "40px", height: "40px", flexShrink: 0, borderRadius: "8px", backgroundColor: selected ? `${colors.polynesianBlue}15` : colors.gray[50], display: "flex", alignItems: "center", justifyContent: "center", transition: "background-color 0.18s" }}>
                    {bt.icon}
                  </div>
                  <span style={{ fontSize: "12px", fontWeight: selected ? "600" : "400", lineHeight: "1.35", color: selected ? colors.polynesianBlue : colors.oxfordBlue }}>
                    {bt.label}
                  </span>
                </button>
              );
            })}
          </div>
          {fieldErrors.business_type && <p style={errStyle}>{fieldErrors.business_type}</p>}
        </div>
      </div>

      <div style={{ ...sectionCard, padding: "18px 24px" }} data-error="captcha">
        <div
          onClick={() => setCaptchaChecked((p) => !p)}
          style={{ display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", userSelect: "none" }}
        >
          <div
            style={{
              width: "22px",
              height: "22px",
              borderRadius: "5px",
              flexShrink: 0,
              border: `2px solid ${captchaChecked ? colors.polynesianBlue : colors.gray[400]}`,
              backgroundColor: captchaChecked ? colors.polynesianBlue : "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.18s",
              boxShadow: captchaChecked ? `0 0 0 3px ${colors.polynesianBlue}22` : "none",
            }}
          >
            {captchaChecked && (
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M2 6.5l3.5 3.5 5.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <span style={{ fontSize: "15px", color: colors.oxfordBlue }}>I'm not a robot</span>
          <div style={{ marginLeft: "auto", display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "4px", backgroundColor: `${colors.polynesianBlue}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 3l2 3H8l2-3zm-4 5h8l-2 3H8l-2-3z" fill={colors.polynesianBlue} fillOpacity="0.7" />
              </svg>
            </div>
            <span style={{ fontSize: "9px", color: colors.gray[500], letterSpacing: "0.03em" }}>reCAPTCHA</span>
          </div>
        </div>
        {fieldErrors.captcha && <p style={errStyle}>{fieldErrors.captcha}</p>}
      </div>

      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <User size={18} color={colors.polynesianBlue} />
          </div>
          <h2 style={sectionTitle}>Primary Contact</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>First Name <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="first_name" value={formData.first_name} onChange={handleInputChange} placeholder="John" style={{ ...inputStyle, ...(fieldErrors.first_name ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.first_name && <p style={errStyle}>{fieldErrors.first_name}</p>}
            </div>
            <div>
              <label style={labelStyle}>Last Name <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="last_name" value={formData.last_name} onChange={handleInputChange} placeholder="Smith" style={{ ...inputStyle, ...(fieldErrors.last_name ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.last_name && <p style={errStyle}>{fieldErrors.last_name}</p>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Title</label>
              <input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="Head of Logistics" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="john.smith@company.com" style={{ ...inputStyle, ...(fieldErrors.email ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.email && <p style={errStyle}>{fieldErrors.email}</p>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Office Phone <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="tel" name="office_phone" value={formData.office_phone} onChange={handleOfficeChange} placeholder="(781) 254-4001" style={{ ...inputStyle, ...(fieldErrors.office_phone ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.office_phone && <p style={errStyle}>{fieldErrors.office_phone}</p>}
            </div>
            <div>
              <label style={labelStyle}>Mobile Phone <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="tel" name="mobile_phone" value={formData.mobile_phone} onChange={handleMobileChange} placeholder="(781) 254-4001" style={{ ...inputStyle, ...(fieldErrors.mobile_phone ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.mobile_phone && <p style={errStyle}>{fieldErrors.mobile_phone}</p>}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Tax ID</label>
            <input type="text" name="tax_id" value={formData.tax_id} onChange={handleInputChange} placeholder="123456789" style={inputStyle} />
          </div>
        </div>
      </div>

      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 1C6.24 1 4 3.24 4 6c0 3.75 5 11 5 11s5-7.25 5-11c0-2.76-2.24-5-5-5z" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none" strokeLinejoin="round" />
              <circle cx="9" cy="6" r="1.8" stroke={colors.polynesianBlue} strokeWidth="1.3" fill="none" />
            </svg>
          </div>
          <h2 style={sectionTitle}>Headquarters Address</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={labelStyle}>Street Address <span style={{ color: "#dc2626" }}>*</span></label>
            <input type="text" name="hq_street_address" value={formData.hq_street_address} onChange={handleInputChange} placeholder="123 Main St" style={{ ...inputStyle, ...(fieldErrors.hq_street_address ? { borderColor: "#dc2626" } : {}) }} required />
            {fieldErrors.hq_street_address && <p style={errStyle}>{fieldErrors.hq_street_address}</p>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>ZIP Code <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="hq_postal_code" value={formData.hq_postal_code} onChange={handleHqZipChange} placeholder="12345" maxLength="5" style={{ ...inputStyle, ...(fieldErrors.hq_postal_code ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.hq_postal_code && <p style={errStyle}>{fieldErrors.hq_postal_code}</p>}
            </div>
            <div>
              <label style={labelStyle}>City <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="hq_city" value={formData.hq_city} onChange={handleInputChange} placeholder="City" style={{ ...inputStyle, backgroundColor: colors.gray[50], ...(fieldErrors.hq_city ? { borderColor: "#dc2626" } : {}) }} readOnly />
              {fieldErrors.hq_city && <p style={errStyle}>{fieldErrors.hq_city}</p>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>State <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="hq_state" value={formData.hq_state} onChange={handleInputChange} placeholder="ST" maxLength="2" style={{ ...inputStyle, backgroundColor: colors.gray[50], ...(fieldErrors.hq_state ? { borderColor: "#dc2626" } : {}) }} readOnly />
              {fieldErrors.hq_state && <p style={errStyle}>{fieldErrors.hq_state}</p>}
            </div>
            <div>
              <label style={labelStyle}>Country</label>
              <input type="text" name="hq_country" value={formData.hq_country} onChange={handleInputChange} placeholder="USA" style={{ ...inputStyle, ...(fieldErrors.hq_country ? { borderColor: "#dc2626" } : {}) }} />
              {fieldErrors.hq_country && <p style={errStyle}>{fieldErrors.hq_country}</p>}
            </div>
          </div>
        </div>
      </div>

      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="4" width="14" height="10" rx="1.5" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none" />
              <circle cx="6.5" cy="8" r="1.5" stroke={colors.polynesianBlue} strokeWidth="1.2" fill="none" />
              <path d="M2 12l3.5-3 2.5 2.5 2.5-3L14 12" stroke={colors.polynesianBlue} strokeWidth="1.2" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
          <h2 style={sectionTitle}>Branding <span style={{ fontSize: "12px", fontWeight: "400", color: colors.gray[400] }}>Optional</span></h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <label style={labelStyle}>Website</label>
            <input type="url" name="website" value={formData.website} onChange={handleInputChange} placeholder="https://www.company.com" style={{ ...inputStyle, ...(fieldErrors.website ? { borderColor: "#dc2626" } : {}) }} />
            {fieldErrors.website && <p style={errStyle}>{fieldErrors.website}</p>}
          </div>

          <div>
            <label style={labelStyle}>Company Logo</label>
            <p style={{ fontSize: "12px", color: colors.gray[500], margin: "0 0 10px" }}>Shown to customers on the marketplace. PNG, JPG, or SVG up to 2 MB.</p>
            <input type="file" id="logoUpload" accept=".png,.jpg,.jpeg,.svg" onChange={handleLogoUpload} style={{ display: "none" }} />
            {formData.company_logo_preview ? (
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <img src={formData.company_logo_preview} alt="Logo preview" style={{ width: "64px", height: "64px", objectFit: "contain", borderRadius: "8px", border: `1.5px solid ${colors.gray[200]}`, padding: "4px", backgroundColor: "white" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "13px", color: colors.oxfordBlue, fontWeight: "500" }}>{formData.company_logo_file?.name}</span>
                  <button type="button" onClick={() => document.getElementById("logoUpload").click()} style={{ fontSize: "12px", color: colors.polynesianBlue, background: "none", border: "none", cursor: "pointer", padding: 0, textAlign: "left" }}>Change logo</button>
                  <button type="button" onClick={() => { updateFormField("company_logo_file", null); updateFormField("company_logo_preview", null); }} style={{ fontSize: "12px", color: "#dc2626", background: "none", border: "none", cursor: "pointer", padding: 0, textAlign: "left" }}>Remove</button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="logoUpload"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "14px", border: `1.5px dashed ${colors.gray[300]}`, borderRadius: "10px", cursor: "pointer", backgroundColor: colors.gray[50], color: colors.gray[600], fontSize: "14px", transition: "border-color 0.2s, background-color 0.2s" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = colors.polynesianBlue;
                  e.currentTarget.style.backgroundColor = `${colors.polynesianBlue}06`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = colors.gray[300];
                  e.currentTarget.style.backgroundColor = colors.gray[50];
                }}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M9 3v10M4 8l5-5 5 5" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M2 15h14" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Upload Logo
              </label>
            )}
          </div>

          <div>
            <label style={labelStyle}>Business Description</label>
            <p style={{ fontSize: "12px", color: colors.gray[500], margin: "0 0 8px" }}>What makes your facility stand out? Shown to customers on the marketplace.</p>
            <textarea
              name="summary"
              value={formData.summary}
              onChange={handleInputChange}
              placeholder="e.g., Family-owned cold storage facility serving the Tri-State area since 1985."
              maxLength={500}
              rows={4}
              style={{ ...inputStyle, resize: "vertical", lineHeight: "1.6", fontFamily: "inherit" }}
            />
            <div style={{ textAlign: "right", fontSize: "11px", color: colors.gray[400], marginTop: "4px" }}>{(formData.summary || "").length}/500</div>
          </div>

          <div>
            <label style={labelStyle}>Additional Information</label>
            <p style={{ fontSize: "12px", color: colors.gray[500], margin: "0 0 8px" }}>What else should Hendrie's and/or customers know about you to improve interactions?</p>
            <textarea
              name="additional_information"
              value={formData.additional_information}
              onChange={handleInputChange}
              placeholder="e.g., Family-owned cold storage facility serving the Tri-State area since 1985."
              maxLength={500}
              rows={4}
              style={{ ...inputStyle, resize: "vertical", lineHeight: "1.6", fontFamily: "inherit" }}
            />
            <div style={{ textAlign: "right", fontSize: "11px", color: colors.gray[400], marginTop: "4px" }}>{(formData.additional_information || "").length}/500</div>
          </div>
        </div>
      </div>
    </div>
  );
}
