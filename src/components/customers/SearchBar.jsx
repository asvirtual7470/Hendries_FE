import React, { useState, useRef } from "react";
import { Warehouse, Package, Truck, Layers } from "lucide-react";

// Re-export constants so existing importers don't break
export {
  CATEGORIES,
  TEMPERATURE_FILTERS,
  INDUSTRY_ENUM_BY_CATEGORY,
  TEMP_ZONE_ENUM_BY_LABEL,
  RADIUS_OPTIONS,
  SEARCH_PER_PAGE,
  CAL_MONTHS, CAL_DAYS,
  calToStr, calDaysInMonth, calFirstDay,
  calNextMonth, calPrevMonth, calFmtLabel,
} from "./searchConstants";

// ─── Small SVGs ───────────────────────────────────────────────────────────────

export function SearchIconSvg({ size, color }) {
  return (
    <svg width={size || 16} height={size || 16} viewBox="0 0 24 24" fill={color || "white"}>
      <path d="M10.5 2a8.5 8.5 0 105.962 14.477l4.28 4.28a1 1 0 001.415-1.414l-4.28-4.28A8.5 8.5 0 0010.5 2zm-6.5 8.5a6.5 6.5 0 1113 0 6.5 6.5 0 01-13 0z" />
    </svg>
  );
}

// ─── SearchBar Component ──────────────────────────────────────────────────────

/**
 * Props:
 *   query, setQuery
 *   zipCode, setZipCode
 *   distanceMiles, setDistanceMiles
 *   startDate, setStartDate
 *   endDate, setEndDate
 *   activeCategories
 *   isLoading
 *   isExpanded
 *   onOpen            – called to expand the bar
 *   onClear           – resets all search state
 *   onSearch          – triggers vendor search (no args, uses current state)
 *   onCategoryChange  – (cat: string) => void
 *   onDayClick        – (dateStr: string) => void
 *   canRunVendorSearch – () => boolean
 *   inputRef          – forwarded to the supplier text input
 */
export default function SearchBar({
  query, setQuery,
  zipCode, setZipCode,
  distanceMiles, setDistanceMiles,
  startDate, setStartDate,
  endDate, 
  setEndDate,
  activeCategories,
  isLoading,
  isExpanded,
  onOpen,
  onClear,
  onSearch,
  onCategoryChange,
  onDayClick,
  canRunVendorSearch,
  inputRef,
}) {
  // Import constants locally for use in JSX (icons need React in scope)
  const CATEGORIES_WITH_ICONS = [
    { label: "Cold Warehousing",       icon: <Warehouse size={16} />, iconColor: "#1E40AF" },
    { label: "Portable Cold Storage",  icon: <Package   size={16} />, iconColor: "#0F766E" },
    { label: "Cold Storage Transport", icon: <Truck     size={16} />, iconColor: "#C2410C" },
    { label: "Pallet Services",        icon: <Layers    size={16} />, iconColor: "#0369A1" },
  ];

  console.log(inputRef, 'inputRef :----');
  

const RADIUS_OPTIONS_LOCAL = [
    { r: 5,   sub: "Local area" },
    { r: 10,  sub: "Nearby region" },
    { r: 25,  sub: "Wide area" },
    { r: 50,  sub: "Extended range" },
    { r: 100, sub: "Large region" },
  ];

  const CAL_MONTHS_LOCAL = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];
  const CAL_DAYS_LOCAL = ["Su","Mo","Tu","We","Th","Fr","Sa"];

  function calToStrLocal(y, m, d) {
    return y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }
  function calDaysInMonthLocal(y, m) { return new Date(y, m + 1, 0).getDate(); }
  function calFirstDayLocal(y, m)    { return new Date(y, m, 1).getDay(); }
  function calNextMonthLocal(y, m)   { return m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }; }
  function calPrevMonthLocal(y, m)   { return m === 0  ? { y: y - 1, m: 11 } : { y, m: m - 1 }; }
  function calFmtLabelLocal(start, end) {
    if (!start) return "Select dates";
    const fmt = (s) => {
      const [y, mo, d] = s.split("-");
      return CAL_MONTHS_LOCAL[Number(mo) - 1].slice(0, 3) + " " + Number(d) + ", " + y;
    };
    return end ? fmt(start) + " – " + fmt(end) : fmt(start) + " – ?";
  }

  const [radiusOpen, setRadiusOpen]       = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [calHover, setCalHover]           = useState("");
  const [calMonth, setCalMonth]           = useState(() => {
    const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() };
  });

  const radiusRef     = useRef(null);
  const datePickerRef = useRef(null);

  // ── Calendar month renderer ────────────────────────────────────────────────
  const renderCalendarMonth = (y, m) => {
    const totalDays   = calDaysInMonthLocal(y, m);
    const startOfWeek = calFirstDayLocal(y, m);
    const todayStr    = calToStrLocal(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    const effectiveEnd = endDate || calHover;
    const cells = [];
    for (let i = 0; i < startOfWeek; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);

    return (
      <div style={{ minWidth: 196 }}>
        <div style={{ textAlign: "center", fontSize: 12, fontWeight: 800, color: "#0F172A", marginBottom: 8 }}>
          {CAL_MONTHS_LOCAL[m]} {y}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,28px)", gap: 2, marginBottom: 4 }}>
          {CAL_DAYS_LOCAL.map((d) => (
            <div key={d} style={{ textAlign: "center", fontSize: 10, fontWeight: 700, color: "#94A3B8", lineHeight: "24px" }}>{d}</div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,28px)", gap: 2 }}>
          {cells.map((day, idx) => {
            if (!day) return <div key={"e_" + idx} />;
            const ds      = calToStrLocal(y, m, day);
            const isStart = ds === startDate;
            const isEnd   = ds === endDate;
            const inRange = startDate && effectiveEnd && ds > startDate && ds < effectiveEnd;
            const isToday = ds === todayStr;
            return (
              <button
                key={day}
                className="hNoFocus"
                onClick={() => onDayClick(ds)}
                onMouseEnter={() => { if (startDate && !endDate) setCalHover(ds); }}
                onMouseLeave={() => setCalHover("")}
                style={{
                  width: 28, height: 28, border: "none", cursor: "pointer",
                  fontSize: 11,
                  fontWeight: isStart || isEnd ? 800 : isToday ? 700 : 400,
                  borderRadius: isStart || isEnd ? "50%" : inRange ? 0 : 4,
                  background: isStart || isEnd ? "#2563EB" : inRange ? "#DBEAFE" : "transparent",
                  color: isStart || isEnd ? "white" : inRange ? "#1D4ED8" : "#0F172A",
                  outline: isToday && !isStart && !isEnd ? "1.5px solid #93C5FD" : "none",
                }}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // ── Date picker popup ──────────────────────────────────────────────────────
  const renderDatePicker = () => {
    const m2   = calNextMonthLocal(calMonth.y, calMonth.m);
    const prev = calPrevMonthLocal(calMonth.y, calMonth.m);
    return (
      <div
        ref={datePickerRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "absolute", top: "calc(100% + 10px)", right: 0, zIndex: 9999,
          background: "white", border: "1px solid #E2E8F0", borderRadius: 16,
          padding: "16px 20px 18px",
          boxShadow: "0 12px 40px rgba(15,23,42,0.18)", minWidth: 460,
        }}
      >
        {/* Nav */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <button className="hNoFocus" onClick={() => setCalMonth(prev)} style={navBtnStyle}>‹</button>
          <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>
            {startDate && !endDate ? "Select end date" : "Select date range"}
          </span>
          <button className="hNoFocus" onClick={() => setCalMonth(calNextMonthLocal(calMonth.y, calMonth.m))} style={navBtnStyle}>›</button>
        </div>
        {/* Two months */}
        <div style={{ display: "flex", gap: 20 }}>
          {renderCalendarMonth(calMonth.y, calMonth.m)}
          <div style={{ width: 1, background: "#F1F5F9", flexShrink: 0 }} />
          {renderCalendarMonth(m2.y, m2.m)}
        </div>
        {/* Footer */}
        {(startDate || endDate) && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: "#64748B" }}>{calFmtLabelLocal(startDate, endDate)}</span>
            <button
              className="hNoFocus"
              onClick={() => { setStartDate(""); setEndDate(""); setCalHover(""); }}
              style={{ fontSize: 11, fontWeight: 700, color: "#EF4444", border: "none", background: "none", cursor: "pointer", padding: "4px 8px" }}
            >
              Clear
            </button>
          </div>
        )}
      </div>
    );
  };

  // ── Industry category tabs ─────────────────────────────────────────────────
  const renderIndustryOptions = () => (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, maxWidth: "100%", overflowX: "auto", paddingBottom: 2, scrollbarWidth: "none" }}>
        {CATEGORIES_WITH_ICONS.map((cat) => {
          const active = activeCategories.includes(cat.label);
          return (
            <button
              key={cat.label}
              onClick={() => onCategoryChange(cat.label)}
              className="hNoFocus"
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
                padding: "8px 10px", border: "none", background: "none", cursor: "pointer",
                borderBottom: active ? "2px solid #1D4ED8" : "2px solid transparent",
                transition: "all 0.15s", flexShrink: 0,
              }}
            >
              <span style={{ color: cat.iconColor, display: "flex", alignItems: "center", opacity: active ? 1 : 0.9 }}>
                {cat.icon}
              </span>
              <span style={{ fontSize: 11, fontWeight: active ? 700 : 500, color: active ? "#0F172A" : "#64748B", whiteSpace: "nowrap" }}>
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );


  const hasFilters = query || zipCode || distanceMiles || startDate || endDate;

  // ── Collapsed bar ──────────────────────────────────────────────────────────
  if (!isExpanded) {
    return (
      <div style={{ width: "100%", maxWidth: 720, margin: "0 auto" }}>
        <style>{".hNoFocus:focus,.hNoFocus:focus-visible,.hNoFocus:active{outline:none!important;box-shadow:none!important;}"}</style>
        {renderIndustryOptions()}
        <button
          className="hNoFocus"
          onClick={onOpen} 
          style={{
            display: "flex", alignItems: "center", width: "100%", marginTop: 10,
            background: "white", border: "1px solid #DDDDDD", borderRadius: 40,
            padding: "14px 14px 14px 24px", cursor: "pointer",
            boxShadow: "0 1px 2px rgba(0,0,0,0.08),0 4px 12px rgba(0,0,0,0.05)",
            textAlign: "left", outline: "none", gap: 0,
          }}
        >
          <div style={{ flex: 1.5, paddingRight: 16, borderRight: "1px solid #DDDDDD" }}>
            <div style={fieldLabelStyle}>Supplier</div>
            <div style={{ fontSize: 14, color: query ? "#222" : "#717171", fontWeight: 400, marginTop: 2 }}>
              {query || "Search..."}
            </div>
          </div>
          <div style={{ flex: 0.8, paddingLeft: 16, paddingRight: 16, borderRight: "1px solid #DDDDDD" }}>
            <div style={fieldLabelStyle}>ZIP Code</div>
            <div style={{ fontSize: 14, color: zipCode ? "#222" : "#717171", fontWeight: 400, marginTop: 2 }}>
              {zipCode || "Enter ZIP"}
            </div>
          </div>
          <div style={{ flex: 0.8, paddingLeft: 16, paddingRight: 16, borderRight: "1px solid #DDDDDD" }}>
            <div style={fieldLabelStyle}>Radius</div>
            <div style={{ fontSize: 14, color: distanceMiles ? "#222" : "#717171", fontWeight: 400, marginTop: 2 }}>
              {distanceMiles ? distanceMiles + " mi" : "Select radius"}
            </div>
          </div>
          <div style={{ flex: 1, paddingLeft: 16, paddingRight: 16 }}>
            <div style={fieldLabelStyle}>Date Range</div>
            <div style={{ fontSize: 13, color: (startDate || endDate) ? "#222" : "#717171", fontWeight: 400, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {calFmtLabelLocal(startDate, endDate)}
            </div>
          </div>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg,rgb(252,202,65) 0%,rgb(235,186,71) 100%)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 12px rgba(235,186,71,0.5)" }}>
            <SearchIconSvg size={18} color="white" />
          </div>
        </button>
      </div>
    );
  }

  // ── Expanded bar ───────────────────────────────────────────────────────────
  return (
    <div style={{ width: "100%", maxWidth: 720, margin: "0 auto" }}>
      <style>
        {`
          .hNoFocus:focus,.hNoFocus:focus-visible,.hNoFocus:active{outline:none!important;box-shadow:none!important;}
          @keyframes hFadeIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
          @keyframes hSpin{to{transform:rotate(360deg)}}
        `}
      </style>

      {renderIndustryOptions()}

      {/* Search bar row */}
      <div
        style={{
          marginTop: 10, background: "white",
          border: "1px solid #DDDDDD", borderRadius: 40,
          boxShadow: "0 1px 2px rgba(0,0,0,0.08),0 4px 12px rgba(0,0,0,0.05)",
          display: "flex", alignItems: "center",
          animation: "hFadeIn .18s ease",
        }}
      >
        {/* Supplier */}
        <div style={{ flex: 1.4, padding: "14px 24px" }}>
          <div style={fieldLabelStyle}>Supplier</div>
          <input
            className="hNoFocus"
            ref={inputRef}
            autoFocus
            style={{ width: "100%", border: "none", outline: "none", fontSize: 14, color: "#222", background: "transparent", padding: 0 }}
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") onClear(e); }}
          />
        </div>

        <Divider />

        {/* ZIP */}
        <div style={{ flex: 0.7, padding: "14px 24px" }}>
          <div style={fieldLabelStyle}>ZIP Code</div>
          <input
            className="hNoFocus"
            type="text"
            inputMode="numeric"
            maxLength={5}
            style={{ width: "100%", border: "none", outline: "none", fontSize: 14, color: "#222", background: "transparent", padding: 0 }}
            placeholder="e.g. 10001"
            value={zipCode}
            onChange={(e) => setZipCode((e.target.value || "").replace(/\D/g, "").slice(0, 5))}
            onKeyDown={(e) => { if (e.key === "Escape") onClear(e); }}
          />
        </div>

        <Divider />

        {/* Radius */}
        <div ref={radiusRef} style={{ flex: 0.75, padding: "14px 24px", position: "relative" }}>
          <div style={fieldLabelStyle}>
            Radius (mi) <span style={{ color: "#EF4444" }}>*</span>
          </div>
          <button
            className="hNoFocus"
            onClick={() => setRadiusOpen((p) => !p)}
            style={{ display: "flex", alignItems: "center", gap: 5, border: "none", background: "none", padding: 0, cursor: "pointer", width: "100%", textAlign: "left" }}
          >
            <span style={{ fontSize: 14, color: distanceMiles ? "#222" : "#717171", fontWeight: 400, flex: 1 }}>
              {distanceMiles ? distanceMiles + " mi" : "Select radius"}
            </span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round">
              <polyline points={radiusOpen ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} />
            </svg>
          </button>

          {radiusOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, zIndex: 9999, background: "white", border: "1px solid #E2E8F0", borderRadius: 16, padding: "10px", boxShadow: "0 12px 36px rgba(15,23,42,0.16)", minWidth: 210 }}
            >
              <div style={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", letterSpacing: 0.6, marginBottom: 6, paddingLeft: 4, textTransform: "uppercase" }}>Select radius</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {RADIUS_OPTIONS_LOCAL.map((item) => {
                  const active = String(item.r) === String(distanceMiles);
                  return (
                    <button
                      key={item.r}
                      className="hNoFocus"
                      onClick={() => { setDistanceMiles(String(item.r)); setRadiusOpen(false); }}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", border: "1.5px solid " + (active ? "#93C5FD" : "transparent"), borderRadius: 10, background: active ? "linear-gradient(135deg,#EFF6FF,#F8FAFF)" : "#F8FAFC", cursor: "pointer", transition: "all 0.15s", textAlign: "left", width: "100%" }}
                    >
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: active ? "linear-gradient(135deg,#2563EB,#3B82F6)" : "#E2E8F0", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: active ? "0 4px 10px rgba(37,99,235,0.3)" : "none", transition: "all 0.15s" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={active ? "white" : "#64748B"} strokeWidth="2.5" strokeLinecap="round">
                          <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" />
                        </svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: active ? 800 : 600, color: active ? "#1D4ED8" : "#0F172A", lineHeight: 1.2 }}>{item.r} miles</div>
                        <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 1 }}>{item.sub}</div>
                      </div>
                      {active && (
                        <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Divider />

        {/* Date range */}
        <div style={{ flex: 1.1, padding: "14px 20px", position: "relative" }}>
          <div style={fieldLabelStyle}>Date Range</div>
          <button
            className="hNoFocus"
            onClick={() => setDatePickerOpen((p) => !p)}
            style={{ display: "flex", alignItems: "center", gap: 6, border: "none", background: "none", padding: 0, cursor: "pointer", fontSize: 13, color: (startDate || endDate) ? "#222" : "#717171", width: "100%", textAlign: "left" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={startDate || endDate ? "#222" : "#94A3B8"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {calFmtLabelLocal(startDate, endDate)}
            </span>
          </button>
          {datePickerOpen && renderDatePicker()}
        </div>

        {/* Actions */}
        <div style={{ padding: "8px 10px 8px 0", display: "flex", alignItems: "center", gap: 8 }}>
          {isLoading && (
            <div style={{ width: 18, height: 18, border: "2px solid #f0efeb", borderTop: "2px solid #FF385C", borderRadius: "50%", animation: "hSpin .7s linear infinite" }} />
          )}
          {hasFilters && !isLoading && (
            <button
              className="hNoFocus"
              onClick={onClear}
              style={{ width: 28, height: 28, borderRadius: "50%", border: "none", background: "#EBEBEB", cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", color: "#555", fontWeight: 700 }}
            >
              ✕
            </button>
          )}
          <button
            className="hNoFocus"
            onClick={onSearch}
            disabled={!canRunVendorSearch()}
            style={{
              height: 48, paddingInline: 20,
              background: "linear-gradient(135deg,rgb(252,202,65) 0%,rgb(235,186,71) 100%)",
              border: "none", borderRadius: 40,
              cursor: canRunVendorSearch() ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", gap: 8,
              opacity: canRunVendorSearch() ? 1 : 0.5,
              boxShadow: "0 4px 12px rgba(235,186,71,0.45)",
            }}
          >
            <SearchIconSvg size={16} color="white" />
            <span style={{ fontSize: 14, fontWeight: 700, color: "white" }}>Search</span>
          </button>
        </div>
      </div>

      <div style={{ marginTop: 8, paddingLeft: 12, fontSize: 12, color: "#64748B", fontWeight: 600 }}>
        Select radius and enter 5-digit ZIP to search
      </div>
    </div>
  );
}

// ─── Shared style tokens ──────────────────────────────────────────────────────

const fieldLabelStyle = {
  fontSize: 11,
  fontWeight: 800,
  color: "#222",
  letterSpacing: 0.3,
  marginBottom: 4,
};

const navBtnStyle = {
  width: 28, height: 28,
  border: "1px solid #E2E8F0",
  borderRadius: 8,
  background: "white",
  cursor: "pointer",
  fontSize: 14,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#475569",
  fontWeight: 700,
};

function Divider() {
  return <div style={{ width: 1, height: 32, background: "#DDDDDD", flexShrink: 0 }} />;
}
