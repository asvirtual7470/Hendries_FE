// ─── Search filter constants ──────────────────────────────────────────────────

export const CATEGORIES = [
  { label: "Cold Warehousing",       iconColor: "#1E40AF" },
  { label: "Portable Cold Storage",  iconColor: "#0F766E" },
  { label: "Cold Storage Transport", iconColor: "#C2410C" },
  { label: "Pallet Services",        iconColor: "#0369A1" },
];

export const TEMPERATURE_FILTERS = [
  { label: "Blast Freezer", iconColor: "#1D4ED8" },
  { label: "Freezer",       iconColor: "#2563EB" },
  { label: "Cooler",        iconColor: "#0891B2" },
  { label: "Ambient",       iconColor: "#16A34A" },
];

export const INDUSTRY_ENUM_BY_CATEGORY = {
  "Cold Warehousing":       "COLD_WAREHOUSING",
  "Pallet Services":        "PALLET_SERVICES",
  "Portable Cold Storage":  "PORTABLE_COLD_STORAGE",
  "Cold Storage Transport": "COLD_STORAGE_TRANSPORT",
};

export const TEMP_ZONE_ENUM_BY_LABEL = {
  "Blast Freezer": "BLAST_FREEZER",
  Freezer:         "FREEZER",
  Cooler:          "COOLER",
  Ambient:         "AMBIENT",
};

export const RADIUS_OPTIONS = [
  { r: 5,   sub: "Local area" },
  { r: 10,  sub: "Nearby region" },
  { r: 25,  sub: "Wide area" },
  { r: 50,  sub: "Extended range" },
  { r: 100, sub: "Large region" },
];

export const SEARCH_PER_PAGE = 20;

// ─── Calendar helpers ─────────────────────────────────────────────────────────

export const CAL_MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
export const CAL_DAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export function calToStr(y, m, d) {
  return y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}
export function calDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
export function calFirstDay(y, m)    { return new Date(y, m, 1).getDay(); }
export function calNextMonth(y, m)   { return m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }; }
export function calPrevMonth(y, m)   { return m === 0  ? { y: y - 1, m: 11 } : { y, m: m - 1 }; }
export function calFmtLabel(start, end) {
  if (!start) return "Select dates";
  const fmt = (s) => {
    const [y, mo, d] = s.split("-");
    return CAL_MONTHS[Number(mo) - 1].slice(0, 3) + " " + Number(d) + ", " + y;
  };
  return end ? fmt(start) + " – " + fmt(end) : fmt(start) + " – ?";
}
