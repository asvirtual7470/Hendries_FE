import React from "react";
import { colors } from "../../../constants";

// ─── Business Types ───────────────────────────────────────────────────────────
export const BUSINESS_TYPES = [
  {
    value: "COLD_STORAGE_WAREHOUSE",
    label: "Cold Storage Warehouse & Pallet Services",
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="14" width="28" height="18" rx="1.5" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <path d="M2 15L18 4L34 15" stroke="#1E3A5F" strokeWidth="2" strokeLinecap="round" />
        <rect x="13" y="22" width="10" height="10" rx="1" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <line x1="18" y1="22" x2="18" y2="32" stroke="#1E3A5F" strokeWidth="1.5" />
        <rect x="7" y="18" width="6" height="5" rx="0.5" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <rect x="23" y="18" width="6" height="5" rx="0.5" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
      </svg>
    ),
  },
  {
    value: "PORTABLE_COLD_STORAGE",
    label: "Portable Cold Storage",
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="9" width="26" height="16" rx="2" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <path d="M29 16h4v5a2 2 0 01-2 2h-2v-7z" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <circle cx="9" cy="28" r="3" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <circle cx="23" cy="28" r="3" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <line x1="12" y1="28" x2="20" y2="28" stroke="#1E3A5F" strokeWidth="1.5" />
        <line x1="3" y1="28" x2="6" y2="28" stroke="#1E3A5F" strokeWidth="1.5" />
        <line x1="10" y1="14" x2="10" y2="20" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="2 2" />
        <line x1="16" y1="14" x2="16" y2="20" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="2 2" />
        <line x1="22" y1="14" x2="22" y2="20" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
    ),
  },
  {
    value: "COLD_STORAGE_TRANSPORT",
    label: "Cold Storage Transport",
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="10" width="22" height="15" rx="2" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <path d="M24 14h5l4 5v6h-9V14z" stroke="#1E3A5F" strokeWidth="2" fill="none" strokeLinejoin="round" />
        <circle cx="8" cy="28" r="3" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <circle cx="28" cy="28" r="3" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <line x1="11" y1="28" x2="25" y2="28" stroke="#1E3A5F" strokeWidth="1.5" />
        <line x1="2" y1="28" x2="5" y2="28" stroke="#1E3A5F" strokeWidth="1.5" />
        <line x1="8" y1="14" x2="8" y2="20" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="2 2" />
        <line x1="13" y1="14" x2="13" y2="20" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
    ),
  },
  {
    value: "DEDICATED_PALLET",
    label: "Dedicated Pallet Services",
    icon: (
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="22" width="28" height="4" rx="1" stroke="#1E3A5F" strokeWidth="2" fill="none" />
        <rect x="7" y="26" width="4" height="6" rx="0.5" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <rect x="25" y="26" width="4" height="6" rx="0.5" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <rect x="16" y="26" width="4" height="6" rx="0.5" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <rect x="6" y="13" width="10" height="9" rx="1" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <rect x="20" y="13" width="10" height="9" rx="1" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
        <rect x="12" y="6" width="12" height="9" rx="1" stroke="#1E3A5F" strokeWidth="1.5" fill="none" />
      </svg>
    ),
  },
];

// ─── Option Arrays ────────────────────────────────────────────────────────────
export const TEMPERATURE_ZONE_OPTIONS = [
  "Blast Freezer (-40°F to -10°F)",
  "Freezer (0°F to -10°F)",
  "Cooler (32°F to 40°F)",
  "Chilled (40°F to 50°F)",
  "Ambient (60°F+)",
];

export const SERVICE_OPTIONS = [
  "LPN Tracking", "Cross Docking", "Short-Term Storage", "Custom Labeling",
  "Overnight Emergency Shipping", "Pallet Selection", "Transloading",
  "Repacking", "Case Picking", "Blast Freezing",
];

export const SERVICE_OPTIONS_BY_BUSINESS_TYPE = {
  COLD_STORAGE_WAREHOUSE: [
    "LPN Tracking", "Cross Docking", "Short-Term Storage", "Custom Labeling",
    "Overnight Emergency Shipping", "Pallet Selection", "Transloading",
    "Repacking", "Case Picking", "Blast Freezing",
  ],
  DEDICATED_PALLET: [
    "LPN Tracking", "Cross Docking", "Short-Term Storage", "Custom Labeling",
    "Pallet Selection", "Transloading", "Repacking", "Case Picking",
  ],
  PORTABLE_COLD_STORAGE: [
    "LPN Tracking", "Short-Term Storage", "Custom Labeling",
    "Overnight Emergency Shipping", "Transloading", "Repacking",
  ],
  COLD_STORAGE_TRANSPORT: [
    "LPN Tracking", "Cross Docking", "Overnight Emergency Shipping",
    "Transloading", "Case Picking",
  ],
};

export const CERTIFICATION_OPTIONS = [
  "FDA Registered", "USDA Approved", "HACCP Certified", "ISO 9001",
  "SQF Certified", "Organic Certified", "Kosher Certified", "AIB Certified",
];

export const PRODUCT_CATEGORIES = [
  "Meat & Poultry", "Seafood", "Dairy Products", "Fruits & Vegetables",
  "Frozen Foods", "Bakery Products", "Beverages", "Pharmaceuticals",
  "Chemicals", "Cannabis Products",
];

// ─── Styles ───────────────────────────────────────────────────────────────────
export const inputStyle = {
  width: "100%",
  padding: "11px 14px",
  border: `1.5px solid ${colors.gray[300]}`,
  borderRadius: "8px",
  fontSize: "15px",
  boxSizing: "border-box",
  outline: "none",
  transition: "border-color 0.2s",
  backgroundColor: "white",
  color: colors.oxfordBlue,
};

export const labelStyle = {
  display: "block",
  marginBottom: "6px",
  fontWeight: "500",
  fontSize: "13px",
  color: colors.gray[600],
  letterSpacing: "0.02em",
};

export const sectionCard = {
  backgroundColor: "#e5e7eb2e",
  border: `1.5px solid ${colors.gray[200]}`,
  borderRadius: "14px",
  padding: "28px 28px 24px",
  boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
};

export const sectionHeader = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  marginBottom: "22px",
};

export const sectionTitle = {
  fontSize: "17px",
  fontWeight: "600",
  color: colors.oxfordBlue,
  margin: 0,
};

export const checkboxRowStyle = (active) => ({
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "11px 14px",
  border: `1.5px solid ${active ? colors.polynesianBlue : colors.gray[200]}`,
  borderRadius: "9px",
  cursor: "pointer",
  backgroundColor: active ? `${colors.polynesianBlue}08` : "white",
  transition: "border-color 0.15s, background-color 0.15s, box-shadow 0.15s",
  boxShadow: active ? `0 0 0 3px ${colors.polynesianBlue}18` : "none",
});
