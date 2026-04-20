import React, { useState } from "react";
import { FileCheck } from "lucide-react";

export default function Step3ServicesForm({
  colors,
  sectionCard,
  sectionHeader,
  sectionTitle,
  labelStyle,
  inputStyle,
  checkboxRowStyle,
  formData,
  businessType,
  handleCheckboxChange,
  handleInputChange,
  temperatureZoneOptions,
  serviceOptions,
  certificationOptions,
  productCategories,
  stepMode = "all",
}) {
  const [otherService, setOtherService] = useState(formData.other_service || "");

  React.useEffect(() => {
    setOtherService(formData.other_service || "");
  }, [formData.other_service]);

  const currentBusinessType = businessType || formData.business_type;
  const isWarehouse = currentBusinessType === "COLD_STORAGE_WAREHOUSE";
  const isPallet    = currentBusinessType === "DEDICATED_PALLET";
  const isPortable  = currentBusinessType === "PORTABLE_COLD_STORAGE";
  const isTransport = currentBusinessType === "COLD_STORAGE_TRANSPORT";

  // For portable business type we only show the Services & Availability block.
  const showTemperatureZones  = !isTransport && !isPortable;
  const showServicesOffered   = !isPortable && !isTransport;
  const showCertifications    = !isTransport && !isPortable;
  const showProductCategories = !isPortable && (isWarehouse || isPallet);
  const showPricing           = !isTransport && !isPortable;

  const showServicesSections = stepMode === "all" || stepMode === "services";
  const showProductsSections = stepMode === "all" || stepMode === "products";

  const selectedTemperatureZones = Array.isArray(formData?.temperature_zone)
    ? formData.temperature_zone
    : [];
  const selectedServices = Array.isArray(formData?.services_offered)
    ? formData.services_offered
    : [];
  const selectedCertifications = Array.isArray(formData?.certifications)
    ? formData.certifications
    : [];

  // Ensure services list reflects selected business type (portable vs others)
  const effectiveServiceOptions = (() => {
    const bt = currentBusinessType;
    if (bt === "PORTABLE_COLD_STORAGE") {
      return [
        "LPN Tracking",
        "Short-Term Storage",
        "Custom Labeling",
        "Overnight Emergency Shipping",
        "Transloading",
        "Repacking",
      ];
    }
    if (bt === "COLD_STORAGE_WAREHOUSE") {
      return [
        "LPN Tracking",
        "Cross Docking",
        "Short-Term Storage",
        "Custom Labeling",
        "Overnight Emergency Shipping",
        "Pallet Selection",
        "Transloading",
        "Repacking",
        "Case Picking",
        "Blast Freezing",
      ];
    }
    if (bt === "DEDICATED_PALLET") {
      return [
        "LPN Tracking",
        "Cross Docking",
        "Short-Term Storage",
        "Custom Labeling",
        "Overnight Emergency Shipping",
        "Pallet Selection",
        "Transloading",
        "Repacking",
        "Case Picking",
        "Blast Freezing",
      ];
    }
    if (bt === "COLD_STORAGE_TRANSPORT") {
      return [
        "LPN Tracking",
        "Cross Docking",
        "Overnight Emergency Shipping",
        "Transloading",
        "Case Picking",
      ];
    }
    return serviceOptions;
  })();

  const SERVICES_LIST = [
    "Delivery & Setup",
    "Electrical Disconnect",
    "Generator / Backup Power",
    "Pickup & Removal",
    "Maintenance & Repair",
    "Electrical Hookup",
    "Remote Temperature Monitoring",
  ];

  const updatePortableServiceAt = (index, patch) => {
    const raw = Array.isArray(formData.portable_container_services) ? [...formData.portable_container_services] : [];
    const prev = SERVICES_LIST.map((n, i) => (raw[i] ? { ...raw[i] } : { name: n, enabled: false, includedInCost: false, minimumCost: null }));
    // preserve the Other row (index 7) if it exists
    if (raw[SERVICES_LIST.length]) {
      prev[SERVICES_LIST.length] = raw[SERVICES_LIST.length];
    }
    const existing = raw[index] || (index < SERVICES_LIST.length ? { name: SERVICES_LIST[index], enabled: false, includedInCost: false, minimumCost: null } : { name: "", enabled: false, includedInCost: false, minimumCost: null });
    prev[index] = { ...existing, ...patch };
    handleInputChange({ target: { name: "portable_container_services", value: prev } });
  };

  const TRANSPORT_SERVICES = [
    "Drop-Off Service",
    "Roadside Repair",
    "Pick-Up Service",
    "Roadside Assistance",
  ];

  const updateTransportServiceAt = (index, patch) => {
    const raw = Array.isArray(formData.transport_services) ? [...formData.transport_services] : [];
    const prev = TRANSPORT_SERVICES.map((n, i) => (raw[i] ? { ...raw[i] } : { name: n, enabled: false, min_cost: "" }));
    const row = prev[index] || { name: TRANSPORT_SERVICES[index] || "Other", enabled: false, min_cost: "" };
    prev[index] = { ...row, ...patch };
    handleInputChange({ target: { name: "transport_services", value: prev } });
  };

  // Ensure UI always shows the full default rows, merging any existing data
  const portableRows = (() => {
    const raw = Array.isArray(formData.portable_container_services) ? [...formData.portable_container_services] : [];
    return SERVICES_LIST.map((n, i) => (raw[i] ? raw[i] : { name: n, enabled: false, includedInCost: false, minimumCost: null }));
  })();

  const transportRows = (() => {
    const raw = Array.isArray(formData.transport_services) ? [...formData.transport_services] : [];
    return TRANSPORT_SERVICES.map((n, i) => (raw[i] ? raw[i] : { name: n, enabled: false, min_cost: "" }));
  })();

  // ── shared tag styles ───────────────────────────────────────────────────────
  const tagBase = {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 16px",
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

  // ── vertical checkbox row (full-width bordered) ─────────────────────────────
  const verticalCheckRow = (checked) => ({
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "11px 14px",
    border: `1px solid ${colors.gray[200]}`,
    borderRadius: "8px",
    cursor: "pointer",
    backgroundColor: checked ? `${colors.polynesianBlue}06` : "white",
    marginBottom: "6px",
    transition: "background-color 0.15s",
  });

  // right-aligned label + toggle row (for transport fleet toggles)
  const rightCheckRow = (checked) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "8px 0",
    cursor: "pointer",
    marginBottom: "6px",
  });

  // simple inline toggle switch styled to match existing UI
  const ToggleSwitch = ({ checked, onChange }) => {
    const trackStyle = {
      width: 44,
      height: 26,
      borderRadius: 999,
      backgroundColor: checked ? colors.polynesianBlue : colors.gray[200],
      padding: 3,
      display: "flex",
      alignItems: "center",
      cursor: "pointer",
      transition: "background-color 0.15s",
    };
    const thumbStyle = {
      width: 20,
      height: 20,
      borderRadius: 999,
      backgroundColor: "white",
      boxShadow: `0 1px 2px ${colors.gray[300]}`,
      transform: checked ? "translateX(18px)" : "translateX(0px)",
      transition: "transform 0.12s",
    };

    const handleKey = (e) => {
      if (e.key === "Enter" || e.key === " ") onChange();
    };

    return (
      <div role="switch" tabIndex={0} aria-checked={checked} onKeyDown={handleKey} onClick={onChange} style={trackStyle}>
        <div style={thumbStyle} />
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* ── Services Offered — vertical list + Other field ── */}
      {showServicesSections && showServicesOffered && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M2 5h14M2 9h10M2 13h7" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 style={sectionTitle}>
              Services Offered{" "}
              <span style={{ fontSize: "12px", fontWeight: "400", color: colors.gray[500] }}></span>
            </h2>
          </div>

          {/* Full-width vertical checkbox list */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {effectiveServiceOptions.map((s) => {
              const checked = selectedServices.includes(s);
              return (
                <label key={s} style={verticalCheckRow(checked)}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleCheckboxChange("services_offered", s)}
                    style={{ width: "15px", height: "15px", cursor: "pointer", accentColor: colors.polynesianBlue, flexShrink: 0 }}
                  />
                  <span style={{ fontSize: "13px", color: colors.oxfordBlue }}>{s}</span>
                </label>
              );
            })}

            {/* Other: free text row */}
            <div style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "10px 14px",
              border: `1px solid ${colors.gray[200]}`,
              borderRadius: "8px",
              backgroundColor: "white",
            }}>
              <input
                type="checkbox"
                checked={!!otherService}
                readOnly
                style={{ width: "15px", height: "15px", accentColor: colors.polynesianBlue, flexShrink: 0, cursor: "default" }}
              />
              <span style={{ fontSize: "13px", color: colors.gray[500], flexShrink: 0 }}>Other:</span>
              <input
                type="text"
                value={otherService}
                onChange={(e) => {
                  setOtherService(e.target.value);
                  handleInputChange({ target: { name: "other_service", value: e.target.value } });
                }}
                
                style={{
                  flex: 1,
                  border: "none",
                  borderBottom: `1px solid ${colors.gray[300]}`,
                  outline: "none",
                  fontSize: "13px",
                  color: colors.oxfordBlue,
                  backgroundColor: "transparent",
                  padding: "2px 0",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Services & Availability for Portable Cold Storage ── */}
      {isPortable && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M3 7h12M3 11h8" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="2" y="3" width="14" height="12" rx="1" stroke={colors.polynesianBlue} strokeWidth="1" />
              </svg>
            </div>
            <h2 style={sectionTitle}>Services & Availability</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Header row */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 1fr 1fr", gap: 12, alignItems: "center" }}>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600 }}>Container Service</div>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600 }}>Enabled</div>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600 }}>Included in cost?</div>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600 }}>Minimum cost (if not included)</div>
            </div>

            {portableRows.map((row, idx) => {
              const isEnabled = !!row.enabled;
              const isIncluded = !!row.includedInCost;
              return (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 80px 1fr 1fr", gap: 12, alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, color: isEnabled ? colors.oxfordBlue : colors.gray[400] }}>{row.name}</span>
                  </div>
                  <div>
                    <ToggleSwitch checked={isEnabled} onChange={() => updatePortableServiceAt(idx, { enabled: !isEnabled })} />
                  </div>
                  <div>
                    <input
                      type="checkbox"
                      checked={isIncluded}
                      disabled={!isEnabled}
                      onChange={() => updatePortableServiceAt(idx, { includedInCost: !isIncluded })}
                      style={{ width: 14, height: 14, accentColor: colors.polynesianBlue, cursor: isEnabled ? "pointer" : "not-allowed" }}
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name={`portable_service_min_${idx}`}
                      value={row.minimumCost ?? ""}
                      onChange={(e) => updatePortableServiceAt(idx, { minimumCost: e.target.value === "" ? null : parseFloat(e.target.value) })}
                      placeholder="$0.00"
                      style={inputStyle}
                      disabled={!isEnabled || isIncluded}
                    />
                  </div>
                </div>
              );
            })}

            {/* Other row */}
            {(() => {
              const otherIdx = SERVICES_LIST.length;
              const raw = Array.isArray(formData.portable_container_services) ? formData.portable_container_services : [];
              const otherRow = raw[otherIdx] || { name: "", enabled: false, includedInCost: false, minimumCost: null };
              const isEnabled = !!otherRow.enabled;
              const isIncluded = !!otherRow.includedInCost;
              return (
                <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 1fr 1fr", gap: 12, alignItems: "center" }}>
                  <input
                    type="text"
                    value={otherRow.name}
                    onChange={(e) => updatePortableServiceAt(otherIdx, { name: e.target.value })}
                    placeholder="Other"
                    style={{ ...inputStyle, minWidth: 0 }}
                  />
                  <div>
                    <ToggleSwitch checked={isEnabled} onChange={() => updatePortableServiceAt(otherIdx, { enabled: !isEnabled })} />
                  </div>
                  <div>
                    <input
                      type="checkbox"
                      checked={isIncluded}
                      disabled={!isEnabled}
                      onChange={() => updatePortableServiceAt(otherIdx, { includedInCost: !isIncluded })}
                      style={{ width: 14, height: 14, accentColor: colors.polynesianBlue, cursor: isEnabled ? "pointer" : "not-allowed" }}
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={otherRow.minimumCost ?? ""}
                      onChange={(e) => updatePortableServiceAt(otherIdx, { minimumCost: e.target.value === "" ? null : parseFloat(e.target.value) })}
                      placeholder="$0.00"
                      style={inputStyle}
                      disabled={!isEnabled || isIncluded}
                    />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ── Transport Services — transport-specific table ── */}
      {isTransport && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M2 6h12" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" />
                <rect x="2" y="3" width="14" height="12" rx="1" stroke={colors.polynesianBlue} strokeWidth="1" />
              </svg>
            </div>
            <h2 style={sectionTitle}>Transport Services</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 1fr", gap: 12, alignItems: "center" }}>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600 }}>Transport Services</div>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600 }}>Enabled</div>
              <div style={{ fontSize: 13, color: colors.oxfordBlue, fontWeight: 600, textAlign: "right" }}>Cost if not included in fees</div>
            </div>

            {transportRows.map((row, idx) => {
              const isEnabled = !!(row.enabled ?? row.included);
              return (
              <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 80px 1fr", gap: 12, alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, color: colors.oxfordBlue }}>{row.name}</span>
                </div>
                <div>
                  <ToggleSwitch checked={isEnabled} onChange={() => updateTransportServiceAt(idx, { enabled: !isEnabled, included: !isEnabled })} />
                </div>
                <div>
                  <input type="text" name={`transport_service_min_${idx}`} value={row.min_cost || ""} onChange={(e) => updateTransportServiceAt(idx, { min_cost: e.target.value })} placeholder="$______.00 minimum" style={inputStyle} disabled={!isEnabled} />
                </div>
              </div>
            )})}

            {/* Other row */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, alignItems: "center" }}>
              <div>
                <input type="text" name="transport_service_other_name" value={formData.transport_service_other_name || ""} onChange={handleInputChange} placeholder="Other:" style={{ ...inputStyle, minWidth: 0 }} />
              </div>
              <div />
              <div>
                <input type="text" name="transport_service_other_min_cost" value={formData.transport_service_other_min_cost || ""} onChange={handleInputChange} placeholder="$______.00 minimum" style={inputStyle} disabled={!!formData.transport_service_other_included} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Fleet Safety & Tracking (transport-only) ── */}
      {isTransport && (
        <div style={sectionCard}>
          <div style={sectionHeader}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M3 6h12" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="9" cy="11" r="3" stroke={colors.polynesianBlue} strokeWidth="1" />
              </svg>
            </div>
            <h2 style={sectionTitle}>Fleet Safety & Tracking</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {(() => {
              const FLEET_OPTIONS = [
                "GPS Fleet Tracking",
                "Real-Time Temperature Monitoring",
                "ELD Compliant",
                "Dash Cam / DVR",
                "Driver Safety Alerts",
                "Geofencing & Route Tracking",
                "Backup Refrigeration Power",
                "24/7 Roadside Assistance",
              ];
              const selectedFleet = Array.isArray(formData?.transport_fleet_safety) ? formData.transport_fleet_safety : [];
              return FLEET_OPTIONS.map((opt) => {
                const checked = selectedFleet.includes(opt);
                return (
                  <label key={opt} style={rightCheckRow(checked)}>
                    <span style={{ fontSize: 13, color: colors.oxfordBlue }}>{opt}</span>
                    <ToggleSwitch checked={checked} onChange={() => handleCheckboxChange("transport_fleet_safety", opt)} />
                  </label>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* ── Certifications ── */}
      {showServicesSections && showCertifications && (
        <div id="cert-section" style={sectionCard}>
          <div style={sectionHeader}>
            <div style={{ width: "34px", height: "34px", borderRadius: "9px", backgroundColor: `${colors.polynesianBlue}12`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="7" stroke={colors.polynesianBlue} strokeWidth="1.5" />
                <path d="M6 9l2 2 4-4" stroke={colors.polynesianBlue} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h2 style={{ ...sectionTitle, margin: 0 }}>Certifications</h2>
              <p style={{ fontSize: "12px", color: colors.gray[400], margin: "2px 0 0" }}>Selected items will be marked for review</p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {certificationOptions.map((c) => {
              const active = selectedCertifications.includes(c);
              return (
                <div
                  key={c}
                  onClick={() => handleCheckboxChange("certifications", c)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderRadius: "10px",
                    border: `1.5px solid ${active ? colors.polynesianBlue : colors.gray[200]}`,
                    backgroundColor: active ? `${colors.polynesianBlue}08` : "white",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    boxShadow: active ? `0 0 0 3px ${colors.polynesianBlue}14` : "none",
                  }}
                >
                  {/* Left — check icon + label */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{
                      width: "20px", height: "20px", borderRadius: "50%", flexShrink: 0,
                      border: `2px solid ${active ? colors.polynesianBlue : colors.gray[300]}`,
                      backgroundColor: active ? colors.polynesianBlue : "white",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.15s",
                    }}>
                      {active && (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M1.5 5l2.5 2.5 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: "13.5px", fontWeight: active ? "600" : "400", color: active ? colors.oxfordBlue : colors.gray[600] }}>
                      {c}
                    </span>
                  </div>

                  {/* Right — Pending Review badge */}
                  {active && (
                    <span style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "#92400e",
                      backgroundColor: "#fef3c7",
                      border: "1px solid #fcd34d",
                      borderRadius: "999px",
                      padding: "3px 10px",
                      letterSpacing: "0.02em",
                      whiteSpace: "nowrap",
                    }}>
                      ⏳ Pending Review
                    </span>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ── Transport fallback for products only ── */}
      {showProductsSections && isTransport && (
        <div style={sectionCard}>
          <h2 style={sectionTitle}>Products</h2>
          <p style={{ margin: "10px 0 0", fontSize: "13px", color: colors.gray[600] }}>
            Product and pricing fields are hidden for transport-only business type.
          </p>
        </div>
      )}

    </div>
  );
}