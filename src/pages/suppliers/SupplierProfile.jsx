import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  setFormData,
  setVendorId,
  resetFormData,
} from "../../store/vendorSlice";
import {
  Building2,
  AlertCircle,
  CheckCircle2,
  X,
  MapPin,
  User,
  Globe,
  DollarSign,
  Shield,
  FileCheck,
  Edit2,
  Check,
  LogOut,
  ChevronRight,
  Camera,
  Lock,
  Truck,
  Users,
} from "lucide-react";
import { colors } from "../../constants";
import {
  ColdWarehouseTemperatureZoneLabels,
  StoredProductLabels,
} from "../../constants/industryEnums";
import axios from "axios";

// ── Predefined tag lists (mirrored from Step2FacilityForm) ────────────────────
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
const SERVICES_OPTIONS = [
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
const PORTABLE_CONTAINER_SERVICES_LIST = [
  "Delivery & Setup",
  "Electrical Disconnect",
  "Generator / Backup Power",
  "Pickup & Removal",
  "Maintenance & Repair",
  "Electrical Hookup",
  "Remote Temperature Monitoring",
];
const TRANSPORT_SERVICES_LIST = [
  "Drop-Off Service",
  "Roadside Repair",
  "Pick-Up Service",
  "Roadside Assistance",
];
const FLEET_SAFETY_OPTIONS = [
  "GPS Fleet Tracking",
  "Real-Time Temperature Monitoring",
  "ELD Compliant",
  "Dash Cam / DVR",
  "Driver Safety Alerts",
  "Geofencing & Route Tracking",
  "Backup Refrigeration Power",
  "24/7 Roadside Assistance",
];
const CERTIFICATION_OPTIONS = [
  "FDA Registered",
  "USDA Approved",
  "HACCP Certified",
  "ISO 9001",
  "SQF Certified",
  "Organic Certified",
  "Kosher Certified",
  "AIB Certified",
];
// Enum codes ↔ display labels for certifications
const CERT_LABEL_TO_ENUM = {
  "FDA Registered": "FDA_REGISTERED",
  "USDA Approved": "USDA_APPROVED",
  "HACCP Certified": "HACCP_CERTIFIED",
  "ISO 9001": "ISO_9001",
  "SQF Certified": "SQF_CERTIFIED",
  "Organic Certified": "ORGANIC_CERTIFIED",
  "Kosher Certified": "KOSHER_CERTIFIED",
  "AIB Certified": "AIB_CERTIFIED",
};
const CERT_ENUM_TO_LABEL = Object.fromEntries(
  Object.entries(CERT_LABEL_TO_ENUM).map(([k, v]) => [v, k]),
);

const SERVICE_ENUM_TO_LABEL = {
  INVENTORY_MANAGEMENT: "Inventory Management",
  CROSS_DOCKING: "Cross Docking",
  ORDER_FULFILLMENT: "Order Fulfillment",
  BLAST_FREEZING: "Blast Freezing",
  LABELING_REPACKAGING: "Labeling & Repackaging",
  QUALITY_INSPECTIONS: "Quality Inspections",
  TRANSPORTATION: "Transportation Services",
  DRY_STORAGE: "Dry Storage",
  PALLET_STORAGE: "Pallet Storage",
  PALLET_SORTING: "Pallet Sorting",
  PALLET_WRAPPING: "Pallet Wrapping",
  PALLET_LABELING: "Pallet Labeling",
  PALLET_PICK_PACK: "Pallet Pick & Pack",
  DELIVERY_SETUP: "Delivery & Setup",
  ONSITE_TEMPERATURE_MONITORING: "On-site Temperature Monitoring",
  EMERGENCY_RENTALS: "Emergency Rentals",
  MAINTENANCE_SUPPORT: "Maintenance & Support",
  GENERATOR_INTEGRATION: "Generator Integration",
  RELOCATION_SERVICES: "Relocation Services",
  REEFER_TRUCK_RENTAL: "Reefer Truck Rental",
  DEDICATED_ROUTES: "Dedicated Routes",
  LAST_MILE_DELIVERY: "Last-Mile Delivery",
  EMERGENCY_DISPATCH: "Emergency Dispatch",
  REAL_TIME_TRACKING: "Real-time Tracking",
  SCHEDULED_FLEET_SERVICE: "Scheduled Fleet Service",
  LPN_TRACKING: "LPN Tracking",
  SHORT_TERM_STORAGE: "Short-Term Storage",
  CUSTOM_LABELING: "Custom Labeling",
  OVERNIGHT_EMERGENCY_SHIPPING: "Overnight Emergency Shipping",
  PALLET_SELECTION: "Pallet Selection",
  TRANSLOADING: "Transloading",
  REPACKING: "Repacking",
  CASE_PICKING: "Case Picking",
};
const splitStandardAndOtherServices = (services = [], explicitOther = "") => {
  const standard = [];
  const custom = [];

  services.forEach((item) => {
    if (!item || typeof item !== "string") return;
    if (SERVICES_OPTIONS.includes(item)) {
      standard.push(item);
    } else {
      custom.push(item);
    }
  });

  return {
    standard,
    other: explicitOther || custom[0] || "",
  };
};
const FACILITY_TYPICAL_BUSINESS_OPTIONS = [
  "Public Warehouse",
  "Private Warehouse",
  "Mobile Work Center",
  "Distribution Center",
  "Dedicated Pallet Center",
  "Other",
];

// ── Edit pencil icon ──────────────────────────────────────────────────────────
const PencilIcon = () => (
  <svg width="15" height="15" viewBox="0 0 12 12" fill="none">
    <path
      d="M8.5 1.5l2 2-6 6H2.5v-2l6-6z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <rect
      x="2"
      y="5.5"
      width="9"
      height="7"
      rx="1"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M4.5 5.5V4a2 2 0 014 0v1.5"
      stroke="currentColor"
      strokeWidth="1.2"
    />
  </svg>
);

// ── Avatar initials ───────────────────────────────────────────────────────────
const Avatar = ({ name, size = 68, src }) => {
  const initials = (() => {
    if (!name) return "S";
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "S";
    // Prefer first two letters of the first word (VE Company -> VE)
    if (words[0].length >= 2) return words[0].slice(0, 2).toUpperCase();
    // Fallback: use first letters of first two words ("V Company" -> VC)
    return words
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  })();

  const imageSrc = (() => {
    if (!src) return null;
    if (typeof src === "string") return src;
    if (typeof src === "object") return src.url || src.src || null;
    return null;
  })();

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: colors.oxfordBlue,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.32,
        fontWeight: "600",
        color: colors.sunglow || "#FFD700",
        flexShrink: 0,
        border: "3px solid rgba(255,255,255,0.4)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={name || "Company logo"}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            // Fallback to initials if the image fails to load
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        initials
      )}
    </div>
  );
};

// ── Section card wrapper ──────────────────────────────────────────────────────
const SectionCard = ({
  icon,
  title,
  titleExtra,
  children,
  onEdit,
  editMode,
  onSave,
  onCancel,
  saving,
}) => (
  <div
    style={{
      backgroundColor: "white",
      border: `1.5px solid ${colors.gray[200]}`,
      borderRadius: "14px",
      boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      overflow: "hidden",
    }}
  >
    {/* Card header */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 20px",
        background: `linear-gradient(135deg, #eef4fb 0%, #e8f0fa 100%)`,
        borderBottom: `1.5px solid ${colors.gray[200]}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "8px",
            backgroundColor: `${colors.polynesianBlue}15`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <h3
          style={{
            fontSize: "14px",
            fontWeight: "600",
            color: colors.oxfordBlue,
            margin: 0,
            letterSpacing: "0.01em",
          }}
        >
          {title}
          {titleExtra && (
            <span
              style={{
                fontSize: "11px",
                fontWeight: "400",
                color: colors.gray[400],
                marginLeft: "6px",
              }}
            >
              {titleExtra}
            </span>
          )}
        </h3>
      </div>
      {onEdit && !editMode && (
        <button
          onClick={onEdit}
          title="Edit"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "30px",
            height: "30px",
            border: "none",
            borderRadius: "50%",
            background: "linear-gradient(135deg,#114786,#1a65c0)",
            cursor: "pointer",
            color: "white",
            flexShrink: 0,
            boxShadow: "0 3px 10px rgba(17,71,134,0.35)",
            transition: "transform 0.15s, box-shadow 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 5px 16px rgba(17,71,134,0.5)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 3px 10px rgba(17,71,134,0.35)"; }}
        >
          <PencilIcon />
        </button>
      )}
      {editMode && (
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={onCancel}
            title="Cancel"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "30px",
              height: "30px",
              border: "none",
              borderRadius: "50%",
              background: "linear-gradient(135deg,#ef4444,#f87171)",
              cursor: "pointer",
              color: "white",
              flexShrink: 0,
              boxShadow: "0 3px 10px rgba(239,68,68,0.35)",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 5px 16px rgba(239,68,68,0.5)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 3px 10px rgba(239,68,68,0.35)"; }}
          >
            <X size={15} />
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            title={saving ? "Saving…" : "Save"}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "30px",
              height: "30px",
              border: "none",
              borderRadius: "50%",
              background: saving ? "linear-gradient(135deg,#15803d,#16a34a)" : "linear-gradient(135deg,#16a34a,#22c55e)",
              cursor: saving ? "not-allowed" : "pointer",
              color: "white",
              opacity: saving ? 0.7 : 1,
              flexShrink: 0,
              boxShadow: saving ? "none" : "0 3px 10px rgba(22,163,74,0.35)",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={e => { if (!saving) { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 5px 16px rgba(22,163,74,0.5)"; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = saving ? "none" : "0 3px 10px rgba(22,163,74,0.35)"; }}
          >
            <Check size={15} />
          </button>
        </div>
      )}
    </div>
    {/* Card body */}
    <div style={{ padding: "20px 24px" }}>{children}</div>
  </div>
);

// ── Read-only field ───────────────────────────────────────────────────────────
const InfoRow = ({ label, value }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
    <span
      style={{
        fontSize: "10px",
        fontWeight: "600",
        color: colors.gray[500],
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      }}
    >
      {label}
    </span>
    <span
      style={{ fontSize: "13px", fontWeight: "600", color: colors.oxfordBlue }}
    >
      {value || "—"}
    </span>
  </div>
);

// ── Editable input/select field ───────────────────────────────────────────────
const EditField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  readOnly,
  options,
  rows,
  error,
}) => {
  const hasError = Boolean(error);
  const base = {
    width: "100%",
    padding: "8px 11px",
    border: `1.5px solid ${
      hasError ? "#dc2626" : readOnly ? colors.gray[100] : colors.gray[300]
    }`,
    borderRadius: "8px",
    fontSize: "13px",
    boxSizing: "border-box",
    backgroundColor: readOnly ? colors.gray[50] : "white",
    color: "#111827",
    outline: "none",
    fontFamily: "inherit",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <label
        style={{
          fontSize: "10px",
          fontWeight: "600",
          color: hasError ? "#dc2626" : colors.gray[500],
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {label}
      </label>
      {options ? (
        <select
          name={name}
          value={value || ""}
          onChange={onChange}
          style={{ ...base, cursor: "pointer" }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea
          name={name}
          value={value || ""}
          onChange={onChange}
          rows={rows}
          readOnly={readOnly}
          style={{ ...base, resize: "vertical", lineHeight: "1.5" }}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value || ""}
          onChange={onChange}
          readOnly={readOnly}
          style={base}
        />
      )}
      {hasError && (
        <span style={{ fontSize: "11px", color: "#dc2626", marginTop: "2px" }}>
          {error}
        </span>
      )}
    </div>
  );
};

// ── Pill tag ──────────────────────────────────────────────────────────────────
const Tag = ({ label }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "4px 12px",
      borderRadius: "999px",
      fontSize: "12px",
      border: `1px solid ${colors.gray[200]}`,
      color: colors.oxfordBlue,
      backgroundColor: "white",
      margin: "2px",
    }}
  >
    {label}
  </span>
);

const SectionLabel = ({ text }) => (
  <p
    style={{
      fontSize: "12px",
      fontWeight: "600",
      color: colors.gray[700],
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      margin: "0 0 8px",
    }}
  >
    {text}
  </p>
);

// ══════════════════════════════════════════════════════════════════════════════
// ── mapProfileRaw: converts raw API response → flat draft shape ───────────────
// Used by both fetchProfile (initial load) and handleUpdateProfile (after save)
// so the draft always has the same flat field structure.
// Convert backend boolean/string values → "Yes" / "No" strings expected by the backend validator
const toYesNoStr = (v) =>
  v === true || v === "true"
    ? "Yes"
    : v === false || v === "false"
    ? "No"
    : v || undefined;

// Reverse map backend business_type enum → frontend enum used throughout the UI
const reverseMapBusinessType = (v) =>
  ({
    COLD_WAREHOUSING: "COLD_STORAGE_WAREHOUSE",
    PALLET_SERVICES: "DEDICATED_PALLET",
    PORTABLE_COLD_CONTAINER: "PORTABLE_COLD_STORAGE",
    PORTABLE_COLD_STORAGE: "PORTABLE_COLD_STORAGE",
    COLD_TRUCK_RENTALS: "COLD_STORAGE_TRANSPORT",
  }[v] ?? v);

const normalizeContainerServiceItem = (item = {}) => {
  if (!item || typeof item !== "object") return item;
  const enabled =
    item.enabled !== undefined
      ? item.enabled
      : item.included !== undefined
      ? item.included
      : item.active;
  const includedInCost =
    item.includedInCost !== undefined
      ? item.includedInCost
      : item.included !== undefined
      ? item.included
      : item.included_in_cost;
  const minimumCost = item.minimumCost ?? item.min_cost ?? item.minimum_cost;
  return {
    ...item,
    enabled: Boolean(enabled),
    includedInCost: Boolean(includedInCost),
    minimumCost: minimumCost === undefined ? undefined : Number(minimumCost),
  };
};

const normalizeTransportServiceItem = (item = {}) => {
  if (!item || typeof item !== "object") return item;
  const enabled =
    item.enabled !== undefined
      ? item.enabled
      : item.included !== undefined
      ? item.included
      : item.active;
  const minimumCost = item.minimumCost ?? item.min_cost ?? item.minimum_cost;
  return {
    ...item,
    enabled: Boolean(enabled),
    minimumCost: minimumCost === undefined ? undefined : Number(minimumCost),
  };
};

const deriveTransportOtherFromRows = (rows = []) => {
  const standard = new Set(TRANSPORT_SERVICES_LIST);
  const other = rows.find(
    (item) => item && item.name && !standard.has(item.name),
  );
  if (!other) return null;
  const cost = other.minimumCost ?? other.min_cost ?? "";
  return {
    name: other.name,
    minCost: cost,
    included: !(cost || cost === 0),
  };
};

const mapProfileRaw = (raw) => {
  let mapped = {};
  if (raw && raw.supplier) {
    const user = raw;
    const sup = raw.supplier || {};
    mapped = {
      ...sup,
      business_type: reverseMapBusinessType(sup.business_type),
      first_name: user.first_name || sup.first_name,
      last_name: user.last_name || sup.last_name,
      email: user.email || sup.email,
      phone: user.phone || sup.phone,
      id: sup.id || user.id,
    };
    mapped.addresses = Array.isArray(sup.addresses) ? sup.addresses : [];
    const siteAddr =
      mapped.addresses.find(
        (a) => (a.address_type || "").toUpperCase() === "SITE",
      ) ||
      mapped.addresses[0] ||
      {};
    mapped.street_address =
      siteAddr.street_address ||
      siteAddr.address_line_1 ||
      siteAddr.street ||
      mapped.street_address ||
      "";
    mapped.suite_unit =
      siteAddr.suite ||
      siteAddr.suite_unit ||
      siteAddr.address_line_2 ||
      mapped.suite_unit ||
      "";
    mapped.zip_code =
      siteAddr.zip_code ||
      siteAddr.postal_code ||
      siteAddr.postalCode ||
      mapped.zip_code ||
      "";
    mapped.city = siteAddr.city || siteAddr.town || mapped.city || "";
    mapped.state = siteAddr.state || mapped.state || "";
    const hqAddr =
      mapped.addresses.find((a) =>
        [
          "HEAD_QUARTER",
          "HQ",
          "HEADQUARTERS",
          "HEADQUARTER",
          "HEAD_OFFICE",
        ].includes((a.address_type || "").toUpperCase()),
      ) || {};
    mapped.hq_street_address =
      hqAddr.street_address ||
      hqAddr.address_line_1 ||
      mapped.hq_street_address ||
      "";
    mapped.hq_postal_code =
      hqAddr.zip_code || hqAddr.postal_code || mapped.hq_postal_code || "";
    mapped.hq_city = hqAddr.city || mapped.hq_city || "";
    mapped.hq_state = hqAddr.state || mapped.hq_state || "";
    mapped.hq_country = hqAddr.country || mapped.hq_country || "";
    mapped.business_description =
      mapped.business_description || mapped.summary || "";
    mapped.additional_information =
      mapped.additional_information || mapped.additional_info || "";
    mapped.loading_bay =
      toYesNoStr(sup.loading_bay ?? mapped.loading_bay) || "";
    mapped.chain_facility =
      toYesNoStr(sup.chain_facility ?? mapped.chain_facility) || "";
    mapped.store_number = sup.store_number || mapped.store_number || "";
    mapped.store_stack_able_pallets =
      toYesNoStr(
        sup.store_stack_able_pallets ?? mapped.store_stack_able_pallets,
      ) || "";
    mapped.other_service =
      sup.other_service ||
      sup.otherService ||
      sup.other_services ||
      raw.other_service ||
      raw.otherService ||
      raw.other_services ||
      mapped.other_service ||
      "";
    mapped.portable_container_service_other_name =
      sup.portable_container_service_other_name ||
      mapped.portable_container_service_other_name ||
      "";
    mapped.portable_container_service_other_min_cost =
      sup.portable_container_service_other_min_cost ||
      mapped.portable_container_service_other_min_cost ||
      "";
    mapped.portable_container_service_other_included =
      sup.portable_container_service_other_included ||
      mapped.portable_container_service_other_included ||
      false;
    mapped.transport_service_other_name =
      sup.transport_service_other_name ||
      raw.transport_service_other_name ||
      mapped.transport_service_other_name ||
      "";
    mapped.transport_service_other_min_cost =
      sup.transport_service_other_min_cost ||
      raw.transport_service_other_min_cost ||
      mapped.transport_service_other_min_cost ||
      "";
    mapped.transport_service_other_included =
      sup.transport_service_other_included ??
      raw.transport_service_other_included ??
      mapped.transport_service_other_included ??
      false;
    // Normalize transport service rows (backend can return enabled/included/active keys)
    if (Array.isArray(sup.transport_services)) {
      mapped.transport_services = sup.transport_services.map(
        normalizeTransportServiceItem,
      );
    } else if (Array.isArray(raw.transport_services)) {
      mapped.transport_services = raw.transport_services.map(
        normalizeTransportServiceItem,
      );
    }
    if (
      !mapped.transport_service_other_name &&
      Array.isArray(mapped.transport_services)
    ) {
      const otherFromRows = deriveTransportOtherFromRows(
        mapped.transport_services,
      );
      if (otherFromRows) {
        mapped.transport_service_other_name = otherFromRows.name;
        mapped.transport_service_other_min_cost = otherFromRows.minCost;
        mapped.transport_service_other_included = otherFromRows.included;
      }
    }
    mapped.container_types =
      sup.container_type ||
      sup.container_types ||
      raw.container_type ||
      raw.container_types ||
      mapped.container_types ||
      [];
    mapped.container_temperature_zone =
      sup.temperature_zone ||
      sup.container_temperature_zone ||
      raw.temperature_zone ||
      raw.container_temperature_zone ||
      mapped.container_temperature_zone ||
      [];
    mapped.service_radius =
      sup.service_radius || raw.service_radius || mapped.service_radius || "";
    if (sup.business_type === "PORTABLE_COLD_STORAGE") {
      mapped.business_served_portable =
        sup.business_served || mapped.business_served_portable || [];
    } else if (sup.business_type === "COLD_STORAGE_TRANSPORT") {
      mapped.business_served_transport =
        sup.business_served || mapped.business_served_transport || [];
    }
    mapped.regulatory_compliance =
      sup.compliance ||
      raw.compliance ||
      sup.regulatory_compliance ||
      raw.regulatory_compliance ||
      mapped.regulatory_compliance ||
      [];
    // Reverse-map certification enum codes → display strings
    if (Array.isArray(mapped.certifications)) {
      mapped.certifications = mapped.certifications.map(
        (v) => CERT_ENUM_TO_LABEL[v] ?? v,
      );
    }
    if (Array.isArray(mapped.services_offered)) {
      mapped.services_offered = mapped.services_offered.map(
        (v) => SERVICE_ENUM_TO_LABEL[v] ?? v,
      );
      const normalizedServices = splitStandardAndOtherServices(
        mapped.services_offered,
        mapped.other_service,
      );
      mapped.services_offered = normalizedServices.standard;
      mapped.other_service = normalizedServices.other;
    }
    // Map backend container_services → portable_container_services for the UI
    // Cast enabled/includedInCost to booleans in case DB returns 0/1 integers or strings
    // Try multiple field names the API might use
    const rawContainerSvcs =
      sup.container_services ||
      sup.portable_container_services ||
      sup.container_services_offered ||
      raw.container_services ||
      raw.portable_container_services ||
      raw.container_services_offered;
    if (Array.isArray(rawContainerSvcs)) {
      mapped.portable_container_services = rawContainerSvcs.map(
        normalizeContainerServiceItem,
      );
    }
  } else {
    // Flat response (update API returns just supplier fields without wrapper)
    mapped = {
      ...raw,
      business_type: reverseMapBusinessType(raw.business_type),
    };
    if (Array.isArray(mapped.certifications)) {
      mapped.certifications = mapped.certifications.map(
        (v) => CERT_ENUM_TO_LABEL[v] ?? v,
      );
    }
    if (Array.isArray(mapped.services_offered)) {
      mapped.services_offered = mapped.services_offered.map(
        (v) => SERVICE_ENUM_TO_LABEL[v] ?? v,
      );
    }
    if (Array.isArray(mapped.services_offered)) {
      const normalizedServices = splitStandardAndOtherServices(
        mapped.services_offered,
        mapped.other_service,
      );
      mapped.services_offered = normalizedServices.standard;
      mapped.other_service = normalizedServices.other;
    }
    if (Array.isArray(mapped.facility_business)) {
      mapped.facility_business = mapped.facility_business.map(
        (v) => StoredProductLabels[v] ?? v,
      );
    }
    if (Array.isArray(mapped.temperature_zone)) {
      mapped.temperature_zone = mapped.temperature_zone.map(
        (v) => ColdWarehouseTemperatureZoneLabels[v] ?? v,
      );
    }
    // Map container_services → portable_container_services (same as nested branch)
    // Try multiple possible field names
    const flatContainerSvcs =
      mapped.container_services ||
      mapped.portable_container_services ||
      mapped.container_services_offered;
    if (Array.isArray(flatContainerSvcs)) {
      mapped.portable_container_services = flatContainerSvcs.map(
        normalizeContainerServiceItem,
      );
    }
    // Normalize field names that differ between nested and flat responses
    if (!mapped.container_types && mapped.container_type)
      mapped.container_types = mapped.container_type;
    if (!mapped.container_temperature_zone && mapped.temperature_zone)
      mapped.container_temperature_zone = mapped.temperature_zone;
    if (!mapped.regulatory_compliance && mapped.compliance)
      mapped.regulatory_compliance = mapped.compliance;
    if (
      mapped.business_type === "PORTABLE_COLD_STORAGE" &&
      !mapped.business_served_portable &&
      mapped.business_served
    ) {
      mapped.business_served_portable = mapped.business_served;
    }
    if (
      mapped.business_type === "COLD_STORAGE_TRANSPORT" &&
      !mapped.business_served_transport &&
      mapped.business_served
    ) {
      mapped.business_served_transport = mapped.business_served;
    }
    mapped.transport_service_other_name =
      mapped.transport_service_other_name || "";
    mapped.transport_service_other_min_cost =
      mapped.transport_service_other_min_cost || "";
    mapped.transport_service_other_included = Boolean(
      mapped.transport_service_other_included,
    );
    if (Array.isArray(mapped.transport_services)) {
      mapped.transport_services = mapped.transport_services.map(
        normalizeTransportServiceItem,
      );
    }
    if (
      !mapped.transport_service_other_name &&
      Array.isArray(mapped.transport_services)
    ) {
      const otherFromRows = deriveTransportOtherFromRows(
        mapped.transport_services,
      );
      if (otherFromRows) {
        mapped.transport_service_other_name = otherFromRows.name;
        mapped.transport_service_other_min_cost = otherFromRows.minCost;
        mapped.transport_service_other_included = otherFromRows.included;
      }
    }
  }
  return mapped;
};

export default function SupplierProfile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.vendor.formData);
  const vendorId = useSelector((state) => state.vendor.vendorId);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [draft, setDraft] = useState({});
  const [phoneErrors, setPhoneErrors] = useState({
    office_phone: "",
    mobile_phone: "",
  });
  const [showTaxId, setShowTaxId] = useState(false);
  // Track the last data that was actually persisted to the server
  const serverData = React.useRef({});
  // Flag: logo was uploaded from view mode → auto-save when draft updates
  const pendingLogoSave = React.useRef(false);
  const [editing, setEditing] = useState({
    company: false,
    contact: false,
    branding: false,
    pricing: false,
    facility: false,
    services: false,
  });
  const [toast, setToast] = useState({
    show: false,
    type: "success",
    message: "",
    id: 0,
  });
  const [siteAccordionOpen, setSiteAccordionOpen] = useState(false);
  const [siteDraft, setSiteDraft] = useState({
    street_address: "",
    suite_unit: "",
    city: "",
    state: "",
    zip_code: "",
  });
  const [siteSaving, setSiteSaving] = useState(false);
  const [mainSiteOpen, setMainSiteOpen] = useState(true);
  const [extraSites, setExtraSites] = useState([]);
  const [showAddProductModal, setShowAddProductModal] = useState(true);

  // ── scroll to top on mount ──────────────────────────────────────────────────
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // ── toast ───────────────────────────────────────────────────────────────────
  const showToast = (message, type = "success") => {
    if (!message) return;
    setToast({ show: true, type, message, id: Date.now() });
  };
  useEffect(() => {
    if (!toast.show) return;
    const t = setTimeout(() => setToast((p) => ({ ...p, show: false })), 3500);
    return () => clearTimeout(t);
  }, [toast.show, toast.id]);

  // ── fetch profile ───────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        dispatch(resetFormData());
        const response = await axios.get("/fetch/supplier/profile");
        const raw = response.data?.data || response.data || {};

        const mapped = mapProfileRaw(raw);

        dispatch(setFormData(mapped));
        // The update route /update/supplier/profile/:id expects the USER id (not supplier table id)
        const resolvedId =
          raw?.id || mapped.user_id || raw?.supplier?.id || mapped.id || "";
        dispatch(setVendorId(resolvedId));
        setDraft(mapped);
        serverData.current = mapped;

        console.log(
          "[SupplierProfile] resolved vendorId:",
          resolvedId,
          "| raw ids → user:",
          raw?.id,
          "supplier:",
          raw?.supplier?.id,
        );
      } catch (err) {
        if (err.response?.status === 404) dispatch(resetFormData());
        const vid =
          err.response?.data?.vendorId || err.response?.data?.data?.id;
        if (vid) dispatch(setVendorId(vid));
        if (err.response?.status && err.response?.status !== 404)
          showToast("Failed to fetch vendor profile.", "danger");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [dispatch]);

  // keep draft in sync when redux changes
  useEffect(() => {
    setDraft(formData);
  }, [formData]);

  // Auto-save when logo is uploaded directly from view mode
  useEffect(() => {
    if (pendingLogoSave.current && draft.company_logo_file instanceof File) {
      pendingLogoSave.current = false;
      handleUpdateProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.company_logo_file]);

  // keep siteDraft in sync when profile loads
  useEffect(() => {
    setSiteDraft({
      street_address: formData.street_address || "",
      suite_unit: formData.suite_unit || "",
      city: formData.city || "",
      state: formData.state || "",
      zip_code: formData.zip_code || "",
    });
  }, [formData]);

  const handleSiteDraftChange = (e) => {
    const { name, value } = e.target;
    setSiteDraft((d) => ({ ...d, [name]: value }));
  };

  const saveSite = async () => {
    setSiteSaving(true);
    try {
      const payload = { ...draft, ...siteDraft };
      const response = await axios.put("/fetch/supplier/profile", payload);
      const updated = response.data?.data || payload;
      dispatch(setFormData(updated));
      setDraft(updated);
      setSiteAccordionOpen(false);
      showToast("Site address updated successfully.");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Update failed. Please try again.",
        "danger",
      );
    } finally {
      setSiteSaving(false);
    }
  };

  // ── draft change ────────────────────────────────────────────────────────────
  const handleDraftChange = (e) => {
    let { name, value } = e.target;
    // Phone fields: digits only, max 10
    if (name === "office_phone" || name === "mobile_phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
      const err =
        value.length === 0
          ? "This field is required"
          : value.length < 10
          ? `${10 - value.length} more digit${
              10 - value.length !== 1 ? "s" : ""
            } needed`
          : "";
      setPhoneErrors((prev) => ({ ...prev, [name]: err }));
    }
    setDraft((d) => ({ ...d, [name]: value }));
  };

  // const addExtraSite = () => setExtraSites(s => [...s, {
  //   open: true, editing: true, saving: false, sameAsHQ: false,
  //   data: { street_address: "", suite_unit: "", city: "", state: "", zip_code: "",
  //           estimated_pallets: "", facility_square_feet: "", facility_cubic_feet: "",
  //           loading_bay: "", chain_facility: "No", store_number: "", store_stack_able_pallets: "",
  //           business_served: [], shipping_services: [], facility_security: [] },
  // }]);
  const toggleSiteAsHQ = (idx, checked) => {
    setExtraSites((s) =>
      s.map((site, i) => {
        if (i !== idx) return site;
        const hq = draft || {};
        const newData = checked
          ? {
              ...site.data,
              street_address: hq.street_address || "",
              suite_unit: hq.suite_unit || "",
              city: hq.city || "",
              state: hq.state || "",
              zip_code: hq.zip_code || "",
            }
          : {
              ...site.data,
              street_address: "",
              suite_unit: "",
              city: "",
              state: "",
              zip_code: "",
            };
        return { ...site, sameAsHQ: checked, data: newData };
      }),
    );
  };
  const handleExtraSiteChange = (idx, e) => {
    const { name, value } = e.target;
    setExtraSites((s) =>
      s.map((site, i) =>
        i === idx ? { ...site, data: { ...site.data, [name]: value } } : site,
      ),
    );
  };
  const toggleExtraSiteArray = (idx, field, value) => {
    setExtraSites((s) =>
      s.map((site, i) => {
        if (i !== idx) return site;
        const arr = Array.isArray(site.data[field]) ? site.data[field] : [];
        return {
          ...site,
          data: {
            ...site.data,
            [field]: arr.includes(value)
              ? arr.filter((v) => v !== value)
              : [...arr, value],
          },
        };
      }),
    );
  };
  const saveExtraSite = async (idx) => {
    setExtraSites((s) =>
      s.map((site, i) => (i === idx ? { ...site, saving: true } : site)),
    );
    try {
      await axios.put("/fetch/supplier/profile", {
        ...draft,
        additional_sites: extraSites.map((s) => s.data),
      });
      setExtraSites((s) =>
        s.map((site, i) =>
          i === idx ? { ...site, editing: false, saving: false } : site,
        ),
      );
      showToast("Site saved successfully.");
    } catch (err) {
      showToast(err.response?.data?.message || "Save failed.", "danger");
      setExtraSites((s) =>
        s.map((site, i) => (i === idx ? { ...site, saving: false } : site)),
      );
    }
  };
  const removeExtraSite = (idx) =>
    setExtraSites((s) => s.filter((_, i) => i !== idx));

  const handleArrayToggle = (fieldName, value) => {
    setDraft((d) => {
      const arr = Array.isArray(d[fieldName]) ? d[fieldName] : [];
      return {
        ...d,
        [fieldName]: arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value],
      };
    });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Logo must be under 2MB", "danger");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setDraft((d) => ({
        ...d,
        company_logo_file: file,
        company_logo_preview: ev.target.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setDraft((d) => ({
      ...d,
      company_logo_file: null,
      company_logo_preview: null,
      logo_url: null,
      company_logo: null,
    }));
  };

  // ── edit helpers ────────────────────────────────────────────────────────────
  const startEdit = (s) => setEditing((e) => ({ ...e, [s]: true }));
  const cancelEdit = (s) => {
    setDraft(formData);
    setEditing((e) => ({ ...e, [s]: false }));
    if (s === "contact") setPhoneErrors({ office_phone: "", mobile_phone: "" });
  };

  // ── ZIP lookup for site address (zippopotam.us) ──────────────────────────────
  const [zipLookupLoading, setZipLookupLoading] = useState(false);
  const handleSiteZipChange = async (e) => {
    const zip = e.target.value.replace(/\D/g, "").slice(0, 5);
    setDraft((d) => ({ ...d, zip_code: zip }));
    if (zip.length === 5) {
      setZipLookupLoading(true);
      try {
        const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
        if (res.ok) {
          const data = await res.json();
          if (data.places?.length) {
            setDraft((d) => ({
              ...d,
              city: data.places[0]["place name"],
              state: data.places[0]["state abbreviation"],
            }));
          } else {
            showToast("ZIP code not found", "danger");
          }
        } else {
          showToast("Invalid ZIP code", "danger");
        }
      } catch {
        showToast("Could not look up ZIP code", "danger");
      } finally {
        setZipLookupLoading(false);
      }
    }
  };

  // ── saveSection: commit draft to Redux store only (no API call) ─────────────
  const saveSection = (section) => {
    // Validate phone fields when saving the contact section
    if (section === "contact") {
      const officeDigits = (draft.office_phone || "").replace(/\D/g, "");
      const mobileDigits = (draft.mobile_phone || "").replace(/\D/g, "");
      const errs = {
        office_phone:
          officeDigits.length === 0
            ? "Office phone is required"
            : officeDigits.length < 10
            ? "Must be 10 digits"
            : "",
        mobile_phone:
          mobileDigits.length === 0
            ? "Mobile phone is required"
            : mobileDigits.length < 10
            ? "Must be 10 digits"
            : "",
      };
      if (errs.office_phone || errs.mobile_phone) {
        setPhoneErrors(errs);
        return;
      }
    }
    setSaving(true);
    // Persist the draft into Redux so it survives section switches
    dispatch(setFormData(draft));
    setEditing((e) => ({ ...e, [section]: false }));
    setHasUnsavedChanges(true);
    setSaving(false);
  };

  // ─── Geocoding ───────────────────────────────────────────────────────────────
  async function geocodeAddress(address, city, state, zip) {
    const tryFetch = async (params) => {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      );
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
      const fullParams = new URLSearchParams({
        street: address || "",
        city: city || "",
        state: state || "",
        postalcode: zip || "",
        country: "US",
        format: "json",
        limit: "1",
      });
      const fullData = await tryFetch(fullParams);
      if (fullData.length > 0) {
        const coords = parseCoords(fullData[0]);
        if (coords) return coords;
      }
      await new Promise((r) => setTimeout(r, 1100));
      const cityParams = new URLSearchParams({
        city: city || "",
        state: state || "",
        postalcode: zip || "",
        country: "US",
        format: "json",
        limit: "1",
      });
      const cityData = await tryFetch(cityParams);
      if (cityData.length > 0) {
        const coords = parseCoords(cityData[0]);
        if (coords) return coords;
      }
    } catch (err) {
      console.error("Geocoding error:", err);
    }
    return { lat: 0, lng: 0 };
  }

  // ── buildUpdatePayload: map flat draft fields → backend expected shape ────────
  const buildUpdatePayload = (siteLat, siteLng, hqLat, hqLng) => {
    const d = draft;

    // Rebuild addresses array — preserve existing IDs so backend updates rather than inserts
    const existingAddrs = Array.isArray(d.addresses) ? d.addresses : [];
    const existingHq = existingAddrs.find(
      (a) => (a.address_type || "").toUpperCase() === "HEAD_QUARTER",
    );
    const existingSite =
      existingAddrs.find(
        (a) => (a.address_type || "").toUpperCase() === "SITE",
      ) ||
      existingAddrs.find(
        (a) => !["HEAD_QUARTER"].includes((a.address_type || "").toUpperCase()),
      );
    const addresses = [];
    // HQ address
    if (d.hq_street_address || d.hq_city || d.hq_state || d.hq_postal_code) {
      const hqAddr = {
        ...(existingHq?.id ? { id: existingHq.id } : {}),
        address_type: "HEAD_QUARTER",
        street_address: d.hq_street_address || "",
        suite: d.hq_suite_unit || "",
        zip_code: d.hq_postal_code || "",
        city: d.hq_city || "",
        state: d.hq_state || "",
        country: d.hq_country || "",
        latitude: hqLat,
        longitude: hqLng,
      };
      if (hqLat != null && hqLng != null) {
        hqAddr.latitude = hqLat;
        hqAddr.longitude = hqLng;
      }
      addresses.push(hqAddr);
    }
    // Primary site address
    if (d.street_address || d.city || d.state || d.zip_code) {
      const siteAddr = {
        ...(existingSite?.id ? { id: existingSite.id } : {}),
        address_type: "SITE",
        street_address: d.street_address || "",
        suite: d.suite_unit || "",
        zip_code: d.zip_code || "",
        city: d.city || "",
        state: d.state || "",
        country: d.hq_country || "",
        latitude: siteLat,
        longitude: siteLng,
      };
      
      addresses.push(siteAddr);
    }
    // Fallback: use existing addresses array from API response if nothing rebuilt
    const finalAddresses =
      addresses.length > 0
        ? addresses
        : Array.isArray(d.addresses)
        ? d.addresses
        : [];

    // Helper: return array or [] — never null/undefined (express-validator .optional() skips undefined but NOT null)
    const arr = (v) => (Array.isArray(v) ? v : []);
    // Helper: include optional enum/string field only when it has a real value
    const opt = (v) =>
      v !== null && v !== undefined && v !== "" ? v : undefined;

    const payload = {
      // Required fields
      company_name: d.company_name,
      business_type:
        {
          COLD_STORAGE_WAREHOUSE: "COLD_WAREHOUSING",
          DEDICATED_PALLET: "PALLET_SERVICES",
        }[d.business_type] ?? d.business_type,
      first_name: d.first_name,
      last_name: d.last_name,
      email: d.email,
      mobile_phone: d.mobile_phone,
      office_phone: d.office_phone,
      addresses: finalAddresses,
      // Optional scalar fields — omitted when null/empty so .optional() validation is skipped
      title: opt(d.title),
      tax_id: opt(d.tax_id),
      website: opt(d.website),
      business_description: opt(d.business_description),
      additional_information: opt(d.additional_information),
      loading_bay: opt(toYesNoStr(d.loading_bay)),
      chain_facility: opt(toYesNoStr(d.chain_facility)),
      store_number: opt(d.store_number),
      store_stack_able_pallets: opt(toYesNoStr(d.store_stack_able_pallets)),
      facility_measurement: opt(d.facility_measurement),
      facility_square_feet: opt(d.facility_square_feet),
      facility_cubic_feet: opt(d.facility_cubic_feet),
      estimated_pallets: opt(d.estimated_pallets),
      service_radius: opt(d.service_radius),
      other_service: opt(d.other_service),
      // Optional array fields — always send [] instead of null so .isArray() passes
      // For warehouse types, use business_served / temperature_zone / compliance
      // For portable types, use business_served_portable / container_temperature_zone / regulatory_compliance
      business_served: arr(
        d.business_type === "PORTABLE_COLD_STORAGE"
          ? d.business_served_portable
          : d.business_type === "COLD_STORAGE_TRANSPORT"
          ? d.business_served_transport || d.business_served
          : d.business_served,
      ),
      shipping_services: arr(d.shipping_services),
      facility_security: arr(d.facility_security),
      services_offered: (() => {
        const standardServices = arr(d.services_offered);
        const customService =
          typeof d.other_service === "string" ? d.other_service.trim() : "";
        return customService && !standardServices.includes(customService)
          ? [...standardServices, customService]
          : standardServices;
      })(),
      certifications: arr(d.certifications).map(
        (v) => CERT_LABEL_TO_ENUM[v] ?? v,
      ),
      temperature_zone: arr(
        d.business_type === "PORTABLE_COLD_STORAGE" ||
          d.business_type === "COLD_STORAGE_TRANSPORT"
          ? d.container_temperature_zone
          : d.temperature_zone,
      ),
      compliance: arr(
        d.business_type === "PORTABLE_COLD_STORAGE" ||
          d.business_type === "COLD_STORAGE_TRANSPORT"
          ? d.regulatory_compliance
          : d.compliance,
      ),
      facility_business: arr(d.facility_business),
      container_type: arr(d.container_types),
      // Services arrays with field-name mapping
      container_services: (() => {
        const raw = arr(d.portable_container_services ?? d.container_services);
        // Mirror portableRows: fill defaults for any unset standard rows
        const rows = PORTABLE_CONTAINER_SERVICES_LIST.map((n, i) =>
          raw[i] ? raw[i] : { name: n, enabled: false, includedInCost: false },
        );
        // Preserve Other row (index 7) if it has a name
        const other = raw[PORTABLE_CONTAINER_SERVICES_LIST.length];
        if (other && other.name) rows.push(other);
        return rows.map((item) => {
          const { minimumCost, ...rest } = item;
          return minimumCost != null ? { ...rest, minimumCost } : rest;
        });
      })(),
      transport_services: (() => {
        const standardTransportNames = new Set(TRANSPORT_SERVICES_LIST);
        const mappedRows = arr(d.transport_services)
          .filter(
            (item) =>
              item &&
              typeof item === "object" &&
              standardTransportNames.has(item.name),
          )
          .map(({ included, min_cost, enabled, minimumCost, ...rest }) => {
            const isEnabled =
              enabled !== undefined ? Boolean(enabled) : Boolean(included);
            const cost =
              minimumCost ?? (min_cost ? Number(min_cost) : undefined);
            return cost != null
              ? { ...rest, enabled: isEnabled, minimumCost: cost }
              : { ...rest, enabled: isEnabled };
          });

        const otherName =
          typeof d.transport_service_other_name === "string"
            ? d.transport_service_other_name.trim()
            : "";
        if (otherName) {
          const rawOtherCost = d.transport_service_other_min_cost;
          const otherCost =
            rawOtherCost !== "" &&
            rawOtherCost !== undefined &&
            rawOtherCost !== null
              ? Number(rawOtherCost)
              : undefined;
          if (otherCost !== undefined && !Number.isNaN(otherCost)) {
            mappedRows.push({
              name: otherName,
              enabled: true,
              minimumCost: otherCost,
            });
          } else {
            mappedRows.push({ name: otherName, enabled: true });
          }
        }

        return mappedRows;
      })(),
      safety_and_tracking: arr(
        d.transport_fleet_safety ?? d.safety_and_tracking,
      ),
      transport_service_other_name: opt(d.transport_service_other_name),
      transport_service_other_min_cost: opt(d.transport_service_other_min_cost),
      transport_service_other_included:
        d.transport_service_other_included !== undefined
          ? Boolean(d.transport_service_other_included)
          : undefined,
    };

    // Strip out keys whose value is undefined so they don't get sent as "undefined" string
    return Object.fromEntries(
      Object.entries(payload).filter(([, v]) => v !== undefined),
    );
  };

  // ── buildLogoFormData: only required scalar fields + addresses + logo file ────
  // Avoids sending complex boolean/nested service arrays through FormData
  // (FormData coerces everything to strings which breaks express-validator isBoolean checks)
  const buildLogoFormData = (payload) => {
    const fd = new FormData();

    // Scalar fields — safe to stringify
    const scalarKeys = [
      "company_name",
      "business_type",
      "first_name",
      "last_name",
      "email",
      "mobile_phone",
      "office_phone",
      "title",
      "tax_id",
      "website",
      "business_description",
      "additional_information",
      "loading_bay",
      "chain_facility",
      "store_number",
      "store_stack_able_pallets",
      "facility_measurement",
      "facility_square_feet",
      "facility_cubic_feet",
      "estimated_pallets",
      "service_radius",
      "other_service",
      "transport_service_other_name",
      "transport_service_other_min_cost",
      "transport_service_other_included",
    ];
    scalarKeys.forEach((k) => {
      if (payload[k] !== undefined && payload[k] !== null)
        fd.append(k, String(payload[k]));
    });

    // addresses — array of objects via bracket notation (only plain strings, no booleans)
    const addresses = payload.addresses || [];
    addresses.forEach((addr, i) => {
      Object.entries(addr).forEach(([ik, iv]) => {
        if (iv !== undefined && iv !== null)
          fd.append(`addresses[${i}][${ik}]`, String(iv));
      });
    });

    // Simple string arrays
    const simpleArrayKeys = [
      "business_served",
      "shipping_services",
      "facility_security",
      "services_offered",
      "certifications",
      "temperature_zone",
      "compliance",
      "facility_business",
      "container_type",
      "safety_and_tracking",
    ];
    simpleArrayKeys.forEach((k) => {
      const v = payload[k];
      if (Array.isArray(v) && v.length > 0) {
        v.forEach((item, i) => fd.append(`${k}[${i}]`, String(item)));
      }
    });
    // container_services / transport_services — bracket notation for nested objects
    // String("true")/"false" passes express-validator .isBoolean() in non-strict mode
    ["container_services", "transport_services"].forEach((key) => {
      const svcs = Array.isArray(payload[key]) ? payload[key] : [];
      svcs.forEach((item) => {
        if (!item || typeof item !== "object") return;
        Object.entries(item).forEach(([ik, iv]) => {
          if (iv === undefined || iv === null) return;
          fd.append(`${key}[][${ik}]`, String(iv));
        });
      });
    });

    fd.append("company_logo", draft.company_logo_file);
    return fd;
  };

  // ── handleUpdateProfile: send accumulated changes to backend ─────────────────
  const handleUpdateProfile = async () => {
    if (!vendorId) {
      showToast("Supplier ID not found. Please refresh.", "danger");
      return;
    }
    setUpdating(true);
    try {
      // Geocode sequentially (Nominatim rate-limits to 1 req/sec)
      const d = draft;
      let siteCoords = null,
        hqCoords = null;
      if (d.street_address || d.city || d.state || d.zip_code) {
        siteCoords = await geocodeAddress(
          d.street_address,
          d.city,
          d.state,
          d.zip_code,
        );
      }
      await new Promise((r) => setTimeout(r, 1100)); // respect rate limit
      if (d.hq_street_address || d.hq_city || d.hq_state || d.hq_postal_code) {
        hqCoords = await geocodeAddress(
          d.hq_street_address,
          d.hq_city,
          d.hq_state,
          d.hq_postal_code,
        );
      }
      console.log(
        "[SupplierProfile] geocode results — site:",
        siteCoords,
        "| hq:",
        hqCoords,
      );
      const payload = buildUpdatePayload(
        siteCoords?.lat ?? null,
        siteCoords?.lng ?? null,
        hqCoords?.lat ?? null,
        hqCoords?.lng ?? null,
      );
      console.log(
        "[SupplierProfile] payload.addresses:",
        JSON.stringify(payload.addresses),
      );
      let response;

      if (draft.company_logo_file instanceof File) {
        // Step 1: update all profile data as JSON (no type-coercion issues)
        await axios.put(`/update/supplier/profile/${vendorId}`, payload);
        // Step 2: upload the logo as FormData (only safe scalar/array fields)
        const fd = buildLogoFormData(payload);
        response = await axios.put(`/update/supplier/profile/${vendorId}`, fd);
      } else {
        response = await axios.put(
          `/update/supplier/profile/${vendorId}`,
          payload,
        );
      }

      const raw = response.data?.data;
      const fromServer = raw ? mapProfileRaw(raw) : {};
      // Snapshot values from draft BEFORE fromServer can accidentally blank them out
      const _tOtherName = draft.transport_service_other_name || "";
      const _tOtherCost = draft.transport_service_other_min_cost || "";
      const _tOtherIncluded = draft.transport_service_other_included ?? false;
      const _portableContainerSvcs = draft.portable_container_services;
      const _transportSvcs = draft.transport_services;
      console.log("[SupplierProfile] handleUpdateProfile — snapshots:", {
        _tOtherName,
        payloadOther: payload.transport_service_other_name,
        fromServerOther: fromServer.transport_service_other_name,
        fromServerPortable: fromServer.portable_container_services,
      });
      // Merge: draft base, then server fields (for fields server transforms).
      // But preserve services from the payload we sent — the server
      // may not echo back certain fields (especially services arrays).
      // Merge server response addresses with geocoded coordinates we sent.
      // If backend echoes back null lat/lng (not accepting them), preserve what we geocoded.
      const mergedAddresses = (() => {
        const serverAddrs = Array.isArray(fromServer.addresses)
          ? fromServer.addresses
          : [];
        const payloadAddrs = Array.isArray(payload.addresses)
          ? payload.addresses
          : [];
        if (serverAddrs.length === 0) return payloadAddrs;
        return serverAddrs.map((sa) => {
          const match = payloadAddrs.find((pa) => pa.id && pa.id === sa.id);
          if (!match) return sa;
          return {
            ...sa,
            latitude: sa.latitude ?? match.latitude ?? null,
            longitude: sa.longitude ?? match.longitude ?? null,
          };
        });
      })();

      const updated = {
        ...draft,
        ...fromServer,
        ...(mergedAddresses.length > 0 ? { addresses: mergedAddresses } : {}),
        services_offered: payload.services_offered?.length
          ? payload.services_offered
          : fromServer.services_offered?.length
          ? fromServer.services_offered
          : draft.services_offered,
        // Use what we sent as source of truth (handles both set and cleared cases)
        other_service:
          "other_service" in payload
            ? payload.other_service || ""
            : draft.other_service || "",
        // Use pre-call draft snapshot so fromServer can't accidentally blank these out
        transport_service_other_name:
          payload.transport_service_other_name ?? _tOtherName,
        transport_service_other_min_cost:
          payload.transport_service_other_min_cost ?? _tOtherCost,
        transport_service_other_included:
          "transport_service_other_included" in payload
            ? payload.transport_service_other_included
            : _tOtherIncluded,
        // Preserve services arrays: if server didn't echo them back properly, keep the draft value
        portable_container_services:
          Array.isArray(fromServer.portable_container_services) &&
          fromServer.portable_container_services.length > 0
            ? fromServer.portable_container_services
            : _portableContainerSvcs ?? [],
        transport_services:
          Array.isArray(fromServer.transport_services) &&
          fromServer.transport_services.length > 0
            ? fromServer.transport_services
            : _transportSvcs ?? [],
      };
      const normalizedUpdatedServices = splitStandardAndOtherServices(
        Array.isArray(updated.services_offered) ? updated.services_offered : [],
        updated.other_service,
      );
      const normalizedUpdated = {
        ...updated,
        services_offered: normalizedUpdatedServices.standard,
        other_service: normalizedUpdatedServices.other,
      };
      dispatch(setFormData(normalizedUpdated));
      setDraft(normalizedUpdated);
      serverData.current = normalizedUpdated;
      setHasUnsavedChanges(false);
      showToast("Profile updated successfully.");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Update failed. Please try again.",
        "danger",
      );
    } finally {
      setUpdating(false);
    }
  };

  // ── derived display values ──────────────────────────────────────────────────
  const p = draft || {};
  const companyName = p.company_name || p.name || "—";
  const contactName =
    [p.first_name, p.last_name].filter(Boolean).join(" ") || "—";
  const hqLocation =
    [p.hqCity, p.hqState].filter(Boolean).join(", ") ||
    [p.city, p.state].filter(Boolean).join(", ") ||
    "—";
  const bizType = (p.business_type || p.industry?.[0] || "").replace(/_/g, " ");
  const rawLogo =
    p.logo_url || p.company_logo || p.company_logo_url || p.logo || p.logoUrl;
  const logoUrl =
    typeof rawLogo === "string" ? rawLogo : rawLogo?.url || rawLogo?.src || "";
  const displayLogo = p.company_logo_preview || logoUrl;
  const tempZones = Array.isArray(p.temperature_zone) ? p.temperature_zone : [];
  const services = Array.isArray(p.services_offered) ? p.services_offered : [];
  const certs = Array.isArray(p.certifications) ? p.certifications : [];
  const products = Array.isArray(p.facility_business)
    ? p.facility_business
    : [];

  // allServices = predefined selections + other_service (if set)
  const allServices = p.other_service
    ? [...services, p.other_service]
    : [...services];

  const businessServed = Array.isArray(p.business_served)
    ? p.business_served
    : [];
  const shippingServices = Array.isArray(p.shipping_services)
    ? p.shipping_services
    : [];
  const facilitySecurity = Array.isArray(p.facility_security)
    ? p.facility_security
    : [];
  const palletsSource =
    p.estimated_pallets ?? p.estimated_total_pallet_capacity;
  const pallets =
    palletsSource || palletsSource === 0
      ? Number(palletsSource).toLocaleString()
      : "—";
  const sqft = p.facility_square_feet
    ? Number(p.facility_square_feet).toLocaleString()
    : "—";
  const isPortableType =
    p.business_type === "PORTABLE_COLD_STORAGE" ||
    p.business_type === "PORTABLE_COLD_CONTAINER";
  const isTransportType =
    p.business_type === "COLD_STORAGE_TRANSPORT" ||
    p.business_type === "COLD_TRUCK_RENTALS";
  const isDedicatedPalletType =
    p.business_type === "DEDICATED_PALLET" ||
    p.business_type === "PALLET_SERVICES";
  const showStandardServicesCertSection = !isPortableType && !isTransportType;

  // Show sq ft / cu ft / pallets only for warehouse-style business types
  const showStorageCapacity =
    p.business_type === "COLD_STORAGE_WAREHOUSE" ||
    p.business_type === "DEDICATED_PALLET";
  // In Facility Features, show storage capacity only for Cold Storage Warehouse (not Dedicated Pallet)
  const showFacilityStorageCapacity =
    p.business_type === "COLD_STORAGE_WAREHOUSE";

  // Show warehouse-style facility fields (Loading Bay, Stackable Pallets, Business Served, Shipping, Security)
  // Hide these for Portable Cold Storage and Cold Storage Transport
  const showWarehouseStyleFacilityFields =
    p.business_type === "COLD_STORAGE_WAREHOUSE" ||
    p.business_type === "DEDICATED_PALLET";

  // ── loading ─────────────────────────────────────────────────────────────────
  if (loading)
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: colors.aliceBlue,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              border: `3px solid ${colors.polynesianBlue}30`,
              borderTop: `3px solid ${colors.polynesianBlue}`,
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 12px",
            }}
          />
          <p style={{ color: colors.gray[500], fontSize: "14px" }}>
            Loading profile…
          </p>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );

  return (
    <div style={{ minHeight: "100vh", backgroundColor: colors.aliceBlue }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes toastIn { from { opacity:0; transform:translateX(60px) scale(0.95); } to { opacity:1; transform:translateX(0) scale(1); } }
        @keyframes toastOut { from { opacity:1; transform:translateX(0) scale(1); } to { opacity:0; transform:translateX(60px) scale(0.95); } }
        @keyframes toastProgress { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        @keyframes toastShimmer { 0%{left:-100%} 100%{left:200%} }
        input:focus, select:focus, textarea:focus { border-color: ${colors.polynesianBlue} !important; box-shadow: 0 0 0 3px ${colors.polynesianBlue}18 !important; outline: none; }
      `}</style>

      {/* ── Add Product Modal ── */}
      {showAddProductModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 3000,
            backgroundColor: "rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "16px",
              padding: "32px 28px",
              width: "100%",
              maxWidth: "360px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                backgroundColor: `${colors.polynesianBlue}12`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14M5 12h14"
                  stroke={colors.polynesianBlue}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <p
                style={{
                  fontSize: "17px",
                  fontWeight: "700",
                  color: colors.oxfordBlue,
                  margin: "0 0 6px",
                }}
              >
                Add a Product?
              </p>
              <p
                style={{
                  fontSize: "13px",
                  color: colors.gray[500],
                  margin: 0,
                  lineHeight: 1.5,
                }}
              >
                Would you like to add a product?
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px", width: "100%" }}>
              <button
                onClick={() => {
                  setShowAddProductModal(false);
                  localStorage.setItem(
                    "supplierDashboardActiveTab",
                    "products",
                  );
                  localStorage.setItem("showAddProductTip", "1");
                  navigate("/supplier/dashboard");
                }}
                style={{
                  flex: 1,
                  padding: "11px 0",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: colors.polynesianBlue,
                  color: "white",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Yes
              </button>
              <button
                onClick={() => setShowAddProductModal(false)}
                style={{
                  flex: 1,
                  padding: "11px 0",
                  borderRadius: "9px",
                  border: `1.5px solid ${colors.gray[200]}`,
                  backgroundColor: "white",
                  color: colors.oxfordBlue,
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast.show && (
        <div
          style={{
            position: "fixed",
            top: "90px",
            right: "24px",
            zIndex: 2500,
            minWidth: "320px",
            maxWidth: "480px",
            borderRadius: "16px",
            background:
              toast.type === "danger"
                ? "linear-gradient(135deg, #1a0a0a 0%, #2d0f0f 100%)"
                : "linear-gradient(135deg, #001a0a 0%, #002d14 100%)",
            border:
              toast.type === "danger"
                ? "1px solid rgba(239,68,68,0.30)"
                : "1px solid rgba(34,197,94,0.30)",
            boxShadow:
              toast.type === "danger"
                ? "0 20px 60px rgba(220,38,38,0.25), 0 0 0 1px rgba(239,68,68,0.10), inset 0 1px 0 rgba(255,255,255,0.06)"
                : "0 20px 60px rgba(22,163,74,0.22), 0 0 0 1px rgba(34,197,94,0.10), inset 0 1px 0 rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "16px 18px",
            overflow: "hidden",
            animation: "toastIn 0.32s cubic-bezier(0.34,1.56,0.64,1)",
          }}
        >
          {/* Shimmer sweep */}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: "60px",
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)",
              animation: "toastShimmer 2.2s ease-in-out 0.3s 1",
            }}
          />

          {/* Icon circle */}
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                toast.type === "danger"
                  ? "linear-gradient(135deg, rgba(239,68,68,0.25), rgba(220,38,38,0.15))"
                  : "linear-gradient(135deg, rgba(34,197,94,0.25), rgba(22,163,74,0.15))",
              border:
                toast.type === "danger"
                  ? "1px solid rgba(239,68,68,0.35)"
                  : "1px solid rgba(34,197,94,0.35)",
              boxShadow:
                toast.type === "danger"
                  ? "0 0 16px rgba(239,68,68,0.30)"
                  : "0 0 16px rgba(34,197,94,0.30)",
            }}
          >
            {toast.type === "danger" ? (
              <AlertCircle size={17} color="#f87171" />
            ) : (
              <CheckCircle2 size={17} color="#4ade80" />
            )}
          </div>

          {/* Text */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: "10.5px",
                fontWeight: "800",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: "3px",
                color: toast.type === "danger" ? "#f87171" : "#4ade80",
              }}
            >
              {toast.type === "danger" ? "Error" : "Success"}
            </div>
            <div
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "#fff",
                lineHeight: 1.4,
                wordBreak: "break-word",
              }}
            >
              {toast.message}
            </div>
          </div>

          {/* Close */}
          <button
            type="button"
            onClick={() => setToast((p) => ({ ...p, show: false }))}
            style={{
              border: "none",
              background: "rgba(255,255,255,0.08)",
              borderRadius: "8px",
              width: "26px",
              height: "26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
              color: "rgba(255,255,255,0.5)",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.15)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.08)";
              e.currentTarget.style.color = "rgba(255,255,255,0.5)";
            }}
          >
            <X size={13} />
          </button>

          {/* Progress bar */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "3px",
              background:
                toast.type === "danger"
                  ? "linear-gradient(90deg, #ef4444, #f87171, #fca5a5)"
                  : "linear-gradient(90deg, #16a34a, #22c55e, #4ade80)",
              transformOrigin: "left",
              borderRadius: "0 0 16px 16px",
              animation: "toastProgress 3.5s linear forwards",
            }}
          />
        </div>
      )}

      {/* ── Hero + Stats bar (sticky) ── */}
      <div
        style={{
          position: "sticky",
          top: "70px",
          zIndex: 100,
          backgroundColor: colors.aliceBlue,
        }}
      >
        {/* Hero */}
        <div
          style={{
            background:
              "linear-gradient(135deg, #00162b 0%, #001d3d 35%, #0a3d6e 70%, #003366 100%)",
            padding: "28px 40px 32px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Decorative blobs */}
          <div
            style={{
              position: "absolute",
              top: "-50px",
              right: "8%",
              width: "200px",
              height: "200px",
              background: colors.sunglow,
              borderRadius: "50%",
              filter: "blur(80px)",
              opacity: 0.07,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-40px",
              left: "25%",
              width: "160px",
              height: "160px",
              background: "#3b82f6",
              borderRadius: "50%",
              filter: "blur(60px)",
              opacity: 0.08,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "10px",
              right: "30%",
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.05)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "10px",
              left: "8%",
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.04)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              gap: "22px",
              position: "relative",
              zIndex: 1,
            }}
          >
            {/* Avatar with golden glow ring */}
            <div
              style={{
                padding: "3px",
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${colors.sunglow}, #f97316)`,
                boxShadow: `0 0 28px rgba(252,202,65,0.35)`,
                flexShrink: 0,
              }}
            >
              <Avatar name={companyName} src={displayLogo} />
            </div>

            {/* Company info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1
                style={{
                  fontSize: "26px",
                  fontWeight: "700",
                  color: "white",
                  margin: "0 0 10px",
                  letterSpacing: "-0.3px",
                  lineHeight: 1.2,
                }}
              >
                {companyName}
              </h1>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                {bizType && (
                  <span
                    style={{
                      backgroundColor: `rgba(252,202,65,0.15)`,
                      color: colors.sunglow,
                      fontSize: "11px",
                      fontWeight: "600",
                      padding: "4px 12px",
                      borderRadius: "999px",
                      border: `1px solid rgba(252,202,65,0.35)`,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                    }}
                  >
                    {bizType}
                  </span>
                )}
                {hqLocation && hqLocation !== "—" && (
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "rgba(255,255,255,0.55)",
                      fontSize: "12px",
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M6 1C4.34 1 3 2.34 3 4c0 2.5 3 7 3 7s3-4.5 3-7c0-1.66-1.34-3-3-3z"
                        fill="rgba(255,255,255,0.5)"
                      />
                      <circle
                        cx="6"
                        cy="4"
                        r="1.2"
                        fill="rgba(255,255,255,0.8)"
                      />
                    </svg>
                    {hqLocation}
                  </span>
                )}
              </div>
            </div>

            {/* Quick stats */}
            <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
              {[
                // { label: "Pallets", value: pallets },
                // { label: "Sq Ft", value: sqft },
                // { label: "Certifications", value: certs.length || "0" },
                // { label: "Temp Zones", value: tempZones.length || "0" },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    backgroundColor: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    padding: "10px 18px",
                    textAlign: "center",
                    backdropFilter: "blur(6px)",
                  }}
                >
                  <p
                    style={{
                      fontSize: "18px",
                      fontWeight: "700",
                      color: "white",
                      margin: "0 0 2px",
                      lineHeight: 1,
                    }}
                  >
                    {value}
                  </p>
                  <p
                    style={{
                      fontSize: "10px",
                      color: "rgba(255,255,255,0.45)",
                      margin: 0,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {label}
                  </p>
                </div>
              ))}
            </div>

            {/* Add Product button */}
            <button
              onClick={() => {
                localStorage.setItem("supplierDashboardActiveTab", "products");
                localStorage.setItem("showAddProductTip", "1");
                navigate("/supplier/dashboard");
              }}
              onMouseEnter={function (e) {
                e.currentTarget.style.background =
                  "linear-gradient(135deg,#fde68a 0%,#fbbf24 50%,#f59e0b 100%)";
                e.currentTarget.style.boxShadow =
                  "0 0 0 4px rgba(252,202,65,0.25), 0 8px 28px rgba(252,202,65,0.45)";
                e.currentTarget.style.transform =
                  "translateY(-1px) scale(1.03)";
              }}
              onMouseLeave={function (e) {
                e.currentTarget.style.background =
                  "linear-gradient(135deg,#FCCA41 0%,#f59e0b 100%)";
                e.currentTarget.style.boxShadow =
                  "0 4px 18px rgba(252,202,65,0.35)";
                e.currentTarget.style.transform = "translateY(0) scale(1)";
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "11px 22px",
                background: "linear-gradient(135deg,#FCCA41 0%,#f59e0b 100%)",
                border: "none",
                borderRadius: 14,
                cursor: "pointer",
                boxShadow: "0 4px 18px rgba(252,202,65,0.35)",
                transition: "all 0.22s ease",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  background: "rgba(0,0,0,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </div>
              <div style={{ textAlign: "left" }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: "#0F172A",
                    letterSpacing: 0.2,
                    lineHeight: 1.2,
                  }}
                >
                  Add Product
                </div>
                {/* <div style={{ fontSize: 10, color: "rgba(0,0,0,0.45)", fontWeight: 500, lineHeight: 1.2 }}>List a new offering</div> */}
              </div>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeOpacity="0.5"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Update Profile floating bar (fixed bottom) ── */}
      {hasUnsavedChanges && (
        <div
          style={{
            position: "fixed",
            bottom: "32px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1000,
            background:
              "linear-gradient(135deg, #00162b 0%, #001d3d 50%, #0a3d6e 100%)",
            border: "1px solid rgba(255,255,255,0.10)",
            borderRadius: "16px",
            boxShadow:
              "0 20px 60px rgba(0,22,43,0.45), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.10)",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "24px",
            minWidth: "500px",
            maxWidth: "700px",
          }}
        >
          {/* Left: pulsing dot + message */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Pulsing orange dot */}
            <div
              style={{
                position: "relative",
                width: "10px",
                height: "10px",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  backgroundColor: "#f97316",
                  opacity: 0.35,
                  animation: "ping 1.4s cubic-bezier(0,0,0.2,1) infinite",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: "2px",
                  borderRadius: "50%",
                  backgroundColor: "#fb923c",
                }}
              />
            </div>
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#fff",
                  lineHeight: 1.3,
                }}
              >
                You have unsaved changes
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "11.5px",
                  color: "rgba(255,255,255,0.55)",
                  lineHeight: 1.3,
                }}
              >
                Click{" "}
                <span style={{ color: "#fbbf24", fontWeight: "600" }}>
                  Update Profile
                </span>{" "}
                to save to the server
              </p>
            </div>
          </div>

          {/* Right: buttons */}
          <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => {
                const sd = serverData.current;
                dispatch(setFormData(sd));
                setDraft(sd);
                setHasUnsavedChanges(false);
                setEditing({
                  company: false,
                  contact: false,
                  branding: false,
                  pricing: false,
                  facility: false,
                  services: false,
                });
              }}
              style={{
                height: "38px",
                padding: "0 18px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.18)",
                backgroundColor: "rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.75)",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255,255,255,0.14)";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255,255,255,0.08)";
                e.currentTarget.style.color = "rgba(255,255,255,0.75)";
              }}
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleUpdateProfile}
              disabled={updating}
              style={{
                height: "38px",
                padding: "0 22px",
                borderRadius: "10px",
                border: "none",
                background: updating
                  ? "rgba(255,255,255,0.15)"
                  : "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
                color: updating ? "rgba(255,255,255,0.5)" : "#fff",
                fontSize: "13px",
                fontWeight: "800",
                cursor: updating ? "not-allowed" : "pointer",
                boxShadow: updating
                  ? "none"
                  : "0 4px 18px rgba(249,115,22,0.50), inset 0 1px 0 rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                gap: "7px",
                transition: "all 0.15s",
                letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => {
                if (!updating)
                  e.currentTarget.style.boxShadow =
                    "0 6px 24px rgba(249,115,22,0.70), inset 0 1px 0 rgba(255,255,255,0.25)";
              }}
              onMouseLeave={(e) => {
                if (!updating)
                  e.currentTarget.style.boxShadow =
                    "0 4px 18px rgba(249,115,22,0.50), inset 0 1px 0 rgba(255,255,255,0.25)";
              }}
            >
              {updating ? (
                <>
                  <div
                    style={{
                      width: "13px",
                      height: "13px",
                      border: "2px solid rgba(255,255,255,0.35)",
                      borderTop: "2px solid #fff",
                      borderRadius: "50%",
                      animation: "spin 0.7s linear infinite",
                    }}
                  />
                  Updating…
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M2 7l3.5 3.5L12 3"
                      stroke="#fff"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Update Profile
                </>
              )}
            </button>
          </div>

          <style>{`@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }`}</style>
        </div>
      )}

      {/* ── Body ── */}
      <div
        style={{
          maxWidth: "1400px",
          margin: "80px auto 60px",
          padding: "0 32px",
          display: "flex",
          gap: "20px",
          alignItems: "flex-start",
        }}
      >
        {/* ── Left: Section Cards ── */}
        <div
          style={{
            flex: "1 1 0",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* 0. Company Information — EDITABLE */}
          <SectionCard
            icon={<Building2 size={16} color={colors.polynesianBlue} />}
            title="Company Information"
            onEdit={() => startEdit("company")}
            editMode={editing.company}
            onSave={() => saveSection("company")}
            onCancel={() => cancelEdit("company")}
            saving={saving}
          >
            {editing.company ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  fontWeight: "600",
                }}
              >
                <EditField
                  label="Company Name"
                  name="company_name"
                  value={p.company_name}
                  onChange={handleDraftChange}
                />
                <EditField
                  label="Business Description"
                  name="business_description"
                  value={p.business_description}
                  onChange={handleDraftChange}
                  rows={3}
                />
                <div
                  style={{ display: "flex", gap: "14px", alignItems: "center" }}
                >
                  <div
                    style={{
                      width: "70px",
                      height: "70px",
                      borderRadius: "14px",
                      border: `1px solid ${colors.gray[200]}`,
                      backgroundColor: colors.gray[50],
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    {displayLogo ? (
                      <img
                        src={displayLogo}
                        alt="Company logo"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : null}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <input
                      id="profileLogoUpload"
                      type="file"
                      accept=".png,.jpg,.jpeg,.svg"
                      onChange={handleLogoUpload}
                      style={{ display: "none" }}
                    />
                    <label
                      htmlFor="profileLogoUpload"
                      style={{
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: colors.polynesianBlue,
                      }}
                    >
                      Upload / Replace logo
                    </label>
                    {displayLogo && (
                      <button
                        type="button"
                        onClick={removeLogo}
                        style={{
                          fontSize: "12px",
                          color: "#dc2626",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 0,
                          textAlign: "left",
                        }}
                      >
                        Remove logo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <InfoRow label="Company Name" value={p.company_name} />
                <InfoRow
                  label="Business Description"
                  value={p.business_description}
                />

                {/* Logo — always visible; click to upload */}
                <div
                  style={{ display: "flex", gap: "14px", alignItems: "center" }}
                >
                  <input
                    id="profileLogoUploadView"
                    type="file"
                    accept=".png,.jpg,.jpeg,.svg"
                    onChange={(e) => {
                      pendingLogoSave.current = true;
                      handleLogoUpload(e);
                    }}
                    style={{ display: "none" }}
                  />
                  <label
                    htmlFor="profileLogoUploadView"
                    title={
                      displayLogo
                        ? "Click to replace logo"
                        : "Click to upload logo"
                    }
                    style={{
                      cursor: "pointer",
                      position: "relative",
                      display: "block",
                      width: "70px",
                      height: "70px",
                      borderRadius: "14px",
                      border: `1.5px dashed ${
                        displayLogo ? colors.gray[200] : colors.polynesianBlue
                      }`,
                      backgroundColor: displayLogo
                        ? colors.gray[50]
                        : `${colors.polynesianBlue}08`,
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {displayLogo ? (
                      <img
                        src={displayLogo}
                        alt="Company logo"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "4px",
                        }}
                      >
                        <Camera size={18} color={colors.polynesianBlue} />
                        <span
                          style={{
                            fontSize: "9px",
                            fontWeight: "600",
                            color: colors.polynesianBlue,
                            textAlign: "center",
                            lineHeight: 1.2,
                          }}
                        >
                          Upload Logo
                        </span>
                      </div>
                    )}
                    {/* hover overlay */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "rgba(0,0,0,0.35)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity 0.15s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.opacity = "1")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.opacity = "0")
                      }
                    >
                      <Camera size={18} color="white" />
                    </div>
                  </label>
                  <span style={{ fontSize: "12px", color: colors.gray[400] }}>
                    {displayLogo
                      ? "Click logo to replace"
                      : "Click to upload logo"}
                  </span>
                </div>
              </div>
            )}
          </SectionCard>

          {/* 1. Primary Contact — EDITABLE */}
          <SectionCard
            icon={<User size={16} color={colors.polynesianBlue} />}
            title="Primary Contact"
            onEdit={() => startEdit("contact")}
            editMode={editing.contact}
            onSave={() => saveSection("contact")}
            onCancel={() => cancelEdit("contact")}
            saving={saving}
          >
            {editing.contact ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <EditField
                  label="First Name"
                  name="first_name"
                  value={p.first_name}
                  onChange={handleDraftChange}
                />
                <EditField
                  label="Last Name"
                  name="last_name"
                  value={p.last_name}
                  onChange={handleDraftChange}
                />
                <EditField
                  label="Title"
                  name="title"
                  value={p.title}
                  onChange={handleDraftChange}
                />
                <EditField
                  label="Email"
                  name="email"
                  value={p.email}
                  onChange={handleDraftChange}
                  type="email"
                  readOnly
                />
                <EditField
                  label="Office Phone *"
                  name="office_phone"
                  value={p.office_phone}
                  onChange={handleDraftChange}
                  type="tel"
                  error={phoneErrors.office_phone}
                />
                <EditField
                  label="Mobile Phone *"
                  name="mobile_phone"
                  value={p.mobile_phone}
                  onChange={handleDraftChange}
                  type="tel"
                  error={phoneErrors.mobile_phone}
                />
                <EditField
                  label="Tax ID"
                  name="tax_id"
                  value={p.tax_id}
                  onChange={handleDraftChange}
                  readOnly
                />
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "14px",
                }}
              >
                <InfoRow label="First Name" value={p.first_name} />
                <InfoRow label="Last Name" value={p.last_name} />
                <InfoRow label="Title" value={p.title} />
                <InfoRow label="Email" value={p.email} />
                <InfoRow label="Office Phone" value={p.office_phone} />
                <InfoRow label="Mobile Phone" value={p.mobile_phone} />
                {/* Tax ID — masked by default, toggle to reveal */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "3px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "600",
                      color: colors.gray[500],
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Tax ID
                  </span>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "600",
                        color: colors.oxfordBlue,
                        letterSpacing: "0.02em",
                      }}
                    >
                      {p.tax_id
                        ? showTaxId
                          ? p.tax_id
                          : `${p.tax_id.slice(0, -4)}${"X".repeat(
                              Math.min(4, p.tax_id.length),
                            )}`
                        : "—"}
                    </span>
                    {p.tax_id && (
                      <button
                        onClick={() => setShowTaxId((v) => !v)}
                        title={showTaxId ? "Hide Tax ID" : "Show Tax ID"}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: "2px",
                          color: colors.gray[400],
                          display: "flex",
                          alignItems: "center",
                          lineHeight: 1,
                        }}
                      >
                        {showTaxId ? (
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                            <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </SectionCard>

          {/* 2. HQ Address — READ ONLY */}
          <SectionCard
            icon={<MapPin size={16} color={colors.polynesianBlue} />}
            title="Headquarters Address"
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "14px",
                fontWeight: "600",
              }}
            >
              <InfoRow label="Street Address" value={p.hq_street_address} />
              <InfoRow label="ZIP Code" value={p.hq_postal_code} />
              <InfoRow label="City" value={p.hq_city} />
              <InfoRow label="State" value={p.hq_state} />
              <InfoRow label="Country" value={p.hq_country} />
            </div>
            <div
              style={{
                marginTop: "12px",
                padding: "9px 12px",
                backgroundColor: colors.gray[50],
                borderRadius: "8px",
                border: `1px solid ${colors.gray[200]}`,
                display: "flex",
                alignItems: "center",
                gap: "7px",
                fontSize: "12px",
                color: colors.gray[500],
              }}
            >
              <LockIcon /> Address cannot be changed after registration. Contact
              support if needed.
            </div>
          </SectionCard>

          {/* 3. Branding — EDITABLE */}
          <SectionCard
            icon={<Globe size={16} color={colors.polynesianBlue} />}
            title="Branding"
            titleExtra="Optional"
            onEdit={() => startEdit("branding")}
            editMode={editing.branding}
            onSave={() => saveSection("branding")}
            onCancel={() => cancelEdit("branding")}
            saving={saving}
          >
            {editing.branding ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <EditField
                  label="Website"
                  name="website"
                  value={p.website}
                  onChange={handleDraftChange}
                  type="url"
                />
                <EditField
                  label="Additional Information"
                  name="additional_information"
                  value={p.additional_information}
                  onChange={handleDraftChange}
                  rows={3}
                />
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <InfoRow label="Website" value={p.website} />
                <InfoRow
                  label="Additional Information"
                  value={p.additional_information}
                />
              </div>
            )}
          </SectionCard>

          {/* 4. Facility Details */}
          <SectionCard
            icon={<Building2 size={16} color={colors.polynesianBlue} />}
            title="Facility Details"
          >
            {/* ── Main Site Accordion ── */}
            <div style={{ marginBottom: "12px" }}>
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  border: `1.5px solid ${colors.gray[200]}`,
                  borderRadius: mainSiteOpen ? "10px 10px 0 0" : "10px",
                  backgroundColor: mainSiteOpen
                    ? colors.gray[50]
                    : colors.gray[50],
                }}
              >
                <div
                  onClick={() => setMainSiteOpen((o) => !o)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flex: 1,
                    cursor: "pointer",
                  }}
                >
                  <MapPin size={14} color={colors.gray[500]} />
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: mainSiteOpen
                        ? colors.polynesianBlue
                        : colors.gray[700],
                    }}
                  >
                    Main Warehouse
                  </span>
                  {(p.city || p.state) && (
                    <span
                      style={{
                        fontSize: "12px",
                        color: colors.gray[400],
                        fontWeight: "400",
                      }}
                    >
                      · {[p.city, p.state].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  {!editing.facility ? (
                    <button
                      onClick={() => {
                        setMainSiteOpen(true);
                        startEdit("facility");
                      }}
                      title="Edit"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "30px",
                        height: "30px",
                        border: "none",
                        borderRadius: "50%",
                        background: "linear-gradient(135deg,#114786,#1a65c0)",
                        cursor: "pointer",
                        color: "white",
                        flexShrink: 0,
                        boxShadow: "0 3px 10px rgba(17,71,134,0.35)",
                        transition: "transform 0.15s, box-shadow 0.15s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 5px 16px rgba(17,71,134,0.5)"; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 3px 10px rgba(17,71,134,0.35)"; }}
                    >
                      <PencilIcon />
                    </button>
                  ) : (
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        onClick={() => cancelEdit("facility")}
                        title="Cancel"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "30px",
                          height: "30px",
                          border: "none",
                          borderRadius: "50%",
                          background: "linear-gradient(135deg,#ef4444,#f87171)",
                          cursor: "pointer",
                          color: "white",
                          flexShrink: 0,
                          boxShadow: "0 3px 10px rgba(239,68,68,0.35)",
                          transition: "transform 0.15s, box-shadow 0.15s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 5px 16px rgba(239,68,68,0.5)"; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 3px 10px rgba(239,68,68,0.35)"; }}
                      >
                        <X size={15} />
                      </button>
                      <button
                        onClick={() => saveSection("facility")}
                        disabled={saving}
                        title="Save"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "30px",
                          height: "30px",
                          border: "none",
                          borderRadius: "50%",
                          background: saving ? "linear-gradient(135deg,#15803d,#16a34a)" : "linear-gradient(135deg,#16a34a,#22c55e)",
                          cursor: saving ? "not-allowed" : "pointer",
                          color: "white",
                          opacity: saving ? 0.7 : 1,
                          flexShrink: 0,
                          boxShadow: saving ? "none" : "0 3px 10px rgba(22,163,74,0.35)",
                          transition: "transform 0.15s, box-shadow 0.15s",
                        }}
                        onMouseEnter={e => { if (!saving) { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.boxShadow = "0 5px 16px rgba(22,163,74,0.5)"; } }}
                        onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = saving ? "none" : "0 3px 10px rgba(22,163,74,0.35)"; }}
                      >
                        <Check size={15} />
                      </button>
                    </div>
                  )}
                  <div
                    onClick={() => setMainSiteOpen((o) => !o)}
                    style={{
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      color: colors.gray[400],
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      style={{
                        transform: mainSiteOpen
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }}
                    >
                      <path
                        d="M3 5l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
              {/* Body */}
              <div
                style={{
                  overflow: "hidden",
                  maxHeight: mainSiteOpen ? "4000px" : "0",
                  transition: mainSiteOpen
                    ? "max-height 0.4s ease-out"
                    : "max-height 0.25s ease-in",
                }}
              >
                <div
                  style={{
                    border: `1.5px solid ${colors.gray[200]}`,
                    borderTop: "none",
                    borderRadius: "0 0 10px 10px",
                    padding: "16px",
                  }}
                >
                  {/* Address */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "14px",
                      marginBottom: "16px",
                    }}
                  >
                    {editing.facility ? (
                      <>
                        <EditField
                          label="Street Address"
                          name="street_address"
                          value={draft.street_address}
                          onChange={handleDraftChange}
                        />
                        <EditField
                          label="Suite / Unit"
                          name="suite_unit"
                          value={draft.suite_unit}
                          onChange={handleDraftChange}
                        />
                        {/* ZIP first — auto-fills city & state */}
                        <div style={{ position: "relative" }}>
                          <EditField
                            label="ZIP Code *"
                            name="zip_code"
                            value={draft.zip_code}
                            onChange={handleSiteZipChange}
                          />
                          {zipLookupLoading && (
                            <div
                              style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                marginTop: "6px",
                                transform: "translateY(-50%)",
                              }}
                            >
                              <div
                                style={{
                                  width: "13px",
                                  height: "13px",
                                  border: `2px solid ${colors.gray[200]}`,
                                  borderTop: `2px solid ${colors.polynesianBlue}`,
                                  borderRadius: "50%",
                                  animation: "spin 0.7s linear infinite",
                                }}
                              />
                            </div>
                          )}
                        </div>
                        <EditField
                          label="City"
                          name="city"
                          value={draft.city}
                          onChange={handleDraftChange}
                          readOnly={zipLookupLoading}
                        />
                        <EditField
                          label="State"
                          name="state"
                          value={draft.state}
                          onChange={handleDraftChange}
                          readOnly={zipLookupLoading}
                        />
                      </>
                    ) : (
                      <>
                        <InfoRow
                          label="Street Address"
                          value={p.street_address}
                        />
                        <InfoRow label="Suite/Unit" value={p.suite_unit} />
                        <InfoRow label="ZIP Code" value={p.zip_code} />
                        <InfoRow label="City" value={p.city} />
                        <InfoRow label="State" value={p.state} />
                      </>
                    )}
                  </div>

                  <div
                    style={{
                      borderTop: `1px solid ${colors.gray[100]}`,
                      paddingTop: "14px",
                    }}
                  >
                    {/* Facility Features */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "14px",
                      }}
                    >
                      <div
                        style={{
                          width: "3px",
                          height: "16px",
                          borderRadius: "2px",
                          backgroundColor: colors.polynesianBlue,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          color: colors.oxfordBlue,
                          textTransform: "uppercase",
                          letterSpacing: "0.07em",
                        }}
                      >
                        Facility Features
                      </span>
                    </div>

                    {showFacilityStorageCapacity && editing.facility ? (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3,1fr)",
                          gap: "10px",
                          marginBottom: "16px",
                        }}
                      >
                        <EditField
                          label="Square Feet"
                          name="facility_square_feet"
                          value={draft.facility_square_feet}
                          onChange={handleDraftChange}
                          type="number"
                        />
                        <EditField
                          label="Cubic Feet"
                          name="facility_cubic_feet"
                          value={draft.facility_cubic_feet}
                          onChange={handleDraftChange}
                          type="number"
                        />
                        <EditField
                          label="Pallets"
                          name="estimated_pallets"
                          value={draft.estimated_pallets}
                          onChange={handleDraftChange}
                          type="number"
                        />
                      </div>
                    ) : showFacilityStorageCapacity ? (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3,1fr)",
                          gap: "10px",
                          marginBottom: "16px",
                        }}
                      >
                        {[
                          {
                            lbl: "Pallets",
                            val: pallets,
                            bg: "#e0f2fe",
                            color: "#0369a1",
                            border: "#bae6fd",
                            dot: "#0ea5e9",
                          },
                          {
                            lbl: "Square Feet",
                            val: sqft,
                            bg: "#ede9fe",
                            color: "#6d28d9",
                            border: "#ddd6fe",
                            dot: "#8b5cf6",
                          },
                          {
                            lbl: "Cubic Feet",
                            val: p.facility_cubic_feet
                              ? Number(p.facility_cubic_feet).toLocaleString()
                              : "—",
                            bg: "#dcfce7",
                            color: "#15803d",
                            border: "#bbf7d0",
                            dot: "#22c55e",
                          },
                        ].map(({ lbl, val, bg, color, border, dot }) => (
                          <div
                            key={lbl}
                            style={{
                              backgroundColor: bg,
                              borderRadius: "10px",
                              padding: "14px 12px",
                              border: `1.5px solid ${border}`,
                              textAlign: "center",
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "5px",
                              }}
                            >
                              <span
                                style={{
                                  width: "6px",
                                  height: "6px",
                                  borderRadius: "50%",
                                  backgroundColor: dot,
                                  flexShrink: 0,
                                }}
                              />
                              <p
                                style={{
                                  fontSize: "10px",
                                  color,
                                  margin: 0,
                                  fontWeight: "700",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.06em",
                                }}
                              >
                                {lbl}
                              </p>
                            </div>
                            <p
                              style={{
                                fontSize: "22px",
                                fontWeight: "700",
                                color,
                                margin: 0,
                                lineHeight: 1,
                              }}
                            >
                              {val}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {editing.facility ? (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "10px",
                          marginBottom: "16px",
                        }}
                      >
                        {showWarehouseStyleFacilityFields && (
                          <EditField
                            label="Loading Bay"
                            name="loading_bay"
                            value={draft.loading_bay}
                            onChange={handleDraftChange}
                            options={[
                              { value: "", label: "Select" },
                              { value: "Yes", label: "Yes" },
                              { value: "No", label: "No" },
                            ]}
                          />
                        )}
                        <EditField
                          label="Chain Facility"
                          name="chain_facility"
                          value={draft.chain_facility}
                          onChange={handleDraftChange}
                          options={[
                            { value: "", label: "Select" },
                            { value: "Yes", label: "Yes" },
                            { value: "No", label: "No" },
                          ]}
                        />
                        {draft.chain_facility === "Yes" && (
                          <EditField
                            label="Store ID"
                            name="store_number"
                            value={draft.store_number}
                            onChange={handleDraftChange}
                          />
                        )}
                        {draft.business_type === "COLD_STORAGE_WAREHOUSE" && (
                          <EditField
                            label="Stackable Pallets"
                            name="store_stack_able_pallets"
                            value={draft.store_stack_able_pallets}
                            onChange={handleDraftChange}
                            options={[
                              { value: "", label: "Select" },
                              { value: "Yes", label: "Yes" },
                              { value: "No", label: "No" },
                            ]}
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "10px",
                          marginBottom: "16px",
                        }}
                      >
                        {[
                          ...(showWarehouseStyleFacilityFields
                            ? [{ lbl: "Loading Bay", val: p.loading_bay }]
                            : []),
                          { lbl: "Chain Facility", val: p.chain_facility },
                          ...(p.chain_facility === "Yes"
                            ? [{ lbl: "Store ID", val: p.store_number || "—" }]
                            : []),
                          ...(p.business_type === "COLD_STORAGE_WAREHOUSE"
                            ? [
                                {
                                  lbl: "Stackable Pallets",
                                  val: p.store_stack_able_pallets,
                                },
                              ]
                            : []),
                        ].map(({ lbl, val }) => {
                          const isYes = String(val).toLowerCase() === "yes";
                          const isNo = String(val).toLowerCase() === "no";
                          return (
                            <div
                              key={lbl}
                              style={{
                                backgroundColor: "white",
                                borderRadius: "10px",
                                padding: "14px 16px",
                                border: `1.5px solid ${colors.gray[200]}`,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "10px",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: colors.gray[600],
                                  letterSpacing: "0.01em",
                                }}
                              >
                                {lbl}
                              </span>
                              <span
                                style={{
                                  fontSize: "13px",
                                  fontWeight: "700",
                                  padding: "3px 12px",
                                  borderRadius: "6px",
                                  backgroundColor: isYes
                                    ? "#dcfce7"
                                    : isNo
                                    ? "#fee2e2"
                                    : `${colors.polynesianBlue}10`,
                                  color: isYes
                                    ? "#15803d"
                                    : isNo
                                    ? "#dc2626"
                                    : "#111827",
                                  border: `1px solid ${
                                    isYes
                                      ? "#bbf7d0"
                                      : isNo
                                      ? "#fecaca"
                                      : colors.gray[200]
                                  }`,
                                  minWidth: "fit-content",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {val || "—"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Facility's Typical Business */}
                  {isDedicatedPalletType &&
                    (() => {
                      const arr = editing.facility
                        ? Array.isArray(draft.facility_business)
                          ? draft.facility_business
                          : []
                        : products;
                      return (
                        <div
                          style={{
                            borderTop: `1px solid ${colors.gray[100]}`,
                            paddingTop: "14px",
                            marginBottom: "14px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "10px",
                            }}
                          >
                            <div
                              style={{
                                width: "3px",
                                height: "16px",
                                borderRadius: "2px",
                                backgroundColor: "#f97316",
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "700",
                                color: colors.oxfordBlue,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                              }}
                            >
                              Facility's Typical Business
                            </span>
                            {arr.length > 0 && (
                              <span
                                style={{
                                  marginLeft: "auto",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  color: "#c2410c",
                                  backgroundColor: "#fff7ed",
                                  border: "1px solid #fed7aa",
                                  borderRadius: "999px",
                                  padding: "1px 8px",
                                }}
                              >
                                {arr.length}
                              </span>
                            )}
                          </div>
                          {editing.facility ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "8px",
                              }}
                            >
                              {FACILITY_TYPICAL_BUSINESS_OPTIONS.map(
                                (label) => {
                                  const active = arr.includes(label);
                                  return (
                                    <span
                                      key={label}
                                      onClick={() =>
                                        handleArrayToggle(
                                          "facility_business",
                                          label,
                                        )
                                      }
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        padding: "6px 14px",
                                        borderRadius: "999px",
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        border: `1.5px solid ${
                                          active
                                            ? colors.polynesianBlue
                                            : colors.gray[300]
                                        }`,
                                        backgroundColor: active
                                          ? `${colors.polynesianBlue}12`
                                          : "white",
                                        color: active
                                          ? colors.polynesianBlue
                                          : "#111827",
                                        fontWeight: active ? "600" : "400",
                                        transition: "all 0.15s",
                                        userSelect: "none",
                                      }}
                                    >
                                      {label}
                                    </span>
                                  );
                                },
                              )}
                            </div>
                          ) : arr.length > 0 ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "7px",
                              }}
                            >
                              {arr.map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#fff7ed",
                                    color: "#c2410c",
                                    border: "1.5px solid #fed7aa",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#f97316",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "13px",
                                color: colors.gray[400],
                                fontStyle: "italic",
                              }}
                            >
                              None selected
                            </span>
                          )}
                        </div>
                      );
                    })()}

                  {/* Typical Businesses Served */}
                  {showWarehouseStyleFacilityFields &&
                    (() => {
                      const arr = editing.facility
                        ? Array.isArray(draft.business_served)
                          ? draft.business_served
                          : []
                        : businessServed;
                      return (
                        <div
                          style={{
                            borderTop: `1px solid ${colors.gray[100]}`,
                            paddingTop: "14px",
                            marginBottom: "14px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "10px",
                            }}
                          >
                            <div
                              style={{
                                width: "3px",
                                height: "16px",
                                borderRadius: "2px",
                                backgroundColor: "#f97316",
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "700",
                                color: colors.oxfordBlue,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                              }}
                            >
                              Typical Businesses Served
                            </span>
                            {arr.length > 0 && (
                              <span
                                style={{
                                  marginLeft: "auto",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  color: "#c2410c",
                                  backgroundColor: "#fff7ed",
                                  border: "1px solid #fed7aa",
                                  borderRadius: "999px",
                                  padding: "1px 8px",
                                }}
                              >
                                {arr.length}
                              </span>
                            )}
                          </div>
                          {editing.facility ? (
                            <div>
                              {/* Predefined tags */}
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "8px",
                                  marginBottom: "10px",
                                }}
                              >
                                {BUSINESS_TAGS.map((tag) => {
                                  const active = arr.includes(tag);
                                  return (
                                    <span
                                      key={tag}
                                      onClick={() =>
                                        handleArrayToggle(
                                          "business_served",
                                          tag,
                                        )
                                      }
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        padding: "6px 14px",
                                        borderRadius: "999px",
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        border: `1.5px solid ${
                                          active
                                            ? colors.polynesianBlue
                                            : colors.gray[300]
                                        }`,
                                        backgroundColor: active
                                          ? `${colors.polynesianBlue}12`
                                          : "white",
                                        color: active
                                          ? colors.polynesianBlue
                                          : "#111827",
                                        fontWeight: active ? "600" : "400",
                                        transition: "all 0.15s",
                                        userSelect: "none",
                                      }}
                                    >
                                      {tag}
                                    </span>
                                  );
                                })}
                                {/* custom tags (not in predefined list) */}
                                {arr
                                  .filter((t) => !BUSINESS_TAGS.includes(t))
                                  .map((tag) => (
                                    <span
                                      key={tag}
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        padding: "6px 12px",
                                        borderRadius: "999px",
                                        fontSize: "13px",
                                        fontWeight: "600",
                                        border: `1.5px solid ${colors.polynesianBlue}`,
                                        backgroundColor: `${colors.polynesianBlue}12`,
                                        color: colors.polynesianBlue,
                                      }}
                                    >
                                      {tag}
                                      <button
                                        onClick={() =>
                                          handleArrayToggle(
                                            "business_served",
                                            tag,
                                          )
                                        }
                                        style={{
                                          background: "none",
                                          border: "none",
                                          cursor: "pointer",
                                          color: colors.polynesianBlue,
                                          padding: 0,
                                          display: "flex",
                                          alignItems: "center",
                                        }}
                                      >
                                        <X size={11} />
                                      </button>
                                    </span>
                                  ))}
                              </div>
                              {/* Add custom */}
                              <div style={{ display: "flex", gap: "8px" }}>
                                <input
                                  id="biz-custom"
                                  placeholder="Add other..."
                                  onKeyDown={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      e.target.value.trim()
                                    ) {
                                      handleArrayToggle(
                                        "business_served",
                                        e.target.value.trim(),
                                      );
                                      e.target.value = "";
                                    }
                                  }}
                                  style={{
                                    flex: 1,
                                    padding: "7px 11px",
                                    border: `1.5px solid ${colors.gray[300]}`,
                                    borderRadius: "8px",
                                    fontSize: "13px",
                                    color: colors.oxfordBlue,
                                    outline: "none",
                                    fontFamily: "inherit",
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const el =
                                      document.getElementById("biz-custom");
                                    if (el?.value.trim()) {
                                      handleArrayToggle(
                                        "business_served",
                                        el.value.trim(),
                                      );
                                      el.value = "";
                                    }
                                  }}
                                  style={{
                                    padding: "7px 14px",
                                    backgroundColor: colors.polynesianBlue,
                                    color: "white",
                                    border: "none",
                                    borderRadius: "8px",
                                    fontSize: "13px",
                                    fontWeight: "600",
                                    cursor: "pointer",
                                  }}
                                >
                                  + Add
                                </button>
                              </div>
                            </div>
                          ) : arr.length > 0 ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "7px",
                              }}
                            >
                              {arr.map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#fff7ed",
                                    color: "#c2410c",
                                    border: "1.5px solid #fed7aa",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#f97316",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "13px",
                                color: colors.gray[400],
                                fontStyle: "italic",
                              }}
                            >
                              None selected
                            </span>
                          )}
                        </div>
                      );
                    })()}

                  {/* Shipping Services */}
                  {showWarehouseStyleFacilityFields &&
                    (() => {
                      const arr = editing.facility
                        ? Array.isArray(draft.shipping_services)
                          ? draft.shipping_services
                          : []
                        : shippingServices;
                      return (
                        <div
                          style={{
                            borderTop: `1px solid ${colors.gray[100]}`,
                            paddingTop: "14px",
                            marginBottom: "14px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "10px",
                            }}
                          >
                            <div
                              style={{
                                width: "3px",
                                height: "16px",
                                borderRadius: "2px",
                                backgroundColor: "#0ea5e9",
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "700",
                                color: colors.oxfordBlue,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                              }}
                            >
                              Shipping Services
                            </span>
                            {arr.length > 0 && (
                              <span
                                style={{
                                  marginLeft: "auto",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  color: "#0369a1",
                                  backgroundColor: "#e0f2fe",
                                  border: "1px solid #bae6fd",
                                  borderRadius: "999px",
                                  padding: "1px 8px",
                                }}
                              >
                                {arr.length}
                              </span>
                            )}
                          </div>
                          {editing.facility ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "8px",
                              }}
                            >
                              {SHIPPING_TAGS.map((tag) => {
                                const active = arr.includes(tag);
                                const isWarning =
                                  tag === "No Internal Shipping";
                                return (
                                  <span
                                    key={tag}
                                    onClick={() =>
                                      handleArrayToggle(
                                        "shipping_services",
                                        tag,
                                      )
                                    }
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      padding: "6px 14px",
                                      borderRadius: "999px",
                                      fontSize: "13px",
                                      cursor: "pointer",
                                      border: `1.5px solid ${
                                        active
                                          ? isWarning
                                            ? "#dc2626"
                                            : colors.polynesianBlue
                                          : colors.gray[300]
                                      }`,
                                      backgroundColor: active
                                        ? isWarning
                                          ? "#dc262612"
                                          : `${colors.polynesianBlue}12`
                                        : "white",
                                      color: active
                                        ? isWarning
                                          ? "#dc2626"
                                          : colors.polynesianBlue
                                        : "#111827",
                                      fontWeight: active ? "600" : "400",
                                      transition: "all 0.15s",
                                      userSelect: "none",
                                    }}
                                  >
                                    {tag}
                                  </span>
                                );
                              })}
                            </div>
                          ) : arr.length > 0 ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "7px",
                              }}
                            >
                              {arr.map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#e0f2fe",
                                    color: "#0369a1",
                                    border: "1.5px solid #bae6fd",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#0ea5e9",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "13px",
                                color: colors.gray[400],
                                fontStyle: "italic",
                              }}
                            >
                              None selected
                            </span>
                          )}
                        </div>
                      );
                    })()}

                  {/* Facility Security */}
                  {showWarehouseStyleFacilityFields &&
                    (() => {
                      const arr = editing.facility
                        ? Array.isArray(draft.facility_security)
                          ? draft.facility_security
                          : []
                        : facilitySecurity;
                      return (
                        <div
                          style={{
                            borderTop: `1px solid ${colors.gray[100]}`,
                            paddingTop: "14px",
                            marginBottom: "14px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "10px",
                            }}
                          >
                            <div
                              style={{
                                width: "3px",
                                height: "16px",
                                borderRadius: "2px",
                                backgroundColor: "#8b5cf6",
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "700",
                                color: colors.oxfordBlue,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                              }}
                            >
                              Facility Security
                            </span>
                            {arr.length > 0 && (
                              <span
                                style={{
                                  marginLeft: "auto",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  color: "#6d28d9",
                                  backgroundColor: "#ede9fe",
                                  border: "1px solid #ddd6fe",
                                  borderRadius: "999px",
                                  padding: "1px 8px",
                                }}
                              >
                                {arr.length}
                              </span>
                            )}
                          </div>
                          {editing.facility ? (
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "0",
                              }}
                            >
                              {FACILITY_SECURITY_OPTIONS.map((label, idx) => {
                                const isOn = arr.includes(label);
                                return (
                                  <div
                                    key={label}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      padding: "12px 0",
                                      borderBottom:
                                        idx <
                                        FACILITY_SECURITY_OPTIONS.length - 1
                                          ? `1px solid ${colors.gray[100]}`
                                          : "none",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: "13px",
                                        color: "#111827",
                                      }}
                                    >
                                      {label}
                                    </span>
                                    <div
                                      onClick={() =>
                                        handleArrayToggle(
                                          "facility_security",
                                          label,
                                        )
                                      }
                                      style={{
                                        width: "42px",
                                        height: "24px",
                                        borderRadius: "999px",
                                        cursor: "pointer",
                                        backgroundColor: isOn
                                          ? colors.polynesianBlue
                                          : colors.gray[300],
                                        position: "relative",
                                        flexShrink: 0,
                                        transition: "background-color 0.2s",
                                      }}
                                    >
                                      <div
                                        style={{
                                          position: "absolute",
                                          top: "3px",
                                          left: isOn ? "21px" : "3px",
                                          width: "18px",
                                          height: "18px",
                                          borderRadius: "50%",
                                          backgroundColor: "white",
                                          boxShadow:
                                            "0 1px 3px rgba(0,0,0,0.2)",
                                          transition: "left 0.2s",
                                        }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : arr.length > 0 ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "7px",
                              }}
                            >
                              {arr.map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#ede9fe",
                                    color: "#6d28d9",
                                    border: "1.5px solid #ddd6fe",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#8b5cf6",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "13px",
                                color: colors.gray[400],
                                fontStyle: "italic",
                              }}
                            >
                              None selected
                            </span>
                          )}
                        </div>
                      );
                    })()}

                  {/* ── Portable Cold Storage / Transport Specific Fields (Inside Facility Details) ── */}
                  {(p.business_type === "PORTABLE_COLD_STORAGE" ||
                    p.business_type === "COLD_STORAGE_TRANSPORT") && (
                    <>
                      {/* Container Fleet */}
                      <div
                        style={{
                          borderTop: `1px solid ${colors.gray[100]}`,
                          paddingTop: "14px",
                          marginBottom: "14px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "3px",
                              height: "16px",
                              borderRadius: "2px",
                              backgroundColor: "#06b6d4",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "700",
                              color: colors.oxfordBlue,
                              textTransform: "uppercase",
                              letterSpacing: "0.07em",
                            }}
                          >
                            Container Fleet
                          </span>
                        </div>
                        {editing.facility ? (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "12px",
                            }}
                          >
                            <div>
                              <p
                                style={{
                                  fontSize: "10px",
                                  fontWeight: "700",
                                  color: colors.gray[600],
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  margin: "0 0 8px",
                                }}
                              >
                                Container Types
                              </p>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "8px",
                                }}
                              >
                                {[
                                  "Semi-Portable",
                                  "Trailers",
                                  "Pallet Door",
                                  "Other",
                                ].map((type) => {
                                  const active = (
                                    draft.container_types || []
                                  ).includes(type);
                                  return (
                                    <span
                                      key={type}
                                      onClick={() =>
                                        handleArrayToggle(
                                          "container_types",
                                          type,
                                        )
                                      }
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        padding: "5px 12px",
                                        borderRadius: "999px",
                                        fontSize: "12px",
                                        cursor: "pointer",
                                        border: `1.5px solid ${
                                          active
                                            ? colors.polynesianBlue
                                            : colors.gray[300]
                                        }`,
                                        backgroundColor: active
                                          ? `${colors.polynesianBlue}12`
                                          : "white",
                                        color: active
                                          ? colors.polynesianBlue
                                          : "#111827",
                                        fontWeight: active ? "600" : "400",
                                        transition: "all 0.15s",
                                        userSelect: "none",
                                      }}
                                    >
                                      {type}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                            <div>
                              <p
                                style={{
                                  fontSize: "10px",
                                  fontWeight: "700",
                                  color: colors.gray[600],
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  margin: "0 0 8px",
                                }}
                              >
                                Temperature Zones
                              </p>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "8px",
                                }}
                              >
                                {[
                                  "Freezer",
                                  "Refrigerated",
                                  "Freezer/Refrigerated",
                                  "Other",
                                ].map((zone) => {
                                  const active = (
                                    draft.container_temperature_zone || []
                                  ).includes(zone);
                                  return (
                                    <span
                                      key={zone}
                                      onClick={() =>
                                        handleArrayToggle(
                                          "container_temperature_zone",
                                          zone,
                                        )
                                      }
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        padding: "5px 12px",
                                        borderRadius: "999px",
                                        fontSize: "12px",
                                        cursor: "pointer",
                                        border: `1.5px solid ${
                                          active
                                            ? colors.polynesianBlue
                                            : colors.gray[300]
                                        }`,
                                        backgroundColor: active
                                          ? `${colors.polynesianBlue}12`
                                          : "white",
                                        color: active
                                          ? colors.polynesianBlue
                                          : "#111827",
                                        fontWeight: active ? "600" : "400",
                                        transition: "all 0.15s",
                                        userSelect: "none",
                                      }}
                                    >
                                      {zone}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                            <div>
                              <label
                                style={{
                                  fontSize: "10px",
                                  fontWeight: "700",
                                  color: colors.gray[600],
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  margin: "0 0 8px",
                                  display: "block",
                                }}
                              >
                                Service Radius (miles)
                              </label>
                              <input
                                type="number"
                                min="0"
                                name="service_radius"
                                value={draft.service_radius || ""}
                                onChange={handleDraftChange}
                                placeholder="e.g., 50"
                                style={{
                                  width: "100%",
                                  padding: "8px 10px",
                                  border: `1px solid ${colors.gray[300]}`,
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  fontFamily: "inherit",
                                  color: colors.oxfordBlue,
                                  outline: "none",
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "12px",
                            }}
                          >
                            <div>
                              <p
                                style={{
                                  fontSize: "10px",
                                  fontWeight: "700",
                                  color: colors.gray[500],
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  margin: "0 0 6px",
                                }}
                              >
                                Container Types
                              </p>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "6px",
                                }}
                              >
                                {p.container_types &&
                                p.container_types.length > 0 ? (
                                  p.container_types.map((t) => (
                                    <span
                                      key={t}
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        padding: "4px 10px",
                                        borderRadius: "999px",
                                        fontSize: "11px",
                                        fontWeight: "600",
                                        backgroundColor: "#e0f2fe",
                                        color: "#0369a1",
                                        border: "1px solid #cffafe",
                                      }}
                                    >
                                      <span
                                        style={{
                                          width: "5px",
                                          height: "5px",
                                          borderRadius: "50%",
                                          backgroundColor: "#06b6d4",
                                          flexShrink: 0,
                                        }}
                                      />
                                      {t}
                                    </span>
                                  ))
                                ) : (
                                  <span
                                    style={{
                                      fontSize: "12px",
                                      color: colors.gray[400],
                                      fontStyle: "italic",
                                    }}
                                  >
                                    None selected
                                  </span>
                                )}
                              </div>
                            </div>
                            <div>
                              <p
                                style={{
                                  fontSize: "10px",
                                  fontWeight: "700",
                                  color: colors.gray[500],
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  margin: "0 0 6px",
                                }}
                              >
                                Temperature Zones
                              </p>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "6px",
                                }}
                              >
                                {p.container_temperature_zone &&
                                p.container_temperature_zone.length > 0 ? (
                                  p.container_temperature_zone.map((t) => (
                                    <span
                                      key={t}
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        padding: "4px 10px",
                                        borderRadius: "999px",
                                        fontSize: "11px",
                                        fontWeight: "600",
                                        backgroundColor: "#fff7ed",
                                        color: "#c2410c",
                                        border: "1px solid #fed7aa",
                                      }}
                                    >
                                      <span
                                        style={{
                                          width: "5px",
                                          height: "5px",
                                          borderRadius: "50%",
                                          backgroundColor: "#f59e0b",
                                          flexShrink: 0,
                                        }}
                                      />
                                      {t}
                                    </span>
                                  ))
                                ) : (
                                  <span
                                    style={{
                                      fontSize: "12px",
                                      color: colors.gray[400],
                                      fontStyle: "italic",
                                    }}
                                  >
                                    None selected
                                  </span>
                                )}
                              </div>
                            </div>
                            {p.service_radius && (
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: colors.gray[700],
                                }}
                              >
                                <span
                                  style={{
                                    fontWeight: "600",
                                    color: colors.gray[600],
                                  }}
                                >
                                  Service Radius:
                                </span>{" "}
                                {p.service_radius} miles
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Typical Businesses Served for Portable / Transport */}
                      {(() => {
                        const bizField =
                          p.business_type === "COLD_STORAGE_TRANSPORT"
                            ? "business_served_transport"
                            : "business_served_portable";
                        const bizInputId =
                          p.business_type === "COLD_STORAGE_TRANSPORT"
                            ? "biz-transport-custom"
                            : "biz-portable-custom";
                        const draftArr = Array.isArray(draft[bizField])
                          ? draft[bizField]
                          : [];
                        const viewArr = p[bizField] || [];
                        return (
                          <div
                            style={{
                              borderTop: `1px solid ${colors.gray[100]}`,
                              paddingTop: "14px",
                              marginBottom: "14px",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                marginBottom: "10px",
                              }}
                            >
                              <div
                                style={{
                                  width: "3px",
                                  height: "16px",
                                  borderRadius: "2px",
                                  backgroundColor: "#f97316",
                                  flexShrink: 0,
                                }}
                              />
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  color: colors.oxfordBlue,
                                  textTransform: "uppercase",
                                  letterSpacing: "0.07em",
                                }}
                              >
                                Typical Businesses Served
                              </span>
                              {(editing.facility ? draftArr : viewArr).length >
                                0 && (
                                <span
                                  style={{
                                    marginLeft: "auto",
                                    fontSize: "11px",
                                    fontWeight: "600",
                                    color: "#c2410c",
                                    backgroundColor: "#fff7ed",
                                    border: "1px solid #fed7aa",
                                    borderRadius: "999px",
                                    padding: "1px 8px",
                                  }}
                                >
                                  {
                                    (editing.facility ? draftArr : viewArr)
                                      .length
                                  }
                                </span>
                              )}
                            </div>
                            {editing.facility ? (
                              <div>
                                <div
                                  style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: "8px",
                                    marginBottom: "10px",
                                  }}
                                >
                                  {BUSINESS_TAGS.map((tag) => {
                                    const active = draftArr.includes(tag);
                                    return (
                                      <span
                                        key={tag}
                                        onClick={() =>
                                          handleArrayToggle(bizField, tag)
                                        }
                                        style={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          padding: "5px 12px",
                                          borderRadius: "999px",
                                          fontSize: "12px",
                                          cursor: "pointer",
                                          border: `1.5px solid ${
                                            active
                                              ? colors.polynesianBlue
                                              : colors.gray[300]
                                          }`,
                                          backgroundColor: active
                                            ? `${colors.polynesianBlue}12`
                                            : "white",
                                          color: active
                                            ? colors.polynesianBlue
                                            : "#111827",
                                          fontWeight: active ? "600" : "400",
                                          transition: "all 0.15s",
                                          userSelect: "none",
                                        }}
                                      >
                                        {tag}
                                      </span>
                                    );
                                  })}
                                  {draftArr
                                    .filter((t) => !BUSINESS_TAGS.includes(t))
                                    .map((tag) => (
                                      <span
                                        key={tag}
                                        style={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: "6px",
                                          padding: "5px 10px",
                                          borderRadius: "999px",
                                          fontSize: "12px",
                                          fontWeight: "600",
                                          border: `1.5px solid ${colors.polynesianBlue}`,
                                          backgroundColor: `${colors.polynesianBlue}12`,
                                          color: colors.polynesianBlue,
                                        }}
                                      >
                                        {tag}
                                        <button
                                          onClick={() =>
                                            handleArrayToggle(bizField, tag)
                                          }
                                          style={{
                                            background: "none",
                                            border: "none",
                                            cursor: "pointer",
                                            color: colors.polynesianBlue,
                                            padding: 0,
                                            display: "flex",
                                            alignItems: "center",
                                          }}
                                        >
                                          <X size={11} />
                                        </button>
                                      </span>
                                    ))}
                                </div>
                                <div style={{ display: "flex", gap: "8px" }}>
                                  <input
                                    id={bizInputId}
                                    placeholder="Add other..."
                                    onKeyDown={(e) => {
                                      if (
                                        e.key === "Enter" &&
                                        e.target.value.trim()
                                      ) {
                                        handleArrayToggle(
                                          bizField,
                                          e.target.value.trim(),
                                        );
                                        e.target.value = "";
                                      }
                                    }}
                                    style={{
                                      flex: 1,
                                      padding: "6px 10px",
                                      border: `1px solid ${colors.gray[300]}`,
                                      borderRadius: "6px",
                                      fontSize: "12px",
                                      color: colors.oxfordBlue,
                                      outline: "none",
                                      fontFamily: "inherit",
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const el =
                                        document.getElementById(bizInputId);
                                      if (el?.value.trim()) {
                                        handleArrayToggle(
                                          bizField,
                                          el.value.trim(),
                                        );
                                        el.value = "";
                                      }
                                    }}
                                    style={{
                                      padding: "6px 12px",
                                      backgroundColor: colors.polynesianBlue,
                                      color: "white",
                                      border: "none",
                                      borderRadius: "6px",
                                      fontSize: "12px",
                                      fontWeight: "600",
                                      cursor: "pointer",
                                    }}
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "6px",
                                }}
                              >
                                {viewArr.length > 0 ? (
                                  viewArr.map((t) => (
                                    <span
                                      key={t}
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        padding: "4px 10px",
                                        borderRadius: "999px",
                                        fontSize: "11px",
                                        fontWeight: "600",
                                        backgroundColor: "#fff7ed",
                                        color: "#c2410c",
                                        border: "1px solid #fed7aa",
                                      }}
                                    >
                                      <span
                                        style={{
                                          width: "5px",
                                          height: "5px",
                                          borderRadius: "50%",
                                          backgroundColor: "#f97316",
                                          flexShrink: 0,
                                        }}
                                      />
                                      {t}
                                    </span>
                                  ))
                                ) : (
                                  <span
                                    style={{
                                      fontSize: "12px",
                                      color: colors.gray[400],
                                      fontStyle: "italic",
                                    }}
                                  >
                                    None selected
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Regulatory Compliance for Portable */}
                      <div
                        style={{
                          borderTop: `1px solid ${colors.gray[100]}`,
                          paddingTop: "14px",
                          marginBottom: "0",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "3px",
                              height: "16px",
                              borderRadius: "2px",
                              backgroundColor: "#6366f1",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "700",
                              color: colors.oxfordBlue,
                              textTransform: "uppercase",
                              letterSpacing: "0.07em",
                            }}
                          >
                            Regulatory Compliance
                          </span>
                          {(editing.facility
                            ? Array.isArray(draft.regulatory_compliance)
                              ? draft.regulatory_compliance
                              : []
                            : p.regulatory_compliance || []
                          ).length > 0 && (
                            <span
                              style={{
                                marginLeft: "auto",
                                fontSize: "11px",
                                fontWeight: "600",
                                color: "#3730a3",
                                backgroundColor: "#e0e7ff",
                                border: "1px solid #c7d2fe",
                                borderRadius: "999px",
                                padding: "1px 8px",
                              }}
                            >
                              {
                                (editing.facility
                                  ? Array.isArray(draft.regulatory_compliance)
                                    ? draft.regulatory_compliance
                                    : []
                                  : p.regulatory_compliance || []
                                ).length
                              }
                            </span>
                          )}
                        </div>
                        {editing.facility ? (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(3, 1fr)",
                              gap: "8px",
                            }}
                          >
                            {[
                              "FDA",
                              "GSA",
                              "USDA",
                              "OSHA",
                              "PCQI",
                              "SQF",
                              "DOT",
                              "FMCSA",
                              "Other",
                            ].map((opt) => {
                              const active = (
                                draft.regulatory_compliance || []
                              ).includes(opt);
                              return (
                                <label
                                  key={opt}
                                  style={{
                                    display: "flex",
                                    gap: "6px",
                                    alignItems: "center",
                                    cursor: "pointer",
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={active}
                                    onChange={() =>
                                      handleArrayToggle(
                                        "regulatory_compliance",
                                        opt,
                                      )
                                    }
                                    style={{
                                      width: 13,
                                      height: 13,
                                      accentColor: colors.polynesianBlue,
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: 12,
                                      color: colors.oxfordBlue,
                                    }}
                                  >
                                    {opt}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "6px",
                            }}
                          >
                            {(p.regulatory_compliance || []).length > 0 ? (
                              (p.regulatory_compliance || []).map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "4px 10px",
                                    borderRadius: "999px",
                                    fontSize: "11px",
                                    fontWeight: "600",
                                    backgroundColor: "#e0e7ff",
                                    color: "#3730a3",
                                    border: "1px solid #c7d2fe",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "5px",
                                      height: "5px",
                                      borderRadius: "50%",
                                      backgroundColor: "#6366f1",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))
                            ) : (
                              <span
                                style={{
                                  fontSize: "12px",
                                  color: colors.gray[400],
                                  fontStyle: "italic",
                                }}
                              >
                                None selected
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ── Extra Sites ── */}
            {extraSites.map((site, idx) => (
              <div key={idx} style={{ marginBottom: "12px" }}>
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    border: `1.5px solid ${colors.gray[200]}`,
                    borderRadius: site.open ? "10px 10px 0 0" : "10px",
                    backgroundColor: colors.gray[50],
                  }}
                >
                  <div
                    onClick={() =>
                      setExtraSites((s) =>
                        s.map((es, i) =>
                          i === idx ? { ...es, open: !es.open } : es,
                        ),
                      )
                    }
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flex: 1,
                      cursor: "pointer",
                    }}
                  >
                    <MapPin size={14} color={colors.gray[500]} />
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "600",
                        color: colors.gray[700],
                      }}
                    >
                      Site {idx + 2}
                    </span>
                    {site.data.city && (
                      <span
                        style={{
                          fontSize: "12px",
                          color: colors.gray[400],
                          fontWeight: "400",
                        }}
                      >
                        ·{" "}
                        {[site.data.city, site.data.state]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    {!site.editing ? (
                      <div style={{ display: "flex", gap: "5px" }}>
                        <button
                          onClick={() =>
                            setExtraSites((s) =>
                              s.map((es, i) =>
                                i === idx
                                  ? { ...es, editing: true, open: true }
                                  : es,
                              ),
                            )
                          }
                          title="Edit"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "26px",
                            height: "26px",
                            border: `1px solid ${colors.gray[300]}`,
                            borderRadius: "50%",
                            backgroundColor: "white",
                            cursor: "pointer",
                            color: colors.gray[500],
                          }}
                        >
                          <PencilIcon />
                        </button>
                        <button
                          onClick={() => removeExtraSite(idx)}
                          title="Remove"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "26px",
                            height: "26px",
                            border: "1px solid #fecaca",
                            borderRadius: "50%",
                            backgroundColor: "white",
                            cursor: "pointer",
                            color: "#dc2626",
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: "5px" }}>
                        <button
                          onClick={() =>
                            setExtraSites((s) =>
                              s.map((es, i) =>
                                i === idx ? { ...es, editing: false } : es,
                              ),
                            )
                          }
                          title="Cancel"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "26px",
                            height: "26px",
                            border: `1px solid ${colors.gray[300]}`,
                            borderRadius: "50%",
                            backgroundColor: "white",
                            cursor: "pointer",
                            color: colors.gray[500],
                          }}
                        >
                          <X size={12} />
                        </button>
                        <button
                          onClick={() => saveExtraSite(idx)}
                          disabled={site.saving}
                          title="Save"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "26px",
                            height: "26px",
                            border: "none",
                            borderRadius: "50%",
                            backgroundColor: "#16a34a",
                            cursor: site.saving ? "not-allowed" : "pointer",
                            color: "white",
                            opacity: site.saving ? 0.7 : 1,
                          }}
                        >
                          <Check size={12} />
                        </button>
                      </div>
                    )}
                    <div
                      onClick={() =>
                        setExtraSites((s) =>
                          s.map((es, i) =>
                            i === idx ? { ...es, open: !es.open } : es,
                          ),
                        )
                      }
                      style={{
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        color: colors.gray[400],
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        style={{
                          transform: site.open
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                          transition: "transform 0.2s",
                        }}
                      >
                        <path
                          d="M3 5l4 4 4-4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                {/* Body */}
                <div
                  style={{
                    overflow: "hidden",
                    maxHeight: site.open ? "4000px" : "0",
                    transition: site.open
                      ? "max-height 0.4s ease-out"
                      : "max-height 0.25s ease-in",
                  }}
                >
                  <div
                    style={{
                      border: `1.5px solid ${colors.gray[200]}`,
                      borderTop: "none",
                      borderRadius: "0 0 10px 10px",
                      padding: "16px",
                    }}
                  >
                    {/* Address */}
                    {site.editing ? (
                      <div style={{ marginBottom: "16px" }}>
                        {/* Header row with "Same as HQ" checkbox */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: "12px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                          >
                            <div
                              style={{
                                width: "3px",
                                height: "16px",
                                borderRadius: "2px",
                                backgroundColor: colors.polynesianBlue,
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "700",
                                color: colors.oxfordBlue,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                              }}
                            >
                              Site Address
                            </span>
                          </div>
                          <label
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "7px",
                              cursor: "pointer",
                              fontSize: "13px",
                              color: colors.gray[600],
                              userSelect: "none",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={site.sameAsHQ || false}
                              onChange={(e) =>
                                toggleSiteAsHQ(idx, e.target.checked)
                              }
                              style={{
                                width: "15px",
                                height: "15px",
                                accentColor: colors.polynesianBlue,
                                cursor: "pointer",
                              }}
                            />
                            Same as HQ
                          </label>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                          }}
                        >
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "12px",
                            }}
                          >
                            <EditField
                              label="Street Address *"
                              name="street_address"
                              value={site.data.street_address}
                              onChange={(e) => handleExtraSiteChange(idx, e)}
                              readOnly={site.sameAsHQ}
                            />
                            <EditField
                              label="Suite / Unit"
                              name="suite_unit"
                              value={site.data.suite_unit}
                              onChange={(e) => handleExtraSiteChange(idx, e)}
                              readOnly={site.sameAsHQ}
                            />
                          </div>
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr 1fr",
                              gap: "12px",
                            }}
                          >
                            <EditField
                              label="ZIP Code *"
                              name="zip_code"
                              value={site.data.zip_code}
                              onChange={(e) => handleExtraSiteChange(idx, e)}
                              readOnly={site.sameAsHQ}
                            />
                            <EditField
                              label="City *"
                              name="city"
                              value={site.data.city}
                              onChange={(e) => handleExtraSiteChange(idx, e)}
                              readOnly={site.sameAsHQ}
                            />
                            <EditField
                              label="State *"
                              name="state"
                              value={site.data.state}
                              onChange={(e) => handleExtraSiteChange(idx, e)}
                              readOnly={site.sameAsHQ}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "12px",
                          marginBottom: "16px",
                        }}
                      >
                        <InfoRow
                          label="Street Address"
                          value={site.data.street_address}
                        />
                        <InfoRow
                          label="Suite/Unit"
                          value={site.data.suite_unit}
                        />
                        <InfoRow label="City" value={site.data.city} />
                        <InfoRow label="State" value={site.data.state} />
                        <InfoRow label="ZIP Code" value={site.data.zip_code} />
                      </div>
                    )}
                    {/* Facility Features */}
                    <div
                      style={{
                        borderTop: `1px solid ${colors.gray[100]}`,
                        paddingTop: "14px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "12px",
                        }}
                      >
                        <div
                          style={{
                            width: "3px",
                            height: "16px",
                            borderRadius: "2px",
                            backgroundColor: colors.polynesianBlue,
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "700",
                            color: colors.oxfordBlue,
                            textTransform: "uppercase",
                            letterSpacing: "0.07em",
                          }}
                        >
                          Facility Features
                        </span>
                      </div>
                      {site.editing ? (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                          }}
                        >
                          {showFacilityStorageCapacity && (
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3,1fr)",
                                gap: "10px",
                              }}
                            >
                              <EditField
                                label="Square Feet"
                                name="facility_square_feet"
                                value={site.data.facility_square_feet}
                                onChange={(e) => handleExtraSiteChange(idx, e)}
                                type="number"
                              />
                              <EditField
                                label="Cubic Feet"
                                name="facility_cubic_feet"
                                value={site.data.facility_cubic_feet}
                                onChange={(e) => handleExtraSiteChange(idx, e)}
                                type="number"
                              />
                              <EditField
                                label="Pallets"
                                name="estimated_pallets"
                                value={site.data.estimated_pallets}
                                onChange={(e) => handleExtraSiteChange(idx, e)}
                                type="number"
                              />
                            </div>
                          )}
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "10px",
                            }}
                          >
                            {showWarehouseStyleFacilityFields && (
                              <EditField
                                label="Loading Bay"
                                name="loading_bay"
                                value={site.data.loading_bay}
                                onChange={(e) => handleExtraSiteChange(idx, e)}
                                options={[
                                  { value: "", label: "Select" },
                                  { value: "Yes", label: "Yes" },
                                  { value: "No", label: "No" },
                                ]}
                              />
                            )}
                            <EditField
                              label="Chain Facility"
                              name="chain_facility"
                              value={site.data.chain_facility}
                              onChange={(e) => handleExtraSiteChange(idx, e)}
                              options={[
                                { value: "", label: "Select" },
                                { value: "Yes", label: "Yes" },
                                { value: "No", label: "No" },
                              ]}
                            />
                            {site.data.chain_facility === "Yes" && (
                              <EditField
                                label="Store ID"
                                name="store_number"
                                value={site.data.store_number}
                                onChange={(e) => handleExtraSiteChange(idx, e)}
                              />
                            )}
                            {showWarehouseStyleFacilityFields && (
                              <EditField
                                label="Stackable Pallets"
                                name="store_stack_able_pallets"
                                value={site.data.store_stack_able_pallets}
                                onChange={(e) => handleExtraSiteChange(idx, e)}
                                options={[
                                  { value: "", label: "Select" },
                                  { value: "Yes", label: "Yes" },
                                  { value: "No", label: "No" },
                                ]}
                              />
                            )}
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                          }}
                        >
                          {showFacilityStorageCapacity && (
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3,1fr)",
                                gap: "10px",
                              }}
                            >
                              {[
                                {
                                  lbl: "Pallets",
                                  val: site.data.estimated_pallets
                                    ? Number(
                                        site.data.estimated_pallets,
                                      ).toLocaleString()
                                    : "—",
                                  bg: "#e0f2fe",
                                  color: "#0369a1",
                                  border: "#bae6fd",
                                  dot: "#0ea5e9",
                                },
                                {
                                  lbl: "Square Feet",
                                  val: site.data.facility_square_feet
                                    ? Number(
                                        site.data.facility_square_feet,
                                      ).toLocaleString()
                                    : "—",
                                  bg: "#ede9fe",
                                  color: "#6d28d9",
                                  border: "#ddd6fe",
                                  dot: "#8b5cf6",
                                },
                                {
                                  lbl: "Cubic Feet",
                                  val: site.data.facility_cubic_feet
                                    ? Number(
                                        site.data.facility_cubic_feet,
                                      ).toLocaleString()
                                    : "—",
                                  bg: "#dcfce7",
                                  color: "#15803d",
                                  border: "#bbf7d0",
                                  dot: "#22c55e",
                                },
                              ].map(({ lbl, val, bg, color, border, dot }) => (
                                <div
                                  key={lbl}
                                  style={{
                                    backgroundColor: bg,
                                    borderRadius: "10px",
                                    padding: "14px 12px",
                                    border: `1.5px solid ${border}`,
                                    textAlign: "center",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "6px",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      gap: "5px",
                                    }}
                                  >
                                    <span
                                      style={{
                                        width: "6px",
                                        height: "6px",
                                        borderRadius: "50%",
                                        backgroundColor: dot,
                                        flexShrink: 0,
                                      }}
                                    />
                                    <p
                                      style={{
                                        fontSize: "10px",
                                        color,
                                        margin: 0,
                                        fontWeight: "700",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.06em",
                                      }}
                                    >
                                      {lbl}
                                    </p>
                                  </div>
                                  <p
                                    style={{
                                      fontSize: "22px",
                                      fontWeight: "700",
                                      color,
                                      margin: 0,
                                      lineHeight: 1,
                                    }}
                                  >
                                    {val}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "10px",
                            }}
                          >
                            {[
                              ...(showWarehouseStyleFacilityFields
                                ? [
                                    {
                                      lbl: "Loading Bay",
                                      val: site.data.loading_bay,
                                    },
                                  ]
                                : []),
                              {
                                lbl: "Chain Facility",
                                val: site.data.chain_facility,
                              },
                              ...(site.data.chain_facility === "Yes"
                                ? [
                                    {
                                      lbl: "Store ID",
                                      val: site.data.store_number || "—",
                                    },
                                  ]
                                : []),
                              ...(showWarehouseStyleFacilityFields
                                ? [
                                    {
                                      lbl: "Stackable Pallets",
                                      val: site.data.store_stack_able_pallets,
                                    },
                                  ]
                                : []),
                            ].map(({ lbl, val }) => {
                              const isYes = String(val).toLowerCase() === "yes";
                              const isNo = String(val).toLowerCase() === "no";
                              return (
                                <div
                                  key={lbl}
                                  style={{
                                    backgroundColor: "white",
                                    borderRadius: "10px",
                                    padding: "14px 16px",
                                    border: `1.5px solid ${colors.gray[200]}`,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: "10px",
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: "12px",
                                      fontWeight: "600",
                                      color: colors.gray[600],
                                    }}
                                  >
                                    {lbl}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "13px",
                                      fontWeight: "700",
                                      padding: "3px 12px",
                                      borderRadius: "6px",
                                      backgroundColor: isYes
                                        ? "#dcfce7"
                                        : isNo
                                        ? "#fee2e2"
                                        : `${colors.polynesianBlue}10`,
                                      color: isYes
                                        ? "#15803d"
                                        : isNo
                                        ? "#dc2626"
                                        : "#111827",
                                      border: `1px solid ${
                                        isYes
                                          ? "#bbf7d0"
                                          : isNo
                                          ? "#fecaca"
                                          : colors.gray[200]
                                      }`,
                                      minWidth: "fit-content",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {val || "—"}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Business Served */}
                    {showWarehouseStyleFacilityFields && (
                      <div
                        style={{
                          borderTop: `1px solid ${colors.gray[100]}`,
                          paddingTop: "14px",
                          marginTop: "16px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "3px",
                              height: "16px",
                              borderRadius: "2px",
                              backgroundColor: "#f97316",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "700",
                              color: colors.oxfordBlue,
                              textTransform: "uppercase",
                              letterSpacing: "0.07em",
                            }}
                          >
                            Business Served
                          </span>
                        </div>
                        {site.editing ? (
                          <div>
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "8px",
                                marginBottom: "10px",
                              }}
                            >
                              {BUSINESS_TAGS.map((tag) => {
                                const active = (
                                  site.data.business_served || []
                                ).includes(tag);
                                return (
                                  <span
                                    key={tag}
                                    onClick={() =>
                                      toggleExtraSiteArray(
                                        idx,
                                        "business_served",
                                        tag,
                                      )
                                    }
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      padding: "6px 14px",
                                      borderRadius: "999px",
                                      fontSize: "13px",
                                      cursor: "pointer",
                                      border: `1.5px solid ${
                                        active
                                          ? colors.polynesianBlue
                                          : colors.gray[300]
                                      }`,
                                      backgroundColor: active
                                        ? `${colors.polynesianBlue}12`
                                        : "white",
                                      color: active
                                        ? colors.polynesianBlue
                                        : "#111827",
                                      fontWeight: active ? "600" : "400",
                                      transition: "all 0.15s",
                                      userSelect: "none",
                                    }}
                                  >
                                    {tag}
                                  </span>
                                );
                              })}
                              {(site.data.business_served || [])
                                .filter((t) => !BUSINESS_TAGS.includes(t))
                                .map((tag) => (
                                  <span
                                    key={tag}
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "6px",
                                      padding: "6px 12px",
                                      borderRadius: "999px",
                                      fontSize: "13px",
                                      fontWeight: "600",
                                      border: `1.5px solid ${colors.polynesianBlue}`,
                                      backgroundColor: `${colors.polynesianBlue}12`,
                                      color: colors.polynesianBlue,
                                    }}
                                  >
                                    {tag}
                                    <button
                                      onClick={() =>
                                        toggleExtraSiteArray(
                                          idx,
                                          "business_served",
                                          tag,
                                        )
                                      }
                                      style={{
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        color: colors.polynesianBlue,
                                        padding: 0,
                                        marginLeft: "4px",
                                        display: "flex",
                                        alignItems: "center",
                                      }}
                                    >
                                      <X size={11} />
                                    </button>
                                  </span>
                                ))}
                            </div>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <input
                                id={`biz-custom-${idx}`}
                                placeholder="Add other..."
                                onKeyDown={(e) => {
                                  if (
                                    e.key === "Enter" &&
                                    e.target.value.trim()
                                  ) {
                                    toggleExtraSiteArray(
                                      idx,
                                      "business_served",
                                      e.target.value.trim(),
                                    );
                                    e.target.value = "";
                                  }
                                }}
                                style={{
                                  flex: 1,
                                  padding: "7px 11px",
                                  border: `1.5px solid ${colors.gray[300]}`,
                                  borderRadius: "8px",
                                  fontSize: "13px",
                                  color: colors.oxfordBlue,
                                  outline: "none",
                                  fontFamily: "inherit",
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const el = document.getElementById(
                                    `biz-custom-${idx}`,
                                  );
                                  if (el?.value.trim()) {
                                    toggleExtraSiteArray(
                                      idx,
                                      "business_served",
                                      el.value.trim(),
                                    );
                                    el.value = "";
                                  }
                                }}
                                style={{
                                  padding: "7px 14px",
                                  backgroundColor: colors.polynesianBlue,
                                  color: "white",
                                  border: "none",
                                  borderRadius: "8px",
                                  fontSize: "13px",
                                  fontWeight: "600",
                                  cursor: "pointer",
                                }}
                              >
                                + Add
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "7px",
                            }}
                          >
                            {(site.data.business_served || []).length > 0 ? (
                              (site.data.business_served || []).map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#fff7ed",
                                    color: "#c2410c",
                                    border: "1.5px solid #fed7aa",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#f97316",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))
                            ) : (
                              <span
                                style={{
                                  fontSize: "13px",
                                  color: colors.gray[400],
                                  fontStyle: "italic",
                                }}
                              >
                                None selected
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    {/* Shipping Services */}
                    {showWarehouseStyleFacilityFields && (
                      <div
                        style={{
                          borderTop: `1px solid ${colors.gray[100]}`,
                          paddingTop: "14px",
                          marginTop: "12px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "3px",
                              height: "16px",
                              borderRadius: "2px",
                              backgroundColor: "#0ea5e9",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "700",
                              color: colors.oxfordBlue,
                              textTransform: "uppercase",
                              letterSpacing: "0.07em",
                            }}
                          >
                            Shipping Services
                          </span>
                        </div>
                        {site.editing ? (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "8px",
                            }}
                          >
                            {SHIPPING_TAGS.map((tag) => {
                              const active = (
                                site.data.shipping_services || []
                              ).includes(tag);
                              const isWarning = tag === "No Internal Shipping";
                              return (
                                <span
                                  key={tag}
                                  onClick={() =>
                                    toggleExtraSiteArray(
                                      idx,
                                      "shipping_services",
                                      tag,
                                    )
                                  }
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    padding: "6px 14px",
                                    borderRadius: "999px",
                                    fontSize: "13px",
                                    cursor: "pointer",
                                    border: `1.5px solid ${
                                      active
                                        ? isWarning
                                          ? "#dc2626"
                                          : colors.polynesianBlue
                                        : colors.gray[300]
                                    }`,
                                    backgroundColor: active
                                      ? isWarning
                                        ? "#dc262612"
                                        : `${colors.polynesianBlue}12`
                                      : "white",
                                    color: active
                                      ? isWarning
                                        ? "#dc2626"
                                        : colors.polynesianBlue
                                      : "#111827",
                                    fontWeight: active ? "600" : "400",
                                    transition: "all 0.15s",
                                    userSelect: "none",
                                  }}
                                >
                                  {tag}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "7px",
                            }}
                          >
                            {(site.data.shipping_services || []).length > 0 ? (
                              (site.data.shipping_services || []).map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#e0f2fe",
                                    color: "#0369a1",
                                    border: "1.5px solid #bae6fd",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#0ea5e9",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))
                            ) : (
                              <span
                                style={{
                                  fontSize: "13px",
                                  color: colors.gray[400],
                                  fontStyle: "italic",
                                }}
                              >
                                None selected
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    {/* Facility Security */}
                    {showWarehouseStyleFacilityFields && (
                      <div
                        style={{
                          borderTop: `1px solid ${colors.gray[100]}`,
                          paddingTop: "14px",
                          marginTop: "12px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "3px",
                              height: "16px",
                              borderRadius: "2px",
                              backgroundColor: "#8b5cf6",
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "700",
                              color: colors.oxfordBlue,
                              textTransform: "uppercase",
                              letterSpacing: "0.07em",
                            }}
                          >
                            Facility Security
                          </span>
                        </div>
                        {site.editing ? (
                          <div
                            style={{ display: "flex", flexDirection: "column" }}
                          >
                            {FACILITY_SECURITY_OPTIONS.map((label, i) => {
                              const isOn = (
                                site.data.facility_security || []
                              ).includes(label);
                              return (
                                <div
                                  key={label}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "12px 0",
                                    borderBottom:
                                      i < FACILITY_SECURITY_OPTIONS.length - 1
                                        ? `1px solid ${colors.gray[100]}`
                                        : "none",
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: "13px",
                                      color: "#111827",
                                    }}
                                  >
                                    {label}
                                  </span>
                                  <div
                                    onClick={() =>
                                      toggleExtraSiteArray(
                                        idx,
                                        "facility_security",
                                        label,
                                      )
                                    }
                                    style={{
                                      width: "42px",
                                      height: "24px",
                                      borderRadius: "999px",
                                      cursor: "pointer",
                                      backgroundColor: isOn
                                        ? colors.polynesianBlue
                                        : colors.gray[300],
                                      position: "relative",
                                      flexShrink: 0,
                                      transition: "background-color 0.2s",
                                    }}
                                  >
                                    <div
                                      style={{
                                        position: "absolute",
                                        top: "3px",
                                        left: isOn ? "21px" : "3px",
                                        width: "18px",
                                        height: "18px",
                                        borderRadius: "50%",
                                        backgroundColor: "white",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                                        transition: "left 0.2s",
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "7px",
                            }}
                          >
                            {(site.data.facility_security || []).length > 0 ? (
                              (site.data.facility_security || []).map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "5px 12px",
                                    borderRadius: "999px",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    backgroundColor: "#ede9fe",
                                    color: "#6d28d9",
                                    border: "1.5px solid #ddd6fe",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "6px",
                                      height: "6px",
                                      borderRadius: "50%",
                                      backgroundColor: "#8b5cf6",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))
                            ) : (
                              <span
                                style={{
                                  fontSize: "13px",
                                  color: colors.gray[400],
                                  fontStyle: "italic",
                                }}
                              >
                                None selected
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* ── Add Site Button ── */}
            {/* <button onClick={addExtraSite} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", width: "100%", padding: "11px 14px", border: "none", borderRadius: "10px", backgroundColor: colors.oxfordBlue, cursor: "pointer", fontSize: "13px", fontWeight: "600", color: "white", marginTop: "4px" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            Add Site
          </button> */}
          </SectionCard>

          {/* 5. Services & Certifications — EDITABLE */}
          <SectionCard
            icon={<FileCheck size={16} color={colors.polynesianBlue} />}
            title="Services & Certifications"
            onEdit={() => startEdit("services")}
            editMode={editing.services}
            onSave={() => saveSection("services")}
            onCancel={() => cancelEdit("services")}
            saving={saving}
          >
            <div
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              {/* ── Services Offered / Services & Availability ── */}
              <div
                style={{
                  borderBottom: `1px solid ${colors.gray[100]}`,
                  paddingBottom: "18px",
                }}
              >
                <div
                  style={{
                    paddingBottom: "16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "10px",
                  }}
                >
                  <div
                    style={{
                      width: "3px",
                      height: "16px",
                      borderRadius: "2px",
                      backgroundColor: "#8b5cf6",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: colors.oxfordBlue,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                    }}
                  >
                    {isPortableType
                      ? "Services & Availability"
                      : isTransportType
                      ? "Transport Services"
                      : "Services Offered"}
                  </span>
                  {allServices.length > 0 &&
                    showStandardServicesCertSection && (
                      <span
                        style={{
                          marginLeft: "auto",
                          fontSize: "11px",
                          fontWeight: "600",
                          color: "#6d28d9",
                          backgroundColor: "#ede9fe",
                          border: "1px solid #ddd6fe",
                          borderRadius: "999px",
                          padding: "1px 8px",
                        }}
                      >
                        {allServices.length}
                      </span>
                    )}
                </div>

                {isPortableType ? (
                  /* ── Portable: Services & Availability table ── */
                  (() => {
                    const inputSvc = {
                      padding: "5px 8px",
                      border: `1px solid ${colors.gray[300]}`,
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontFamily: "inherit",
                      color: colors.oxfordBlue,
                      outline: "none",
                      width: "100%",
                    };

                    const updatePortableSvc = (idx, patch) => {
                      setDraft((d) => {
                        const raw = Array.isArray(d.portable_container_services)
                          ? [...d.portable_container_services]
                          : [];
                        const rows = PORTABLE_CONTAINER_SERVICES_LIST.map(
                          (n, i) =>
                            raw[i]
                              ? { ...raw[i] }
                              : {
                                  name: n,
                                  enabled: false,
                                  includedInCost: false,
                                  minimumCost: null,
                                },
                        );
                        // preserve the Other row (index 7) if it exists
                        if (raw[PORTABLE_CONTAINER_SERVICES_LIST.length]) {
                          rows[PORTABLE_CONTAINER_SERVICES_LIST.length] =
                            raw[PORTABLE_CONTAINER_SERVICES_LIST.length];
                        }
                        const existing =
                          raw[idx] ||
                          (idx < PORTABLE_CONTAINER_SERVICES_LIST.length
                            ? {
                                name: PORTABLE_CONTAINER_SERVICES_LIST[idx],
                                enabled: false,
                                includedInCost: false,
                                minimumCost: null,
                              }
                            : {
                                name: "",
                                enabled: false,
                                includedInCost: false,
                                minimumCost: null,
                              });
                        rows[idx] = { ...existing, ...patch };
                        return { ...d, portable_container_services: rows };
                      });
                    };

                    const portableRows = (() => {
                      const raw = Array.isArray(
                        draft.portable_container_services,
                      )
                        ? draft.portable_container_services
                        : [];
                      return PORTABLE_CONTAINER_SERVICES_LIST.map((n, i) =>
                        raw[i]
                          ? raw[i]
                          : {
                              name: n,
                              enabled: false,
                              includedInCost: false,
                              minimumCost: null,
                            },
                      );
                    })();

                    const viewRows = (() => {
                      const raw = Array.isArray(p.portable_container_services)
                        ? p.portable_container_services
                        : [];
                      const standard = PORTABLE_CONTAINER_SERVICES_LIST.map(
                        (n, i) =>
                          raw[i]
                            ? raw[i]
                            : {
                                name: n,
                                enabled: false,
                                includedInCost: false,
                                minimumCost: null,
                              },
                      );
                      const other =
                        raw[PORTABLE_CONTAINER_SERVICES_LIST.length];
                      if (other && other.name) standard.push(other);
                      return standard;
                    })();

                    return editing.services ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "2fr 60px 70px 1fr",
                            gap: 10,
                            alignItems: "center",
                          }}
                        >
                          <div
                            style={{
                              fontSize: 14,
                              color: colors.gray[600],
                              fontWeight: 700,
                            }}
                          >
                            Container Service
                          </div>
                          <div
                            style={{
                              fontSize: 14,
                              color: colors.gray[600],
                              fontWeight: 700,
                            }}
                          >
                            Enabled
                          </div>
                          <div
                            style={{
                              fontSize: 14,
                              color: colors.gray[600],
                              fontWeight: 700,
                            }}
                          >
                            Included?
                          </div>
                          <div
                            style={{
                              fontSize: 14,
                              color: colors.gray[600],
                              fontWeight: 700,
                            }}
                          >
                            Min. cost if not included
                          </div>
                        </div>
                        {portableRows.map((row, idx) => {
                          const isEnabled = !!row.enabled;
                          const isIncluded = !!row.includedInCost;
                          return (
                            <div
                              key={idx}
                              style={{
                                display: "grid",
                                gridTemplateColumns: "2fr 60px 70px 1fr",
                                gap: 10,
                                alignItems: "center",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 13,
                                  color: isEnabled
                                    ? colors.oxfordBlue
                                    : colors.gray[400],
                                }}
                              >
                                {row.name}
                              </span>
                              {/* Enabled toggle */}
                              <div
                                onClick={() =>
                                  updatePortableSvc(idx, {
                                    enabled: !isEnabled,
                                  })
                                }
                                style={{
                                  width: 36,
                                  height: 20,
                                  borderRadius: 999,
                                  backgroundColor: isEnabled
                                    ? colors.polynesianBlue
                                    : colors.gray[300],
                                  padding: 2,
                                  display: "flex",
                                  alignItems: "center",
                                  cursor: "pointer",
                                  transition: "background-color 0.15s",
                                }}
                              >
                                <div
                                  style={{
                                    width: 16,
                                    height: 16,
                                    borderRadius: 999,
                                    backgroundColor: "white",
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                                    transform: isEnabled
                                      ? "translateX(16px)"
                                      : "translateX(0)",
                                    transition: "transform 0.12s",
                                  }}
                                />
                              </div>
                              {/* Included in cost checkbox */}
                              <input
                                type="checkbox"
                                checked={isIncluded}
                                disabled={!isEnabled}
                                onChange={() =>
                                  updatePortableSvc(idx, {
                                    includedInCost: !isIncluded,
                                  })
                                }
                                style={{
                                  width: 14,
                                  height: 14,
                                  accentColor: colors.polynesianBlue,
                                  cursor: isEnabled ? "pointer" : "not-allowed",
                                }}
                              />
                              {/* Minimum cost */}
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={row.minimumCost ?? ""}
                                onChange={(e) =>
                                  updatePortableSvc(idx, {
                                    minimumCost:
                                      e.target.value === ""
                                        ? null
                                        : parseFloat(e.target.value),
                                  })
                                }
                                placeholder="$0.00"
                                disabled={!isEnabled || isIncluded}
                                style={{
                                  ...inputSvc,
                                  opacity: !isEnabled || isIncluded ? 0.4 : 1,
                                }}
                              />
                            </div>
                          );
                        })}

                        {/* Other row */}
                        {(() => {
                          const otherIdx =
                            PORTABLE_CONTAINER_SERVICES_LIST.length;
                          const raw = Array.isArray(
                            draft.portable_container_services,
                          )
                            ? draft.portable_container_services
                            : [];
                          const otherRow = raw[otherIdx] || {
                            name: "",
                            enabled: false,
                            includedInCost: false,
                            minimumCost: null,
                          };
                          const isEnabled = !!otherRow.enabled;
                          const isIncluded = !!otherRow.includedInCost;
                          return (
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "2fr 60px 70px 1fr",
                                gap: 10,
                                alignItems: "center",
                              }}
                            >
                              <input
                                type="text"
                                value={otherRow.name}
                                onChange={(e) =>
                                  updatePortableSvc(otherIdx, {
                                    name: e.target.value,
                                  })
                                }
                                placeholder="Other"
                                style={{ ...inputSvc }}
                              />
                              <div
                                onClick={() =>
                                  updatePortableSvc(otherIdx, {
                                    enabled: !isEnabled,
                                  })
                                }
                                style={{
                                  width: 36,
                                  height: 20,
                                  borderRadius: 999,
                                  backgroundColor: isEnabled
                                    ? colors.polynesianBlue
                                    : colors.gray[300],
                                  padding: 2,
                                  display: "flex",
                                  alignItems: "center",
                                  cursor: "pointer",
                                  transition: "background-color 0.15s",
                                }}
                              >
                                <div
                                  style={{
                                    width: 16,
                                    height: 16,
                                    borderRadius: 999,
                                    backgroundColor: "white",
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                                    transform: isEnabled
                                      ? "translateX(16px)"
                                      : "translateX(0)",
                                    transition: "transform 0.12s",
                                  }}
                                />
                              </div>
                              <input
                                type="checkbox"
                                checked={isIncluded}
                                disabled={!isEnabled}
                                onChange={() =>
                                  updatePortableSvc(otherIdx, {
                                    includedInCost: !isIncluded,
                                  })
                                }
                                style={{
                                  width: 14,
                                  height: 14,
                                  accentColor: colors.polynesianBlue,
                                  cursor: isEnabled ? "pointer" : "not-allowed",
                                }}
                              />
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={otherRow.minimumCost ?? ""}
                                onChange={(e) =>
                                  updatePortableSvc(otherIdx, {
                                    minimumCost:
                                      e.target.value === ""
                                        ? null
                                        : parseFloat(e.target.value),
                                  })
                                }
                                placeholder="$0.00"
                                disabled={!isEnabled || isIncluded}
                                style={{
                                  ...inputSvc,
                                  opacity: !isEnabled || isIncluded ? 0.4 : 1,
                                }}
                              />
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        {viewRows.filter((row) => !!row.enabled).length > 0 ? (
                          viewRows
                            .filter((row) => !!row.enabled)
                            .map((row, idx) => (
                              <div
                                key={idx}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  padding: "6px 0",
                                  borderBottom: `1px solid ${colors.gray[100]}`,
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: 13,
                                    color: colors.oxfordBlue,
                                  }}
                                >
                                  {row.name}
                                </span>
                                <span
                                  style={{
                                    fontWeight: 600,
                                    fontSize: 12,
                                    color: row.includedInCost
                                      ? "#15803d"
                                      : row.minimumCost
                                      ? colors.oxfordBlue
                                      : "#15803d",
                                  }}
                                >
                                  {row.includedInCost
                                    ? "Included"
                                    : row.minimumCost
                                    ? `$${row.minimumCost}`
                                    : "Included"}
                                </span>
                              </div>
                            ))
                        ) : (
                          <span
                            style={{
                              fontSize: "13px",
                              color: colors.gray[400],
                              fontStyle: "italic",
                            }}
                          >
                            None configured
                          </span>
                        )}
                      </div>
                    );
                  })()
                ) : isTransportType ? (
                  /* ── Transport: Transport Services table + Fleet Safety ── */
                  (() => {
                    const inputSvc = {
                      padding: "5px 8px",
                      border: `1px solid ${colors.gray[300]}`,
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontFamily: "inherit",
                      color: colors.oxfordBlue,
                      outline: "none",
                      width: "100%",
                    };

                    const updateTransportSvc = (idx, patch) => {
                      setDraft((d) => {
                        const raw = Array.isArray(d.transport_services)
                          ? [...d.transport_services]
                          : [];
                        const rows = TRANSPORT_SERVICES_LIST.map((n, i) =>
                          raw[i]
                            ? { ...raw[i] }
                            : { name: n, enabled: false, minimumCost: null },
                        );
                        rows[idx] = { ...rows[idx], ...patch };
                        return { ...d, transport_services: rows };
                      });
                    };

                    const transportRows = (() => {
                      const raw = Array.isArray(draft.transport_services)
                        ? draft.transport_services
                        : [];
                      return TRANSPORT_SERVICES_LIST.map((n, i) =>
                        raw[i]
                          ? raw[i]
                          : { name: n, enabled: false, minimumCost: null },
                      );
                    })();

                    const viewRows = (() => {
                      const raw = Array.isArray(p.transport_services)
                        ? p.transport_services
                        : [];
                      return TRANSPORT_SERVICES_LIST.map((n, i) =>
                        raw[i]
                          ? raw[i]
                          : { name: n, enabled: false, minimumCost: null },
                      );
                    })();

                    const fleetDraft = Array.isArray(
                      draft.transport_fleet_safety,
                    )
                      ? draft.transport_fleet_safety
                      : Array.isArray(draft.safety_and_tracking)
                      ? draft.safety_and_tracking
                      : [];
                    const fleetView = Array.isArray(p.transport_fleet_safety)
                      ? p.transport_fleet_safety
                      : Array.isArray(p.safety_and_tracking)
                      ? p.safety_and_tracking
                      : [];

                    return (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 16,
                        }}
                      >
                        {/* Transport Services table */}
                        {editing.services ? (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 10,
                            }}
                          >
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "2fr 60px 1fr",
                                gap: 10,
                                alignItems: "center",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 13,
                                  color: colors.gray[600],
                                  fontWeight: 700,
                                }}
                              >
                                Transport Service
                              </div>
                              <div
                                style={{
                                  fontSize: 13,
                                  color: colors.gray[600],
                                  fontWeight: 700,
                                }}
                              >
                                Enabled
                              </div>
                              <div
                                style={{
                                  fontSize: 13,
                                  color: colors.gray[600],
                                  fontWeight: 700,
                                }}
                              >
                                Min. cost if not included
                              </div>
                            </div>
                            {transportRows.map((row, idx) => {
                              const isEnabled = !!(row.enabled ?? row.included);
                              return (
                                <div
                                  key={idx}
                                  style={{
                                    display: "grid",
                                    gridTemplateColumns: "2fr 60px 1fr",
                                    gap: 10,
                                    alignItems: "center",
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: 13,
                                      color: isEnabled
                                        ? colors.oxfordBlue
                                        : colors.gray[400],
                                    }}
                                  >
                                    {row.name}
                                  </span>
                                  <div
                                    onClick={() =>
                                      updateTransportSvc(idx, {
                                        enabled: !isEnabled,
                                      })
                                    }
                                    style={{
                                      width: 36,
                                      height: 20,
                                      borderRadius: 999,
                                      backgroundColor: isEnabled
                                        ? colors.polynesianBlue
                                        : colors.gray[300],
                                      padding: 2,
                                      display: "flex",
                                      alignItems: "center",
                                      cursor: "pointer",
                                      transition: "background-color 0.15s",
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: 16,
                                        height: 16,
                                        borderRadius: 999,
                                        backgroundColor: "white",
                                        boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                                        transform: isEnabled
                                          ? "translateX(16px)"
                                          : "translateX(0)",
                                        transition: "transform 0.12s",
                                      }}
                                    />
                                  </div>
                                  <input
                                    type="number"
                                    min="0"
                                    value={
                                      row.minimumCost ?? row.min_cost ?? ""
                                    }
                                    onChange={(e) =>
                                      updateTransportSvc(idx, {
                                        minimumCost: e.target.value
                                          ? Number(e.target.value)
                                          : null,
                                      })
                                    }
                                    placeholder="$0.00 minimum"
                                    style={inputSvc}
                                    disabled={!isEnabled}
                                  />
                                </div>
                              );
                            })}
                            {/* Other row */}
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "2fr 60px 1fr",
                                gap: 10,
                                alignItems: "center",
                              }}
                            >
                              <input
                                type="text"
                                value={draft.transport_service_other_name || ""}
                                onChange={(e) =>
                                  setDraft((d) => ({
                                    ...d,
                                    transport_service_other_name:
                                      e.target.value,
                                  }))
                                }
                                placeholder="Other:"
                                style={{ ...inputSvc }}
                              />
                              <div />
                              <input
                                type="text"
                                value={
                                  draft.transport_service_other_min_cost || ""
                                }
                                onChange={(e) =>
                                  setDraft((d) => ({
                                    ...d,
                                    transport_service_other_min_cost:
                                      e.target.value,
                                  }))
                                }
                                placeholder="$______.00 minimum"
                                style={inputSvc}
                                disabled={
                                  !!draft.transport_service_other_included
                                }
                              />
                            </div>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 8,
                            }}
                          >
                            {viewRows.filter(
                              (row) => !!(row.enabled ?? row.included),
                            ).length > 0 ? (
                              viewRows
                                .filter(
                                  (row) => !!(row.enabled ?? row.included),
                                )
                                .map((row) => (
                                  <div
                                    key={row.name}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      padding: "8px 0",
                                      borderBottom: `1px solid ${colors.gray[100]}`,
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: 13,
                                        color: colors.oxfordBlue,
                                      }}
                                    >
                                      {row.name}
                                    </span>
                                    <span
                                      style={{
                                        fontWeight: 600,
                                        color:
                                          row.minimumCost || row.min_cost
                                            ? colors.oxfordBlue
                                            : "#15803d",
                                      }}
                                    >
                                      {row.minimumCost || row.min_cost
                                        ? `$${row.minimumCost ?? row.min_cost}`
                                        : "Included"}
                                    </span>
                                  </div>
                                ))
                            ) : (
                              <span
                                style={{
                                  fontSize: "13px",
                                  color: colors.gray[400],
                                  fontStyle: "italic",
                                }}
                              >
                                None configured
                              </span>
                            )}
                            {/* Other row — show only if a name was entered */}
                            {p.transport_service_other_name && (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  padding: "8px 0",
                                  borderBottom: `1px solid ${colors.gray[100]}`,
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: 13,
                                    color: colors.oxfordBlue,
                                  }}
                                >
                                  {p.transport_service_other_name}
                                </span>
                                <span
                                  style={{
                                    fontWeight: 600,
                                    color: p.transport_service_other_min_cost
                                      ? colors.oxfordBlue
                                      : "#15803d",
                                  }}
                                >
                                  {p.transport_service_other_min_cost
                                    ? `$${p.transport_service_other_min_cost}`
                                    : "Included"}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Fleet Safety & Tracking */}
                        <div
                          style={{
                            borderTop: `1px solid ${colors.gray[100]}`,
                            paddingTop: 14,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "10px",
                            }}
                          >
                            <div
                              style={{
                                width: "3px",
                                height: "16px",
                                borderRadius: "2px",
                                backgroundColor: "#0ea5e9",
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: "700",
                                color: colors.oxfordBlue,
                                textTransform: "uppercase",
                                letterSpacing: "0.07em",
                              }}
                            >
                              Fleet Safety & Tracking
                            </span>
                            {(editing.services ? fleetDraft : fleetView)
                              .length > 0 && (
                              <span
                                style={{
                                  marginLeft: "auto",
                                  fontSize: "11px",
                                  fontWeight: "600",
                                  color: "#0369a1",
                                  backgroundColor: "#e0f2fe",
                                  border: "1px solid #bae6fd",
                                  borderRadius: "999px",
                                  padding: "1px 8px",
                                }}
                              >
                                {
                                  (editing.services ? fleetDraft : fleetView)
                                    .length
                                }
                              </span>
                            )}
                          </div>
                          {editing.services ? (
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 0,
                              }}
                            >
                              {FLEET_SAFETY_OPTIONS.map((opt, idx) => {
                                const isOn = fleetDraft.includes(opt);
                                return (
                                  <div
                                    key={opt}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      padding: "12px 0",
                                      borderBottom:
                                        idx < FLEET_SAFETY_OPTIONS.length - 1
                                          ? `1px solid ${colors.gray[100]}`
                                          : "none",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: 13,
                                        color: colors.oxfordBlue,
                                      }}
                                    >
                                      {opt}
                                    </span>
                                    <div
                                      onClick={() =>
                                        handleArrayToggle(
                                          Array.isArray(
                                            draft.transport_fleet_safety,
                                          )
                                            ? "transport_fleet_safety"
                                            : "safety_and_tracking",
                                          opt,
                                        )
                                      }
                                      style={{
                                        width: 42,
                                        height: 24,
                                        borderRadius: 999,
                                        cursor: "pointer",
                                        backgroundColor: isOn
                                          ? colors.polynesianBlue
                                          : colors.gray[300],
                                        position: "relative",
                                        flexShrink: 0,
                                        transition: "background-color 0.2s",
                                      }}
                                    >
                                      <div
                                        style={{
                                          position: "absolute",
                                          top: 3,
                                          left: isOn ? 21 : 3,
                                          width: 18,
                                          height: 18,
                                          borderRadius: "50%",
                                          backgroundColor: "white",
                                          boxShadow:
                                            "0 1px 3px rgba(0,0,0,0.2)",
                                          transition: "left 0.2s",
                                        }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : fleetView.length > 0 ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "6px",
                              }}
                            >
                              {fleetView.map((t) => (
                                <span
                                  key={t}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "4px 10px",
                                    borderRadius: "999px",
                                    fontSize: "11px",
                                    fontWeight: "600",
                                    backgroundColor: "#e0f2fe",
                                    color: "#0369a1",
                                    border: "1px solid #bae6fd",
                                  }}
                                >
                                  <span
                                    style={{
                                      width: "5px",
                                      height: "5px",
                                      borderRadius: "50%",
                                      backgroundColor: "#0ea5e9",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {t}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span
                              style={{
                                fontSize: "12px",
                                color: colors.gray[400],
                                fontStyle: "italic",
                              }}
                            >
                              None selected
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : /* ── Non-portable: Services Offered checklist ── */
                editing.services ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    {SERVICES_OPTIONS.map((s) => {
                      const checked = (
                        Array.isArray(draft.services_offered)
                          ? draft.services_offered
                          : []
                      ).includes(s);
                      return (
                        <label
                          key={s}
                          onClick={() =>
                            handleArrayToggle("services_offered", s)
                          }
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "11px 14px",
                            border: `1px solid ${colors.gray[200]}`,
                            borderRadius: "8px",
                            cursor: "pointer",
                            backgroundColor: checked
                              ? `${colors.polynesianBlue}06`
                              : "white",
                            transition: "background-color 0.15s",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              handleArrayToggle("services_offered", s)
                            }
                            style={{
                              width: "15px",
                              height: "15px",
                              cursor: "pointer",
                              accentColor: colors.polynesianBlue,
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontSize: "13px",
                              color: colors.oxfordBlue,
                            }}
                          >
                            {s}
                          </span>
                        </label>
                      );
                    })}
                    {/* Other: free-text row — same pattern as Step3ServicesForm */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "11px 14px",
                        border: `1px solid ${colors.gray[200]}`,
                        borderRadius: "8px",
                        backgroundColor: "white",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={!!draft.other_service}
                        readOnly
                        style={{
                          width: "15px",
                          height: "15px",
                          accentColor: colors.polynesianBlue,
                          flexShrink: 0,
                          cursor: "default",
                        }}
                      />
                      <span
                        style={{
                          fontSize: "13px",
                          color: colors.gray[500],
                          flexShrink: 0,
                        }}
                      >
                        Other:
                      </span>
                      <input
                        type="text"
                        value={draft.other_service || ""}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            other_service: e.target.value,
                          }))
                        }
                        placeholder="Specify other service..."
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
                ) : allServices.length > 0 ? (
                  <div
                    style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}
                  >
                    {allServices.map((t) => (
                      <span
                        key={t}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "5px 12px",
                          borderRadius: "999px",
                          fontSize: "12px",
                          fontWeight: "600",
                          backgroundColor: "#ede9fe",
                          color: "#6d28d9",
                          border: "1.5px solid #ddd6fe",
                          letterSpacing: "0.01em",
                        }}
                      >
                        <span
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            backgroundColor: "#8b5cf6",
                            flexShrink: 0,
                          }}
                        />
                        {t}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span
                    style={{
                      fontSize: "13px",
                      color: colors.gray[400],
                      fontStyle: "italic",
                    }}
                  >
                    None selected
                  </span>
                )}
              </div>

              {/* ── Certifications ── */}
              {showStandardServicesCertSection && (
                <div
                  style={{
                    borderBottom: `1px solid ${colors.gray[100]}`,
                    paddingBottom: "18px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "12px",
                    }}
                  >
                    <div
                      style={{
                        width: "3px",
                        height: "16px",
                        borderRadius: "2px",
                        backgroundColor: "#22c55e",
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        color: colors.oxfordBlue,
                        textTransform: "uppercase",
                        letterSpacing: "0.07em",
                      }}
                    >
                      Certifications
                    </span>
                    {certs.length > 0 && (
                      <span
                        style={{
                          marginLeft: "auto",
                          fontSize: "11px",
                          fontWeight: "600",
                          color: "#15803d",
                          backgroundColor: "#dcfce7",
                          border: "1px solid #bbf7d0",
                          borderRadius: "999px",
                          padding: "1px 8px",
                        }}
                      >
                        {certs.length}
                      </span>
                    )}
                  </div>
                  {editing.services ? (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {CERTIFICATION_OPTIONS.map((c) => {
                        const active = (
                          Array.isArray(draft.certifications)
                            ? draft.certifications
                            : []
                        ).includes(c);
                        return (
                          <div
                            key={c}
                            onClick={() =>
                              handleArrayToggle("certifications", c)
                            }
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "10px 14px",
                              borderRadius: "10px",
                              cursor: "pointer",
                              border: `1.5px solid ${
                                active
                                  ? colors.polynesianBlue
                                  : colors.gray[200]
                              }`,
                              backgroundColor: active
                                ? `${colors.polynesianBlue}08`
                                : "white",
                              boxShadow: active
                                ? `0 0 0 3px ${colors.polynesianBlue}14`
                                : "none",
                              transition: "all 0.15s",
                              userSelect: "none",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                              }}
                            >
                              <div
                                style={{
                                  width: "18px",
                                  height: "18px",
                                  borderRadius: "50%",
                                  flexShrink: 0,
                                  border: `2px solid ${
                                    active
                                      ? colors.polynesianBlue
                                      : colors.gray[300]
                                  }`,
                                  backgroundColor: active
                                    ? colors.polynesianBlue
                                    : "white",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  transition: "all 0.15s",
                                }}
                              >
                                {active && (
                                  <svg
                                    width="9"
                                    height="9"
                                    viewBox="0 0 10 10"
                                    fill="none"
                                  >
                                    <path
                                      d="M1.5 5l2.5 2.5 5-5"
                                      stroke="white"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                              </div>
                              <span
                                style={{
                                  fontSize: "13px",
                                  fontWeight: active ? "600" : "400",
                                  color: active
                                    ? colors.oxfordBlue
                                    : colors.gray[600],
                                }}
                              >
                                {c}
                              </span>
                            </div>
                            {active && (
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  color: "#92400e",
                                  backgroundColor: "#fef3c7",
                                  border: "1px solid #fcd34d",
                                  borderRadius: "999px",
                                  padding: "3px 10px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                ⏳ Pending Review
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : certs.length > 0 ? (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(190px, 1fr))",
                        gap: "10px",
                      }}
                    >
                      {certs.map((t) => (
                        <div
                          key={t}
                          style={{
                            position: "relative",
                            overflow: "hidden",
                            borderRadius: "12px",
                            border: "1.5px solid #bbf7d0",
                            backgroundColor: "#f0fdf4",
                            padding: "12px 12px 12px 18px",
                            boxShadow: "0 1px 4px rgba(34,197,94,0.12)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                          }}
                        >
                          {/* Green left accent bar */}
                          <div
                            style={{
                              position: "absolute",
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: "5px",
                              backgroundColor: "#22c55e",
                              borderRadius: "12px 0 0 12px",
                            }}
                          />

                          {/* Shield icon + name */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              minWidth: 0,
                            }}
                          >
                            <div
                              style={{
                                width: "30px",
                                height: "30px",
                                borderRadius: "50%",
                                backgroundColor: "#dcfce7",
                                border: "1.5px solid #86efac",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                              }}
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#16a34a"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                <path d="M9 12l2 2 4-4" />
                              </svg>
                            </div>
                            <span
                              style={{
                                fontSize: "12.5px",
                                fontWeight: "700",
                                color: "#14532d",
                                lineHeight: "1.3",
                              }}
                            >
                              {t}
                            </span>
                          </div>

                          {/* Verified ribbon */}
                          <div
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "2px",
                              backgroundColor: "#22c55e",
                              borderRadius: "999px",
                              padding: "3px 9px",
                              flexShrink: 0,
                            }}
                          >
                            <svg
                              width="8"
                              height="8"
                              viewBox="0 0 10 10"
                              fill="none"
                            >
                              <path
                                d="M1.5 5l2.5 2.5 5-5"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span
                              style={{
                                fontSize: "10px",
                                fontWeight: "800",
                                color: "white",
                                letterSpacing: "0.05em",
                                textTransform: "uppercase",
                              }}
                            ></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span
                      style={{
                        fontSize: "13px",
                        color: colors.gray[400],
                        fontStyle: "italic",
                      }}
                    >
                      None selected
                    </span>
                  )}
                </div>
              )}

              {/* ── Temperature Zones ── */}
              {/* {(() => {
              const arr = editing.services ? (Array.isArray(draft.temperature_zone) ? draft.temperature_zone : []) : tempZones;
              return (
                <div style={{ borderBottom: `1px solid ${colors.gray[100]}`, paddingBottom: "18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                    <div style={{ width: "3px", height: "16px", borderRadius: "2px", backgroundColor: "#0ea5e9", flexShrink: 0 }} />
                    <span style={{ fontSize: "11px", fontWeight: "700", color: colors.oxfordBlue, textTransform: "uppercase", letterSpacing: "0.07em",  }}>Temperature Zones</span>
                    {arr.length > 0 && <span style={{ marginLeft: "auto", fontSize: "11px", fontWeight: "600", color: "#0369a1", backgroundColor: "#e0f2fe", border: "1px solid #bae6fd", borderRadius: "999px", padding: "1px 8px" }}>{arr.length}</span>}
                  </div>
                  {editing.services ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {Object.entries(ColdWarehouseTemperatureZoneLabels).map(([val, lbl]) => {
                        const active = arr.includes(val);
                        return (
                          <span key={val} onClick={() => handleArrayToggle("temperature_zone", val)} style={{ display: "inline-flex", alignItems: "center", padding: "6px 16px", borderRadius: "999px", fontSize: "13px", cursor: "pointer", border: `1.5px solid ${active ? colors.polynesianBlue : colors.gray[300]}`, backgroundColor: active ? `${colors.polynesianBlue}12` : "white", color: active ? colors.polynesianBlue : "#111827", fontWeight: active ? "600" : "400", transition: "all 0.15s", userSelect: "none" }}>
                            {lbl}
                          </span>
                        );
                      })}
                    </div>
                  ) : arr.length > 0 ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                      {arr.map(t => (
                        <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: "600", backgroundColor: "#e0f2fe", color: "#0369a1", border: "1.5px solid #bae6fd", letterSpacing: "0.01em" }}>
                          <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#0ea5e9", flexShrink: 0 }} />
                          {ColdWarehouseTemperatureZoneLabels[t] || t}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: "13px", color: colors.gray[400], fontStyle: "italic" }}>None selected</span>
                  )}
                </div>
              );
            })()} */}

              {/* ── Accepted Product Categories ── */}
              {/* {(() => {
              const arr = editing.services ? (Array.isArray(draft.facility_business) ? draft.facility_business : []) : products;
              return (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                    <div style={{ width: "3px", height: "16px", borderRadius: "2px", backgroundColor: "#f97316", flexShrink: 0 }} />
                    <span style={{ fontSize: "11px", fontWeight: "700", color: colors.oxfordBlue, textTransform: "uppercase", letterSpacing: "0.07em",  }}>Accepted Product Categories</span>
                    {arr.length > 0 && <span style={{ marginLeft: "auto", fontSize: "11px", fontWeight: "600", color: "#c2410c", backgroundColor: "#fff7ed", border: "1px solid #fed7aa", borderRadius: "999px", padding: "1px 8px" }}>{arr.length}</span>}
                  </div>
                  {editing.services ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {Object.entries(StoredProductLabels).map(([val, lbl]) => {
                        const active = arr.includes(val);
                        return (
                          <span key={val} onClick={() => handleArrayToggle("facility_business", val)} style={{ display: "inline-flex", alignItems: "center", padding: "6px 16px", borderRadius: "999px", fontSize: "13px", cursor: "pointer", border: `1.5px solid ${active ? colors.polynesianBlue : colors.gray[300]}`, backgroundColor: active ? `${colors.polynesianBlue}12` : "white", color: active ? colors.polynesianBlue : "#111827", fontWeight: active ? "600" : "400", transition: "all 0.15s", userSelect: "none" }}>
                            {lbl}
                          </span>
                        );
                      })}
                    </div>
                  ) : arr.length > 0 ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "7px" }}>
                      {arr.map(t => (
                        <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: "600", backgroundColor: "#fff7ed", color: "#c2410c", border: "1.5px solid #fed7aa", letterSpacing: "0.01em" }}>
                          <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#f97316", flexShrink: 0 }} />
                          {StoredProductLabels[t] || t}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: "13px", color: colors.gray[400], fontStyle: "italic" }}>None selected</span>
                  )}
                </div>
              );
            })()} */}
            </div>
          </SectionCard>

          {/* 6. Pricing — EDITABLE */}
          {/* <SectionCard
          icon={<DollarSign size={16} color={colors.polynesianBlue} />}
          title="Pricing Information"
          onEdit={() => startEdit("pricing")}
          editMode={editing.pricing}
          onSave={() => saveSection("pricing")}
          onCancel={() => cancelEdit("pricing")}
          saving={saving}
        >
          {editing.pricing ? (
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "12px" }}>
              <EditField label="Base Rate ($)" name="base_rate"        value={p.base_rate}        onChange={handleDraftChange} type="number" />
              <EditField label="Per"           name="rate_unit"        value={p.rate_unit}        onChange={handleDraftChange}
                options={[{ value: "pallet", label: "Pallet" }, { value: "sqft", label: "Sq Ft" }, { value: "cuft", label: "Cu Ft" }]} />
              <EditField label="Min. Order"    name="min_pallet_order" value={p.min_pallet_order} onChange={handleDraftChange} type="number" />
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px" }}>
              {[
                ["Base Rate", p.base_rate ? `$${p.base_rate}` : "—"],
                ["Per",       p.rate_unit || "—"],
                ["Min. Order", p.min_pallet_order || "—"],
              ].map(([lbl, val]) => (
                <div key={lbl} style={{ backgroundColor: colors.gray[50], borderRadius: "8px", padding: "14px", border: `1px solid ${colors.gray[200]}`, textAlign: "center" }}>
                  <p style={{ fontSize: "10px", color: colors.gray[500], margin: "0 0 3px", fontWeight: "600", textTransform: "uppercase" }}>{lbl}</p>
                  <p style={{ fontSize: "20px", fontWeight: "600", color: colors.oxfordBlue, margin: 0 }}>{val}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard> */}
        </div>
        {/* /left column */}

        {/* ── Right Sidebar ── */}
        <div
          style={{
            width: "300px",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            position: "sticky",
            top: "96px",
          }}
        >
          {/* Business Type Badge */}
          {bizType && (
            <div
              style={{
                backgroundColor: "#fff",
                borderRadius: "14px",
                border: `1px solid ${colors.gray[200]}`,
                overflow: "hidden",
                boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  background: `linear-gradient(135deg, #eef4fb 0%, #e8f0fa 100%)`,
                  padding: "14px 18px 10px",
                  borderBottom: `1px solid ${colors.gray[200]}`,
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: "800",
                    color: colors.oxfordBlue,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Business Type
                </span>
              </div>
              <div style={{ padding: "14px 18px" }}>
                <span
                  style={{
                    display: "inline-block",
                    backgroundColor: `${colors.polynesianBlue}12`,
                    color: colors.polynesianBlue,
                    border: `1px solid ${colors.polynesianBlue}30`,
                    borderRadius: "8px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: "700",
                    textTransform: "capitalize",
                  }}
                >
                  {bizType.toLowerCase()}
                </span>
                {products.length > 0 && (
                  <div
                    style={{
                      marginTop: "10px",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "6px",
                    }}
                  >
                    {products.slice(0, 4).map((prod) => (
                      <span
                        key={prod}
                        style={{
                          backgroundColor: colors.gray[50],
                          color: colors.gray[600],
                          border: `1px solid ${colors.gray[200]}`,
                          borderRadius: "6px",
                          padding: "3px 8px",
                          fontSize: "11px",
                          fontWeight: "500",
                        }}
                      >
                        {prod}
                      </span>
                    ))}
                    {products.length > 4 && (
                      <span
                        style={{
                          backgroundColor: colors.gray[50],
                          color: colors.gray[500],
                          border: `1px solid ${colors.gray[200]}`,
                          borderRadius: "6px",
                          padding: "3px 8px",
                          fontSize: "11px",
                        }}
                      >
                        +{products.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Profile Completion */}
          {(() => {
            const fields = [
              p.company_name,
              p.business_type,
              p.first_name,
              p.email,
              p.office_phone,
              p.city,
              p.state,
              tempZones.length > 0 || null,
              allServices.length > 0 || null,
              certs.length > 0 || null,
            ];
            const filled = fields.filter(Boolean).length;
            const pct = Math.round((filled / fields.length) * 100);
            const color =
              pct >= 80 ? "#22c55e" : pct >= 50 ? "#f97316" : "#ef4444";
            return (
              <div
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "14px",
                  border: `1px solid ${colors.gray[200]}`,
                  overflow: "hidden",
                  boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
                }}
              >
                <div
                  style={{
                    background: `linear-gradient(135deg, #eef4fb 0%, #e8f0fa 100%)`,
                    padding: "14px 18px 10px",
                    borderBottom: `1px solid ${colors.gray[200]}`,
                  }}
                >
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: "800",
                      color: colors.oxfordBlue,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Profile Completion
                  </span>
                </div>
                <div style={{ padding: "16px 18px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "8px",
                    }}
                  >
                    <span style={{ fontSize: "13px", color: colors.gray[600] }}>
                      Overall progress
                    </span>
                    <span
                      style={{ fontSize: "20px", fontWeight: "800", color }}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div
                    style={{
                      height: "8px",
                      backgroundColor: colors.gray[100],
                      borderRadius: "99px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${pct}%`,
                        backgroundColor: color,
                        borderRadius: "99px",
                        transition: "width 0.5s ease",
                      }}
                    />
                  </div>
                  <p
                    style={{
                      fontSize: "11.5px",
                      color: colors.gray[500],
                      marginTop: "8px",
                      marginBottom: 0,
                    }}
                  >
                    {pct < 100
                      ? `${fields.length - filled} field${
                          fields.length - filled !== 1 ? "s" : ""
                        } remaining`
                      : "Profile complete!"}
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Quick Stats */}
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: "14px",
              border: `1px solid ${colors.gray[200]}`,
              overflow: "hidden",
              boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
            }}
          >
            <div
              style={{
                background: `linear-gradient(135deg, #eef4fb 0%, #e8f0fa 100%)`,
                padding: "14px 18px 10px",
                borderBottom: `1px solid ${colors.gray[200]}`,
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "800",
                  color: colors.oxfordBlue,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                Quick Stats
              </span>
            </div>
            <div
              style={{
                padding: "12px 16px",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
              }}
            >
              {[
                ...(showStorageCapacity
                  ? [
                      {
                        label: "Pallets",
                        value: pallets,
                        bg: "#eff6ff",
                        color: "#1d4ed8",
                        border: "#bfdbfe",
                      },
                      {
                        label: "Sq Ft",
                        value: sqft,
                        bg: "#f0fdf4",
                        color: "#15803d",
                        border: "#bbf7d0",
                      },
                    ]
                  : []),
                {
                  label: "Certifications",
                  value: certs.length || "—",
                  bg: "#faf5ff",
                  color: "#6d28d9",
                  border: "#ddd6fe",
                },
                {
                  label: "Services",
                  value: allServices.length || "—",
                  bg: "#f0fdfa",
                  color: "#0f766e",
                  border: "#99f6e4",
                },
                {
                  label: "Sites",
                  value: 1 + extraSites.length,
                  bg: "#fef9c3",
                  color: "#a16207",
                  border: "#fde68a",
                },
              ].map(({ label, value, bg, color, border }) => (
                <div
                  key={label}
                  style={{
                    backgroundColor: bg,
                    borderRadius: "10px",
                    padding: "10px 10px 8px",
                    border: `1.5px solid ${border}`,
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      fontSize: "18px",
                      fontWeight: "800",
                      color,
                      margin: "0 0 2px",
                    }}
                  >
                    {value}
                  </p>
                  <p
                    style={{
                      fontSize: "10px",
                      fontWeight: "600",
                      color,
                      opacity: 0.8,
                      margin: 0,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Quick-View */}
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: "14px",
              border: `1px solid ${colors.gray[200]}`,
              overflow: "hidden",
              boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
            }}
          >
            <div
              style={{
                background: `linear-gradient(135deg, #eef4fb 0%, #e8f0fa 100%)`,
                padding: "14px 18px 10px",
                borderBottom: `1px solid ${colors.gray[200]}`,
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "800",
                  color: colors.oxfordBlue,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                Contact
              </span>
            </div>
            <div
              style={{
                padding: "14px 18px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {[
                { icon: "👤", label: contactName },
                { icon: "✉️", label: p.email || "—" },
                { icon: "📞", label: p.office_phone || p.phone || "—" },
                { icon: "📍", label: hqLocation },
              ].map(({ icon, label }) => (
                <div
                  key={icon}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      flexShrink: 0,
                      marginTop: "1px",
                    }}
                  >
                    {icon}
                  </span>
                  <span
                    style={{
                      fontSize: "12.5px",
                      color: colors.oxfordBlue,
                      fontWeight: "500",
                      wordBreak: "break-word",
                    }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* /right sidebar */}
      </div>
    </div>
  );
}
