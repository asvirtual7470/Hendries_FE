import React, { useState } from "react";
import { MapPin, Building2 } from "lucide-react";
import PortableColdStorageFields from "./PortableColdStorageFields";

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

const SHIPPING_TAGS = [
  "Inbound Freight",
  "Outbound Freight",
  "LTL (Less Than Truckload)",
  "FTL (Full Truckload)",
  "Drayage",
  "No Internal Shipping",
  "Contract w/ Logistics Company",
];

const FACILITY_SECURITY_OPTIONS = [
  "24/7 Security Monitoring",
  "CCTV Surveillance",
  "Gated Access",
  "On-site Security Guard",
  "Fire Suppression System",
  "Alarm System",
  "Temperature Monitoring Alerts",
  "Backup Power Generator",
];

const FACILITY_TYPICAL_TAGS = [
  "Public Warehouse",
  "Private Warehouse",
  "Mobile Work Center",
  "Distribution Center",
  "Dedicated Pallet Center",
  "Other",
];

export default function Step2FacilityForm({
  colors,
  sectionCard,
  sectionHeader,
  sectionTitle,
  labelStyle,
  inputStyle,
  formData,
  businessType,
  handleInputChange,
  handleZipChange,
  fieldErrors = {},
  sameAsHQ = false,
  setSameAsHQ,
}) {
  const errStyle = { color: "#dc2626", fontSize: "11px", marginTop: "4px" };
  const [customBusiness, setCustomBusiness] = useState("");
  const [sqFtView, setSqFtView] = useState(true); // toggle sq ft / cu ft label
  const prevSameAsHQ = React.useRef(sameAsHQ);
  const isFirstRender = React.useRef(true);
  const uncheckedByZip = React.useRef(false);

  // Wrap zip handler: uncheck "Same as HQ" when user types zip manually
  const handleZipInput = (e) => {
    if (sameAsHQ) {
      uncheckedByZip.current = true;
      setSameAsHQ(false);
    }
    handleZipChange(e);
  };

  const currentBusinessType = businessType || formData.business_type;
  const isWarehouse = currentBusinessType === "COLD_STORAGE_WAREHOUSE";
  const isPallet = currentBusinessType === "DEDICATED_PALLET";
  const isPortable = currentBusinessType === "PORTABLE_COLD_STORAGE";
  const isTransport = currentBusinessType === "COLD_STORAGE_TRANSPORT";
  const showWarehouseStyleSiteDetails = isWarehouse || isPallet;
  const isChainFacility = (formData.chain_facility || "No").toString() === "Yes";

  const sitesTitle = isWarehouse
    ? "Cold Storage Warehouse — Sites & Locations"
    : isPallet
    ? "Dedicated Pallet Services — Sites & Locations"
    : isPortable
    ? "Portable Cold Storage — Sites & Locations"
    : isTransport
    ? "Cold Storage Transport — Sites & Locations"
    : "Supplier — Sites & Locations";

  const sitesSubtitle = showWarehouseStyleSiteDetails
    ? "Set up your warehouse sites. Each site has its own address, capacity, and storage zones."
    : "Set up your operating site details and service area location.";

  // helpers to toggle array fields
  const toggleTag = (field, value) => {
    const arr = formData[field] || [];
    handleInputChange({
      target: {
        name: field,
        value: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      },
    });
  };

  const addCustomBusiness = (field = "business_served") => {
    const val = customBusiness.trim();
    if (!val) return;
    const arr = Array.isArray(formData[field]) ? formData[field] : [];
    if (!arr.includes(val)) {
      handleInputChange({ target: { name: field, value: [...arr, val] } });
    }
    setCustomBusiness("");
  };

  const tagBase = {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    cursor: "pointer",
    border: "1.5px solid",
    transition: "all 0.15s",
    userSelect: "none",
    whiteSpace: "nowrap",
  };

  const activeTag = {
    ...tagBase,
    borderColor: colors.polynesianBlue,
    backgroundColor: `${colors.polynesianBlue}12`,
    color: colors.polynesianBlue,
    fontWeight: "600",
  };

  const inactiveTag = {
    ...tagBase,
    borderColor: colors.gray[300],
    backgroundColor: "white",
    color: colors.oxfordBlue,
    fontWeight: "400",
  };

  const selectStyle = {
    ...inputStyle,
    cursor: "pointer",
    appearance: "auto",
  };

  // when user toggles "Same as HQ", populate or clear facility address fields
  React.useEffect(() => {
    if (isFirstRender.current) {
      // skip on mount — only react to explicit user toggle
      isFirstRender.current = false;
      prevSameAsHQ.current = sameAsHQ;
      return;
    }
    if (sameAsHQ && !prevSameAsHQ.current) {
      // user just checked the box — populate from HQ
      handleInputChange({ target: { name: "street_address", value: formData.hq_street_address || "" } });
      handleZipChange({ target: { value: formData.hq_postal_code || "" } });
      if (formData.hq_city) handleInputChange({ target: { name: "city", value: formData.hq_city } });
      if (formData.hq_state) handleInputChange({ target: { name: "state", value: formData.hq_state } });
    } else if (!sameAsHQ && prevSameAsHQ.current && !uncheckedByZip.current) {
      // user explicitly unchecked the box — clear fields
      handleInputChange({ target: { name: "street_address", value: "" } });
      handleInputChange({ target: { name: "suite_unit", value: "" } });
      handleInputChange({ target: { name: "zip_code", value: "" } });
      handleInputChange({ target: { name: "city", value: "" } });
      handleInputChange({ target: { name: "state", value: "" } });
    }
    uncheckedByZip.current = false;
    prevSameAsHQ.current = sameAsHQ;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sameAsHQ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* ── Page header ── */}
      <div>
        <h2 style={{ fontSize: "20px", fontWeight: "700", color: colors.oxfordBlue, margin: "0 0 4px" }}>
          {sitesTitle}
        </h2>
        <p style={{ fontSize: "13px", color: colors.gray[500], margin: 0 }}>
          {sitesSubtitle}
        </p>
      </div>

      {/* ── Site name banner ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        backgroundColor: colors.oxfordBlue, borderRadius: "10px",
        padding: "12px 18px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <MapPin size={16} color="white" />
          <span style={{ color: "white", fontWeight: "600", fontSize: "15px" }}>Main Warehouse</span>
        </div>
        <span style={{
          backgroundColor: colors.polynesianBlue, color: "white",
          fontSize: "11px", fontWeight: "600", padding: "3px 10px",
          borderRadius: "999px",
        }}>1 zone</span>
      </div>

      {/* ── Site Address + Facility Overview — combined card ── */}
      <div style={sectionCard}>

        {/* Site Address header */}
        <div style={{ ...sectionHeader, justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <MapPin size={18} color={colors.polynesianBlue} />
            </div>
            <h2 style={sectionTitle}>Site Address</h2>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: "7px", cursor: "pointer", fontSize: "13px", color: colors.gray[600], userSelect: "none" }}>
            <input
              type="checkbox"
              checked={sameAsHQ}
              onChange={(e) => setSameAsHQ(e.target.checked)}
              style={{ width: "15px", height: "15px", accentColor: colors.polynesianBlue, cursor: "pointer" }}
            />
            Same as HQ
          </label>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "28px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Street Address <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="street_address" value={formData.street_address || ""} onChange={handleInputChange} placeholder="123 Lazell St" style={{ ...inputStyle, ...(fieldErrors.street_address ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.street_address && <p style={errStyle}>{fieldErrors.street_address}</p>}
            </div>
            <div>
              <label style={labelStyle}>Suite / Unit</label>
              <input type="text" name="suite_unit" value={formData.suite_unit || ""} onChange={handleInputChange} placeholder="Optional" style={inputStyle} />
            </div>
          </div>

          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>ZIP <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="zip_code" value={formData.zip_code || ""} onChange={handleZipInput} placeholder="02043" maxLength="5" style={{ ...inputStyle, ...(fieldErrors.zip_code ? { borderColor: "#dc2626" } : {}) }} required />
              {fieldErrors.zip_code && <p style={errStyle}>{fieldErrors.zip_code}</p>}
            </div>
            <div>
              <label style={labelStyle}>City <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="city" value={formData.city || ""} onChange={handleInputChange} placeholder="Hingham" style={{ ...inputStyle, backgroundColor: colors.gray[50], ...(fieldErrors.city ? { borderColor: "#dc2626" } : {}) }} readOnly required />
              {fieldErrors.city && <p style={errStyle}>{fieldErrors.city}</p>}
            </div>
            <div>
              <label style={labelStyle}>State <span style={{ color: "#dc2626" }}>*</span></label>
              <input type="text" name="state" value={formData.state || ""} onChange={handleInputChange} placeholder="MA" maxLength="2" style={{ ...inputStyle, backgroundColor: colors.gray[50], ...(fieldErrors.state ? { borderColor: "#dc2626" } : {}) }} readOnly required />
              {fieldErrors.state && <p style={errStyle}>{fieldErrors.state}</p>}
            </div>
          </div>
        </div>

        {showWarehouseStyleSiteDetails && (
          <>
            {/* Divider */}
            <div style={{ borderTop: `1.5px solid ${colors.gray[200]}`, marginBottom: "24px" }} />

            {/* Facility Overview header */}
            <div style={{ ...sectionHeader, justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Building2 size={18} color={colors.polynesianBlue} />
                </div>
                <h2 style={sectionTitle}>Facility Overview</h2>
              </div>
              {!isPallet && (
                <div style={{ display: "flex", borderRadius: "7px", overflow: "hidden", border: `1.5px solid ${colors.gray[200]}` }}>
                  {["ft/s", "cu/m"].map((label, i) => (
                    <button key={label} type="button"
                      onClick={() => setSqFtView(i === 0)}
                      style={{
                        padding: "4px 12px", fontSize: "12px", fontWeight: "600", border: "none", cursor: "pointer",
                        backgroundColor: (i === 0 ? sqFtView : !sqFtView) ? colors.polynesianBlue : "white",
                        color: (i === 0 ? sqFtView : !sqFtView) ? "white" : colors.gray[500],
                        transition: "all 0.15s",
                      }}
                    >{label}</button>
                  ))}
                </div>
              )}
            </div>

            {isPallet ? (
              // Simplified Facility Overview for Dedicated Pallet
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <label style={labelStyle}>Loading Bay?</label>
                    <select name="loading_bay" value={formData.loading_bay || "No"} onChange={handleInputChange} style={selectStyle}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Chain Facility?</label>
                    <select name="chain_facility" value={formData.chain_facility || "No"} onChange={handleInputChange} style={selectStyle}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>

                {isChainFacility && (
                  <div>
                    <label style={labelStyle}>{isChainFacility ? <span>Store ID <span style={{ color: "#dc2626" }}>*</span></span> : "Store ID"}</label>
                    <input type="number" name="store_number" value={formData.store_number || ""} onChange={handleInputChange} placeholder="1" min="1" style={{ ...inputStyle, ...(fieldErrors.store_number ? { borderColor: "#dc2626" } : {}) }} />
                    {fieldErrors.store_number && <p style={errStyle}>{fieldErrors.store_number}</p>}
                  </div>
                )}

                <div>
                  <p style={{ fontSize: "13px", fontWeight: 600, margin: "6px 0" }}>Facility's Typical Business</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                    {FACILITY_TYPICAL_TAGS.map((tag) => {
                      const checked = (formData.facility_business || []).includes(tag);
                      return (
                        <label key={tag} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                          <input type="checkbox" checked={checked} onChange={() => toggleTag('facility_business', tag)} style={{ width: 16, height: 16, accentColor: colors.polynesianBlue }} />
                          <span style={{ fontSize: 13, color: colors.oxfordBlue }}>{tag}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              // existing full Facility Overview for warehouse
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                  <div>
                    <label style={labelStyle}>Total sq ft</label>
                    <input type="number" name="facility_square_feet" value={formData.facility_square_feet || ""} onChange={handleInputChange} placeholder="50000" min="0" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Total cu ft</label>
                    <input type="number" name="facility_cubic_feet" value={formData.facility_cubic_feet || ""} onChange={handleInputChange} placeholder="500000" min="0" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Total Estimated Pallets</label>
                    <input type="number" name="estimated_pallets" value={formData.estimated_pallets || ""} onChange={handleInputChange} placeholder="5000" min="0" style={{ ...inputStyle, borderColor: `${colors.polynesianBlue}60` }} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <label style={labelStyle}>Loading Bay?</label>
                    <select name="loading_bay" value={formData.loading_bay || "No"} onChange={handleInputChange} style={selectStyle}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Can store stackable pallets?</label>
                    <select name="store_stack_able_pallets" value={formData.store_stack_able_pallets || "No"} onChange={handleInputChange} style={selectStyle}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <label style={labelStyle}>Chain Facility?</label>
                    <select name="chain_facility" value={formData.chain_facility || "No"} onChange={handleInputChange} style={selectStyle}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  {isChainFacility && (
                    <div>
                      <label style={labelStyle}>{isChainFacility ? <span>Store ID <span style={{ color: "#dc2626" }}>*</span></span> : "Store ID"}</label>
                      <input type="number" name="store_number" value={formData.store_number || ""} onChange={handleInputChange} placeholder="1" min="1" style={inputStyle} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

      </div>
      {/* When not showing the full Facility Overview, show minimal Chain/Store fields for portable/transport */}
      {!showWarehouseStyleSiteDetails && (isPortable || isTransport) && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Building2 size={18} color={colors.polynesianBlue} />
            </div>
            <h2 style={sectionTitle}>Facility Overview</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Chain Facility?</label>
              <select name="chain_facility" value={formData.chain_facility || "No"} onChange={handleInputChange} style={selectStyle}>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            {isChainFacility && (
              <div>
                <label style={labelStyle}>{isChainFacility ? "Store ID *" : "Store ID"}</label>
                <input type="number" name="store_number" value={formData.store_number || ""} onChange={handleInputChange} placeholder="1" min="1" style={{ ...inputStyle, ...(fieldErrors.store_number ? { borderColor: "#dc2626" } : {}) }} />
                {fieldErrors.store_number && <p style={errStyle}>{fieldErrors.store_number}</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Typical Businesses Served card ── */}
      {(showWarehouseStyleSiteDetails || isPortable || isTransport) && (
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="7" r="3" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none"/>
              <path d="M2 16c0-3.31 3.13-6 7-6s7 2.69 7 6" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
            </svg>
          </div>
          <h2 style={sectionTitle}>Typical Businesses Served</h2>
        </div>
        {(() => {
          const businessField = isPortable ? "business_served_portable" : isTransport ? "business_served_transport" : "business_served";
          return (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                {BUSINESS_TAGS.map((tag) => {
                  const active = (formData[businessField] || []).includes(tag);
                  return (
                    <span key={tag} style={active ? activeTag : inactiveTag} onClick={() => toggleTag(businessField, tag)}>
                      {tag}
                    </span>
                  );
                })}
                {/* custom tags */}
                {(formData[businessField] || []).filter((t) => !BUSINESS_TAGS.includes(t)).map((tag) => (
                  <span key={tag} style={{ ...activeTag, gap: "6px" }}>
                    {tag}
                    <span
                      onClick={(e) => { e.stopPropagation(); toggleTag(businessField, tag); }}
                      style={{ fontWeight: "700", fontSize: "14px", lineHeight: 1, cursor: "pointer", opacity: 0.7 }}
                    >×</span>
                  </span>
                ))}
              </div>

              {/* Add custom */}
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  type="text"
                  value={customBusiness}
                  onChange={(e) => setCustomBusiness(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomBusiness(businessField))}
                  placeholder="Add other..."
                  style={{ ...inputStyle, width: "180px", padding: "7px 12px", fontSize: "13px" }}
                />
                <button type="button" onClick={() => addCustomBusiness(businessField)} style={{
                  padding: "7px 14px", backgroundColor: colors.polynesianBlue, color: "white",
                  border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: "600", cursor: "pointer",
                }}>+ Add</button>
              </div>
            </>
          );
        })()}
      </div>
      )}

      {/* ── Shipping Services card ── */}
      {showWarehouseStyleSiteDetails && (
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="1" y="6" width="12" height="8" rx="1.5" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none"/>
              <path d="M13 9h2.5l2 3v2h-4.5V9z" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
              <circle cx="4.5" cy="15.5" r="1.5" stroke={colors.polynesianBlue} strokeWidth="1.3" fill="none"/>
              <circle cx="14" cy="15.5" r="1.5" stroke={colors.polynesianBlue} strokeWidth="1.3" fill="none"/>
            </svg>
          </div>
          <h2 style={sectionTitle}>Shipping Services</h2>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {SHIPPING_TAGS.map((tag) => {
            const active = (formData.shipping_services || []).includes(tag);
            // special coloring for warning/info tags
            const isWarning = tag === "No Internal Shipping";
            const isInfo = tag === "Contract w/ Logistics Company";
            const specialActive = {
              ...activeTag,
              borderColor: isWarning ? "#dc2626" : isInfo ? colors.polynesianBlue : colors.polynesianBlue,
              backgroundColor: isWarning ? "#dc262612" : isInfo ? `${colors.polynesianBlue}12` : `${colors.polynesianBlue}12`,
              color: isWarning ? "#dc2626" : isInfo ? colors.polynesianBlue : colors.polynesianBlue,
            };
            return (
              <span key={tag} style={active ? specialActive : inactiveTag} onClick={() => toggleTag("shipping_services", tag)}>
                {tag}
              </span>
            );
          })}
        </div>
      </div>
      )}

      {/* ── Facility Security card ── */}
      {!isPortable && !isTransport && (
      <div style={sectionCard}>
        <div style={sectionHeader}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1L2 4v5c0 4.25 2.95 8.22 7 9 4.05-.78 7-4.75 7-9V4L9 1z" stroke={colors.polynesianBlue} strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
              <path d="M6 9l2 2 4-4" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2 style={sectionTitle}>Facility Security</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0px" }}>
          {FACILITY_SECURITY_OPTIONS.map((label, idx, arr) => {
            const selected = formData.facility_security || [];
            const isOn = selected.includes(label);
            return (
              <div key={label} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "13px 0",
                borderBottom: idx < arr.length - 1 ? `1px solid ${colors.gray[100]}` : "none",
              }}>
                <span style={{ fontSize: "14px", color: colors.oxfordBlue }}>{label}</span>
                {/* Toggle switch */}
                <div
                  onClick={() => toggleTag("facility_security", label)}
                  style={{
                    width: "42px", height: "24px", borderRadius: "999px", cursor: "pointer",
                    backgroundColor: isOn ? colors.polynesianBlue : colors.gray[300],
                    position: "relative", flexShrink: 0,
                    transition: "background-color 0.2s",
                  }}
                >
                  <div style={{
                    position: "absolute", top: "3px",
                    left: isOn ? "21px" : "3px",
                    width: "18px", height: "18px", borderRadius: "50%",
                    backgroundColor: "white",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    transition: "left 0.2s",
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* Portable cold storage specific fields */}
      {(isPortable || isTransport) && (
        <PortableColdStorageFields
          colors={colors}
          sectionCard={sectionCard}
          sectionHeader={sectionHeader}
          sectionTitle={sectionTitle}
          labelStyle={labelStyle}
          inputStyle={inputStyle}
          formData={formData}
          handleInputChange={handleInputChange}
        />
      )}

    </div>
  );
}