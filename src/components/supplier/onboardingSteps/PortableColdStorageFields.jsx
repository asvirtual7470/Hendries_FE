import React from "react";

const CONTAINER_TYPES = ["Semi-Portable", "Trailers", "Pallet Door", "Other"];
const TEMP_ZONES = ["Freezer", "Refrigerated", "Freezer/Refrigerated", "Other"];
const BUSINESS_TAGS = [
  "Restaurants & Catering",
  "Grocery & Retail",
  "Food Distribution",
  "Manufacturing",
  "Healthcare & Pharma",
  "Hotels & Hospitality",
  "Schools & Education",
  "Event Services",
];

const REGULATORY_OPTIONS = ["FDA", "GSA", "USDA", "OSHA", "PCQI", "SQF", "DOT", "FMCSA", "Other"];

export default function PortableColdStorageFields({
  colors,
  sectionCard,
  sectionHeader,
  sectionTitle,
  labelStyle,
  inputStyle,
  formData,
  handleInputChange,
}) {
  const toggleArrayField = (field, value) => {
    const arr = Array.isArray(formData[field]) ? formData[field] : [];
    const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
    handleInputChange({ target: { name: field, value: next } });
  };

  const addCustomBusiness = (val) => {
    const trimmed = (val || "").trim();
    if (!trimmed) return;
    const arr = Array.isArray(formData.business_served_portable) ? formData.business_served_portable : [];
    if (!arr.includes(trimmed)) handleInputChange({ target: { name: "business_served_portable", value: [...arr, trimmed] } });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Container Fleet */}
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="1" y="4" width="12" height="8" rx="1" stroke={colors.polynesianBlue} strokeWidth="1.5" />
              <path d="M13 8h3v4a1 1 0 01-1 1h-2V8z" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="5" cy="13" r="1" stroke={colors.polynesianBlue} strokeWidth="1.3" />
              <circle cx="12" cy="13" r="1" stroke={colors.polynesianBlue} strokeWidth="1.3" />
            </svg>
          </div>
          <h2 style={sectionTitle}>Container Fleet</h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <label style={labelStyle}>Container Type <span style={{ color: colors.gray[500], fontSize: 12 }}>*</span></label>
            <div style={{ display: "flex", gap: "16px", flexWrap: "nowrap", alignItems: "center" }}>
              {CONTAINER_TYPES.map((t) => {
                const active = (formData.container_types || []).includes(t);
                return (
                  <label key={t} style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                    <input type="checkbox" checked={active} onChange={() => toggleArrayField("container_types", t)} style={{ width: 14, height: 14, accentColor: colors.polynesianBlue }} />
                    <span style={{ fontSize: 13, color: colors.oxfordBlue }}>{t}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Temperature Zone <span style={{ color: colors.gray[500], fontSize: 12 }}>*</span></label>
            <div style={{ display: "flex", gap: "16px", flexWrap: "nowrap", alignItems: "center" }}>
              {TEMP_ZONES.map((z) => {
                const active = (formData.container_temperature_zone || []).includes(z);
                return (
                  <label key={z} style={{ display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                    <input type="checkbox" checked={active} onChange={() => toggleArrayField("container_temperature_zone", z)} style={{ width: 14, height: 14, accentColor: colors.polynesianBlue }} />
                    <span style={{ fontSize: 13, color: colors.oxfordBlue }}>{z}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Service Radius (miles)</label>
            <input type="number" min="0" name="service_radius" value={formData.service_radius || ""} onChange={handleInputChange} placeholder="e.g., 50" style={inputStyle} />
          </div>
        </div>
      </div>

      {/* Chain facility and store number moved to Step2FacilityForm to avoid duplication */}

      {/* Typical Businesses Served moved to parent Step2 so it can be shared across business types */}

      {/* Regulatory Compliance */}
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 2l5 2v4c0 3-2.5 6-5 6s-5-3-5-6V4l5-2z" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none" strokeLinejoin="round" />
              <path d="M6.2 8.5l1.6 1.6 3-3" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 style={sectionTitle}>Regulatory Compliance</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
          {REGULATORY_OPTIONS.map((opt) => {
            const active = (formData.regulatory_compliance || []).includes(opt);
            return (
              <label key={opt} style={{ display: "flex", gap: "8px", alignItems: "center", cursor: "pointer" }}>
                <input type="checkbox" checked={active} onChange={() => toggleArrayField("regulatory_compliance", opt)} style={{ width: 14, height: 14, accentColor: colors.polynesianBlue }} />
                <span style={{ fontSize: 13, color: colors.oxfordBlue }}>{opt}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
