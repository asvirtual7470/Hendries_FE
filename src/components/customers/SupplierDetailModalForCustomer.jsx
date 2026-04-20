import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import {
  Building2, MapPin, Shield, Award, Package, Warehouse,
  X, CheckCircle, Globe, Phone, Mail, Thermometer,
  Truck, Users, AlertCircle,
} from "lucide-react";
import { colors } from "../../constants";

// ─── helpers ──────────────────────────────────────────────────────────────────

const toTitle = (v) => {
  if (!v) return "";
  return String(v).replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
};

const imgSrc = (path) => {
  if (!path) return null;
  if (typeof path === "string" && (path.startsWith("http") || path.startsWith("blob:"))) return path;
  if (typeof path === "string") {
    const base = (axios.defaults.baseURL || "").replace(/\/api\/?$/, "").replace(/\/$/, "");
    return base + path;
  }
  return null;
};

const getInitials = (name) => {
  if (!name) return "S";
  const w = name.trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "S";
  if (w[0].length >= 2) return w[0].slice(0, 2).toUpperCase();
  return w.slice(0, 2).map((x) => x[0]).join("").toUpperCase();
};

const CERT_ENUM_MAP = {
  FDA_REGISTERED: "FDA Registered", USDA_APPROVED: "USDA Approved",
  HACCP_CERTIFIED: "HACCP Certified", ISO_9001: "ISO 9001",
  SQF_CERTIFIED: "SQF Certified", ORGANIC_CERTIFIED: "Organic Certified",
  KOSHER_CERTIFIED: "Kosher Certified", AIB_CERTIFIED: "AIB Certified",
};
const certLabel = (v) => CERT_ENUM_MAP[String(v || "").toUpperCase()] || toTitle(v);

const TEMP_ENUM_MAP = {
  BLAST_FREEZER: "Blast Freezer", FREEZER: "Freezer",
  COOLER: "Cooler", AMBIENT: "Ambient",
};
const tempLabel = (v) => TEMP_ENUM_MAP[String(v || "").toUpperCase()] || toTitle(v);

const TEMP_COLORS = {
  "Blast Freezer": { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" },
  Freezer:         { bg: "#DBEAFE", text: "#1E40AF", border: "#93C5FD" },
  Cooler:          { bg: "#ECFDF5", text: "#059669", border: "#A7F3D0" },
  Ambient:         { bg: "#FFFBEB", text: "#D97706", border: "#FDE68A" },
};
const tempColor = (label) => TEMP_COLORS[label] || { bg: "#F1F5F9", text: "#475569", border: "#E2E8F0" };

const ADDR_TYPE_LABEL = {
  HEAD_QUARTER: "Head Quarter", SITE: "Site", BRANCH: "Branch",
  WAREHOUSE: "Warehouse", DISTRIBUTION: "Distribution",
};

// ─── CSS injection ─────────────────────────────────────────────────────────────

const injectStyles = () => {
  if (document.getElementById("sdm-styles")) return;
  const s = document.createElement("style");
  s.id = "sdm-styles";
  s.textContent = `
    @keyframes sdm-in  { from{opacity:0;transform:scale(0.97) translateY(18px)} to{opacity:1;transform:scale(1) translateY(0)} }
    @keyframes sdm-up  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes sdm-spin{ to{transform:rotate(360deg)} }
    .sdm-scroll::-webkit-scrollbar{width:5px}
    .sdm-scroll::-webkit-scrollbar-track{background:transparent}
    .sdm-scroll::-webkit-scrollbar-thumb{background:rgba(0,0,0,0.12);border-radius:10px}
    .sdm-close:hover{background:rgba(255,255,255,0.22)!important}
    .sdm-tab:hover{color:rgba(255,255,255,0.88)!important}
    @keyframes sdm-card-in { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    .sdm-pcard{transition:box-shadow .2s ease, transform .2s ease}
    .sdm-pcard:hover{transform:translateY(-4px);box-shadow:0 16px 36px rgba(17,71,134,0.13)!important}
    .sdm-res:not(:disabled):hover{filter:brightness(1.07);transform:translateY(-1px);box-shadow:0 6px 20px rgba(252,202,65,0.48)!important}
  `;
  document.head.appendChild(s);
};

// ─── tiny sub-components ──────────────────────────────────────────────────────

function Tag({ label, bg, text, border, icon }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "4px 11px", borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: bg || "#EFF6FF", color: text || "#1D4ED8",
      border: `1px solid ${border || "#BFDBFE"}`, whiteSpace: "nowrap",
    }}>
      {icon}{label}
    </span>
  );
}

function SectionCard({ icon, title, children }) {
  return (
    <div style={{
      background: "white", borderRadius: 14, overflow: "hidden",
      border: "1.5px solid #E5E7EB", boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
      marginBottom: 14,
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "11px 16px",
        background: "linear-gradient(135deg,#eef4fb 0%,#e8f0fa 100%)",
        borderBottom: "1.5px solid #E5E7EB",
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
          background: `${colors.polynesianBlue}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: colors.polynesianBlue,
        }}>{icon}</div>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: colors.oxfordBlue, margin: 0 }}>{title}</h4>
      </div>
      <div style={{ padding: "14px 16px" }}>{children}</div>
    </div>
  );
}

function InfoRow({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
      <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 500, flexShrink: 0, minWidth: 120 }}>{label}</span>
      <span style={{ fontSize: 12, color: "#1E293B", fontWeight: 600, textAlign: "right" }}>{String(value)}</span>
    </div>
  );
}

// Gradient palettes per index for visual variety
const CARD_GRADIENTS = [
  ["#EFF6FF", "#DBEAFE", "#1D4ED8"],
  ["#ECFDF5", "#D1FAE5", "#059669"],
  ["#FFF7ED", "#FED7AA", "#C2410C"],
  ["#F5F3FF", "#EDE9FE", "#7C3AED"],
  ["#FFF1F2", "#FFE4E6", "#BE123C"],
  ["#F0FDF4", "#DCFCE7", "#16A34A"],
];

function ProductCard({ product, onReserve, index }) {
  const price  = product.price_per_unit ?? product.pricePerUnit ?? product.price ?? null;
  const hasImg = !!product.imageUrl;
  const [bg1, bg2, accent] = CARD_GRADIENTS[index % CARD_GRADIENTS.length];

  return (
    <div className="sdm-pcard" style={{
      background: "white", borderRadius: 18, overflow: "hidden",
      border: "1.5px solid #E5E7EB",
      boxShadow: "0 4px 16px rgba(15,23,42,0.07)",
      display: "flex", flexDirection: "column",
      animation: `sdm-card-in 0.3s ease both`,
      animationDelay: `${index * 50}ms`,
    }}>
      {/* ── image / icon banner ── */}
      <div style={{
        height: 110, position: "relative", overflow: "hidden", flexShrink: 0,
        background: hasImg ? "#F8FAFC" : `linear-gradient(135deg, ${bg1} 0%, ${bg2} 100%)`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {hasImg ? (
          <img
            src={product.imageUrl} alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        ) : (
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: "rgba(255,255,255,0.65)", backdropFilter: "blur(4px)",
            border: `1.5px solid ${accent}30`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Package size={24} color={accent} />
          </div>
        )}

        {/* category badge */}
        {product.category && (
          <span style={{
            position: "absolute", top: 10, left: 10,
            fontSize: 10, fontWeight: 700,
            background: accent, color: "white",
            padding: "3px 9px", borderRadius: 20,
            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
          }}>{product.category}</span>
        )}

        {/* availability badge */}
        {product.maxAvailability != null && product.maxAvailability !== "N/A" && (
          <span style={{
            position: "absolute", top: 10, right: 10,
            fontSize: 10, fontWeight: 700,
            background: "rgba(255,255,255,0.92)", color: "#374151",
            padding: "3px 9px", borderRadius: 20,
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          }}>Avail: {product.maxAvailability}</span>
        )}
      </div>

      {/* ── content ── */}
      <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* name */}
        <div style={{
          fontSize: 14, fontWeight: 800, color: colors.oxfordBlue,
          lineHeight: 1.25, marginBottom: 4,
        }}>{product.name || "Product"}</div>

        {/* headline / description */}
        {product.headline && (
          <div style={{
            fontSize: 12, color: "#64748B", lineHeight: 1.5,
            marginBottom: 10, flex: 1,
            display: "-webkit-box", WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>{product.headline}</div>
        )}

        {/* accepted products */}
        {product.acceptedProducts?.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{
              fontSize: 10, fontWeight: 700, color: "#94A3B8",
              textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 7,
            }}>Accepted Products</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {product.acceptedProducts.slice(0, 5).map((ap, i) => {
                const TAG_COLORS = [
                  { bg: "#EFF6FF", border: "#BFDBFE", text: "#1D4ED8" },
                  { bg: "#F0FDF4", border: "#BBF7D0", text: "#15803D" },
                  { bg: "#FFF7ED", border: "#FED7AA", text: "#C2410C" },
                  { bg: "#F5F3FF", border: "#DDD6FE", text: "#6D28D9" },
                  { bg: "#FFF1F2", border: "#FECDD3", text: "#BE123C" },
                ];
                const c = TAG_COLORS[i % TAG_COLORS.length];
                return (
                  <span key={i} style={{
                    fontSize: 11, fontWeight: 600,
                    padding: "5px 11px", borderRadius: 20,
                    background: c.bg, color: c.text,
                    border: `1px solid ${c.border}`,
                    display: "inline-flex", alignItems: "center", gap: 5,
                    letterSpacing: "0.01em",
                  }}>
                    <span style={{
                      width: 5, height: 5, borderRadius: "50%",
                      background: c.text, opacity: 0.5, flexShrink: 0,
                    }} />
                    {ap}
                  </span>
                );
              })}
              {product.acceptedProducts.length > 5 && (
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  padding: "5px 11px", borderRadius: 20,
                  background: "#F8FAFC", color: "#64748B",
                  border: "1px solid #E2E8F0",
                }}>+{product.acceptedProducts.length - 5} more</span>
              )}
            </div>
          </div>
        )}

        {/* price + reserve */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: "auto" }}>
          {price != null ? (
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: colors.polynesianBlue, lineHeight: 1 }}>
                ${Number(price).toLocaleString()}
              </div>
              {product.unit && (
                <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 500, marginTop: 1 }}>per {product.unit}</div>
              )}
            </div>
          ) : <div />}

          <button
            className="sdm-res"
            onClick={() => onReserve && onReserve(product)}
            style={{
              padding: "10px 20px",
              background: `linear-gradient(135deg,${colors.sunglow} 0%,${colors.xanthous} 100%)`,
              border: "none", borderRadius: 10, fontSize: 14, fontWeight: 800,
              color: colors.oxfordBlue, cursor: "pointer",
              boxShadow: "0 4px 12px rgba(252,202,65,0.35)",
              transition: "filter .2s, transform .15s, box-shadow .2s",
              whiteSpace: "nowrap",
            }}
          >Reserve</button>
        </div>
      </div>

      {/* ── colored bottom accent bar ── */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${accent}, ${accent}60)` }} />
    </div>
  );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────────

export default function SupplierDetailModal({ supplierId, supplierBasic, onClose, onReserveProduct, initialTab }) {
  const [profile, setProfile]         = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState("");
  const [activeTab, setActiveTab]     = useState("overview");
  const scrollBodyRef = useRef(null);
  const productsRef   = useRef(null);

  // products tab state
  const [apiProducts, setApiProducts]         = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError]     = useState("");
  const [productPage, setProductPage]         = useState(1);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productTotalCount, setProductTotalCount] = useState(0);

  useEffect(() => { injectStyles(); }, []);

  // scroll to products section if opened with initialTab="products"
  useEffect(() => {
    if (initialTab === "products" && !loading && productsRef.current) {
      setActiveTab("products");
      productsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [initialTab, loading]);

  // Escape to close
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  // lock body scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  // fetch supplier profile
  useEffect(() => {
    if (!supplierId) return;
    setLoading(true); setError("");
    axios.get(`fetch/supplier/profile/${supplierId}`)
      .then((res) => {
        const outer = res.data?.data ?? res.data;
        setProfile(outer);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load supplier details.");
      })
      .finally(() => setLoading(false));
  }, [supplierId]);

  // fetch products (eager — not gated on tab so switching never re-fetches)
  useEffect(() => {
    if (!supplierId) return;
    setProductsLoading(true); setProductsError("");
    axios.get(`supplier/${supplierId}/products`, { params: { page: productPage, perPage: 10 } })
      .then((res) => {
        const data = res.data?.data ?? res.data;
        const list = Array.isArray(data?.list) ? data.list
          : Array.isArray(data) ? data : [];
        const total   = Number(data?.count ?? data?.totalCount ?? data?.total ?? list.length);
        const perPage = Number(data?.perPage ?? data?.per_page ?? 10);
        const pages   = Number(data?.totalPage ?? data?.totalPages ?? Math.ceil(total / perPage) ?? 1);
        setApiProducts(list.map((p, i) => ({
          id:               p.id || p._id || i,
          name:             toTitle(p.product_name || p.name || p.product_type || "Product"),
          headline:         p.product_headline || p.headline || "",
          category:         toTitle(p.category || p.product_type || ""),
          description:      p.description || "",
          acceptedProducts: Array.isArray(p.accepted_products)
            ? p.accepted_products.map((ap) => (typeof ap === "string" ? ap : ap?.name || "")).filter(Boolean)
            : [],
          maxAvailability:  p.max_availability ?? p.maxAvailability ?? null,
          imageUrl:         imgSrc(p.product_image || p.product_url || p.image || p.image_url || p.product_image_url) || "",
          price_per_unit:   p.price_per_unit ?? p.pricePerUnit ?? p.price ?? null,
          unit:             toTitle(p.unit_type || p.unitType || p.unit || ""),
        })));
        setProductTotalCount(total);
        setProductTotalPages(Math.max(1, pages));
      })
      .catch((err) => {
        setProductsError(err.response?.data?.message || "Failed to load products.");
      })
      .finally(() => setProductsLoading(false));
  }, [supplierId, productPage]);

  // ── extract fields from actual API shape ──────────────────────────────────────
  // handles both nested { id, email, supplier: { ... } } and flat { id, email, company_name, ... }
  const user = profile || {};
  const sup  = profile?.supplier ?? profile ?? {};

  const companyName   = toTitle(sup.company_name || supplierBasic?.name || "Supplier");
  const businessType  = toTitle((sup.business_type || supplierBasic?.businessType || "").replace(/_/g, " "));
  const title         = sup.title || "";
  const logoSrc       = imgSrc(sup.company_logo || sup.logo_url);

  // contact
  const email        = user.email || "";
  const mobilePhone  = sup.mobile_phone || "";
  const officePhone  = sup.office_phone || "";
  const website      = sup.website || "";

  // location (from first address)
  const addresses = Array.isArray(sup.addresses) ? sup.addresses : [];
  const primaryAddr   = addresses[0] || {};
  const locationStr   = [primaryAddr.city, primaryAddr.state].filter(Boolean).join(", ") || supplierBasic?.location || "";

  // industry from supplierBasic (not in profile endpoint)
  const industry = supplierBasic?.industry || "";

  // facility details
  const sqFt            = sup.facility_square_feet;
  const cubicFt         = sup.facility_cubic_feet;
  const estPallets      = sup.estimated_pallets;
  const stackable       = sup.store_stack_able_pallets;
  const loadingBay      = sup.loading_bay;
  const chainFacility   = sup.chain_facility;
  const storeNumber     = sup.store_number;
  const facilityMeasure = sup.facility_measurement;
  const serviceRadius   = sup.service_radius;
  const containerType   = sup.container_type;
  const compliance      = sup.compliance;

  // arrays
  const certList     = (Array.isArray(sup.certifications)    ? sup.certifications    : []).map((c) => certLabel(c));
  const tempZoneList = (Array.isArray(sup.temperature_zone)  ? sup.temperature_zone  : []).map((t) => tempLabel(t));
  const serviceList  = Array.isArray(sup.services_offered)   ? sup.services_offered  : [];
  const securityList = Array.isArray(sup.facility_security)  ? sup.facility_security : [];
  const shippingList = Array.isArray(sup.shipping_services)  ? sup.shipping_services : [];
  const clientList   = Array.isArray(sup.business_served)    ? sup.business_served   : [];

  // descriptions
  const bizDescription    = sup.business_description || "";
  const additionalInfo    = sup.additional_information || "";

  // transport / safety / container from profile
  const transportServices  = sup.transport_services  || "";
  const safetyAndTracking  = sup.safety_and_tracking || "";
  const containerServices  = sup.container_services  || "";
  const facilityBusiness   = Array.isArray(sup.facility_business) ? sup.facility_business : [];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "products", label: productTotalCount > 0 ? `Products (${productTotalCount})` : "Products" },
  ];

  const scrollToProducts = () => {
    if (productsRef.current) {
      productsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToTop = () => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // ── render ────────────────────────────────────────────────────────────────────

  return createPortal(
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,10,30,0.65)", backdropFilter: "blur(5px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "16px",
      }}
    >
      <div style={{
        width: "100%", maxWidth: 1600, maxHeight: "calc(100vh - 32px)",
        background: "#F8FAFC", borderRadius: 20,
        boxShadow: "0 32px 80px rgba(0,10,40,0.32), 0 0 0 1px rgba(0,0,0,0.04)",
        display: "flex", flexDirection: "column",
        animation: "sdm-in 0.3s cubic-bezier(0.22,1,0.36,1)",
        overflow: "hidden",
      }}>

        {/* ══ HERO HEADER ══════════════════════════════════════════════ */}
        <div style={{
          background: `linear-gradient(135deg,${colors.oxfordBlue} 0%,${colors.polynesianBlue} 55%,#1a6bb5 100%)`,
          padding: "28px 32px 0", position: "relative", overflow: "hidden", flexShrink: 0,
        }}>
          {/* decorative blobs */}
          <div style={{ position: "absolute", top: -50, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -25, left: 16, width: 140, height: 140, borderRadius: "50%", background: "rgba(20,184,166,0.1)", pointerEvents: "none" }} />

          {/* close */}
          <button
            className="sdm-close"
            onClick={onClose}
            style={{
              position: "absolute", top: 14, right: 14,
              width: 34, height: 34, borderRadius: "50%",
              background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "white", transition: "background .15s",
            }}
          ><X size={15} /></button>

          {/* identity row */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: 18, marginBottom: 18, position: "relative" }}>
            {/* logo / avatar */}
            <div style={{
              width: 70, height: 70, borderRadius: 18, flexShrink: 0,
              background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden", fontSize: 21, fontWeight: 800, color: colors.sunglow,
            }}>
              {logoSrc
                ? <img src={logoSrc} alt={companyName} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                : getInitials(companyName)}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ fontSize: 21, fontWeight: 800, color: "white", margin: "0 0 5px", letterSpacing: "-0.3px", lineHeight: 1.2 }}>
                {companyName}
              </h1>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 7 }}>
                {businessType && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>{businessType}</span>}
                {industry && (
                  <>
                    <span style={{ color: "rgba(255,255,255,0.3)" }}>·</span>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>{industry}</span>
                  </>
                )}
                {locationStr && (
                  <>
                    <span style={{ color: "rgba(255,255,255,0.3)" }}>·</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "rgba(255,255,255,0.75)" }}>
                      <MapPin size={11} />{locationStr}
                    </span>
                  </>
                )}
              </div>
              {title && (
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", marginTop: 4, fontStyle: "italic" }}>
                  Contact: {title}
                </div>
              )}
            </div>
          </div>

          {/* tab bar */}
          <div style={{ display: "flex" }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                className="sdm-tab"
                onClick={() => {
                  if (t.id === "products") {
                    setActiveTab("products");
                    scrollToProducts();
                  } else {
                    setActiveTab("overview");
                    scrollToTop();
                  }
                }}
                style={{
                  padding: "11px 22px", border: "none", background: "none",
                  fontSize: 13, fontWeight: 700, cursor: "pointer",
                  color: activeTab === t.id ? "white" : "rgba(255,255,255,0.65)",
                  borderBottom: activeTab === t.id ? `2.5px solid ${colors.sunglow}` : "2.5px solid transparent",
                  transition: "all .15s",
                }}
              >{t.label}</button>
            ))}
          </div>
        </div>

        {/* ══ BODY ═════════════════════════════════════════════════════ */}
        <div ref={scrollBodyRef} className="sdm-scroll" style={{ flex: 1, overflowY: "auto", padding: "22px 28px 32px" }}>

          {/* loading */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 0", gap: 14 }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={colors.polynesianBlue} strokeWidth="2.5" strokeLinecap="round" style={{ animation: "sdm-spin 0.9s linear infinite" }}>
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              <p style={{ color: "#94A3B8", fontSize: 13, margin: 0 }}>Loading supplier details…</p>
            </div>
          )}

          {/* error */}
          {!loading && error && (
            <div style={{ textAlign: "center", padding: "52px 0" }}>
              <AlertCircle size={40} color="#FCA5A5" style={{ margin: "0 auto 12px", display: "block" }} />
              <p style={{ color: "#EF4444", fontWeight: 600, margin: "0 0 6px", fontSize: 14 }}>{error}</p>
              <p style={{ color: "#94A3B8", fontSize: 12, margin: 0 }}>Please try again later.</p>
            </div>
          )}

          {/* ── OVERVIEW TAB ───────────────────────────────────────────── */}
          {!loading && !error && (
            <div style={{ animation: "sdm-up 0.22s ease" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>

                {/* ── LEFT COLUMN ── */}
                <div>
                  {/* About */}
                  {(bizDescription || additionalInfo) && (
                    <SectionCard icon={<Building2 size={14} />} title="About">
                      {bizDescription && <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.65, margin: "0 0 8px" }}>{bizDescription}</p>}
                      {additionalInfo && <p style={{ fontSize: 12, color: "#64748B", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{additionalInfo}</p>}
                    </SectionCard>
                  )}

                  {/* Contact Information */}
                  {(email || mobilePhone || officePhone || website || addresses.length > 0) && (
                    <SectionCard icon={<Mail size={14} />} title="Contact Information">
                      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                        {email && (
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <Mail size={13} color={colors.polynesianBlue} />
                            </div>
                            <div>
                              <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 500 }}>Email</div>
                              <div style={{ fontSize: 13, color: "#1E293B", fontWeight: 600 }}>{email}</div>
                            </div>
                          </div>
                        )}
                        {mobilePhone && (
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#ECFDF5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <Phone size={13} color="#059669" />
                            </div>
                            <div>
                              <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 500 }}>Mobile Phone</div>
                              <div style={{ fontSize: 13, color: "#1E293B", fontWeight: 600 }}>{mobilePhone}</div>
                            </div>
                          </div>
                        )}
                        {officePhone && (
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#FFF7ED", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <Phone size={13} color="#D97706" />
                            </div>
                            <div>
                              <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 500 }}>Office Phone</div>
                              <div style={{ fontSize: 13, color: "#1E293B", fontWeight: 600 }}>{officePhone}</div>
                            </div>
                          </div>
                        )}
                        {website && (
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#F5F3FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <Globe size={13} color="#7C3AED" />
                            </div>
                            <div>
                              <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 500 }}>Website</div>
                              <a href={website} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: colors.polynesianBlue, fontWeight: 600, textDecoration: "none" }}>{website}</a>
                            </div>
                          </div>
                        )}
                        {/* ── Address cards in a row ── */}
                        {addresses.length > 0 && (
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 30, marginTop: 4 }}>
                            {addresses.map((addr, i) => {
                              const typeLabel = ADDR_TYPE_LABEL[addr.address_type] || toTitle(addr.address_type || "Location");
                              const line1 = [addr.street_address, addr.suite ? `Suite ${addr.suite}` : null].filter(Boolean).join(", ");
                              const line2 = [addr.city, addr.state, addr.zip_code].filter(Boolean).join(", ");
                              const country = addr.country || "";
                              return (
                                <div key={addr.id || i} style={{
                                  background: "#F8FAFC", border: "1.5px solid #E5E7EB",
                                  borderRadius: 12, padding: "12px 14px",
                                  display: "flex", gap: 10, alignItems: "flex-start",
                                }}>
                                  <div style={{
                                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                                    background: `${colors.polynesianBlue}12`,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                  }}>
                                    <MapPin size={14} color={colors.polynesianBlue} />
                                  </div>
                                  <div>
                                    <div style={{ marginBottom: 3 }}>
                                      <span style={{
                                        fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 20,
                                        background: addr.address_type === "HEAD_QUARTER" ? colors.polynesianBlue : "#475569",
                                        color: "white",
                                      }}>{typeLabel}</span>
                                    </div>
                                    {line1 && <div style={{ fontSize: 12, color: "#1E293B", fontWeight: 600, lineHeight: 1.4 }}>{line1}</div>}
                                    {line2 && <div style={{ fontSize: 12, color: "#64748B", lineHeight: 1.4 }}>{line2}</div>}
                                    {country && <div style={{ fontSize: 11, color: "#94A3B8", lineHeight: 1.4 }}>{country}</div>}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Business Served + Shipping Services + Facility Security combined */}
                  {(clientList.length > 0 || shippingList.length > 0 || securityList.length > 0) && (
                    <div style={{
                      background: "white", borderRadius: 14, overflow: "hidden",
                      border: "1.5px solid #E5E7EB", boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
                      marginBottom: 14, padding: "14px 16px",
                      display: "flex", flexDirection: "column", gap: 20,
                    }}>
                      {clientList.length > 0 && (
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                            <div style={{ width: 3, height: 16, borderRadius: 2, background: "#F97316", flexShrink: 0 }} />
                            <span style={{ fontSize: 11, fontWeight: 700, color: colors.polynesianBlue, letterSpacing: 1, textTransform: "uppercase" }}>Typical Businesses Served</span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                            {clientList.map((c, i) => <Tag key={i} label={c} bg="#FFF7ED" text="#C2410C" border="#FED7AA" icon={<span style={{ width: 7, height: 7, borderRadius: "50%", background: "#C2410C", display: "inline-block", flexShrink: 0 }} />} />)}
                          </div>
                        </div>
                      )}
                      {shippingList.length > 0 && (
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                            <div style={{ width: 3, height: 16, borderRadius: 2, background: "#3B82F6", flexShrink: 0 }} />
                            <span style={{ fontSize: 11, fontWeight: 700, color: colors.polynesianBlue, letterSpacing: 1, textTransform: "uppercase" }}>Shipping Services</span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                            {shippingList.map((s, i) => <Tag key={i} label={s} bg="#EFF6FF" text="#1D4ED8" border="#BFDBFE" icon={<span style={{ width: 7, height: 7, borderRadius: "50%", background: "#1D4ED8", display: "inline-block", flexShrink: 0 }} />} />)}
                          </div>
                        </div>
                      )}
                      {securityList.length > 0 && (
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                            <div style={{ width: 3, height: 16, borderRadius: 2, background: "#3B82F6", flexShrink: 0 }} />
                            <span style={{ fontSize: 11, fontWeight: 700, color: colors.polynesianBlue, letterSpacing: 1, textTransform: "uppercase" }}>Facility Security</span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                            {securityList.map((f, i) => <Tag key={i} label={f} bg="#ECFDF5" text="#059669" border="#A7F3D0" icon={<span style={{ width: 7, height: 7, borderRadius: "50%", background: "#059669", display: "inline-block", flexShrink: 0 }} />} />)}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {/* ── RIGHT COLUMN ── */}
                <div>
                  {/* Facility Details */}
                  {(sqFt != null || cubicFt != null || estPallets != null || loadingBay || chainFacility || storeNumber || facilityMeasure || serviceRadius) && (
                    <SectionCard icon={<Warehouse size={14} />} title="Facility Details">
                      {/* ── Stat cards row ── */}
                      {(estPallets != null || sqFt != null || cubicFt != null) && (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 14 }}>
                          {estPallets != null && (
                            <div style={{ background: "#EFF6FF", borderRadius: 10, padding: "12px 10px", textAlign: "center", border: "1px solid #BFDBFE" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginBottom: 4 }}>
                                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#3B82F6", display: "inline-block", flexShrink: 0 }} />
                                <span style={{ fontSize: 10, fontWeight: 700, color: "#3B82F6", letterSpacing: 0.8, textTransform: "uppercase" }}>Pallets</span>
                              </div>
                              <div style={{ fontSize: 22, fontWeight: 800, color: "#1D4ED8" }}>{Number(estPallets).toLocaleString()}</div>
                            </div>
                          )}
                          {sqFt != null && (
                            <div style={{ background: "#F5F3FF", borderRadius: 10, padding: "12px 10px", textAlign: "center", border: "1px solid #DDD6FE" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginBottom: 4 }}>
                                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#7C3AED", display: "inline-block", flexShrink: 0 }} />
                                <span style={{ fontSize: 10, fontWeight: 700, color: "#7C3AED", letterSpacing: 0.8, textTransform: "uppercase" }}>Square Feet</span>
                              </div>
                              <div style={{ fontSize: 22, fontWeight: 800, color: "#6D28D9" }}>{Number(sqFt).toLocaleString()}</div>
                            </div>
                          )}
                          {cubicFt != null && (
                            <div style={{ background: "#ECFDF5", borderRadius: 10, padding: "12px 10px", textAlign: "center", border: "1px solid #A7F3D0" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginBottom: 4 }}>
                                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#059669", display: "inline-block", flexShrink: 0 }} />
                                <span style={{ fontSize: 10, fontWeight: 700, color: "#059669", letterSpacing: 0.8, textTransform: "uppercase" }}>Cubic Feet</span>
                              </div>
                              <div style={{ fontSize: 22, fontWeight: 800, color: "#047857" }}>{Number(cubicFt).toLocaleString()}</div>
                            </div>
                          )}
                        </div>
                      )}
                      {/* ── Yes/No + Store ID badge rows ── */}
                      {(loadingBay || chainFacility || stackable != null || storeNumber) && (() => {
                        const yesNo = (val) => {
                          const isYes = val === true || String(val).toLowerCase() === "yes";
                          return (
                            <span style={{
                              fontSize: 12, fontWeight: 700, padding: "3px 12px", borderRadius: 20,
                              background: isYes ? "#DCFCE7" : "#FEE2E2",
                              color: isYes ? "#16A34A" : "#DC2626",
                              border: `1px solid ${isYes ? "#A7F3D0" : "#FECACA"}`,
                            }}>{isYes ? "Yes" : "No"}</span>
                          );
                        };
                        const rows = [
                          loadingBay != null   && { label: "Loading Bay",      badge: yesNo(loadingBay) },
                          chainFacility != null && { label: "Chain Facility",   badge: yesNo(chainFacility) },
                          stackable != null    && { label: "Stackable Pallets", badge: yesNo(stackable) },
                          storeNumber          && { label: "Store ID",          badge: <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 12px", borderRadius: 20, background: "#F1F5F9", color: "#475569", border: "1px solid #E2E8F0" }}>{storeNumber}</span> },
                        ].filter(Boolean);
                        return (
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                            {rows.map(({ label, badge }, i) => (
                              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#F8FAFC", borderRadius: 10, border: "1px solid #E5E7EB" }}>
                                <span style={{ fontSize: 13, color: "#475569", fontWeight: 500 }}>{label}</span>
                                {badge}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                      {/* ── Other rows ── */}
                      {facilityMeasure && <InfoRow label="Facility Measurement" value={toTitle(facilityMeasure)} />}
                      {serviceRadius  && <InfoRow label="Service Radius"       value={`${serviceRadius} miles`} />}
                      {containerType  && <InfoRow label="Container Type"       value={toTitle(containerType)} />}
                      {compliance     && <InfoRow label="Compliance"           value={toTitle(compliance)} />}
                    </SectionCard>
                  )}

                  {/* Temperature Zones */}
                  {tempZoneList.length > 0 && (
                    <SectionCard icon={<Thermometer size={14} />} title="Temperature Zones">
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                        {tempZoneList.map((t, i) => {
                          const tc = tempColor(t);
                          return <Tag key={i} label={t} icon={<Thermometer size={11} />} bg={tc.bg} text={tc.text} border={tc.border} />;
                        })}
                      </div>
                    </SectionCard>
                  )}

                  {/* Services Offered + Certifications combined */}
                  {(serviceList.length > 0 || certList.length > 0) && (
                    <div style={{
                      background: "white", borderRadius: 14, overflow: "hidden",
                      border: "1.5px solid #E5E7EB", boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
                      marginBottom: 14,
                    }}>
                      {/* card header */}
                      <div style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "11px 16px",
                        background: "linear-gradient(135deg,#eef4fb 0%,#e8f0fa 100%)",
                        borderBottom: "1.5px solid #E5E7EB",
                      }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                          background: `${colors.polynesianBlue}15`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: colors.polynesianBlue,
                        }}><CheckCircle size={14} /></div>
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: colors.oxfordBlue, margin: 0 }}>Services & Certifications</h4>
                      </div>
                      {/* card body */}
                      <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 20 }}>
                        {serviceList.length > 0 && (
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                              <div style={{ width: 3, height: 16, borderRadius: 2, background: colors.polynesianBlue, flexShrink: 0 }} />
                              <span style={{ fontSize: 11, fontWeight: 700, color: colors.polynesianBlue, letterSpacing: 1, textTransform: "uppercase" }}>Services Offered</span>
                            </div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                              {serviceList.map((s, i) => <Tag key={i} label={s} bg="#F5F3FF" text="#7C3AED" border="#DDD6FE" icon={<span style={{ width: 7, height: 7, borderRadius: "50%", background: "#7C3AED", display: "inline-block", flexShrink: 0 }} />} />)}
                            </div>
                          </div>
                        )}
                        {certList.length > 0 && (
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                              <div style={{ width: 3, height: 16, borderRadius: 2, background: "#16A34A", flexShrink: 0 }} />
                              <span style={{ fontSize: 11, fontWeight: 700, color: colors.polynesianBlue, letterSpacing: 1, textTransform: "uppercase" }}>Certifications</span>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                              {certList.map((c, i) => (
                                <div key={i} style={{
                                  display: "flex", alignItems: "center", justifyContent: "space-between",
                                  padding: "10px 14px", borderRadius: 10,
                                  background: "#F0FDF4", border: "1.5px solid #86EFAC",
                                }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                      <Shield size={16} color="#16A34A" />
                                    </div>
                                    <span style={{ fontSize: 13, fontWeight: 600, color: "#166534" }}>{c}</span>
                                  </div>
                                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#16A34A", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    <CheckCircle size={13} color="white" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ── PRODUCTS SECTION (inline, below overview cards) ── */}
              <div ref={productsRef} style={{
                marginTop: 28,
                background: "white",
                borderRadius: 16,
                border: "1.5px solid #E5E7EB",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                overflow: "hidden",
              }}>
                {/* card header */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "16px 22px",
                  background: "linear-gradient(135deg,#eef4fb 0%,#e8f0fa 100%)",
                  borderBottom: "1.5px solid #E5E7EB",
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: `${colors.polynesianBlue}15`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: colors.polynesianBlue,
                  }}>
                    <Package size={18} />
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.oxfordBlue, margin: 0, letterSpacing: "-0.3px" }}>
                    Products {productTotalCount > 0 ? `(${productTotalCount})` : ""}
                  </h3>
                </div>

                {/* card body */}
                <div style={{ padding: "22px" }}>
                  {/* loading */}
                  {productsLoading && (
                    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "32px 0" }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={colors.polynesianBlue} strokeWidth="2.5" strokeLinecap="round" style={{ animation: "sdm-spin 0.9s linear infinite" }}>
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      <p style={{ color: "#94A3B8", fontSize: 13, margin: 0 }}>Loading products…</p>
                    </div>
                  )}

                  {/* error */}
                  {!productsLoading && productsError && (
                    <div style={{ textAlign: "center", padding: "32px 0" }}>
                      <AlertCircle size={32} color="#FCA5A5" style={{ margin: "0 auto 10px", display: "block" }} />
                      <p style={{ color: "#EF4444", fontWeight: 600, margin: 0, fontSize: 13 }}>{productsError}</p>
                    </div>
                  )}

                  {/* empty */}
                  {!productsLoading && !productsError && apiProducts.length === 0 && (
                    <div style={{ textAlign: "center", padding: "32px 0" }}>
                      <Package size={36} color="#CBD5E1" style={{ margin: "0 auto 10px", display: "block" }} />
                      <p style={{ color: "#94A3B8", fontWeight: 600, margin: 0 }}>No products listed yet</p>
                    </div>
                  )}

                  {/* grid */}
                  {!productsLoading && !productsError && apiProducts.length > 0 && (
                    <>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                        {apiProducts.map((p, i) => (
                          <ProductCard
                            key={p.id || i}
                            product={p}
                            index={i}
                            onReserve={(prod) => { onClose(); onReserveProduct?.({ ...supplierBasic, shippingServices: shippingList }, prod); }}
                          />
                        ))}
                      </div>

                      {/* pagination */}
                      {productTotalPages > 1 && (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 24 }}>
                          <button
                            onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                            disabled={productPage <= 1}
                            style={{
                              padding: "7px 18px", borderRadius: 8, border: "1.5px solid #E2E8F0",
                              background: "white", fontSize: 13, fontWeight: 700, cursor: productPage <= 1 ? "not-allowed" : "pointer",
                              color: productPage <= 1 ? "#CBD5E1" : colors.oxfordBlue,
                            }}
                          >Prev</button>
                          <span style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>
                            Page {productPage} / {productTotalPages}
                          </span>
                          <button
                            onClick={() => setProductPage((p) => Math.min(productTotalPages, p + 1))}
                            disabled={productPage >= productTotalPages}
                            style={{
                              padding: "7px 18px", borderRadius: 8, border: "1.5px solid #E2E8F0",
                              background: "white", fontSize: 13, fontWeight: 700, cursor: productPage >= productTotalPages ? "not-allowed" : "pointer",
                              color: productPage >= productTotalPages ? "#CBD5E1" : colors.oxfordBlue,
                            }}
                          >Next</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
