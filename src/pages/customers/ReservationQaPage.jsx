import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { X, ChevronRight, ChevronLeft, CheckCircle, AlertTriangle, Package, Thermometer, Calendar, Truck, CreditCard, FileText, ChevronDown, Lock, MapPin, Building2 } from "lucide-react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const token = {
  border: "1px solid #e2e8f0",
  borderFocus: "1.5px solid #4b5563",
  radius: "0.5rem",
  labelColor: "#1e293b",
  textColor: "#0f172a",
  mutedColor: "#94a3b8",
  accentGradient: "linear-gradient(135deg, #f97316 0%, #fbbf24 100%)",
};

const baseInput = {
  width: "100%", height: "2.5rem", padding: "0 0.75rem",
  border: token.border, borderRadius: token.radius,
  fontSize: "0.8125rem", color: token.textColor, background: "#fff",
  boxSizing: "border-box", outline: "none", fontFamily: "inherit",
  transition: "border 0.15s",
};

function CompatBadge({ check }) {
  if (check === null || check === undefined) return null;
  return check
    ? <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: "50%", background: "#dcfce7", flexShrink: 0 }}>
        <CheckCircle size={13} color="#16a34a" />
      </span>
    : <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: "50%", background: "#fee2e2", flexShrink: 0 }}>
        <X size={11} color="#dc2626" />
      </span>;
}

function Field({ label, required, error, children, style, badge }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", ...style }}>
      {label && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
          <label style={{ fontSize: "0.75rem", fontWeight: 700, color: error ? "#dc2626" : token.labelColor }}>
            {label}{required && <span style={{ color: "#f97316", marginLeft: 2 }}>*</span>}
          </label>
          {badge}
        </div>
      )}
      {children}
      {error && <span style={{ fontSize: "0.68rem", color: "#dc2626", fontWeight: 500 }}>{error}</span>}
    </div>
  );
}

function Input(props) {
  const [f, setF] = useState(false);
  return <input {...props} style={{ ...baseInput, ...(f ? { border: token.borderFocus } : {}), ...props.style }}
    onFocus={() => setF(true)} onBlur={() => setF(false)} />;
}

function Select({ children, ...props }) {
  const [f, setF] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <select {...props} style={{ ...baseInput, appearance: "none", paddingRight: "2rem", cursor: "pointer", ...(f ? { border: token.borderFocus } : {}) }}
        onFocus={() => setF(true)} onBlur={() => setF(false)}>{children}</select>
      <ChevronDown size={13} color="#94a3b8" style={{ position: "absolute", right: "0.625rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
    </div>
  );
}

function Pills({ options, value, onChange, multi = false }) {
  const isOn = (o) => multi ? (value || []).includes(o) : value === o;
  const toggle = (o) => {
    if (multi) {
      const cur = value || [];
      onChange(cur.includes(o) ? cur.filter(x => x !== o) : [...cur, o]);
    } else onChange(o);
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", paddingTop: "0.1rem" }}>
      {options.map(o => (
        <button key={o} type="button" onClick={() => toggle(o)}
          style={{ padding: "0.25rem 0.625rem", borderRadius: "999px", fontSize: "0.72rem", fontWeight: 600, cursor: "pointer", transition: "all 0.13s",
            border: `1.5px solid ${isOn(o) ? "#f97316" : "#e2e8f0"}`,
            background: isOn(o) ? "linear-gradient(135deg,#f97316,#fbbf24)" : "#fff",
            color: isOn(o) ? "#fff" : "#64748b",
            boxShadow: isOn(o) ? "0 2px 6px rgba(249,115,22,0.22)" : "none" }}>
          {o}
        </button>
      ))}
    </div>
  );
}

const STEPS = [
  { id: "product",   label: "Product",     icon: Package },
  { id: "storage",   label: "Storage",     icon: Thermometer },
  { id: "schedule",  label: "Schedule",    icon: Calendar },
  { id: "logistics", label: "Logistics",   icon: Truck },
  { id: "payment",   label: "Payment",     icon: CreditCard },
  { id: "review",    label: "Review",      icon: FileText },
];

const PRODUCT_TYPES = ["Cold Warehousing", "Pallet Services (Dedicated)", "Portable Cold Container", "Cold Trucking Rental", "Backup Power"];
const STORAGE_DURATIONS = ["<1 Month", "1–3 Months", "3–6 Months", "6–12 Months", ">12 Months"];
const LEASE_DURATIONS = ["~1 Week", "~2 Weeks", "~1 Month", "~3 Months", ">3 Months"];
const TEMP_ZONES = ["Blast Freezer", "Freezer", "Cooler", "Ambient"];
const STORED_PRODUCTS = ["Frozen Juices", "Frozen Meat & Poultry", "Other Perishable Goods", "Ice Cream", "Ice/Water", "Chemicals", "Botanicals", "Textiles/Cosmetics", "Medicine/Biotech/Blood", "Industrials", "Cannabis", "Crafts/Non-Perishables", "Other"];
const PALLET_SERVICES = ["LPN Tracking", "Pallet Selection", "Cross Docking", "Transloading", "Short-Term Storage", "Repacking", "Custom Labeling", "Overnight Emergency Shipping", "Other"];
const PALLET_COUNTS = ["<50 Pallets", "50–250 Pallets", "250–500 Pallets", "500–1,000 Pallets", ">1,000 Pallets"];
const SKU_COUNTS = ["<10 SKUs", "10–25 SKUs", "25–50 SKUs", ">50 SKUs"];
const DROPOFF_OPTIONS = ["Within 24 Hours (Emergency)", "<1 Week", "1–2 Weeks", "<1 Month", "Exact Date Known"];
const PALLET_HEIGHT = ["Standard U.S. (48\")", "Other"];
const TURNOVER = ["<10%", "10–25%", "25–40%", "40–50%", "50%+"];
const TEMP_STORAGE = ["<24hrs", "1–3 Days", "3–7 Days", "7+ Days"];
const PAYMENT_METHODS = ["Credit Card", "Venmo", "Check", "PayPal", "Other"];

const STORAGE_RANGE_MAP = {
  "<1 Month": "LESS_THAN_1_MONTH",
  "1–3 Months": "MONTH_1_TO_3",
  "3–6 Months": "MONTH_3_TO_6",
  "6–12 Months": "MONTH_6_TO_12",
  ">12 Months": "MORE_THAN_12_MONTH",
};

const LEASE_RANGE_MAP = {
  "~1 Week": "WEEK_1",
  "~2 Weeks": "WEEK_2",
  "~1 Month": "MONTH_1",
  "~3 Months": "MONTH_3",
  ">3 Months": "MORE_THAN_3_MONTH",
};

const TEMP_ZONE_MAP = {
  "Blast Freezer": "BLAST_FREEZER",
  "Freezer": "FREEZER",
  "Cooler": "COOLER",
  "Ambient": "AMBIENT",
};

const YES_NO_MAP = { Yes: "Yes", No: "No" };

const PAYMENT_METHOD_MAP = {
  "Credit Card": "CREDIT_CARD",
  Venmo: "VENMO",
  Check: "CHECK",
  PayPal: "PAYPAL",
  Other: "OTHER",
};

const PALLET_STORAGE_RANGE_MAP = {
  "<50 Pallets": "LESS_THAN_50",
  "50–250 Pallets": "PALLETS_50_TO_250",
  "250–500 Pallets": "PALLETS_250_TO_500",
  "500–1,000 Pallets": "PALLETS_500_TO_1000",
  ">1,000 Pallets": "MORE_THAN_1000",
};

const SKU_RANGE_MAP = {
  "<10 SKUs": "LESS_THAN_10",
  "10–25 SKUs": "SKU_10_TO_25",
  "25–50 SKUs": "SKU_25_TO_50",
  ">50 SKUs": "MORE_THAN_50",
};

const PALLET_DROPOFF_MAP = {
  "Within 24 Hours (Emergency)": "WITHIN_24_HOURS",
  "<1 Week": "LESS_THAN_1_WEEK",
  "1–2 Weeks": "ONE_TO_TWO_WEEK",
  "<1 Month": "LESS_THAN_1_MONTH",
  "Exact Date Known": "EXACT_DATE_KNOWN",
};

const PALLET_RANGE_MAP = {
  "<25 Pallets": "LESS_THAN_25",
  "25–50 Pallets": "PALLETS_25_TO_50",
  "50–100 Pallets": "PALLETS_50_TO_100",
  ">100 Pallets": "MORE_THAN_100",
};

const PALLET_HEIGHT_MAP = {
  "Standard U.S. (48\")": "STANDARD_US_48",
  Other: "OTHER",
};

const PALLET_TURNOVER_MAP = {
  "<10%": "LESS_THAN_10_PERCENT",
  "10–25%": "PERCENT_10_TO_25",
  "25–40%": "PERCENT_40_TO_25",
  "40–50%": "PERCENT_40_TO_50",
  "50%+": "MORE_THAN_50",
};

const TEMP_STORAGE_MAP = {
  "<24hrs": "WITHIN_24_HOURS",
  "1–3 Days": "ONE_TO_THREE_DAYS",
  "3–7 Days": "THREE_TO_SEVEN_DAYS",
  "7+ Days": "MORE_THAN_7_DAYS",
};

const normalizeProductType = (value) => {
  const text = String(value || "").toLowerCase().replace(/_/g, " ").trim();
  if (!text) return "";
  if (text.includes("cold warehousing") || text.includes("warehouse") || text.includes("blast freezer") || text.includes("freezer") || text.includes("refrigerated") || text.includes("cooler")) return "Cold Warehousing";
  if (text.includes("pallet services") || text.includes("pallet")) return "Pallet Services (Dedicated)";
  if (text.includes("portable cold container") || text.includes("container")) return "Portable Cold Container";
  if (text.includes("cold truck") || text.includes("truck")) return "Cold Trucking Rental";
  if (text.includes("backup power") || text.includes("commercial generators") || text.includes("generator")) return "Backup Power";
  return "";
};

export default function ReservationQaPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedProducts = Array.isArray(location.state?.products) ? location.state.products : [];
  const vendorShippingServices = Array.isArray(location.state?.vendor?.shippingServices) ? location.state.vendor.shippingServices : [];
  const vendorHasShipping = vendorShippingServices.length > 0;

  const prefilledProductTypes = Array.from(
    new Set(
      selectedProducts
        .map((product) => normalizeProductType(product?.category || product?.productType || product?.product_type || product?.name || ""))
        .filter(Boolean)
    )
  );
  const [step, setStep] = useState(1);
  const bodyScrollRef = useRef(null);
  useEffect(() => { if (bodyScrollRef.current) bodyScrollRef.current.scrollTop = 0; }, [step]);
  const [form, setForm] = useState(() => (prefilledProductTypes.length ? { product_type: prefilledProductTypes } : {}));
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => { const n = { ...p }; delete n[k]; return n; }); };
  const selectedProductTypes = Array.isArray(form.product_type)
    ? form.product_type
    : (form.product_type ? [form.product_type] : []);
  const productTypeOptions = prefilledProductTypes.length ? prefilledProductTypes : PRODUCT_TYPES;

  const isColdWare = selectedProductTypes.includes("Cold Warehousing");
  const isPallet   = selectedProductTypes.includes("Pallet Services (Dedicated)");
  const isPortable = selectedProductTypes.includes("Portable Cold Container");
  const isTruck    = selectedProductTypes.includes("Cold Trucking Rental");
  const isRental   = isPortable || isTruck || selectedProductTypes.includes("Backup Power");

  // ── Compatibility badges: true = green ✓, false = red ✗, null = hidden (not yet answered)
  const compat = (hasValue) => hasValue ? true : null;
  // Storage step
  const compatDuration       = compat(!!form.storage_duration);
  const compatLeaseDuration  = compat(!!form.lease_duration);
  const compatTempZone       = compat(!!form.temp_zone);
  const compatStoredProducts = compat(form.stored_products?.length > 0);
  const compatServicesNeeded = compat(form.services_needed?.length > 0);
  const compatPalletsServ    = compat(!!form.pallets_serviced);
  const compatPalletCount    = compat(!!form.pallet_count);
  const compatNeedsServicing = compat(!!form.needs_servicing);
  const compatPalletHeight   = compat(!!form.pallet_height);
  const compatTurnover       = compat(!!form.turnover);
  const compatSku            = compat(!!form.sku_count);
  const compatTempStorage    = compat(!!form.temp_storage);
  // Schedule step
  const compatStartDate      = compat(!!form.start_date);
  const compatEndDate        = compat(!!form.end_date);
  const compatDropoff        = compat(!!form.dropoff);
  // Logistics step
  const compatCanTransfer    = compat(!!form.can_transfer);
  const compatVendorTransport = compat(!!form.vendor_transport);
  const compatIndieBroker    = compat(!!form.indie_broker);
  const compatCdlLicensed    = compat(!!form.cdl_licensed);
  // Pallet logistics
  const compatPalletInbound    = compat(!!form.pallet_inbound);
  const compatPalletDockAssist = compat(!!form.pallet_dock_assist);
  const compatPalletOutbound   = compat(!!form.pallet_outbound);
  const compatPalletLabeled    = compat(!!form.pallet_labeled);
  const compatPalletBroker     = compat(!!form.pallet_broker);
  // Portable cold storage logistics
  const compatPortableSiteSpace   = compat(!!form.portable_site_space);
  const compatPortableAccess      = compat(!!form.portable_access);
  const compatPortablePower       = compat(!!form.portable_power);
  const compatPortableLoading     = compat(!!form.portable_loading);
  const compatPortablePickup      = compat(!!form.portable_pickup);
  const compatPortablePermit      = compat(!!form.portable_permit);

  useEffect(() => {
    if (isColdWare && !form.storage_duration) {
      setForm((prev) => ({ ...prev, storage_duration: "<1 Month" }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.storage_duration;
        return next;
      });
    }
  }, [isColdWare, form.storage_duration]);

  useEffect(() => {
    if (isRental && !form.lease_duration) {
      setForm((prev) => ({ ...prev, lease_duration: "~1 Week" }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.lease_duration;
        return next;
      });
    }
  }, [isRental, form.lease_duration]);

  const validate = () => {
    const e = {};
    if (step === 0 && selectedProductTypes.length === 0) e.product_type = "Required";
    if (step === 1) {
      if (isColdWare && !form.storage_duration) e.storage_duration = "Required";
      if (isRental && !form.lease_duration) e.lease_duration = "Required";
      if (isPallet && !form.temp_zone) e.temp_zone = "Required";
      if (!form.stored_products?.length) e.stored_products = "Select at least one";
      if ((isColdWare || isPallet) && !form.pallet_count) e.pallet_count = "Required";
      if ((isColdWare || isPallet) && !form.sku_count) e.sku_count = "Required";
    }
    if (step === 2) {
      if (isRental && !form.start_date) e.start_date = "Required";
      if (isRental && !form.end_date) e.end_date = "Required";
      if ((isColdWare || isPallet) && !form.dropoff) e.dropoff = "Required";
    }
    if (step === 3) {
      if (isColdWare && !form.can_transfer) e.can_transfer = "Required";
      if (isTruck && !form.cdl_licensed) e.cdl_licensed = "Required";
    }
    if (step === 4 && !form.payment_method?.length) e.payment_method = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep(s => Math.min(s + 1, STEPS.length - 1)); };
  const back = () => { if (step === 1) { navigate('/customers', { state: { reopenSupplierId: location.state?.vendor?.id, reopenSupplierBasic: location.state?.vendor } }); } else { setStep(s => Math.max(s - 1, 1)); } };
  const goToStep = (i) => { if (i < step) setStep(i); };
  const submit = async () => {
    if (!validate()) return;

    const appendArray = (fd, key, values) => {
      if (!Array.isArray(values)) return;
      const cleaned = values.filter(Boolean);
      if (!cleaned.length) return;
      if (cleaned.length === 1) {
        fd.append(key, cleaned[0]);
        fd.append(key, cleaned[0]);
        return;
      }
      cleaned.forEach((item) => fd.append(key, item));
    };

    const ensureDate = (value) => {
      if (value) return value;
      const date = new Date();
      return date.toISOString().slice(0, 10);
    };

    const selectedTypes = selectedProductTypes.filter(Boolean);
    const yesNo = (value) => YES_NO_MAP[value] || undefined;
    const storageRange = STORAGE_RANGE_MAP[form.storage_duration];
    const leaseRange = LEASE_RANGE_MAP[form.lease_duration];
    const tempZone = TEMP_ZONE_MAP[form.temp_zone];
    const storagePallets = PALLET_STORAGE_RANGE_MAP[form.pallet_count];
    const skuRange = SKU_RANGE_MAP[form.sku_count];
    const palletDropOff = PALLET_DROPOFF_MAP[form.dropoff];
    const palletServicesRange = PALLET_RANGE_MAP[form.pallets_serviced];
    const palletHeight = PALLET_HEIGHT_MAP[form.pallet_height];
    const palletTurnOver = PALLET_TURNOVER_MAP[form.turnover];
    const temporaryStorage = TEMP_STORAGE_MAP[form.temp_storage];
    const paymentMethodValue = PAYMENT_METHOD_MAP[form.payment_method] || null;

    const productId = Number(selectedProducts[0]?.id);

    const payload = new FormData();
    if (productId) payload.append("product_id", String(productId));
    appendArray(payload, "product_type", selectedTypes);
    if (storageRange) payload.append("storage_time", storageRange);
    if (leaseRange) payload.append("lease_time", leaseRange);
    payload.append("start_date", ensureDate(form.start_date));
    payload.append("end_date", ensureDate(form.end_date));
    if (tempZone) payload.append("pallet_temperature_zone", tempZone);
    appendArray(payload, "products", form.stored_products);
    appendArray(payload, "services", form.services_needed || form.warehousing_services);
    if (palletServicesRange) payload.append("pallets_serviced", palletServicesRange);
    if (storagePallets) payload.append("storage_pallets", storagePallets);
    if (form.pallet_count_custom) payload.append("estimated_storage_pallets", form.pallet_count_custom);
    if (skuRange) payload.append("sku", skuRange);
    if (palletDropOff) payload.append("pallet_dropOff_date", palletDropOff);
    if (form.dropoff_exact) payload.append("exact_dropOff_date", form.dropoff_exact);
    if (yesNo(form.needs_servicing)) payload.append("stored_pallet_required", yesNo(form.needs_servicing));
    appendArray(payload, "stored_pallet_services", form.warehousing_services);
    if (palletServicesRange) payload.append("pallet_services", palletServicesRange);
    if (palletHeight) payload.append("pallet_height", palletHeight);
    if (form.pallet_height_inches) payload.append("pallet_height_inches", String(form.pallet_height_inches));
    if (palletTurnOver) payload.append("pallet_turnOver", palletTurnOver);
    if (temporaryStorage) payload.append("temporary_storage", temporaryStorage);
    if (form.temp_storage === "7+ Days") payload.append("temporary_storage_note", "Temporary storage requested for more than 7 days");
    if (yesNo(form.can_transfer)) payload.append("can_transfer_to_warehouse", yesNo(form.can_transfer));
    if (yesNo(form.vendor_transport)) payload.append("need_facility_transport", yesNo(form.vendor_transport));
    if (yesNo(form.indie_broker)) payload.append("need_independent_shipping_broker", yesNo(form.indie_broker));
    if (form.pallet_inbound) payload.append("pallet_inbound_method", form.pallet_inbound);
    if (yesNo(form.pallet_dock_assist)) payload.append("pallet_dock_assist", yesNo(form.pallet_dock_assist));
    if (form.pallet_outbound) payload.append("pallet_outbound_method", form.pallet_outbound);
    if (yesNo(form.pallet_labeled)) payload.append("pallet_labeled_on_arrival", yesNo(form.pallet_labeled));
    if (yesNo(form.pallet_broker)) payload.append("pallet_freight_broker_requested", yesNo(form.pallet_broker));
    if (yesNo(form.portable_site_space)) payload.append("portable_site_space", yesNo(form.portable_site_space));
    if (yesNo(form.portable_access)) payload.append("portable_site_accessible", yesNo(form.portable_access));
    if (form.portable_power) payload.append("portable_electrical_access", form.portable_power);
    if (form.portable_loading) payload.append("portable_loading_method", form.portable_loading);
    if (yesNo(form.portable_pickup)) payload.append("portable_pickup_required", yesNo(form.portable_pickup));
    if (yesNo(form.portable_permit)) payload.append("portable_permit_restrictions", yesNo(form.portable_permit));
    if (form.portable_permit_details) payload.append("portable_permit_details", form.portable_permit_details);
    if (form.driver_loading) payload.append("driver_assist_loading_required", "Yes");
    if (form.driver_loading) payload.append("driver_loading_notes", form.driver_loading);
    if (yesNo(form.cdl_licensed)) payload.append("cdl_licensed", yesNo(form.cdl_licensed));
    if (form.cdl_license_front_image_file) payload.append("cdl_license_front_image", form.cdl_license_front_image_file);
    if (form.cdl_license_back_image_file) payload.append("cdl_license_back_image", form.cdl_license_back_image_file);
    if (paymentMethodValue) payload.append("payment_method", paymentMethodValue);
    if (form.banking_details) payload.append("banking_details", form.banking_details);

    try {
      setSubmitError("");
      setIsSubmitting(true);
      const response = await axios.post("/reservation", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const successMessage = response?.data?.message || "Reservation successfully";
      toast.success(successMessage, {
        position: "top-right",
        autoClose: 3000,
      });
      setDone(true);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.msg ||
        error?.response?.data?.errors?.[0]?.msg ||
        error?.response?.data?.error ||
        "Unable to submit reservation. Please check your details.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const ReviewRow = ({ label, value }) => value ? (
    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", padding: "0.3rem 0", borderBottom: "1px solid #f1f5f9" }}>
      <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: "0.72rem", color: token.textColor, fontWeight: 600, textAlign: "right", maxWidth: "60%" }}>{Array.isArray(value) ? value.join(", ") : value}</span>
    </div>
  ) : null;

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: "6.5rem 0.5rem 2rem" }}>
      <ToastContainer />
      <div style={{ background: "#fff", borderRadius: "1rem", width: "100%", maxWidth: "1350px", maxHeight: "95vh", margin: "0 auto", display: "flex", flexDirection: "column", boxShadow: "0 24px 60px rgba(0,0,0,0.18)", overflow: "hidden", position: "relative" }}>

            {/* Header */}
            {/* Product Banner — sticky, always visible */}
            {(() => {
              const prod = selectedProducts[0] || null;
              const vendor = location.state?.vendor || null;
              const img = prod?.imageUrl || prod?.product_image || prod?.product_url || prod?.image || null;
              const productName = prod?.name || prod?.product_name || prod?.headline || prod?.product_headline || "";
              const productType = prod?.productType || prod?.product_type || prod?.category || "";
              const vendorName = vendor?.name || "";
              const vendorLocation = vendor?.location || "";
              return (
                <div style={{ flexShrink: 0, background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 60%,#114786 100%)", padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "1.125rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  {/* Product image / fallback */}
                  <div style={{ width: 68, height: 68, borderRadius: "0.75rem", overflow: "hidden", flexShrink: 0, border: "2px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {img
                      ? <img src={img} alt={productName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <Package size={28} color="rgba(255,255,255,0.5)" />
                    }
                  </div>
                  {/* Product info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {productName && <div style={{ fontSize: "0.9375rem", fontWeight: 800, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{productName}</div>}
                    {productType && <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#93c5fd", marginTop: "0.2rem" }}>{productType}</div>}
                    {vendorName && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "0.3rem" }}>
                        <Building2 size={11} color="rgba(255,255,255,0.45)" />
                        <span style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.55)", fontWeight: 500 }}>{vendorName}{vendorLocation ? ` · ${vendorLocation}` : ""}</span>
                      </div>
                    )}
                  </div>
                  {/* Step badge */}
                  <div style={{ flexShrink: 0, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "0.5rem", padding: "0.375rem 0.75rem", textAlign: "center" }}>
                    <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Step</div>
                    <div style={{ fontSize: "1rem", fontWeight: 800, color: "#fbbf24", lineHeight: 1 }}>{step}<span style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>/{STEPS.length - 1}</span></div>
                  </div>
                </div>
              );
            })()}

            {/* Step indicator */}
            <div style={{ display: "flex", alignItems: "flex-start", padding: "1rem 1.5rem 0.8rem", borderBottom: "1px solid #f1f5f9", flexShrink: 0, background: "#fafbfc" }}>
              {STEPS.flatMap((s, i) => {
                if (i === 0) return [];
                const Icon = s.icon;
                const active = i === step;
                const done_ = i < step;
                const connector = i > 1 ? (
                  <div key={`conn-${i}`} style={{ flex: 1, height: "2.5px", alignSelf: "flex-start", marginTop: "16px",
                    background: done_ ? "linear-gradient(90deg, #16a34a, #22c55e)" : "#e8edf5",
                    borderRadius: "2px", transition: "background 0.4s ease" }} />
                ) : null;
                const node = (
                  <div key={s.id} onClick={() => goToStep(i)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem", cursor: done_ ? "pointer" : "default" }}>
                    <div style={{
                      width: "34px", height: "34px", borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: done_ ? "linear-gradient(135deg, #22c55e 0%, #15803d 100%)" : active ? "linear-gradient(135deg, #f97316 0%, #ea580c 100%)" : "#fff",
                      border: `2px solid ${done_ ? "#15803d" : active ? "#ea580c" : "#dde3ee"}`,
                      boxShadow: active
                        ? "0 0 0 5px rgba(249,115,22,0.15), 0 4px 14px rgba(249,115,22,0.32)"
                        : done_ ? "0 2px 8px rgba(21,128,61,0.28)" : "0 1px 4px rgba(0,0,0,0.06)",
                      transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
                    }}>
                      {done_
                        ? <CheckCircle size={15} color="#fff" strokeWidth={2.5} />
                        : <Icon size={13} color={active ? "#fff" : "#b0b8cc"} strokeWidth={2} />}
                    </div>
                    <span style={{
                      fontSize: "0.575rem", fontWeight: active ? 700 : 500,
                      color: active ? "#ea580c" : done_ ? "#15803d" : "#9aa3b5",
                      whiteSpace: "nowrap", letterSpacing: "0.06em", textTransform: "uppercase",
                    }}>{s.label}</span>
                  </div>
                );
                return [connector, node].filter(Boolean);
              })}
            </div>

            {/* Body */}
            <div ref={bodyScrollRef} className="sleek-scroll" style={{ flex: 1, overflowY: "auto", padding: "1rem 1.25rem" }}>
              {done ? (
                <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                  <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                    <CheckCircle size={28} color="#16a34a" />
                  </div>
                  <h3 style={{ margin: "0 0 0.375rem", fontSize: "1.125rem", fontWeight: 800, color: "#1e293b" }}>Reservation Submitted!</h3>
                  <p style={{ margin: 0, fontSize: "0.8125rem", color: "#64748b" }}>Your request is pending vendor review. You'll be notified once it's approved.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>

                  {/* Step 0: Product */}
                  {step === 0 && (
                    <>
                      <Field label="What product are you looking for?" required error={errors.product_type}>
                        <Pills options={productTypeOptions} value={selectedProductTypes} onChange={v => set("product_type", v)} multi />
                      </Field>
                    </>
                  )}

                  {/* Step 1: Storage details */}
                  {step === 1 && (
                    <>
                      {isColdWare && (
                        <Field label="How long do you expect to store your product?" required error={errors.storage_duration} badge={<CompatBadge check={compatDuration} />}>
                          <Pills options={STORAGE_DURATIONS} value={form.storage_duration} onChange={v => set("storage_duration", v)} />
                        </Field>
                      )}
                      {isRental && (
                        <Field label="How long do you need to lease the unit(s)?" required error={errors.lease_duration} badge={<CompatBadge check={compatLeaseDuration} />}>
                          <Pills options={LEASE_DURATIONS} value={form.lease_duration} onChange={v => set("lease_duration", v)} />
                        </Field>
                      )}
                      {isPallet && (
                        <Field label="What pallet temperature zone do you need?" required error={errors.temp_zone} badge={<CompatBadge check={compatTempZone} />}>
                          <Pills options={TEMP_ZONES} value={form.temp_zone} onChange={v => set("temp_zone", v)} />
                        </Field>
                      )}
                      <Field label="What product(s) do you need stored or serviced?" required error={errors.stored_products} badge={<CompatBadge check={compatStoredProducts} />}>
                        <Pills options={STORED_PRODUCTS} value={form.stored_products} onChange={v => set("stored_products", v)} multi />
                      </Field>
                      {isPallet && (
                        <>
                          <Field label="What services do you need?" error={errors.services_needed} badge={<CompatBadge check={compatServicesNeeded} />}>
                            <Pills options={PALLET_SERVICES} value={form.services_needed} onChange={v => set("services_needed", v)} multi />
                          </Field>
                          <Field label="How many pallets require servicing?" error={errors.pallets_serviced} badge={<CompatBadge check={compatPalletsServ} />}>
                            <Pills options={["<25 Pallets","25–50 Pallets","50–100 Pallets",">100 Pallets"]} value={form.pallets_serviced} onChange={v => set("pallets_serviced", v)} />
                          </Field>
                          <Field label="How much storage are you looking for?" required error={errors.pallet_count} badge={<CompatBadge check={compatPalletCount} />}>
                            <Pills options={PALLET_COUNTS} value={form.pallet_count} onChange={v => set("pallet_count", v)} />
                          </Field>
                        </>
                      )}
                      {isColdWare && (
                        <>
                          <Field label="How much storage are you looking for? (Pallets)" required error={errors.pallet_count} badge={<CompatBadge check={compatPalletCount} />}>
                            <Pills options={PALLET_COUNTS} value={form.pallet_count} onChange={v => set("pallet_count", v)} />
                          </Field>
                          {form.pallet_count === ">1,000 Pallets" && (
                            <Field label="Enter estimated pallet size need" required>
                              <Input placeholder="e.g. 1,500 pallets" value={form.pallet_count_custom || ""} onChange={e => set("pallet_count_custom", e.target.value)} />
                            </Field>
                          )}
                          <Field label="Will your stored pallets require servicing?" error={errors.needs_servicing} badge={<CompatBadge check={compatNeedsServicing} />}>
                            <Pills options={["Yes","No"]} value={form.needs_servicing} onChange={v => set("needs_servicing", v)} />
                          </Field>
                          {form.needs_servicing === "Yes" && (
                            <Field label="What services will you require?" badge={<CompatBadge check={true} />}>
                              <Pills options={PALLET_SERVICES} value={form.warehousing_services} onChange={v => set("warehousing_services", v)} multi />
                            </Field>
                          )}
                          <Field label="What is your maximum pallet height?" error={errors.pallet_height} badge={<CompatBadge check={compatPalletHeight} />}>
                            <Pills options={PALLET_HEIGHT} value={form.pallet_height} onChange={v => set("pallet_height", v)} />
                          </Field>
                          {form.pallet_height === "Other" && (
                            <Field label="How many inches in your tallest pallet?">
                              <Input type="number" placeholder='e.g. 60"' value={form.pallet_height_inches || ""} onChange={e => set("pallet_height_inches", e.target.value)} style={{ width: "140px" }} />
                            </Field>
                          )}
                          <Field label="How much monthly pallet turnover do you expect?" badge={<CompatBadge check={compatTurnover} />}>
                            <Pills options={TURNOVER} value={form.turnover} onChange={v => set("turnover", v)} />
                          </Field>
                        </>
                      )}
                      {(isColdWare || isPallet) && (
                        <Field label="How many SKUs do you have?" required error={errors.sku_count} badge={<CompatBadge check={compatSku} />}>
                          <Pills options={SKU_COUNTS} value={form.sku_count} onChange={v => set("sku_count", v)} />
                        </Field>
                      )}
                      {isPallet && (
                        <>
                          <Field label="Do your pallets need temporary storage while being serviced?" badge={<CompatBadge check={compatTempStorage} />}>
                            <Pills options={TEMP_STORAGE} value={form.temp_storage} onChange={v => set("temp_storage", v)} />
                          </Field>
                          {form.temp_storage === "7+ Days" && (
                            <div style={{ display: "flex", gap: "0.4rem", padding: "0.5rem 0.625rem", borderRadius: "0.4rem", background: "#fffbeb", border: "1px solid #fde68a", fontSize: "0.72rem", color: "#92400e", fontWeight: 500 }}>
                              <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                              The pallet service location may require a separate Warehouse contract.
                            </div>
                          )}
                          <Field label="What is your maximum pallet height?" error={errors.pallet_height} badge={<CompatBadge check={compatPalletHeight} />}>
                            <Pills options={PALLET_HEIGHT} value={form.pallet_height} onChange={v => set("pallet_height", v)} />
                          </Field>
                          {form.pallet_height === "Other" && (
                            <Field label="How many inches in your tallest pallet?">
                              <Input type="number" placeholder='e.g. 60"' value={form.pallet_height_inches || ""} onChange={e => set("pallet_height_inches", e.target.value)} style={{ width: "140px" }} />
                            </Field>
                          )}
                        </>
                      )}
                    </>
                  )}

                  {/* Step 2: Schedule */}
                  {step === 2 && (
                    <>
                      {isRental && (
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                          <Field label="Effective Start Date" required error={errors.start_date} badge={<CompatBadge check={compatStartDate} />}>
                            <Input type="date" value={form.start_date || ""} onChange={e => set("start_date", e.target.value)} />
                          </Field>
                          <Field label="Effective End Date" required error={errors.end_date} badge={<CompatBadge check={compatEndDate} />}>
                            <Input type="date" value={form.end_date || ""} onChange={e => set("end_date", e.target.value)} />
                          </Field>
                        </div>
                      )}
                      {(isColdWare || isPallet) && (
                        <>
                          <Field label="Expected pallet drop-off date?" required error={errors.dropoff} badge={<CompatBadge check={compatDropoff} />}>
                            <Pills options={DROPOFF_OPTIONS} value={form.dropoff} onChange={v => set("dropoff", v)} />
                          </Field>
                          {form.dropoff === "Exact Date Known" && (
                            <Field label="Enter exact date" badge={<CompatBadge check={compat(!!form.dropoff_exact)} />}>
                              <Input type="date" value={form.dropoff_exact || ""} onChange={e => set("dropoff_exact", e.target.value)} style={{ width: "180px" }} />
                            </Field>
                          )}
                        </>
                      )}
                    </>
                  )}

                  {/* Step 3: Logistics */}
                  {step === 3 && (
                    <>
                      {isColdWare && (
                        <>
                          <Field label="Is your facility able to transfer your product to our warehouse?" required error={errors.can_transfer} badge={<CompatBadge check={compatCanTransfer} />}>
                            <Pills options={["Yes", "No"]} value={form.can_transfer} onChange={v => set("can_transfer", v)} />
                          </Field>
                          <Field
                            label="Do you need our facility to transport your products?"
                            error={errors.vendor_transport}
                            badge={vendorHasShipping ? <CompatBadge check={compatVendorTransport} /> : null}
                            style={!vendorHasShipping ? { opacity: 0.45, pointerEvents: "none" } : {}}
                          >
                            <Pills options={["Yes", "No"]} value={form.vendor_transport} onChange={v => set("vendor_transport", v)} />
                            {!vendorHasShipping && (
                              <div style={{ display: "flex", gap: "0.375rem", alignItems: "center", marginTop: "0.375rem", padding: "0.4rem 0.625rem", borderRadius: "0.4rem", background: "#f1f5f9", border: "1px solid #e2e8f0" }}>
                                <AlertTriangle size={12} color="#94a3b8" style={{ flexShrink: 0 }} />
                                <span style={{ fontSize: "0.65rem", color: "#1e293b", fontWeight: 600 }}>This vendor does not currently offer transport services.</span>
                              </div>
                            )}
                          </Field>
                          <Field label="Can we assist with our independent shipping brokerage service?" error={errors.indie_broker} badge={<CompatBadge check={compatIndieBroker} />}>
                            <Pills options={["Yes", "No"]} value={form.indie_broker} onChange={v => set("indie_broker", v)} />
                          </Field>
                          {form.indie_broker === "Yes" && (
                            <div style={{ display: "flex", gap: "0.625rem", padding: "0.75rem 0.875rem", borderRadius: "0.75rem", background: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "1px solid #bfdbfe" }}>
                              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#114786,#1a65c0)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 6px rgba(17,71,134,0.3)" }}>
                                <span style={{ fontSize: "0.8rem", color: "white", fontWeight: 700 }}>i</span>
                              </div>
                              <div>
                                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#1e40af", marginBottom: "0.25rem" }}>Great news — we've got you covered!</div>
                                <span style={{ fontSize: "0.67rem", color: "#1e40af", lineHeight: 1.6 }}>
                                  Once your reservation has been confirmed by <strong>{location.state?.vendor?.name || "the vendor"}</strong>, please check your <strong>Customer Dashboard</strong> to see your connection to our network of independent shipping brokers. You will receive a phone call shortly after to confirm your shipping needs. Thank you for working with <strong>Hendrie's!</strong>
                                </span>
                              </div>
                            </div>
                          )}
                          {form.can_transfer === "No" && form.vendor_transport === "No" && form.indie_broker === "No" && (
                            <div style={{ display: "flex", gap: "0.4rem", padding: "0.5rem 0.625rem", borderRadius: "0.4rem", background: "#fef2f2", border: "1px solid #fca5a5", fontSize: "0.72rem", color: "#991b1b", fontWeight: 500 }}>
                              <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                              WARNING: Your cold storage agreement is being reserved with no shipping options.
                            </div>
                          )}
                          {form.indie_broker === "Yes" && (
                            <>
                              <Field label="Is the driver required to assist in loading? If so, explain.">
                                <Input placeholder="Describe loading assistance needed…" value={form.driver_loading || ""} onChange={e => set("driver_loading", e.target.value)} />
                              </Field>
                              <Field label="How many load bars or straps will be required for pickup?">
                                <Input type="number" min="0" placeholder="0" value={form.load_bars || ""} onChange={e => set("load_bars", e.target.value)} style={{ width: "140px" }} />
                              </Field>
                            </>
                          )}
                        </>
                      )}
                      {isTruck && (
                        <>
                          <Field label="Are you CDL licensed for the truck rental option chosen?" required error={errors.cdl_licensed} badge={<CompatBadge check={compatCdlLicensed} />}>
                            <Pills options={["Yes", "No"]} value={form.cdl_licensed} onChange={v => set("cdl_licensed", v)} />
                          </Field>
                          {form.cdl_licensed === "Yes" && (
                            <Field label="Upload front/back pictures of CDL license">
                              <Input type="file" accept="image/*" style={{ height: "auto", padding: "0.35rem 0.75rem", cursor: "pointer", fontSize: "0.75rem" }}
                                onChange={e => set("cdl_license_front_image_file", e.target.files?.[0] || null)} />
                              {form.cdl_license_front_image_file?.name && <span style={{ fontSize: "0.68rem", color: "#16a34a", fontWeight: 500 }}>✓ Front: {form.cdl_license_front_image_file.name}</span>}
                              <Input type="file" accept="image/*" style={{ height: "auto", padding: "0.35rem 0.75rem", cursor: "pointer", fontSize: "0.75rem", marginTop: "0.4rem" }}
                                onChange={e => set("cdl_license_back_image_file", e.target.files?.[0] || null)} />
                              {form.cdl_license_back_image_file?.name && <span style={{ fontSize: "0.68rem", color: "#16a34a", fontWeight: 500 }}>✓ Back: {form.cdl_license_back_image_file.name}</span>}
                            </Field>
                          )}
                        </>
                      )}
                      {isPallet && (
                        <>
                          {/* Inbound */}
                          <Field label="How will you be delivering your pallets to our facility?" badge={<CompatBadge check={compatPalletInbound} />}>
                            <Pills options={["Own Truck", "Hired Carrier", "Need Facility to Arrange"]} value={form.pallet_inbound} onChange={v => set("pallet_inbound", v)} />
                          </Field>
                          {/* Dock assist — greyed if no shipping */}
                          <Field
                            label="Do you need forklift or loading dock assistance on arrival?"
                            badge={vendorHasShipping ? <CompatBadge check={compatPalletDockAssist} /> : null}
                            style={!vendorHasShipping ? { opacity: 0.45, pointerEvents: "none" } : {}}
                          >
                            <Pills options={["Yes", "No"]} value={form.pallet_dock_assist} onChange={v => set("pallet_dock_assist", v)} />
                            {!vendorHasShipping && (
                              <div style={{ display: "flex", gap: "0.375rem", alignItems: "center", marginTop: "0.375rem", padding: "0.4rem 0.625rem", borderRadius: "0.4rem", background: "#f1f5f9", border: "1px solid #e2e8f0" }}>
                                <AlertTriangle size={12} color="#94a3b8" style={{ flexShrink: 0 }} />
                                <span style={{ fontSize: "0.65rem", color: "#1e293b", fontWeight: 600 }}>This vendor does not currently offer loading assistance.</span>
                              </div>
                            )}
                          </Field>
                          {/* Outbound */}
                          <Field label="How will you retrieve your pallets when ready?" badge={<CompatBadge check={compatPalletOutbound} />}>
                            <Pills options={["Own Truck", "Hired Carrier", "Need Facility to Arrange"]} value={form.pallet_outbound} onChange={v => set("pallet_outbound", v)} />
                          </Field>
                          {/* Labeled */}
                          <Field label="Will your pallets be labeled and ready for storage on arrival?" badge={<CompatBadge check={compatPalletLabeled} />}>
                            <Pills options={["Yes", "No"]} value={form.pallet_labeled} onChange={v => set("pallet_labeled", v)} />
                          </Field>
                          {/* 3rd party broker */}
                          <Field label="Would you like us to connect you with an independent freight broker?" badge={<CompatBadge check={compatPalletBroker} />}>
                            <Pills options={["Yes", "No"]} value={form.pallet_broker} onChange={v => set("pallet_broker", v)} />
                          </Field>
                          {form.pallet_broker === "Yes" && (
                            <div style={{ display: "flex", gap: "0.625rem", padding: "0.75rem 0.875rem", borderRadius: "0.75rem", background: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "1px solid #bfdbfe" }}>
                              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#114786,#1a65c0)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 6px rgba(17,71,134,0.3)" }}>
                                <span style={{ fontSize: "0.8rem", color: "white", fontWeight: 700 }}>i</span>
                              </div>
                              <div>
                                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#1e40af", marginBottom: "0.25rem" }}>Great news — we've got you covered!</div>
                                <span style={{ fontSize: "0.67rem", color: "#1e40af", lineHeight: 1.6 }}>
                                  Once your reservation has been confirmed by <strong>{location.state?.vendor?.name || "the vendor"}</strong>, please check your <strong>Customer Dashboard</strong> to see your connection to our network of independent freight brokers. You will receive a phone call shortly after to confirm your shipping needs. Thank you for working with <strong>Hendrie's!</strong>
                                </span>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                      {isPortable && (
                        <>
                          {/* Site & Placement */}
                          <Field label="Does your site have sufficient space to accommodate the unit?" badge={<CompatBadge check={compatPortableSiteSpace} />}>
                            <Pills options={["Yes", "No"]} value={form.portable_site_space} onChange={v => set("portable_site_space", v)} />
                          </Field>
                          <Field label="Is the delivery location accessible by a large delivery truck?" badge={<CompatBadge check={compatPortableAccess} />}>
                            <Pills options={["Yes", "No"]} value={form.portable_access} onChange={v => set("portable_access", v)} />
                          </Field>
                          {form.portable_access === "No" && (
                            <div style={{ display: "flex", gap: "0.4rem", padding: "0.5rem 0.625rem", borderRadius: "0.4rem", background: "#fef3c7", border: "1px solid #fcd34d", fontSize: "0.72rem", color: "#92400e", fontWeight: 500 }}>
                              <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                              Our delivery team will need to assess site accessibility before confirming your reservation.
                            </div>
                          )}
                          {/* Power */}
                          <Field label="Does your site have electrical access for the unit?" badge={<CompatBadge check={compatPortablePower} />}>
                            <Pills options={["Yes", "No", "Not Sure"]} value={form.portable_power} onChange={v => set("portable_power", v)} />
                          </Field>
                          {form.portable_power === "No" && (
                            <div style={{ display: "flex", gap: "0.4rem", padding: "0.5rem 0.625rem", borderRadius: "0.4rem", background: "#fef2f2", border: "1px solid #fca5a5", fontSize: "0.72rem", color: "#991b1b", fontWeight: 500 }}>
                              <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                              A power source is required to operate the portable cold storage unit. Please arrange access or contact us for generator options.
                            </div>
                          )}
                          {/* Loading */}
                          <Field label="How will you load/unload products into the unit?" badge={<CompatBadge check={compatPortableLoading} />}>
                            <Pills options={["Self-Load", "Need Staff Assistance", "Using Forklift"]} value={form.portable_loading} onChange={v => set("portable_loading", v)} />
                          </Field>
                          {/* Pickup */}
                          <Field label="Do you need us to arrange pickup at end of rental?" badge={<CompatBadge check={compatPortablePickup} />}>
                            <Pills options={["Yes", "No"]} value={form.portable_pickup} onChange={v => set("portable_pickup", v)} />
                          </Field>
                          {/* Permits */}
                          <Field label="Are there any HOA, zoning, or permit restrictions at your site?" badge={<CompatBadge check={compatPortablePermit} />}>
                            <Pills options={["Yes", "No"]} value={form.portable_permit} onChange={v => set("portable_permit", v)} />
                          </Field>
                          {form.portable_permit === "Yes" && (
                            <Field label="Please describe the restriction or permit details">
                              <Input placeholder="e.g. HOA requires written approval for temporary structures…" value={form.portable_permit_details || ""} onChange={e => set("portable_permit_details", e.target.value)} />
                            </Field>
                          )}
                        </>
                      )}
                      {!isColdWare && !isTruck && !isPallet && !isPortable && (
                        <div style={{ padding: "1.5rem", textAlign: "center", color: "#94a3b8", fontSize: "0.8125rem" }}>
                          No logistics questions for this product type.
                        </div>
                      )}
                    </>
                  )}

                  {/* Step 4: Payment */}
                  {step === 4 && (() => {
                    const vendor = location.state?.vendor || null;
                    const summaryRows = [
                      form.product_type?.length && { label: "Service Type", value: Array.isArray(form.product_type) ? form.product_type.join(", ") : form.product_type },
                      form.storage_duration && { label: "Storage Duration", value: form.storage_duration },
                      form.lease_duration   && { label: "Lease Duration",   value: form.lease_duration },
                      form.pallet_count     && { label: "Storage Amount",   value: form.pallet_count },
                      form.sku_count        && { label: "SKUs",             value: form.sku_count },
                      form.dropoff          && { label: "Drop-off Date",    value: form.dropoff },
                      form.temp_zone        && { label: "Temp Zone",        value: form.temp_zone },
                    ].filter(Boolean);

                    const methodConfig = {
                      "Credit Card": {
                        gradient: "linear-gradient(135deg,#4338ca,#6366f1)",
                        lightBg: "linear-gradient(135deg,#eef2ff,#e0e7ff)",
                        accent: "#4338ca",
                        badge: (
                          <div style={{ display: "flex", gap: "3px" }}>
                            {[{ bg: "#1a1f71" }, { bg: "linear-gradient(90deg,#eb001b 50%,#f79e1b 50%)" }, { bg: "#007bc1" }].map((c, i) => (
                              <div key={i} style={{ width: 22, height: 14, borderRadius: "3px", background: c.bg, border: "1px solid rgba(255,255,255,0.3)" }} />
                            ))}
                          </div>
                        ),
                        desc: "Visa, Mastercard, Amex & more",
                      },
                      "Venmo": {
                        gradient: "linear-gradient(135deg,#0070ba,#3d95ce)",
                        lightBg: "linear-gradient(135deg,#eff6ff,#dbeafe)",
                        accent: "#1d4ed8",
                        badge: <div style={{ background: "#3d95ce", color: "white", fontWeight: 900, fontSize: "0.65rem", padding: "2px 7px", borderRadius: "3px", letterSpacing: "0.05em" }}>venmo</div>,
                        desc: "Pay via Venmo account",
                      },
                      "Check": {
                        gradient: "linear-gradient(135deg,#059669,#10b981)",
                        lightBg: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
                        accent: "#065f46",
                        badge: <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", color: "#065f46", fontWeight: 700, fontSize: "0.6rem", padding: "2px 7px", borderRadius: "3px" }}>✓ CHECK</div>,
                        desc: "Business or personal check",
                      },
                      "PayPal": {
                        gradient: "linear-gradient(135deg,#003087,#009cde)",
                        lightBg: "linear-gradient(135deg,#eff6ff,#dbeafe)",
                        accent: "#003087",
                        badge: <div style={{ background: "#003087", color: "white", fontWeight: 900, fontSize: "0.6rem", padding: "2px 7px", borderRadius: "3px", letterSpacing: "0.03em" }}>Pay<span style={{ color: "#009cde" }}>Pal</span></div>,
                        desc: "Pay via PayPal account",
                      },
                      "Other": {
                        gradient: "linear-gradient(135deg,#475569,#64748b)",
                        lightBg: "linear-gradient(135deg,#f8fafc,#f1f5f9)",
                        accent: "#475569",
                        badge: <div style={{ color: "#64748b", fontWeight: 700, fontSize: "0.72rem", letterSpacing: "0.15em" }}>• • •</div>,
                        desc: "Wire transfer, ACH, or custom",
                      },
                    };

                    const cardNum = (form.card_number || "").replace(/\s/g, "");
                    const maskedNum = cardNum.length > 0
                      ? (cardNum + "0000000000000000").slice(0, 16).replace(/(.{4})/g, "$1 ").trim()
                      : "•••• •••• •••• ••••";

                    return (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 272px", gap: "1.25rem", alignItems: "flex-start" }}>

                        {/* ── LEFT: Payment form ── */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                          {/* Secure badge */}
                          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", borderRadius: "0.75rem", border: "1px solid #bbf7d0", boxShadow: "0 1px 4px rgba(16,163,74,0.08)" }}>
                            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#16a34a,#22c55e)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px rgba(22,163,74,0.35)" }}>
                              <Lock size={16} color="white" />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#166534" }}>Safe &amp; Secure Checkout</div>
                              <div style={{ fontSize: "0.67rem", color: "#4ade80", fontWeight: 500, marginTop: "0.1rem" }}>256-bit SSL encryption · PCI DSS compliant</div>
                            </div>
                            <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
                              {["🔒", "🛡️"].map((e, i) => <span key={i} style={{ fontSize: "1.1rem" }}>{e}</span>)}
                            </div>
                          </div>

                          {/* Section header */}
                          <div>
                            <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.125rem" }}>Choose Payment Method</div>
                            <div style={{ fontSize: "0.7rem", color: "#64748b" }}>Select how you'd like to pay for your storage reservation</div>
                            {errors.payment_method && <div style={{ fontSize: "0.68rem", color: "#dc2626", fontWeight: 600, marginTop: "0.25rem" }}>{errors.payment_method}</div>}
                          </div>

                          {/* Payment method grid */}
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.625rem" }}>
                            {PAYMENT_METHODS.map(method => {
                              const isSelected = form.payment_method === method;
                              const cfg = methodConfig[method] || methodConfig["Other"];
                              return (
                                <div key={method} onClick={() => set("payment_method", method)}
                                  style={{
                                    padding: "0.75rem 0.875rem", borderRadius: "0.75rem", cursor: "pointer", transition: "all 0.18s",
                                    border: `2px solid ${isSelected ? cfg.accent : "#e2e8f0"}`,
                                    background: isSelected ? cfg.lightBg : "#fff",
                                    boxShadow: isSelected ? `0 4px 16px ${cfg.accent}22` : "0 1px 3px rgba(0,0,0,0.04)",
                                    transform: isSelected ? "translateY(-1px)" : "none",
                                  }}>
                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.375rem" }}>
                                    {/* Radio dot */}
                                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${isSelected ? cfg.accent : "#cbd5e1"}`, background: isSelected ? cfg.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
                                      {isSelected && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "white" }} />}
                                    </div>
                                    {cfg.badge}
                                  </div>
                                  <div style={{ fontSize: "0.8rem", fontWeight: isSelected ? 700 : 600, color: isSelected ? cfg.accent : "#1e293b", marginBottom: "0.15rem" }}>{method}</div>
                                  <div style={{ fontSize: "0.63rem", color: isSelected ? cfg.accent : "#94a3b8", fontWeight: 500, opacity: isSelected ? 0.8 : 1 }}>{cfg.desc}</div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Credit Card Details */}
                          {form.payment_method === "Credit Card" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                              {/* Card preview */}
                              <div style={{ borderRadius: "1rem", padding: "1.125rem 1.25rem", background: "linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#1d4ed8 100%)", minHeight: "120px", position: "relative", overflow: "hidden", boxShadow: "0 8px 32px rgba(30,27,75,0.4)" }}>
                                {/* Decorative circles */}
                                <div style={{ position: "absolute", top: -24, right: -24, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
                                <div style={{ position: "absolute", bottom: -16, left: 60, width: 70, height: 70, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
                                {/* Chip */}
                                <div style={{ width: 32, height: 24, borderRadius: "5px", background: "linear-gradient(135deg,#fbbf24,#f59e0b)", marginBottom: "0.75rem", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
                                {/* Card number */}
                                <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "white", letterSpacing: "0.2em", marginBottom: "0.625rem", fontFamily: "monospace" }}>{maskedNum}</div>
                                {/* Bottom row */}
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                                  <div>
                                    <div style={{ fontSize: "0.55rem", color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.15rem" }}>Card Holder</div>
                                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "white", letterSpacing: "0.06em" }}>{form.card_name || "YOUR NAME"}</div>
                                  </div>
                                  <div style={{ textAlign: "right" }}>
                                    <div style={{ fontSize: "0.55rem", color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.15rem" }}>Expires</div>
                                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "white", fontFamily: "monospace" }}>{form.card_expiry || "MM/YY"}</div>
                                  </div>
                                </div>
                              </div>

                              {/* Card form panel */}
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "1rem", borderRadius: "0.75rem", border: "1.5px solid #e0e7ff", background: "linear-gradient(135deg,#fafafa,#f5f3ff08)" }}>
                                {/* Accepted cards */}
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                  <span style={{ fontSize: "0.67rem", color: "#64748b", fontWeight: 600 }}>Accepted:</span>
                                  <div style={{ display: "flex", gap: "0.3rem" }}>
                                    {[
                                      { label: "VISA", bg: "#1a1f71" },
                                      { label: "MC",   bg: "linear-gradient(90deg,#eb001b 50%,#f79e1b 50%)" },
                                      { label: "AMEX", bg: "#007bc1" },
                                      { label: "DISC", bg: "#f76f20" },
                                      { label: "JCB",  bg: "#003087" },
                                    ].map(c => (
                                      <div key={c.label} style={{ padding: "0.18rem 0.45rem", borderRadius: "3px", background: c.bg, fontSize: "0.57rem", fontWeight: 800, color: "white", letterSpacing: "0.04em" }}>{c.label}</div>
                                    ))}
                                  </div>
                                </div>

                                {/* Name on card */}
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                  <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>Name on Card <span style={{ color: "#f97316" }}>*</span></label>
                                  <Input placeholder="Full name as on card" value={form.card_name || ""} onChange={e => set("card_name", e.target.value)} />
                                </div>

                                {/* Card number */}
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                  <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>Card Number <span style={{ color: "#f97316" }}>*</span></label>
                                  <div style={{ position: "relative" }}>
                                    <CreditCard size={14} color="#94a3b8" style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                                    <Input placeholder="0000 0000 0000 0000" value={form.card_number || ""} maxLength={19}
                                      onChange={e => { const v = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim(); set("card_number", v); }}
                                      style={{ paddingLeft: "2.25rem", fontFamily: "monospace", letterSpacing: "0.1em" }} />
                                  </div>
                                </div>

                                {/* Expiry + CVV + ZIP */}
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.625rem" }}>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                    <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>Expiry <span style={{ color: "#f97316" }}>*</span></label>
                                    <Input placeholder="MM/YY" maxLength={5} value={form.card_expiry || ""}
                                      onChange={e => { let v = e.target.value.replace(/\D/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); set("card_expiry", v); }}
                                      style={{ fontFamily: "monospace", textAlign: "center" }} />
                                  </div>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                    <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>CVV <span style={{ color: "#f97316" }}>*</span></label>
                                    <div style={{ position: "relative" }}>
                                      <Lock size={11} color="#94a3b8" style={{ position: "absolute", right: "0.625rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                                      <Input placeholder="•••" maxLength={4} value={form.card_cvv || ""} onChange={e => set("card_cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
                                        style={{ paddingRight: "2rem", fontFamily: "monospace", textAlign: "center" }} />
                                    </div>
                                  </div>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                    <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>ZIP Code</label>
                                    <Input placeholder="10001" maxLength={10} value={form.card_zip || ""} onChange={e => set("card_zip", e.target.value)} style={{ textAlign: "center" }} />
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Other payment details */}
                          {form.payment_method === "Other" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "1rem", borderRadius: "0.75rem", border: "1.5px solid #e2e8f0", background: "#f8fafc" }}>
                              {/* Info banner */}
                              <div style={{ display: "flex", gap: "0.625rem", padding: "0.625rem 0.875rem", borderRadius: "0.625rem", background: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "1px solid #bfdbfe" }}>
                                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                  <span style={{ fontSize: "0.8rem", color: "white", fontWeight: 700 }}>i</span>
                                </div>
                                <div>
                                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#1e40af", marginBottom: "0.15rem" }}>Custom Payment Arrangement</div>
                                  <span style={{ fontSize: "0.65rem", color: "#1e40af", lineHeight: 1.5 }}>
                                    Our team will contact you within 1 business day to arrange an alternative payment method after your reservation is submitted.
                                  </span>
                                </div>
                              </div>

                              {/* Account holder name */}
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>Account Holder Name <span style={{ color: "#f97316" }}>*</span></label>
                                <Input placeholder="e.g. John Smith" value={form.other_account_name || ""} onChange={e => set("other_account_name", e.target.value)} />
                              </div>

                              {/* Payment reference / note */}
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                                <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>Payment Reference / Notes</label>
                                <textarea
                                  rows={3}
                                  placeholder="Describe your preferred payment method or provide any reference details…"
                                  value={form.banking_details || ""}
                                  onChange={e => set("banking_details", e.target.value)}
                                  style={{ ...baseInput, height: "auto", padding: "0.5rem 0.75rem", resize: "vertical", lineHeight: 1.5 }}
                                />
                              </div>

                              {/* Contact preference */}
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                                <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "#374151" }}>Preferred Contact Method</label>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                                  {[
                                    { label: "Email",        icon: "✉️" },
                                    { label: "Phone Call",   icon: "📞" },
                                    { label: "Text Message", icon: "💬" },
                                    { label: "In Person",    icon: "🤝" },
                                  ].map(({ label: opt, icon }) => {
                                    const isOn = form.payment_contact === opt;
                                    return (
                                      <div key={opt} onClick={() => set("payment_contact", opt)}
                                        style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", cursor: "pointer",
                                          border: `1.5px solid ${isOn ? "#f97316" : "#e2e8f0"}`,
                                          background: isOn ? "#fff7ed" : "#fff",
                                          boxShadow: isOn ? "0 2px 6px rgba(249,115,22,0.15)" : "none" }}>
                                        <span style={{ fontSize: "0.85rem" }}>{icon}</span>
                                        <span style={{ fontSize: "0.7rem", fontWeight: isOn ? 700 : 500, color: isOn ? "#c2410c" : "#374151" }}>{opt}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Policy note */}
                          <div style={{ display: "flex", gap: "0.625rem", padding: "0.75rem 1rem", borderRadius: "0.75rem", background: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "1px solid #bfdbfe", alignItems: "flex-start" }}>
                            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 6px rgba(59,130,246,0.3)" }}>
                              <FileText size={13} color="white" />
                            </div>
                            <div>
                              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#1e40af", marginBottom: "0.2rem" }}>Document Auto-Generation</div>
                              <span style={{ fontSize: "0.67rem", color: "#3b82f6", lineHeight: 1.5 }}>Cancellation policy &amp; contract agreement documents will auto-populate based on your selections and be sent to your email.</span>
                            </div>
                          </div>
                        </div>

                        {/* ── RIGHT: Reservation summary ── */}
                        <div style={{ background: "#fff", borderRadius: "1rem", border: "1.5px solid #e2e8f0", overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.1)", position: "sticky", top: "1rem" }}>
                          {/* Header */}
                          <div style={{ padding: "1rem 1rem 0.875rem", background: "linear-gradient(145deg,#0f172a 0%,#1e3a5f 60%,#1d4ed8 100%)", position: "relative", overflow: "hidden" }}>
                            <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
                            <div style={{ position: "absolute", bottom: -10, left: -10, width: 60, height: 60, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
                            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.5rem" }}>
                              <div style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Building2 size={11} color="white" />
                              </div>
                              <span style={{ fontSize: "0.63rem", fontWeight: 700, color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Your Reservation</span>
                            </div>
                            {vendor?.name && <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "white", lineHeight: 1.2, marginBottom: "0.3rem" }}>{vendor.name}</div>}
                            {vendor?.location && (
                              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                <MapPin size={10} color="#7dd3fc" />
                                <span style={{ fontSize: "0.65rem", color: "#7dd3fc", fontWeight: 500 }}>{vendor.location}</span>
                              </div>
                            )}
                          </div>

                          {/* Summary rows */}
                          {summaryRows.length > 0 && (
                            <div style={{ padding: "0.625rem 0.875rem", display: "flex", flexDirection: "column", borderBottom: "1px solid #f1f5f9" }}>
                              {summaryRows.map((row, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "0.3rem 0", borderBottom: i < summaryRows.length - 1 ? "1px solid #f8fafc" : "none", gap: "0.5rem" }}>
                                  <span style={{ fontSize: "0.65rem", color: "#94a3b8", fontWeight: 500, flexShrink: 0 }}>{row.label}</span>
                                  <span style={{ fontSize: "0.67rem", color: "#1e293b", fontWeight: 700, textAlign: "right" }}>{row.value}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Price breakdown */}
                          <div style={{ padding: "0.75rem 0.875rem 0.5rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginBottom: "0.625rem" }}>
                              <div style={{ flex: 1, height: "1px", background: "#f1f5f9" }} />
                              <span style={{ fontSize: "0.62rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Price Breakdown</span>
                              <div style={{ flex: 1, height: "1px", background: "#f1f5f9" }} />
                            </div>
                            {[
                              { label: "Base Storage Rate",   value: "$1,200.00", sub: "per month" },
                              { label: "Handling & Admin",    value: "$180.00" },
                              { label: "Facility Access",     value: "$75.00" },
                            ].map((item, i) => (
                              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.35rem 0", borderBottom: "1px solid #f8fafc" }}>
                                <div>
                                  <div style={{ fontSize: "0.67rem", color: "#374151", fontWeight: 500 }}>{item.label}</div>
                                  {item.sub && <div style={{ fontSize: "0.58rem", color: "#94a3b8" }}>{item.sub}</div>}
                                </div>
                                <span style={{ fontSize: "0.7rem", color: "#1e293b", fontWeight: 700 }}>{item.value}</span>
                              </div>
                            ))}
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.35rem 0" }}>
                              <div style={{ fontSize: "0.67rem", color: "#374151", fontWeight: 500 }}>Taxes &amp; Fees <span style={{ fontSize: "0.58rem", color: "#94a3b8" }}>(8%)</span></div>
                              <span style={{ fontSize: "0.7rem", color: "#1e293b", fontWeight: 700 }}>$116.40</span>
                            </div>
                          </div>

                          {/* Total banner */}
                          <div style={{ margin: "0 0.75rem 0.75rem", borderRadius: "0.75rem", overflow: "hidden", boxShadow: "0 4px 12px rgba(15,23,42,0.2)" }}>
                            <div style={{ padding: "0.25rem 0.875rem", background: "linear-gradient(90deg,#1d4ed8,#4338ca)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                              <span style={{ fontSize: "0.6rem", fontWeight: 700, color: "rgba(255,255,255,0.7)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Estimated Total</span>
                            </div>
                            <div style={{ padding: "0.625rem 0.875rem", background: "linear-gradient(135deg,#0f172a,#1e3a5f)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <div>
                                <div style={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.45)", marginBottom: "0.1rem" }}>All-inclusive price</div>
                                <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.5)" }}>Final rate confirmed by vendor</div>
                              </div>
                              <div style={{ textAlign: "right" }}>
                                <span style={{ fontSize: "1.25rem", fontWeight: 900, color: "#fbbf24", letterSpacing: "-0.01em" }}>$1,571</span>
                                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#fbbf24" }}>.40</span>
                              </div>
                            </div>
                          </div>

                          {/* What's included chips */}
                          <div style={{ margin: "0 0.75rem 0.75rem", padding: "0.75rem", borderRadius: "0.75rem", background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: "1px solid #86efac" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginBottom: "0.5rem" }}>
                              <CheckCircle size={12} color="#16a34a" />
                              <span style={{ fontSize: "0.65rem", fontWeight: 800, color: "#166534", letterSpacing: "0.06em", textTransform: "uppercase" }}>What's Included</span>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.3rem" }}>
                              {[
                                { label: "Climate Control", icon: "❄️" },
                                { label: "24/7 Access",     icon: "🔓" },
                                { label: "Security Monitoring", icon: "📹" },
                                { label: "Insurance",       icon: "🛡️" },
                              ].map(({ label, icon }) => (
                                <div key={label} style={{ display: "flex", alignItems: "center", gap: "0.3rem", padding: "0.3rem 0.5rem", borderRadius: "0.5rem", background: "rgba(255,255,255,0.7)", border: "1px solid #bbf7d0" }}>
                                  <span style={{ fontSize: "0.75rem" }}>{icon}</span>
                                  <span style={{ fontSize: "0.62rem", color: "#166534", fontWeight: 700 }}>{label}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Secure footer */}
                          <div style={{ padding: "0.5rem 0.875rem", background: "linear-gradient(135deg,#f8fafc,#f1f5f9)", borderTop: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                            <Lock size={10} color="#16a34a" />
                            <span style={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 600 }}>Secured by 256-bit SSL · No charges until confirmed</span>
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                  {/* Step 5: Review */}
                  {step === 5 && (() => {
                    const vendor = location.state?.vendor || null;

                    const ReviewCard = ({ label, value, icon, accentColor }) => {
                      if (!value) return null;
                      const display = Array.isArray(value) ? value.join(", ") : value;
                      return (
                        <div style={{ display: "flex", gap: "0.625rem", padding: "0.625rem 0.75rem", borderRadius: "0.75rem", background: "#fff", border: "1px solid #f1f5f9", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", overflow: "hidden", position: "relative" }}>
                          {/* Left accent bar */}
                          <div style={{ width: 3, borderRadius: "99px", background: accentColor || "#e2e8f0", flexShrink: 0, alignSelf: "stretch" }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", marginBottom: "0.3rem" }}>
                              {icon && <span style={{ fontSize: "0.72rem" }}>{icon}</span>}
                              <span style={{ fontSize: "0.6rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</span>
                            </div>
                            <span style={{ fontSize: "0.82rem", fontWeight: 800, color: "#0f172a", lineHeight: 1.3, display: "block", wordBreak: "break-word" }}>{display}</span>
                          </div>
                        </div>
                      );
                    };

                    const sections = [
                      {
                        title: "Storage Details",
                        color: "#1d4ed8",
                        gradient: "linear-gradient(135deg,#1d4ed8,#4338ca)",
                        lightBg: "linear-gradient(135deg,#eff6ff,#e0e7ff)",
                        border: "#bfdbfe",
                        icon: "🏭",
                        fields: [
                          { label: "Product Type",      value: form.product_type,      icon: "📦" },
                          { label: "Storage Duration",  value: form.storage_duration,  icon: "⏱️" },
                          { label: "Lease Duration",    value: form.lease_duration,    icon: "📅" },
                          { label: "Temperature Zone",  value: form.temp_zone,         icon: "🌡️" },
                          { label: "Stored Products",   value: form.stored_products,   icon: "🧃" },
                          { label: "Storage Amount",    value: form.pallet_count,      icon: "📊" },
                          { label: "SKUs",              value: form.sku_count,         icon: "🔢" },
                        ],
                      },
                      {
                        title: "Schedule & Logistics",
                        color: "#7c3aed",
                        gradient: "linear-gradient(135deg,#7c3aed,#a855f7)",
                        lightBg: "linear-gradient(135deg,#f5f3ff,#ede9fe)",
                        border: "#ddd6fe",
                        icon: "🚛",
                        fields: [
                          { label: "Start Date",          value: form.start_date,       icon: "📆" },
                          { label: "End Date",            value: form.end_date,         icon: "📆" },
                          { label: "Drop-off Date",       value: form.dropoff,          icon: "📦" },
                          { label: "Can Transfer",        value: form.can_transfer,     icon: "🔄" },
                          { label: "Vendor Transport",    value: form.vendor_transport, icon: "🚚" },
                          { label: "Independent Broker",  value: form.indie_broker,     icon: "🤝" },
                          { label: "CDL Licensed",        value: form.cdl_licensed,     icon: "📋" },
                        ],
                      },
                      {
                        title: "Payment",
                        color: "#059669",
                        gradient: "linear-gradient(135deg,#059669,#10b981)",
                        lightBg: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
                        border: "#6ee7b7",
                        icon: "💳",
                        fields: [
                          { label: "Payment Method", value: form.payment_method, icon: "💳" },
                        ],
                      },
                    ];

                    return (
                      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                        {/* Hero vendor banner */}
                        <div style={{ borderRadius: "1rem", overflow: "hidden", boxShadow: "0 8px 32px rgba(15,23,42,0.2)" }}>
                          {/* Top gradient bar */}
                          <div style={{ height: 4, background: "linear-gradient(90deg,#f97316,#fbbf24,#4ade80,#38bdf8,#818cf8)" }} />
                          <div style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1rem 1.25rem", background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 55%,#1e40af 100%)", position: "relative", overflow: "hidden" }}>
                            {/* Decorative circles */}
                            <div style={{ position: "absolute", top: -30, right: 60, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
                            <div style={{ position: "absolute", bottom: -20, right: -10, width: 80, height: 80, borderRadius: "50%", background: "rgba(99,102,241,0.15)" }} />
                            {/* Icon */}
                            <div style={{ width: 52, height: 52, borderRadius: "0.875rem", background: "linear-gradient(135deg,#1d4ed8,#4338ca)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 6px 20px rgba(29,78,216,0.45)" }}>
                              <Building2 size={24} color="white" />
                            </div>
                            {/* Text */}
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: "0.6rem", fontWeight: 700, color: "rgba(255,255,255,0.4)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.25rem" }}>Reserving with</div>
                              <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "white", lineHeight: 1.2 }}>{vendor?.name || "Selected Vendor"}</div>
                              {vendor?.location && (
                                <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "0.3rem" }}>
                                  <MapPin size={11} color="#7dd3fc" />
                                  <span style={{ fontSize: "0.67rem", color: "#7dd3fc", fontWeight: 500 }}>{vendor.location}</span>
                                </div>
                              )}
                            </div>
                            {/* Ready badge */}
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem", flexShrink: 0 }}>
                              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#16a34a,#22c55e)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(22,163,74,0.45)" }}>
                                <CheckCircle size={22} color="white" />
                              </div>
                              <span style={{ fontSize: "0.6rem", color: "#4ade80", fontWeight: 800, letterSpacing: "0.05em" }}>READY</span>
                            </div>
                          </div>
                        </div>

                        {/* Alert banner */}
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "0.75rem", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "1.5px solid #fcd34d", boxShadow: "0 2px 8px rgba(252,211,77,0.2)" }}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#f59e0b,#fbbf24)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px rgba(245,158,11,0.35)" }}>
                            <span style={{ fontSize: "0.9rem" }}>👀</span>
                          </div>
                          <div>
                            <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#78350f", marginBottom: "0.15rem" }}>Final Review</div>
                            <span style={{ fontSize: "0.67rem", color: "#92400e", lineHeight: 1.45 }}>Please review your reservation details carefully before confirming. Once submitted, changes may require contacting support.</span>
                          </div>
                        </div>

                        {/* Sections */}
                        {sections.map(sec => {
                          const visibleFields = sec.fields.filter(f => f.value);
                          if (!visibleFields.length) return null;
                          return (
                            <div key={sec.title} style={{ borderRadius: "1rem", overflow: "hidden", border: `1.5px solid ${sec.border}`, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
                              {/* Section header */}
                              <div style={{ padding: "0.625rem 1rem", background: sec.lightBg, borderBottom: `1.5px solid ${sec.border}`, display: "flex", alignItems: "center", gap: "0.625rem" }}>
                                <div style={{ width: 28, height: 28, borderRadius: "0.5rem", background: sec.gradient, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 2px 6px ${sec.color}44` }}>
                                  <span style={{ fontSize: "0.85rem" }}>{sec.icon}</span>
                                </div>
                                <span style={{ fontSize: "0.78rem", fontWeight: 800, color: sec.color, letterSpacing: "0.02em" }}>{sec.title}</span>
                                <div style={{ marginLeft: "auto", padding: "0.18rem 0.6rem", borderRadius: "99px", background: sec.color, color: "white", fontSize: "0.62rem", fontWeight: 700 }}>
                                  {visibleFields.length} {visibleFields.length === 1 ? "item" : "items"}
                                </div>
                              </div>
                              {/* Fields grid */}
                              <div style={{ padding: "0.875rem", background: "linear-gradient(135deg,#fafafa,#f8fafc)", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
                                {visibleFields.map(f => <ReviewCard key={f.label} {...f} accentColor={sec.color} />)}
                              </div>
                            </div>
                          );
                        })}

                        {/* Estimated total strip */}
                        <div style={{ borderRadius: "1rem", overflow: "hidden", boxShadow: "0 6px 20px rgba(15,23,42,0.25)" }}>
                          <div style={{ height: 3, background: "linear-gradient(90deg,#fbbf24,#f97316)" }} />
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.875rem 1.25rem", background: "linear-gradient(135deg,#0f172a,#1e3a5f)" }}>
                            <div>
                              <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.4)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.2rem" }}>Estimated Total</div>
                              <div style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.35)", lineHeight: 1.4 }}>Taxes &amp; fees included · Final rate confirmed by vendor</div>
                            </div>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "0.1rem" }}>
                              <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fbbf24", alignSelf: "flex-start", marginTop: "0.3rem" }}>$</span>
                              <span style={{ fontSize: "1.75rem", fontWeight: 900, color: "#fbbf24", lineHeight: 1 }}>1,571</span>
                              <span style={{ fontSize: "1rem", fontWeight: 700, color: "#fbbf24" }}>.40</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                </div>
              )}
            </div>

            {/* Footer */}
            {!done && (
              <div style={{ padding: "0.75rem 1.25rem", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, background: "#fafafa" }}>
                <button type="button" onClick={back}
                  style={{ display: "flex", alignItems: "center", gap: "0.25rem", padding: "0.4rem 0.875rem", height: "2.25rem", background: "#fff", color: "#374151", border: "1px solid #e2e8f0", borderRadius: token.radius, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>
                  <ChevronLeft size={14} /> Back
                </button>
                <span style={{ fontSize: "0.68rem", color: "#94a3b8", fontWeight: 500 }}>{step } / {STEPS.length - 1}</span>
                {step < STEPS.length - 1 ? (
                  <button type="button" onClick={next}
                    style={{ display: "flex", alignItems: "center", gap: "0.25rem", padding: "0.4rem 0.875rem", height: "2.25rem", background: token.accentGradient, color: "#fff", border: "none", borderRadius: token.radius, fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 8px rgba(249,115,22,0.3)" }}>
                    Next <ChevronRight size={14} />
                  </button>
                ) : (
                  <button type="button" onClick={submit} disabled={isSubmitting}
                    style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0 1.25rem", height: "2.5rem", minWidth: "180px", background: isSubmitting ? "linear-gradient(135deg,#15803d,#16a34a)" : "linear-gradient(135deg,#16a34a,#22c55e)", color: "#fff", border: "none", borderRadius: token.radius, fontSize: "0.82rem", fontWeight: 700, cursor: isSubmitting ? "not-allowed" : "pointer", boxShadow: isSubmitting ? "none" : "0 3px 10px rgba(22,163,74,0.4)", transition: "all 0.2s", justifyContent: "center" }}>
                    {isSubmitting ? (
                      <>
                        <div className="spinner" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle size={15} />
                        <span>Confirm Reservation</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
            {!!submitError && (
              <div style={{ padding: "0.6rem 1.25rem", borderTop: "1px solid #fee2e2", background: "#fff1f2", color: "#b91c1c", fontSize: "0.76rem", fontWeight: 600 }}>
                {submitError}
              </div>
            )}

            {/* Full-screen overlay while submitting */}
            {isSubmitting && (
              <div style={{ position: "absolute", inset: 0, borderRadius: "1rem", background: "rgba(15,23,42,0.55)", backdropFilter: "blur(3px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem", zIndex: 50 }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#16a34a,#22c55e)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 32px rgba(22,163,74,0.45)" }}>
                  <div className="spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "white", marginBottom: "0.25rem" }}>Submitting Reservation…</div>
                  <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.6)" }}>Please wait, this may take a moment</div>
                </div>
              </div>
            )}
      </div>
    </div>
  );
}