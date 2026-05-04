import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { Package, Plus, Save, Trash2, AlertCircle, CheckCircle, X, ChevronDown, Tag, MapPin, Ruler, DollarSign, Image } from "lucide-react";
import axios from "axios";
import { colors } from "../../constants";

// ─── Global focus reset ───────────────────────────────────────────────────────
if (!document.head.querySelector('[data-sp-product-reset]')) {
  const s = document.createElement('style');
  s.setAttribute('data-sp-product-reset', '1');
  s.textContent = 'input:focus,select:focus,textarea:focus,button:focus{outline:none!important;box-shadow:none!important;}';
  document.head.appendChild(s);
}

// ─── Tokens ───────────────────────────────────────────────────────────────────
const token = {
  radius: '0.5rem',
  inputH: '2.75rem',
  border: '1px solid #d1d5db',
  borderFocus: '1.5px solid #4b5563',
  cardShadow: '0 2px 8px rgba(0,0,0,0.06)',
  labelColor: '#1a2035',
  textColor: '#111827',
  errorColor: '#dc2626',
  accentGradient: 'linear-gradient(135deg, #f97316 0%, #fbbf24 100%)',
};

const g = (cols, gap = '1rem 1.25rem') => ({ display: 'grid', gridTemplateColumns: cols, gap });

const baseInput = {
  width: '100%', height: token.inputH, padding: '0 0.875rem',
  border: token.border, borderRadius: token.radius,
  fontSize: '0.875rem', color: token.textColor, background: '#fff',
  boxSizing: 'border-box', outline: '0 none', WebkitAppearance: 'none',
  transition: 'border 0.18s', boxShadow: 'none', fontFamily: 'inherit',
};

// ─── Field components ─────────────────────────────────────────────────────────
function Field({ label, children, style, error, required }) {
  return (
    <div data-field-error={error ? "true" : undefined} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', ...style }}>
      {label && <label style={{ fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.01em', color: error ? token.errorColor : token.labelColor }}>{label}{required && <span style={{ color: token.errorColor, marginLeft: 2 }}>*</span>}</label>}
      {children}
      {error && (
        <span style={{ fontSize: '0.72rem', color: token.errorColor, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
          <AlertCircle size={11} style={{ flexShrink: 0 }} />{error}
        </span>
      )}
    </div>
  );
}

function Input({ style, allowNegative, onKeyDown, onChange, error, ...props }) {
  const [focus, setFocus] = useState(false);
  const handleKeyDown = (e) => {
    if(props.type === "number" && !allowNegative && (e.key === "-" || e.key === "e" || e.key === "E")) {
      e.preventDefault();
    }
    if(onKeyDown) onKeyDown(e);
  };
  const handleChange = (e) => {
    if(props.type === "number" && !allowNegative && e.target.value !== "" && Number(e.target.value) < 0) {
      e.target.value = "";
      if(onChange) onChange({ ...e, target: { ...e.target, value: "" } });
      return;
    }
    if(onChange) onChange(e);
  };
  const extraProps = props.type === "number" && !allowNegative ? { min: "0" } : {};
  const borderStyle = error ? `1.5px solid ${token.errorColor}` : focus ? token.borderFocus : token.border;
  return <input {...props} {...extraProps} onKeyDown={handleKeyDown} onChange={handleChange} style={{ ...baseInput, border: borderStyle, ...style }} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />;
}

function Select({ children, style, disabled, error, ...props }) {
  const [focus, setFocus] = useState(false);
  const borderStyle = error ? `1.5px solid ${token.errorColor}` : focus ? token.borderFocus : token.border;
  return (
    <div style={{ position: 'relative' }}>
      <select {...props} disabled={disabled}
        style={{ ...baseInput, appearance: 'none', paddingRight: '2.25rem', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1, border: borderStyle, ...style }}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
        {children}
      </select>
      <ChevronDown size={15} color="#9ca3af" style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
    </div>
  );
}

function Textarea({ style, error, ...props }) {
  const [focus, setFocus] = useState(false);
  const borderStyle = error ? `1.5px solid ${token.errorColor}` : focus ? token.borderFocus : token.border;
  return <textarea {...props} style={{ ...baseInput, height: 'auto', padding: '0.625rem 0.875rem', resize: 'vertical', lineHeight: '1.55', border: borderStyle, ...style }} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />;
}

// ─── Sub-section card inside product line ─────────────────────────────────────
function SubCard({ icon: Icon, title, iconColor, iconBg, children }) {
  return (
    <div style={{ border: '1px solid #eaecf2', borderRadius: '0.75rem', overflow: 'hidden', marginTop: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.75rem 1rem', borderBottom: '1px solid #f0f2f7', background: '#fafbff' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '0.4rem', background: iconBg, flexShrink: 0 }}>
          <Icon size={14} color={iconColor} strokeWidth={2.3} />
        </span>
        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1a2035' }}>{title}</span>
      </div>
      <div style={{ padding: '1rem' }}>{children}</div>
    </div>
  );
}

// ─── Constants (unchanged) ────────────────────────────────────────────────────
const CATEGORY_CONFIG = {
  COLD_WAREHOUSING: { label: "Cold Warehousing", products: ["Blast Freezer Space","Freezer Space","Cooler Space","Ambient Space"], measurements: ["Pallets","Square Foot","Cubic Foot"], priceFields: [{ key:"monthly_short_term",label:"Short-Term (<3 Months)" },{ key:"monthly_long_term",label:"Long-Term (3–12 Months)" },{ key:"monthly_extended",label:"Extended (>12 Months)" }] },
  PORTABLE_COLD_CONTAINER: { label: "Portable Cold Container", products: ["Freezer Container","Cooler Container","Combo Freezer/Fridge Container","Freezer Trailer","Cooler Trailer"], measurements: ["#"], priceFields: [{ key:"weekly_1",label:"1 Week",unit:"/week" },{ key:"weekly_2",label:"2 Weeks",unit:"/week" },{ key:"monthly_1",label:"1 Month",unit:"/week" },{ key:"monthly_3",label:">3 Months",unit:"/week" }] },
  COLD_TRUCK_RENTALS: { label: "Cold Trucking Rental", products: ["Freezer","Cooler"], measurements: ["#"], priceFields: [{ key:"weekly_1",label:"Price Per Product – 1 Week" },{ key:"weekly_2",label:"Price Per Product – 2 Weeks" },{ key:"monthly_1",label:"Price Per Product – 1 Month" },{ key:"monthly_plus",label:"Price Per Product – >1 Month" }] },
  COMMERCIAL_GENERATORS: { label: "Backup Power", products: ["Power-On-Demand Subscription","Generator Rental"], measurements: ["#"], priceFields: [{ key:"price_month",label:"Price / Month" },{ key:"price_year",label:"Price / Year" }] },
};

const CATEGORY_TO_API = { COLD_WAREHOUSING:"COLD_WAREHOUSING", PORTABLE_COLD_CONTAINER:"PORTABLE_COLD_STORAGE", COLD_TRUCK_RENTALS:"COLD_STORAGE_TRANSPORT", COMMERCIAL_GENERATORS:"PALLET_SERVICES" };
const API_TO_CATEGORY = Object.entries(CATEGORY_TO_API).reduce((acc,[k,v]) => { acc[v]=k; return acc; }, {});

const PRODUCT_TYPE_TO_API = {
  COLD_WAREHOUSING: { "Blast Freezer Space":"BLAST_FREEZER_SPACE","Freezer Space":"FREEZER_SPACE","Cooler Space":"COOLER_SPACE","Ambient Space":"AMBIENT_SPACE" },
  PORTABLE_COLD_CONTAINER: { "Freezer Container":"FREEZER_CONTAINER","Cooler Container":"COOLER_CONTAINER","Combo Freezer/Fridge Container":"COMBO_FREEZER_FRIDGE_CONTAINER","Freezer Trailer":"FREEZER_TRAILER","Cooler Trailer":"COOLER_TRAILER" },
  COLD_TRUCK_RENTALS: { "Freezer":"FREEZER","Cooler":"COOLER" },
  COMMERCIAL_GENERATORS: { "Power-On-Demand Subscription":"POWER_DEMAND_SUB","Generator Rental":"GENERATOR_RENTAL" },
};
const API_TO_PRODUCT_TYPE = {
  COLD_WAREHOUSING: { BLAST_FREEZER_SPACE:"Blast Freezer Space",FREEZER_SPACE:"Freezer Space",COOLER_SPACE:"Cooler Space",AMBIENT_SPACE:"Ambient Space" },
  PORTABLE_COLD_CONTAINER: { FREEZER_CONTAINER:"Freezer Container",COOLER_CONTAINER:"Cooler Container",COMBO_FREEZER_FRIDGE_CONTAINER:"Combo Freezer/Fridge Container",FREEZER_TRAILER:"Freezer Trailer",COOLER_TRAILER:"Cooler Trailer" },
  COLD_TRUCK_RENTALS: { FREEZER:"Freezer",COOLER:"Cooler" },
  COMMERCIAL_GENERATORS: { GENERATOR_RENTAL:"Generator Rental",POWER_DEMAND_SUB:"Power-On-Demand Subscription" },
};

const BUSINESS_TYPE_CARDS = [
  {
    categoryKey: "COLD_WAREHOUSING",
    label: "Cold Storage Warehouse",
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
    categoryKey: "PORTABLE_COLD_CONTAINER",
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
    categoryKey: "COLD_TRUCK_RENTALS",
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
    categoryKey: "COMMERCIAL_GENERATORS",
    label: "Pallet Services",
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

const getListFromPayload = (payload) => { const base=payload?.data??payload; if(Array.isArray(base))return base; if(Array.isArray(base?.list))return base.list; if(Array.isArray(base?.items))return base.items; if(Array.isArray(base?.results))return base.results; return []; };
const normalizeAddressId = (value) => { if(value===null||value===undefined||value==="")return""; const s=String(value).trim(); return s===""?"":s; };
const getAddressOptionValue = (address) => normalizeAddressId(address?.id||address?._id||address?.address_id||address?.addressId||address?.location_id||address?.locationId||address?.vendor_address_id||address?.vendorAddressId);

const PALLET_SERVICES = [
  "LPN Tracking","Cross Docking","Short-Term Storage","Custom Labeling",
  ,"Pallet Selection","Transloading",
  "Repacking","Case Picking","Blast Freezing",
];

const PRODUCT_CATEGORIES = [
  "Meat & Poultry","Seafood","Dairy Products","Fruits & Vegetables",
  "Frozen Foods","Bakery Products","Beverages","Pharmaceuticals",
  "Chemicals","Cannabis Products","Ice Cream",
];

const TEMP_PRESETS = {
  "Blast Freezer": { from: "", to: "" },
  "Freezer":       { from: "",   to: ""  },
  "Cooler":        { from: "",  to: ""  },
  "Custom":        { from: "",    to: ""    },
};

const createZone = () => ({
  id: `zone-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
  name: "Warehouse Zone",
  isOpen: true,
  temperature: "",
  tempFrom: "",
  tempTo: "",
  palletCapacity: "",
  palletServicesWhenFull: false,
  emergencyStorage: false,
  surgePremium: "",
});

const createProductLine = (categoryKey) => {
  const category = CATEGORY_CONFIG[categoryKey];
  const defaultPricing = category.priceFields.reduce((acc, f) => { acc[f.key]=""; if(categoryKey==="COLD_WAREHOUSING"||categoryKey==="PORTABLE_COLD_CONTAINER") acc[f.key+"_na"]="No"; return acc; }, {});
  return { id:`${categoryKey}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, backendId:null, categoryKey, productName:category.label, productType:category.products[0], headline:"", description:"", measurement:category.measurements[0], measurementPallet:"", measurementSquareFeet:"", measurementCubicFeet:"", maxAvailability:"", imageFile:null, imagePreview:"", contractUrl:"", vendorQuestions:"", pricing:defaultPricing, unavailableRanges:[], desiredStart:"", desiredEnd:"", availabilityResult:"", locationId:"", zones:[createZone()], acceptedProducts:[...PRODUCT_CATEGORIES], specialtyProducts:[], customProducts:[], isOpen:true, servicesOffered:{}, servicesOtherText:"", servicesOtherPrice:"", containerFleet:[{ id:`ct-${Date.now()}`, name:"Container Type", sizePreset:"custom", customSizeLabel:"", quantity:"", lengthFt:"", widthFt:"", powerType:"", tempZone:"", maxPalletHeight:"48", maxPalletHeightUnit:"in", estPallets:"", dimensionUnit:"ft", isOpen:true }], fleetMobility:[], fleetDoorOptions:[], fleetFloorType:"", fleetRequiresElectrician:"", fleetDockAccess:[], fleetPowerOptions:[], fleetConfigOpen:false, fleetMonitoring:{}, rentalMinPeriod:"", rentalServiceRadius:"", rentalRadiusUnit:"mi", rentalSurchargeTiers:[{ id:`st-${Date.now()}`, from:"", to:"", surcharge:"" }], emergencyDispatch:false, emergencyMinLeadTime:"", emergencySurgePremium:"", truckFleet:[{ id:`tr-${Date.now()}`, name:"Truck Type", sizePreset:"custom", customSizeLabel:"", quantity:"", lengthFt:"", widthFt:"", tempZone:"", estPallets:"", axels:"", dimensionUnit:"ft", isOpen:true }], truckRefrigerationUnit:"", truckFuelType:"", truckLiftgate:"", truckIntakeLeadTime:"", truckTelematics:{}, truckRentalMinPeriod:"", truckRentalServiceRadius:"", truckRentalRadiusUnit:"mi", truckRentalSurchargeTiers:[{ id:`tst-${Date.now()}`, from:"", to:"", surcharge:"" }], truckPricingShortTerm:"", truckPricingMedium:"", truckPricingLongTerm:"", truckPricingPerMile:"", truckPricingRefillCost:"", truckEmergencyDispatch:false, truckEmergencyTrucks:[], truckEmergencyMinLeadTime:"", truckEmergencySurgePremium:"" };
};

export default function SupplierProduct({ onSaveSuccess, productId, isModalView = false }) {
  const { id: routeProductId } = useParams();
  const activeProductId = productId || routeProductId;
  const navigate = useNavigate();
  const selectedIndustries = useSelector(s => s.vendor.formData?.industry || []);
  const vendorFormData = useSelector(s => s.vendor.formData);

  const [productLines, setProductLines] = useState([createProductLine("COLD_WAREHOUSING")]);
  const [originalProductLines, setOriginalProductLines] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [toast, setToast] = useState({ show:false, type:"success", message:"", id:0 });
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});

  const clearFieldError = (lineId, field) => setFieldErrors(prev => {
    const next = { ...(prev[lineId] || {}) };
    delete next[field];
    return { ...prev, [lineId]: next };
  });
  const isEditMode = !!activeProductId;

  const showToast = (message, type="success") => { if(!message)return; setToast({ show:true, type, message, id:Date.now() }); };

  useEffect(() => { if(!toast.show)return; const t=setTimeout(()=>setToast(p=>({...p,show:false})),3500); return()=>clearTimeout(t); }, [toast.show, toast.id]);

  const enabledCategories = useMemo(() => selectedIndustries.filter(c=>Boolean(CATEGORY_CONFIG[c])), [selectedIndustries]);
  const categoryOptions = useMemo(() => Object.entries(CATEGORY_CONFIG).map(([key,value])=>({key,label:value.label})), []);

  const applyCategoryDefaults = (line, categoryKey) => {
    const category = CATEGORY_CONFIG[categoryKey];
    const pricing = category.priceFields.reduce((acc,f) => { acc[f.key]=line.pricing?.[f.key]||""; return acc; }, {});
    return { ...line, categoryKey, productName:category.label, productType:category.products[0], measurement:category.measurements[0], pricing };
  };

  const buildPricingFromApi = (categoryKey, p) => {
    const pricing = {};
    if(categoryKey==="COLD_WAREHOUSING"){ pricing.monthly_short_term=p?.short_term_price?.price??p?.short_term_price??""; pricing.monthly_short_term_na=p?.short_term_price?.NA??"No"; pricing.monthly_long_term=p?.long_term_price?.price??p?.long_term_price??""; pricing.monthly_long_term_na=p?.long_term_price?.NA??"No"; pricing.monthly_extended=p?.extended_price?.price??p?.extended_price??""; pricing.monthly_extended_na=p?.extended_price?.NA??"No"; }
    if(categoryKey==="PORTABLE_COLD_CONTAINER"){ pricing.weekly_1=p?.price_1_week?.price??p?.price_1_week??""; pricing.weekly_1_na=p?.price_1_week?.NA??"No"; pricing.weekly_2=p?.price_2_weeks?.price??p?.price_2_weeks??""; pricing.weekly_2_na=p?.price_2_weeks?.NA??"No"; pricing.monthly_1=p?.price_1_month?.price??p?.price_1_month??""; pricing.monthly_1_na=p?.price_1_month?.NA??"No"; }
    if(categoryKey==="COMMERCIAL_GENERATORS"){ pricing.price_month=p?.subscription_month_price??""; pricing.price_year=p?.subscription_year_price??""; }
    return pricing;
  };

  const mapApiProductToLine = (ap) => {
    const categoryKey = API_TO_CATEGORY[ap?.product_type]||API_TO_CATEGORY[ap?.category]||ap?.product_type||ap?.category||"COLD_WAREHOUSING";
    const category = CATEGORY_CONFIG[categoryKey]||CATEGORY_CONFIG.COLD_WAREHOUSING;
    const productTypeUi = API_TO_PRODUCT_TYPE[categoryKey]?.[ap?.product_type]||ap?.product_type||category.products[0];
    const locationId = normalizeAddressId(ap?.address?.id||ap?.address?._id||ap?.address_id||ap?.addressId||ap?.location_id||ap?.locationId);
    // Restore accepted/unaccepted products from API
    const apiAccepted = Array.isArray(ap?.accepted_products) ? ap.accepted_products.map(p=>p?.name||p).filter(Boolean) : [...PRODUCT_CATEGORIES];
    const apiSpecialty = Array.isArray(ap?.accepted_products) ? ap.accepted_products.filter(p=>p?.star==="Yes"||p?.star===true).map(p=>p?.name||p).filter(Boolean) : [];
    const apiCustom = Array.isArray(ap?.custom_products) ? ap.custom_products.map((v,i)=>({ id:`cp-${Date.now()}-${i}`, value:typeof v==='string'?v:v?.name||'' })) : [];
    const apiZone = ap?.temperature_type ? [{ id:`zone-${Date.now()}`, name:"Warehouse Zone", isOpen:true, temperature:ap.temperature_type||"", tempFrom:ap.temperature_from!=null?String(ap.temperature_from):"", tempTo:ap.temperature_to!=null?String(ap.temperature_to):"", palletCapacity:String(ap.pallet_capacity||""), palletServicesWhenFull:ap.pallet_service_when_full==="Yes"||ap.pallet_service_when_full===true, emergencyStorage:ap.emergency_storage==="Yes"||ap.emergency_storage===true, surgePremium:ap.surge_premium||"" }] : [createZone()];
    // Resolve emergency container fields — both PORTABLE_COLD_STORAGE and COLD_STORAGE_TRANSPORT use flat keys
    const emergencyLeadTime = ap?.min_lead_time || "";
    const emergencySurge = ap?.surge_premium || ap?.surge || "";

    // Restore services offered for PALLET_SERVICES
    let apiServicesOffered = {};
    let apiServicesOtherText = "";
    let apiServicesOtherPrice = "";
    if(Array.isArray(ap?.serviced_offer)) {
      ap.serviced_offer.forEach(item => {
        if(PALLET_SERVICES.includes(item.service)) {
          apiServicesOffered[item.service] = item.price || "";
        } else if(item.service) {
          apiServicesOtherText = item.service;
          apiServicesOtherPrice = item.price || "";
        }
      });
    }
    return { id:`${categoryKey}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, backendId:ap?.id||null, categoryKey, productName:category.label, productType:productTypeUi, headline:ap?.product_headline||"", description:ap?.description||"", measurement:category.measurements[0], measurementPallet:ap?.measurement_pallet??"", measurementSquareFeet:ap?.measurement_square_feet??"", measurementCubicFeet:ap?.measurement_cubic_feet??"", maxAvailability:ap?.max_availability??"", imageFile:null, imagePreview:ap?.product_image||ap?.product_url||"", contractUrl:ap?.contract_agreement||"", vendorQuestions:Array.isArray(ap?.vendor_questions)?ap.vendor_questions.join("\n"):"", pricing:buildPricingFromApi(categoryKey,ap), unavailableRanges:[], desiredStart:"", desiredEnd:"", availabilityResult:"", locationId, zones:apiZone, acceptedProducts:apiAccepted, specialtyProducts:apiSpecialty, customProducts:apiCustom, minPalletOrder:String(ap?.min_pallet_order||""), maxPalletHeight:String(ap?.max_pallet_height||""), maxPalletOrder:String(ap?.max_pallet_order||""), maxTempStorageTime:String(ap?.max_storage_time||""), maxServiceDuration:ap?.maximum_duration||"", intakeLeadTime:ap?.intake_lead_time||ap?.lead_time||"", isOpen:true, servicesOffered:apiServicesOffered, servicesOtherText:apiServicesOtherText, servicesOtherPrice:apiServicesOtherPrice, containerFleet:[{ id:`ct-${Date.now()}`, name:"Container Type", sizePreset:["20ft","40ft","40ft_hc","45ft","48ft","53ft"].includes(ap?.size_preset)?ap.size_preset:(ap?.size_preset?"custom":""), customSizeLabel:["20ft","40ft","40ft_hc","45ft","48ft","53ft"].includes(ap?.size_preset)?"":ap?.size_preset||"", quantity:ap?.quantity||"", lengthFt:ap?.dimension_length||"", widthFt:ap?.dimension_width||"", powerType:ap?.power_type||"", tempZone:ap?.temperature_zone||"", maxPalletHeight:ap?.height_unit||"48", maxPalletHeightUnit:"in", estPallets:ap?.estimated_pallets||"", dimensionUnit:ap?.dimension_type||"ft", isOpen:true }], fleetMobility:Array.isArray(ap?.mobility)?ap.mobility:[], fleetDoorOptions:Array.isArray(ap?.door_option)?ap.door_option:[], fleetFloorType:ap?.floor_type||"", fleetRequiresElectrician:ap?.required_electrician||"", fleetDockAccess:Array.isArray(ap?.door_access)?ap.door_access:[], fleetPowerOptions:Array.isArray(ap?.power_options)?ap.power_options:[], fleetConfigOpen:false, fleetMonitoring:Array.isArray(ap?.monitoring_tracking)?ap.monitoring_tracking.reduce((a,k)=>{a[k]=true;return a;},{}): {}, rentalMinPeriod:ap?.min_rental_period||"", rentalServiceRadius:ap?.service_radius||"", rentalRadiusUnit:"mi", rentalSurchargeTiers:Array.isArray(ap?.distance_surcharge)&&ap.distance_surcharge.length?ap.distance_surcharge.map((s,i)=>({id:`st-${Date.now()}-${i}`,from:s.surcharge_from||"",to:s.surcharge_to||"",surcharge:s.surcharge_price||""})):[{ id:`st-${Date.now()}`, from:"", to:"", surcharge:"" }], emergencyDispatch:!!(emergencyLeadTime||emergencySurge), emergencyMinLeadTime:emergencyLeadTime, emergencySurgePremium:emergencySurge, truckFleet:[{ id:`tr-${Date.now()}`, name:"Truck Type", sizePreset:["16ft","20ft","24ft","26ft","48ft","53ft"].includes(ap?.size_preset)?ap.size_preset:(ap?.size_preset?"custom":""), customSizeLabel:["16ft","20ft","24ft","26ft","48ft","53ft"].includes(ap?.size_preset)?"":ap?.size_preset||"", quantity:ap?.quantity||"", lengthFt:ap?.dimension_length||"", widthFt:ap?.dimension_width||"", tempZone:ap?.temperature_zone||"", estPallets:ap?.estimated_pallets||"", axels:ap?.axels||"", dimensionUnit:ap?.dimension_type||"ft", isOpen:true }], truckRefrigerationUnit:ap?.refrigeration_unit||"", truckFuelType:ap?.fuel_type||"", truckLiftgate:ap?.lift_gate||"", truckIntakeLeadTime:ap?.intake_lead_time||"", truckTelematics:Array.isArray(ap?.telematics_tracking)?ap.telematics_tracking.reduce((a,k)=>{a[k]=true;return a;},{}): {}, truckRentalMinPeriod:ap?.min_rental_period||"", truckRentalServiceRadius:ap?.service_radius||"", truckRentalRadiusUnit:"mi", truckRentalSurchargeTiers:Array.isArray(ap?.distance_surcharge)&&ap.distance_surcharge.length?ap.distance_surcharge.map((s,i)=>({id:`tst-${Date.now()}-${i}`,from:s.surcharge_from||"",to:s.surcharge_to||"",surcharge:s.surcharge_price||""})):[{ id:`tst-${Date.now()}`, from:"", to:"", surcharge:"" }], truckPricingShortTerm:ap?.price_lt_1_month||"", truckPricingMedium:ap?.price_1_to_6_month||"", truckPricingLongTerm:ap?.price_gt_6_month||"", truckPricingPerMile:ap?.price_per_mile||"", truckPricingRefillCost:ap?.refill_cost||"", truckEmergencyDispatch:ap?.sprinter_van==="Yes"||false, truckEmergencyType:ap?.emergency_truck_type==="Yes"||false, truckEmergencyTrucks:[], truckEmergencyMinLeadTime:ap?.min_lead_time||"", truckEmergencySurgePremium:ap?.surge_premium||"" };
  };

  const HQ_TYPES = ['HEAD_QUARTER','HQ','HEADQUARTERS','HEADQUARTER','HEAD_OFFICE'];
  const SITE_TYPES = ['SITE','FACILITY','WAREHOUSE','LOCATION','BRANCH','STORE'];
  const isHQAddress = a => HQ_TYPES.includes((a?.address_type||'').toUpperCase());
  const isSiteAddress = a => SITE_TYPES.includes((a?.address_type||'').toUpperCase());
  const getAddressLabel = (a) => {
    const street = a.street_address || a.street || '';
    const city = a.city || '';
    const state = a.state || '';
    const zip = a.zip_code || a.postal_code || '';
    const cityStateZip = [city, state, zip].filter(Boolean).join(', ');
    if (street && cityStateZip) return `${street} - ${cityStateZip}`;
    return street || cityStateZip || '';
  };

  useEffect(() => {
    (async () => {
      try {
        setAddressesLoading(true);
        // Try the list endpoint first; fall back to the full profile endpoint
        let list = [];
        try {
          const r = await axios.get("/list/supplier/addresses");
          list = getListFromPayload(r?.data);
        } catch {}

        if (!list.length) {
          const r = await axios.get("/fetch/supplier/profile");
          const raw = r?.data?.data || r?.data || {};
          const sup = raw?.supplier || raw;
          list = Array.isArray(sup?.addresses) ? sup.addresses : [];
        }

        console.log("[SupplierProduct] addresses:", list);
        setAddresses(list);

        const defaultAddr = list.find(isSiteAddress) || list.find(isHQAddress) || list[0];
        if (defaultAddr) {
          const defaultId = getAddressOptionValue(defaultAddr);
          setProductLines(prev => prev.map(l => l.locationId ? l : { ...l, locationId: defaultId }));
        }
      } catch (err) {
        console.error("[SupplierProduct] failed to load addresses:", err);
        setAddresses([]);
      } finally {
        setAddressesLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if(!activeProductId)return;
    (async()=>{ try{ const r=await axios.get(`/fetch/supplier/product/${activeProductId}`); const ap=r?.data?.data; if(ap){ const m=[mapApiProductToLine(ap)]; setProductLines(m); setOriginalProductLines(JSON.parse(JSON.stringify(m))); } }catch{ setSaveError("Failed to fetch product details."); showToast("Failed to fetch product details.","danger"); } })();
  }, [activeProductId]);

  const addProductLine = () => {
    const def = enabledCategories[0] || "COLD_WAREHOUSING";
    const defaultAddr = addresses.find(isSiteAddress) || addresses.find(isHQAddress) || addresses[0];
    const defaultId = defaultAddr ? getAddressOptionValue(defaultAddr) : '';
    setProductLines(p => [{ ...createProductLine(def), locationId: defaultId }, ...p.map(l => ({ ...l, isOpen: false }))]);
  };
  const removeProductLine = id => setProductLines(p=>p.length<=1?p:p.filter(l=>l.id!==id));
  const updateLine = (id, updater) => setProductLines(p=>p.map(l=>l.id===id?updater(l):l));

  const toNumberMaybe = v => { if(v===""||v===null||v===undefined)return undefined; const n=Number(v); return Number.isNaN(n)?undefined:n; };

  // Build full URL for files returned as relative paths from the backend (e.g. /uploads/...)
  const resolveFileUrl = (path) => {
    if(!path) return "";
    if(path.startsWith("http") || path.startsWith("blob:")) return path;
    const base = (axios.defaults.baseURL||"").replace(/\/api\/?$/, "").replace(/\/$/, "");
    return `${base}${path}`;
  };

  // Recursively append nested objects/arrays to FormData
  const appendToFormData = (fd, prefix, data) => {
    if(data===null||data===undefined||data==="") return;
    if(data instanceof File){ fd.append(prefix, data); return; }
    if(Array.isArray(data)){ data.forEach((item,i)=>appendToFormData(fd,`${prefix}[${i}]`,item)); return; }
    if(typeof data==='object'){ Object.entries(data).forEach(([k,v])=>appendToFormData(fd,`${prefix}[${k}]`,v)); return; }
    fd.append(prefix, String(data));
  };

  const mapLineToPayload = (line) => {
    const productType = CATEGORY_TO_API[line.categoryKey] || line.categoryKey;
    const addressId = (() => { const n=normalizeAddressId(line.locationId); const p=Number(n); return Number.isNaN(p)?n:p; })();

    // Accepted / unaccepted products
    const accepted = line.acceptedProducts || [];
    const specialty = line.specialtyProducts || [];
    const unaccepted = PRODUCT_CATEGORIES.filter(p => !accepted.includes(p));

    const payload = {
      product_type: productType,
      product_headline: line.headline || "",
      description: line.description || "",
      address_id: addressId,
      accepted_products: accepted.map(name => ({ name, star: specialty.includes(name) ? "Yes" : "No" })),
      unAccepted_products: unaccepted.map(name => ({ name, star: "false" })),
      custom_products: (line.customProducts||[]).map(cp=>cp.value).filter(Boolean),
    };

    // — COLD_WAREHOUSING —
    if(line.categoryKey === "COLD_WAREHOUSING") {
      const zone = (line.zones||[])[0] || {};
      payload.temperature_type = zone.temperature || "";
      payload.temperature_from = zone.tempFrom || "";
      payload.temperature_to = zone.tempTo || "";
      payload.pallet_capacity = zone.palletCapacity || "";
      payload.pallet_service_when_full = zone.palletServicesWhenFull ? "Yes" : "No";
      payload.emergency_storage  = zone.emergencyStorage ? "Yes" : "No";
      if (zone.emergencyStorage && zone.surgePremium) payload.surge_premium = zone.surgePremium;
      payload.min_pallet_order = line.minPalletOrder || "";
      payload.max_pallet_height = line.maxPalletHeight || "";
      payload.intake_lead_time = line.intakeLeadTime || "";
      payload.short_term_price = { price: Number(line.pricing?.monthly_short_term) || 0, NA: line.pricing?.monthly_short_term_na || "No" };
      payload.long_term_price  = { price: Number(line.pricing?.monthly_long_term) || 0, NA: line.pricing?.monthly_long_term_na || "No" };
      payload.extended_price   = { price: Number(line.pricing?.monthly_extended) || 0, NA: line.pricing?.monthly_extended_na || "No" };
    }

    // — PORTABLE_COLD_CONTAINER (PORTABLE_COLD_STORAGE) —
    if(line.categoryKey === "PORTABLE_COLD_CONTAINER") {
      const ct = (line.containerFleet||[])[0] || {};
      payload.size_preset        = ct.sizePreset === "custom" ? (ct.customSizeLabel || "custom") : (ct.sizePreset || "");
      payload.quantity           = ct.quantity || "";
      payload.dimension_type     = ct.dimensionUnit || "";
      payload.dimension_length   = ct.lengthFt || "";
      payload.dimension_width    = ct.widthFt || "";
      payload.power_type         = ct.powerType || "";
      payload.temperature_zone   = ct.tempZone || "";
      payload.height_unit        = ct.maxPalletHeight || "";
      payload.estimated_pallets  = ct.estPallets || "";
      payload.mobility           = line.fleetMobility || [];
      payload.door_option        = line.fleetDoorOptions || [];
      payload.floor_type         = line.fleetFloorType || "";
      payload.door_access        = line.fleetDockAccess || [];
      payload.required_electrician = line.fleetRequiresElectrician || "";
      payload.power_options      = line.fleetPowerOptions || [];
      payload.monitoring_tracking = Object.entries(line.fleetMonitoring||{}).filter(([,v])=>v).map(([k])=>k);
      payload.lead_time          = line.intakeLeadTime || "";
      payload.min_rental_period  = line.rentalMinPeriod || "";
      payload.service_radius     = line.rentalServiceRadius || "";
      payload.distance_surcharge = (line.rentalSurchargeTiers||[]).filter(t=>t.from||t.to||t.surcharge).map(t=>({ surcharge_from:t.from||"", surcharge_to:t.to||"", surcharge_price:t.surcharge||"" }));
      payload.price_1_week       = { price: Number(line.pricing?.weekly_1) || 0, NA: line.pricing?.weekly_1_na || "No" };
      payload.price_2_weeks      = { price: Number(line.pricing?.weekly_2) || 0, NA: line.pricing?.weekly_2_na || "No" };
      payload.price_1_month      = { price: Number(line.pricing?.monthly_1) || 0, NA: line.pricing?.monthly_1_na || "No" };
      payload.min_lead_time      = line.emergencyMinLeadTime || "";
      payload.surge_premium      = line.emergencySurgePremium || "";
    }

    // — COLD_TRUCK_RENTALS (COLD_STORAGE_TRANSPORT) —
    if(line.categoryKey === "COLD_TRUCK_RENTALS") {
      const tr = (line.truckFleet||[])[0] || {};
      payload.size_preset        = tr.sizePreset === "custom" ? (tr.customSizeLabel || "custom") : (tr.sizePreset || "");
      payload.quantity           = tr.quantity || "";
      payload.dimension_type     = tr.dimensionUnit || "";
      payload.dimension_length   = tr.lengthFt || "";
      payload.dimension_width    = tr.widthFt || "";
      payload.estimated_pallets  = tr.estPallets || "";
      payload.temperature_zone   = tr.tempZone || "";
      payload.axels              = tr.axels || "";
      payload.refrigeration_unit = line.truckRefrigerationUnit || "";
      payload.fuel_type          = line.truckFuelType || "";
      payload.lift_gate          = line.truckLiftgate || "";
      payload.intake_lead_time   = line.truckIntakeLeadTime || "";
      payload.telematics_tracking = Object.entries(line.truckTelematics||{}).filter(([,v])=>v).map(([k])=>k);
      payload.min_rental_period  = line.truckRentalMinPeriod || "";
      payload.service_radius     = line.truckRentalServiceRadius || "";
      payload.distance_surcharge = (line.truckRentalSurchargeTiers||[]).filter(t=>t.from||t.to||t.surcharge).map(t=>({ surcharge_from:t.from||"", surcharge_to:t.to||"", surcharge_price:t.surcharge||"" }));
      payload.price_lt_1_month   = line.truckPricingShortTerm  || "";
      payload.price_1_to_6_month = line.truckPricingMedium     || "";
      payload.price_gt_6_month   = line.truckPricingLongTerm   || "";
      payload.price_per_mile     = line.truckPricingPerMile    || "";
      payload.refill_cost        = line.truckPricingRefillCost || "";
      payload.sprinter_van         = line.truckEmergencyDispatch ? "Yes" : "No";
      payload.emergency_truck_type = line.truckEmergencyType ? "Yes" : "No";
      payload.min_lead_time        = line.truckEmergencyMinLeadTime || "";
      payload.surge_premium        = line.truckEmergencySurgePremium || "";
    }

    // — COMMERCIAL_GENERATORS (PALLET_SERVICES) —
    if(line.categoryKey === "COMMERCIAL_GENERATORS") {
      const zone = (line.zones||[])[0] || {};
      payload.temperature_type   = zone.temperature || "";
      payload.temperature_from   = zone.tempFrom || "";
      payload.temperature_to     = zone.tempTo || "";
      payload.pallet_capacity        = zone.palletCapacity || "";
      payload.pallet_service_when_full = zone.palletServicesWhenFull ? "Yes" : "No";
      payload.emergency_storage      = zone.emergencyStorage ? "Yes" : "No";
      if (zone.emergencyStorage && zone.surgePremium) payload.surge_premium = zone.surgePremium;
      payload.custom_products        = (line.customProducts||[]).map(cp=>cp.value).filter(Boolean);
      payload.maximum_duration   = line.maxServiceDuration || "";
      const servicedOffer = Object.entries(line.servicesOffered||{}).map(([service, price]) => ({ service, price: price||"" }));
      if(line.servicesOtherText) servicedOffer.push({ service: line.servicesOtherText, price: line.servicesOtherPrice||"" });
      payload.serviced_offer     = servicedOffer;
      payload.min_pallet_order   = line.minPalletOrder || "";
      payload.max_pallet_height  = line.maxPalletHeight || "";
      payload.max_pallet_order   = line.maxPalletOrder || "";
      payload.intake_lead_time   = line.intakeLeadTime || "";
      payload.max_storage_time   = line.maxTempStorageTime || "";
    }

    return payload;
  };

  const hasChanges = () => originalProductLines.length>0 && JSON.stringify(productLines)!==JSON.stringify(originalProductLines);
  const hasValidData = () => productLines.some(l => l.locationId);

  const handleSaveProducts = async () => {
    if(isSaving) return;
    setIsSaving(true); setSaveError(""); setFieldErrors({});
    try {
      /* ── Frontend field-level validation ── */
      const errors = {};
      let hasErrors = false;
      productLines.forEach(line => {
        const e = {};
        if (!line.locationId || line.locationId === "") e.locationId = "Please select a location";
        if (!line.headline?.trim()) e.headline = "Product headline is required";
        if (!line.description?.trim()) e.description = "Description is required";
        if (line.categoryKey === "PORTABLE_COLD_CONTAINER") {
          (line.containerFleet || []).forEach((ct, ci) => {
            if (!ct.sizePreset)   e[`fleet_${ci}_sizePreset`]   = "Size preset is required";
            if (!ct.quantity)     e[`fleet_${ci}_quantity`]     = "Quantity is required";
            if (!ct.estPallets)   e[`fleet_${ci}_estPallets`]   = "MAX recommended pallets is required";
          });
        }
        if (line.categoryKey === "COLD_TRUCK_RENTALS") {
          (line.truckFleet || []).forEach((tf, ti) => {
            if (!tf.quantity)   e[`truck_${ti}_quantity`]    = "Quantity is required";
            if (!tf.estPallets) e[`truck_${ti}_estPallets`]  = "MAX recommended pallets is required";
          });
        }
        if (line.categoryKey === "COLD_WAREHOUSING" || line.categoryKey === "COMMERCIAL_GENERATORS") {
          (line.zones || []).forEach((z, zi) => {
            if (!z.temperature) e[`zone_${zi}_temperature`] = "Temperature type is required";
            if (z.tempFrom === "" || z.tempFrom == null) e[`zone_${zi}_tempFrom`] = "Start temperature is required";
            if (z.tempTo === "" || z.tempTo == null) e[`zone_${zi}_tempTo`] = "End temperature is required";
            if (!z.palletCapacity || z.palletCapacity === "") e[`zone_${zi}_palletCapacity`] = "Pallet capacity is required";
          });
        }
        if (Object.keys(e).length > 0) { errors[line.id] = e; hasErrors = true; }
      });
      if (hasErrors) {
        setFieldErrors(errors);
        const allMsgs = Object.values(errors).flatMap(fe => Object.values(fe));
        const uniqueMsgs = [...new Set(allMsgs)];
        uniqueMsgs.forEach((msg, i) => { setTimeout(() => showToast(msg, "danger"), i * 3700); });
        setIsSaving(false);
        setTimeout(() => {
          const el = document.querySelector('[data-field-error="true"]');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 50);
        return;
      }

      const fd = new FormData();
      if(isEditMode) {
        // PUT: flat fields — no products[i] wrapper
        const line = productLines[0];
        const payload = mapLineToPayload(line);
        Object.entries(payload).forEach(([k, v]) => appendToFormData(fd, k, v));
        if(line.imageFile) {
          fd.append("product_image", line.imageFile);
        } else if(!line.imagePreview) {
          fd.append("product_image", "");
        }
        if(line.contractFile) {
          fd.append("contract_agreement", line.contractFile);
        } else if(!line.contractUrl) {
          fd.append("contract_agreement", "");
        }
      } else {
        // POST: products[i] array wrapper
        productLines.forEach((line, i) => {
          const payload = mapLineToPayload(line);
          Object.entries(payload).forEach(([k, v]) => appendToFormData(fd, `products[${i}][${k}]`, v));
          if(line.imageFile)    fd.append(`products[${i}][product_image]`, line.imageFile);
          if(line.contractFile) fd.append(`products[${i}][contract_agreement]`, line.contractFile);
        });
      }

      if(isEditMode) {
        await axios.put(`/update/supplier/product/${activeProductId}`, fd, { headers:{ "Content-Type":"multipart/form-data" } });
        showToast("Product updated successfully.", "success");
        if(typeof onSaveSuccess === "function") { onSaveSuccess(); return; }
        window.scrollTo({ top:0, behavior:"smooth" });
        setTimeout(() => { localStorage.setItem("supplierDashboardActiveTab","products"); navigate("/supplier/dashboard"); }, 1000);
      } else {
        await axios.post("/add/supplier/product", fd, { headers:{ "Content-Type":"multipart/form-data" } });
        showToast("Products saved successfully.", "success");
        if(typeof onSaveSuccess === "function") { onSaveSuccess(); return; }
        const def = enabledCategories[0] || "COLD_WAREHOUSING";
        setProductLines([createProductLine(def)]); setOriginalProductLines([createProductLine(def)]);
        window.scrollTo({ top:0, behavior:"smooth" });
      }
    } catch(err) {
      const be = err?.response?.data?.errors;
      const fm = Array.isArray(be) && be.length > 0 ? be[0]?.msg || be[0]?.message : "";
      const sc = err?.response?.status;
      const bm = err?.response?.data?.message || err?.response?.data?.error;
      const br = typeof err?.response?.data === "string" ? err.response.data : "";
      const msg = fm || (sc && (bm||br) ? `[${sc}] ${bm||br}` : "") || "Failed to save products.";
      showToast(msg, "danger");
      /* ── Map backend errors to inline field errors ── */
      if (Array.isArray(be) && be.length > 0) {
        const mapped = {};
        be.forEach(e => {
          const path = e.path || e.param || "";
          const errMsg = e.msg || e.message || "Invalid value";
          const multiMatch = path.match(/products\[(\d+)\]\[(.+)\]/);
          if (multiMatch) {
            const idx = parseInt(multiMatch[1]);
            const field = multiMatch[2];
            const lineId = productLines[idx]?.id;
            if (lineId) { mapped[lineId] = mapped[lineId] || {}; mapped[lineId][field] = errMsg; }
          } else if (path) {
            const lineId = productLines[0]?.id;
            if (lineId) { mapped[lineId] = mapped[lineId] || {}; mapped[lineId][path] = errMsg; }
          }
        });
        if (Object.keys(mapped).length > 0) setFieldErrors(mapped);
      }
    } finally { setIsSaving(false); }
  };

  const saveDisabled = isSaving||productLines.length===0||!hasValidData();

  return (
    <div
      style={{
        minHeight: isModalView ? "auto" : "100vh",
        background: isModalView
          ? "transparent"
          : `linear-gradient(135deg, #f0f4ff 0%, #f8f9fc 100%)`,
        paddingTop: isModalView ? "0" : "100px",
        paddingBottom: isModalView ? "0" : "4rem",
      }}
    >

      {/* Toast */}
      {toast.show && (
        <div style={{ position:"fixed", top:"90px", right:"20px", zIndex:2500, minWidth:"300px", maxWidth:"460px", borderRadius:"0.8rem", border:`1px solid ${toast.type==="danger"?"rgba(220,38,38,0.25)":"rgba(22,163,74,0.25)"}`, background:toast.type==="danger"?"linear-gradient(135deg,#fff6f6,#ffeaea)":"linear-gradient(135deg,#f3fff6,#eaffef)", color:toast.type==="danger"?"#991b1b":"#166534", boxShadow:"0 14px 30px rgba(0,0,0,0.16)", display:"flex", alignItems:"center", gap:"0.75rem", padding:"0.9rem 1rem", overflow:"hidden", animation:"toastIn 0.28s ease-out" }}>
          <style>{`@keyframes toastIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}} @keyframes toastProg{from{transform:scaleX(1)}to{transform:scaleX(0)}}`}</style>
          <div style={{ width:"28px", height:"28px", borderRadius:"999px", display:"flex", alignItems:"center", justifyContent:"center", background:toast.type==="danger"?"rgba(220,38,38,0.14)":"rgba(22,163,74,0.14)", flexShrink:0 }}>
            {toast.type==="danger"?<AlertCircle size={16}/>:<CheckCircle size={16}/>}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:"0.7rem", letterSpacing:"0.4px", textTransform:"uppercase", opacity:0.85, fontWeight:700, marginBottom:"0.1rem" }}>{toast.type==="danger"?"Error":"Success"}</div>
            <div style={{ fontWeight:600, lineHeight:1.35, wordBreak:"break-word", fontSize:"0.875rem" }}>{toast.message}</div>
          </div>
          <button type="button" onClick={()=>setToast(p=>({...p,show:false}))} style={{ border:"none", background:"transparent", color:"inherit", cursor:"pointer", display:"flex", opacity:0.75, padding:0 }}><X size={16}/></button>
          <div style={{ position:"absolute", left:0, right:0, bottom:0, height:"3px", background:toast.type==="danger"?"linear-gradient(90deg,#ef4444,#f87171)":"linear-gradient(90deg,#16a34a,#4ade80)", transformOrigin:"left", animation:"toastProg 3.5s linear forwards" }} />
        </div>
      )}

      <div
        style={{
          maxWidth: isModalView ? "1220px" : "1100px",
          margin: "0 auto",
          padding: isModalView ? "0 0.5rem 0.5rem" : "0 1.5rem",
        }}
      >

        {/* Page header */}
        <div style={{ marginBottom:"1.5rem" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"0.375rem" }}>
            <span style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"40px", height:"40px", borderRadius:"0.625rem", background:token.accentGradient, flexShrink:0 }}>
              <Package size={20} color="#fff" strokeWidth={2.2} />
            </span>
            <h1 style={{ margin:0, fontSize:"1.375rem", fontWeight:800, color:"#1a2035" }}>{isEditMode?"Update Product / Category":"Add Products / Category"}</h1>
          </div>
          <p style={{ margin:"0 0 0 52px", fontSize:"0.8125rem", color:"#9ca3af" }}>Add each product type as a separate product line. Categories are enabled based on your selected vendor industries.</p>
        </div>


        {/* Toolbar */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
          <span style={{ fontSize:"0.8125rem", color:"#6b7280", fontWeight:500 }}>{productLines.length} product line{productLines.length!==1?"s":""}</span>
          {!isEditMode && (
            <button type="button" onClick={addProductLine}
              style={{ padding:"0 1rem", height:token.inputH, background:token.accentGradient, color:"#fff", border:"none", borderRadius:token.radius, fontWeight:700, fontSize:"0.8125rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.4rem", boxShadow:"0 3px 10px rgba(249,115,22,0.35)" }}>
              <Plus size={15} strokeWidth={2.5} /> Add Product Line
            </button>
          )}
        </div>

        {/* Empty state */}
        {enabledCategories.length===0 && productLines.length===0 && (
          <div style={{ padding:"2rem", borderRadius:"0.875rem", border:"1px solid #eaecf2", background:"#fff", textAlign:"center", color:"#9ca3af", fontSize:"0.875rem" }}>
            No product categories enabled. Please select vendor categories in your profile first.
          </div>
        )}

        {/* Product lines */}
        {productLines.map((line, index) => {
          const category = CATEGORY_CONFIG[line.categoryKey];
          return (
            <div
              key={line.id}
              style={{
                background: "#fff",
                borderRadius: "0.875rem",
                marginBottom: "1.25rem",
                boxShadow: "0 4px 16px rgba(17,71,134,0.1)",
                border: `1px solid ${colors.polynesianBlue}30`,
                overflow: "hidden",
              }}
            >
              {/* Card header — accordion toggle */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "1rem 1.5rem",
                  background: `linear-gradient(135deg, #3a6fc4 0%, #4d84d6 100%)`,
                  borderBottom: line.isOpen
                    ? `1px solid ${colors.polynesianBlue}40`
                    : "none",
                  cursor: "pointer",
                  userSelect: "none",
                }}
                onClick={() =>
                  updateLine(line.id, (prev) => ({
                    ...prev,
                    isOpen: !prev.isOpen,
                  }))
                }
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                  }}
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "32px",
                      height: "32px",
                      borderRadius: "0.5rem",
                      background: "rgba(255,255,255,0.18)",
                      flexShrink: 0,
                    }}
                  >
                    <Package size={15} color="#fff" strokeWidth={2.3} />
                  </span>
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: "1rem",
                        fontWeight: 700,
                        color: "#fff",
                        lineHeight: 1.3,
                      }}
                    >
                      Product {index + 1}
                    </h2>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.72rem",
                        color: "rgba(255,255,255,0.7)",
                        marginTop: "0.1rem",
                      }}
                    >
                      {category.label}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                  }}
                >
                  <ChevronDown
                    size={16}
                    color="rgba(255,255,255,0.8)"
                    style={{
                      transition: "transform 0.2s",
                      transform: line.isOpen
                        ? "rotate(0deg)"
                        : "rotate(-90deg)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeProductLine(line.id);
                    }}
                    disabled={productLines.length === 1}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      padding: "0.3rem 0.75rem",
                      border: "1px solid rgba(255,255,255,0.35)",
                      borderRadius: "0.4rem",
                      background: "rgba(255,255,255,0.15)",
                      color: "#fff",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      cursor:
                        productLines.length === 1 ? "not-allowed" : "pointer",
                      opacity: productLines.length === 1 ? 0.4 : 1,
                    }}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              {line.isOpen && (
                <div style={{ padding: "0.75rem 1rem" }}>
                  {/* Business Type */}
                  <div style={{ marginBottom: "1.25rem" }}>
                    <label
                      style={{
                        fontSize: "0.8125rem",
                        fontWeight: 700,
                        letterSpacing: "0.01em",
                        color: token.labelColor,
                        display: "block",
                        marginBottom: "0.625rem",
                      }}
                    >
                      Business Type <span style={{ color: "#dc2626" }}>*</span>
                    </label>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        gap: "10px",
                      }}
                    >
                      {BUSINESS_TYPE_CARDS.map((bt) => {
                        const selected = line.categoryKey === bt.categoryKey;
                        return (
                          <button
                            key={bt.categoryKey}
                            type="button"
                            onClick={() =>
                              updateLine(line.id, (prev) =>
                                applyCategoryDefaults(prev, bt.categoryKey),
                              )
                            }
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
                              backgroundColor: selected
                                ? `${colors.polynesianBlue}08`
                                : "white",
                              color: colors.oxfordBlue,
                              transition:
                                "border-color 0.18s, background-color 0.18s, box-shadow 0.18s",
                              boxShadow: selected
                                ? `0 0 0 3px ${colors.polynesianBlue}22`
                                : "0 1px 3px rgba(0,0,0,0.06)",
                              textAlign: "left",
                            }}
                          >
                            <div
                              style={{
                                width: "40px",
                                height: "40px",
                                flexShrink: 0,
                                borderRadius: "8px",
                                backgroundColor: selected
                                  ? `${colors.polynesianBlue}15`
                                  : colors.gray[50],
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition: "background-color 0.18s",
                              }}
                            >
                              {bt.icon}
                            </div>
                            <span
                              style={{
                                fontSize: "12px",
                                fontWeight: selected ? "600" : "400",
                                lineHeight: "1.35",
                                color: selected
                                  ? colors.polynesianBlue
                                  : colors.oxfordBlue,
                              }}
                            >
                              {bt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Product & Type */}
                  <SubCard
                    icon={Tag}
                    title="Product Details"
                    iconColor="#7c3aed"
                    iconBg="#f3efff"
                  >
                    <div style={g("repeat(2, 1fr)")}>
                      {/* <Field label="Product Type">
                      <Select value={line.productType} onChange={e=>updateLine(line.id,prev=>({...prev,productType:e.target.value}))}>
                        {category.products.map(p=><option key={p} value={p}>{p}</option>)}
                      </Select>
                    </Field> */}

                      <Field
                        label="Product Headline"
                        required
                        error={
                          fieldErrors[line.id]?.headline ||
                          fieldErrors[line.id]?.product_headline
                        }
                      >
                         <p
                          style={{
                            margin: "0.15rem 0 0",
                            fontSize: "0.75rem",
                            color: "#9ca3af",
                          }}
                        >
                          {"e.g. - Freezer Warehouse Space"}
                        </p>
                        <Input
                          value={line.headline || ""}
                          error={
                            !!(
                              fieldErrors[line.id]?.headline ||
                              fieldErrors[line.id]?.product_headline
                            )
                          }
                          onChange={(e) => {
                            clearFieldError(line.id, "headline");
                            clearFieldError(line.id, "product_headline");
                            updateLine(line.id, (prev) => ({
                              ...prev,
                              headline: e.target.value,
                            }));
                          }}
                          placeholder="Enter a short headline for your product"
                        />
                       
                      </Field>
                      <Field
                        label="Description"
                        required
                        error={fieldErrors[line.id]?.description}
                      >
                        <p
                          style={{
                            margin: "0.15rem 0 0",
                            fontSize: "0.75rem",
                            color: "#9ca3af",
                          }}
                        >
                          {
                            "e.g. - Short-Term only freezer warehouse space with emergency availability."
                          }
                        </p>
                        <Textarea
                          value={line.description}
                          error={!!fieldErrors[line.id]?.description}
                          onChange={(e) => {
                            clearFieldError(line.id, "description");
                            updateLine(line.id, (prev) => ({
                              ...prev,
                              description: e.target.value,
                            }));
                          }}
                          rows={1}
                          placeholder="Fill in product description"
                        />
                      
                      </Field>
                    </div>
                  </SubCard>

                  {/* Location */}
                  <SubCard
                    icon={MapPin}
                    title="Location"
                    iconColor={
                      fieldErrors[line.id]?.locationId
                        ? token.errorColor
                        : "#059669"
                    }
                    iconBg={  
                      fieldErrors[line.id]?.locationId ? "#fef2f2" : "#ecfdf5"
                    }
                  >
                    {addressesLoading ? (
                      <small style={{ color: "#9ca3af", fontSize: "0.7rem" }}>
                        Loading location…
                      </small>
                    ) : addresses.length === 0 ? (
                      <small style={{ color: "#9ca3af", fontSize: "0.7rem" }}>
                        No facility location found. Add one in your supplier
                        profile.
                      </small>
                    ) : (
                      (() => {
                        const addr =
                          addresses.find(
                            (a) => getAddressOptionValue(a) === line.locationId,
                          ) ||
                          addresses.find(isSiteAddress) ||
                          addresses.find(isHQAddress) ||
                          addresses[0];
                        return (
                          <>
                            <span
                              style={{
                                fontWeight: 700,
                                fontSize: "0.9375rem",
                                color: "#1a2035",
                              }}
                            >
                              {addr ? getAddressLabel(addr) : "—"}
                            </span>
                            {fieldErrors[line.id]?.locationId && (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 3,
                                  marginTop: 4,
                                  fontSize: "0.72rem",
                                  color: token.errorColor,
                                  fontWeight: 600,
                                }}
                              >
                                <AlertCircle size={11} />
                                {fieldErrors[line.id].locationId}
                              </div>
                            )}
                          </>
                        );
                      })()
                    )}
                  </SubCard>

                  {/* Container Fleet — only for Portable Cold Storage */}
                  {line.categoryKey === "PORTABLE_COLD_CONTAINER" && (
                    <div
                      style={{
                        border: "1px solid #eaecf2",
                        borderRadius: "0.75rem",
                        overflow: "hidden",
                        marginTop: "1rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "0.75rem 1rem",
                          borderBottom: "1px solid #f0f2f7",
                          background: "#fafbff",
                        }}
                      >
                        <div>
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 700,
                              color: "#1a2035",
                            }}
                          >
                            Container Fleet
                          </span>
                          <p
                            style={{
                              margin: "0.15rem 0 0",
                              fontSize: "0.75rem",
                              color: "#9ca3af",
                            }}
                          >
                            Add each type of container you offer. Pallet
                            capacity is auto-estimated from dimensions — you can
                            override it.
                          </p>
                        </div>
                        {/* <button type="button" onClick={() => updateLine(line.id, prev => ({ ...prev, containerFleet: [...(prev.containerFleet||[]).map(c=>({...c,isOpen:false})), { id:`ct-${Date.now()}`, name:`Container Type ${(prev.containerFleet||[]).length+1}`, sizePreset:"", quantity:"", lengthFt:"", widthFt:"", powerType:"", tempZone:"", maxPalletHeight:"48", maxPalletHeightUnit:"in", estPallets:"", dimensionUnit:"ft", isOpen:true }] }))}
                        style={{ display:'flex', alignItems:'center', gap:'0.35rem', background:colors.polynesianBlue, color:'#fff', border:'none', borderRadius:'0.5rem', padding:'0.4rem 0.875rem', fontSize:'0.8rem', fontWeight:600, cursor:'pointer' }}>
                        <span style={{ fontSize:'1rem', lineHeight:1 }}>+</span> Add Container
                      </button> */}
                      </div>
                      <div
                        style={{
                          padding: "0.75rem 1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.75rem",
                        }}
                      >
                        {(line.containerFleet || []).map((ct, ci) => (
                          <div
                            key={ct.id}
                            style={{
                              border: "1px solid #e5e9f2",
                              borderRadius: "0.625rem",
                              overflow: "hidden",
                            }}
                          >
                            {/* Container header — click to toggle */}
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "0.5rem 0.875rem",
                                background: "#f5f7fc",
                                borderBottom: ct.isOpen
                                  ? "1px solid #e5e9f2"
                                  : "none",
                                cursor: "pointer",
                                userSelect: "none",
                              }}
                              onClick={() =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  containerFleet: prev.containerFleet.map(
                                    (c, i) =>
                                      i === ci
                                        ? { ...c, isOpen: !c.isOpen }
                                        : c,
                                  ),
                                }))
                              }
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 36 36"
                                  fill="none"
                                >
                                  <rect
                                    x="3"
                                    y="9"
                                    width="26"
                                    height="16"
                                    rx="2"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                  />
                                  <circle
                                    cx="9"
                                    cy="28"
                                    r="3"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                  />
                                  <circle
                                    cx="23"
                                    cy="28"
                                    r="3"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                  />
                                </svg>
                                <input
                                  value={ct.name}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      containerFleet: prev.containerFleet.map(
                                        (c, i) =>
                                          i === ci
                                            ? { ...c, name: e.target.value }
                                            : c,
                                      ),
                                    }))
                                  }
                                  style={{
                                    border: "none",
                                    outline: "none",
                                    background: "transparent",
                                    fontSize: "0.8375rem",
                                    fontWeight: 600,
                                    color: "#1a2035",
                                    minWidth: 0,
                                    flex: 1,
                                    cursor: "text",
                                  }}
                                />
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                {(line.containerFleet || []).length > 1 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        containerFleet:
                                          prev.containerFleet.filter(
                                            (_, i) => i !== ci,
                                          ),
                                      }));
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                      color: "#ef4444",
                                      padding: "0.25rem",
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                                      <path d="M10 11v6M14 11v6" />
                                      <path d="M9 6V4h6v2" />
                                    </svg>
                                  </button>
                                )}
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#9ca3af"
                                  strokeWidth="2.5"
                                  style={{
                                    transform: ct.isOpen
                                      ? "rotate(180deg)"
                                      : "rotate(0deg)",
                                    transition: "transform 0.2s",
                                  }}
                                >
                                  <polyline points="6 9 12 15 18 9" />
                                </svg>
                              </div>
                            </div>
                            {/* Container fields */}
                            {ct.isOpen && (
                              <div
                                style={{
                                  padding: "0.875rem 1rem",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "0.75rem",
                                }}
                              >
                                {/* Row 1: Size Preset + Quantity */}
                                <div style={g("repeat(2,1fr)")}>
                                  <Field
                                    label="Size Preset"
                                    required
                                    error={
                                      fieldErrors[line.id]?.[
                                        `fleet_${ci}_sizePreset`
                                      ] || fieldErrors[line.id]?.size_preset
                                    }
                                  >
                                    <Select
                                      error={
                                        !!(
                                          fieldErrors[line.id]?.[
                                            `fleet_${ci}_sizePreset`
                                          ] || fieldErrors[line.id]?.size_preset
                                        )
                                      }
                                      value={ct.sizePreset}
                                      onChange={(e) => {
                                        clearFieldError(
                                          line.id,
                                          `fleet_${ci}_sizePreset`,
                                        );
                                        clearFieldError(line.id, "size_preset");
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          containerFleet:
                                            prev.containerFleet.map((c, i) =>
                                              i === ci
                                                ? {
                                                    ...c,
                                                    sizePreset: e.target.value,
                                                    customSizeLabel: "",
                                                  }
                                                : c,
                                            ),
                                        }));
                                      }}
                                    >
                                      <option value="">Select size...</option>
                                      <option value="20ft">
                                        20 ft Standard
                                      </option>
                                      <option value="40ft">
                                        40 ft Standard
                                      </option>
                                      <option value="40ft_hc">
                                        40 ft High Cube
                                      </option>
                                      <option value="45ft">45 ft</option>
                                      <option value="48ft">
                                        48 ft Trailer
                                      </option>
                                      <option value="53ft">
                                        53 ft Trailer
                                      </option>
                                      <option value="custom">Custom</option>
                                    </Select>
                                  </Field>
                                  <Field
                                    label="Quantity"
                                    required
                                    error={
                                      fieldErrors[line.id]?.[
                                        `fleet_${ci}_quantity`
                                      ] || fieldErrors[line.id]?.quantity
                                    }
                                  >
                                    <Input
                                      type="number"
                                      min="0"
                                      error={
                                        !!(
                                          fieldErrors[line.id]?.[
                                            `fleet_${ci}_quantity`
                                          ] || fieldErrors[line.id]?.quantity
                                        )
                                      }
                                      value={ct.quantity}
                                      onChange={(e) => {
                                        clearFieldError(
                                          line.id,
                                          `fleet_${ci}_quantity`,
                                        );
                                        clearFieldError(line.id, "quantity");
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          containerFleet:
                                            prev.containerFleet.map((c, i) =>
                                              i === ci
                                                ? {
                                                    ...c,
                                                    quantity: e.target.value,
                                                  }
                                                : c,
                                            ),
                                        }));
                                      }}
                                      placeholder="0"
                                    />
                                  </Field>
                                </div>
                                {/* Row 2: Dimensions + Power Type */}
                                <div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      marginBottom: "0.375rem",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        color: "#6b7280",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.04em",
                                      }}
                                    >
                                      Dimensions ({ct.dimensionUnit || "ft"})
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          containerFleet:
                                            prev.containerFleet.map((c, i) =>
                                              i === ci
                                                ? {
                                                    ...c,
                                                    dimensionUnit:
                                                      c.dimensionUnit === "ft"
                                                        ? "m"
                                                        : "ft",
                                                  }
                                                : c,
                                            ),
                                        }))
                                      }
                                      style={{
                                        fontSize: "0.7rem",
                                        color: colors.polynesianBlue,
                                        background: `${colors.polynesianBlue}12`,
                                        border: "none",
                                        borderRadius: "0.375rem",
                                        padding: "0.2rem 0.5rem",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                      }}
                                    >
                                      Switch to{" "}
                                      {ct.dimensionUnit === "ft" ? "m" : "ft"}
                                    </button>
                                  </div>
                                  <div style={g("repeat(3,1fr)")}>
                                    <Field label="Length">
                                      <Input
                                        type="number"
                                        min="0"
                                        value={ct.lengthFt}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            containerFleet:
                                              prev.containerFleet.map((c, i) =>
                                                i === ci
                                                  ? {
                                                      ...c,
                                                      lengthFt: e.target.value,
                                                    }
                                                  : c,
                                              ),
                                          }))
                                        }
                                        placeholder="0"
                                      />
                                    </Field>
                                    <Field label="Width">
                                      <Input
                                        type="number"
                                        min="0"
                                        value={ct.widthFt}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            containerFleet:
                                              prev.containerFleet.map((c, i) =>
                                                i === ci
                                                  ? {
                                                      ...c,
                                                      widthFt: e.target.value,
                                                    }
                                                  : c,
                                              ),
                                          }))
                                        }
                                        placeholder="0"
                                      />
                                    </Field>
                                    <Field label="Power Type">
                                      <Select
                                        value={ct.powerType}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            containerFleet:
                                              prev.containerFleet.map((c, i) =>
                                                i === ci
                                                  ? {
                                                      ...c,
                                                      powerType: e.target.value,
                                                    }
                                                  : c,
                                              ),
                                          }))
                                        }
                                      >
                                        <option value="">Select</option>
                                        <option value="electric">
                                          Electric
                                        </option>
                                        <option value="diesel">Diesel</option>
                                        <option value="natural_gas">
                                          Natural Gas
                                        </option>
                                        <option value="solar">Solar</option>
                                      </Select>
                                    </Field>
                                  </div>
                                </div>
                                {/* Row 3: Temp Zone + Max Pallet Height + Est. Pallets */}
                                <div style={g("repeat(3,1fr)")}>
                                  <Field label="Temp Zone" required>
                                    <Select
                                      value={ct.tempZone}
                                      onChange={(e) =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          containerFleet:
                                            prev.containerFleet.map((c, i) =>
                                              i === ci
                                                ? {
                                                    ...c,
                                                    tempZone: e.target.value,
                                                  }
                                                : c,
                                            ),
                                        }))
                                      }
                                    >
                                      <option value="">Select...</option>
                                      <option value="frozen">
                                        Frozen (≤ -10°F)
                                      </option>
                                      <option value="freezer">
                                        Freezer (0°F – 32°F)
                                      </option>
                                      <option value="cooler">
                                        Cooler (33°F – 41°F)
                                      </option>
                                      <option value="produce">
                                        Produce (42°F – 55°F)
                                      </option>
                                      <option value="multi">Multi-Temp</option>
                                    </Select>
                                  </Field>
                                  <Field label="Max Pallet Height">
                                    <div
                                      style={{
                                        display: "flex",
                                        gap: "0.375rem",
                                      }}
                                    >
                                      <Input
                                        type="number"
                                        min="0"
                                        value={ct.maxPalletHeight}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            containerFleet:
                                              prev.containerFleet.map((c, i) =>
                                                i === ci
                                                  ? {
                                                      ...c,
                                                      maxPalletHeight:
                                                        e.target.value,
                                                    }
                                                  : c,
                                              ),
                                          }))
                                        }
                                        placeholder="48"
                                        style={{ flex: 1 }}
                                      />
                                      <Select
                                        value={ct.maxPalletHeightUnit || "in"}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            containerFleet:
                                              prev.containerFleet.map((c, i) =>
                                                i === ci
                                                  ? {
                                                      ...c,
                                                      maxPalletHeightUnit:
                                                        e.target.value,
                                                    }
                                                  : c,
                                              ),
                                          }))
                                        }
                                        style={{
                                          width: "56px",
                                          padding: "0.45rem 0.25rem",
                                        }}
                                      >
                                        <option value="in">in</option>
                                        <option value="cm">cm</option>
                                      </Select>
                                    </div>
                                  </Field>
                                  <Field
                                    label="MAX Recommended Pallets"
                                    required
                                    error={
                                      fieldErrors[line.id]?.[
                                        `fleet_${ci}_estPallets`
                                      ]
                                    }
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        gap: "0.375rem",
                                        alignItems: "center",
                                      }}
                                    >
                                      <Input
                                        type="number"
                                        min="0"
                                        error={
                                          !!fieldErrors[line.id]?.[
                                            `fleet_${ci}_estPallets`
                                          ]
                                        }
                                        value={ct.estPallets}
                                        onChange={(e) => {
                                          clearFieldError(
                                            line.id,
                                            `fleet_${ci}_estPallets`,
                                          );
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            containerFleet:
                                              prev.containerFleet.map((c, i) =>
                                                i === ci
                                                  ? {
                                                      ...c,
                                                      estPallets:
                                                        e.target.value,
                                                    }
                                                  : c,
                                              ),
                                          }));
                                        }}
                                        placeholder=""
                                        style={{ flex: 1 }}
                                      />
                                      {/* <button type="button" onClick={() => {
                                    const l = parseFloat(ct.lengthFt)||0; const w = parseFloat(ct.widthFt)||0;
                                    const est = l && w ? Math.floor((l * w) / 16) : '';
                                    updateLine(line.id, prev => ({ ...prev, containerFleet: prev.containerFleet.map((c,i)=>i===ci?{...c,estPallets:String(est)}:c) }));
                                  }} style={{ fontSize:'0.7rem', color:colors.polynesianBlue, background:`${colors.polynesianBlue}12`, border:'none', borderRadius:'0.375rem', padding:'0.35rem 0.5rem', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>Edit</button> */}
                                    </div>
                                  </Field>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}

                        {/* MOBILITY — fleet level */}
                        {(() => {
                          const MOBILITY_OPTIONS = [
                            "Flatbed Truck",
                            "Caster Wheels",
                            "Towable (Chassis)",
                            "Crane Liftable",
                            "Forklift Pockets",
                          ];
                          const toggleMobility = (val) =>
                            updateLine(line.id, (prev) => ({
                              ...prev,
                              fleetMobility: (
                                prev.fleetMobility || []
                              ).includes(val)
                                ? (prev.fleetMobility || []).filter(
                                    (v) => v !== val,
                                  )
                                : [...(prev.fleetMobility || []), val],
                            }));
                          return (
                            <div
                              style={{
                                borderTop: "1px solid #f0f2f7",
                                paddingTop: "0.875rem",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.8125rem",
                                  fontWeight: 700,
                                  color: token.labelColor,
                                  display: "block",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                Mobility
                              </span>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "0.4rem",
                                }}
                              >
                                {MOBILITY_OPTIONS.map((opt) => {
                                  const sel = (
                                    line.fleetMobility || []
                                  ).includes(opt);
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => toggleMobility(opt)}
                                      style={{
                                        padding: "0.3rem 0.75rem",
                                        borderRadius: "999px",
                                        border: `1.5px solid ${sel ? colors.polynesianBlue : "#d1d5db"}`,
                                        background: sel
                                          ? `${colors.polynesianBlue}12`
                                          : "#fff",
                                        color: sel
                                          ? colors.polynesianBlue
                                          : "#374151",
                                        fontSize: "0.78rem",
                                        fontWeight: sel ? 600 : 400,
                                        cursor: "pointer",
                                        transition: "all 0.15s",
                                      }}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {/* CONFIGURATION OPTIONS — fleet level accordion */}
                        {(() => {
                          const DOOR_OPTIONS = [
                            "Roll-Up Door",
                            "Single Swing",
                            "Double Swing (Barn)",
                            "Personnel Side Door",
                          ];
                          const DOCK_OPTIONS = [
                            'Dock Height (~48")',
                            "Ground Level",
                            "Ramp Available",
                          ];
                          const POWER_OPTIONS = [
                            "Single Phase (208/230V)",
                            "Three Phase (380-460V)",
                            "Diesel Generator",
                            "Hybrid (Gen + Battery)",
                          ];
                          const togglePill = (field, val) =>
                            updateLine(line.id, (prev) => ({
                              ...prev,
                              [field]: (prev[field] || []).includes(val)
                                ? (prev[field] || []).filter((v) => v !== val)
                                : [...(prev[field] || []), val],
                            }));
                          const PillGroup = ({ label, field, options }) => (
                            <div style={{ marginBottom: "0.625rem" }}>
                              <span
                                style={{
                                  fontSize: "0.8125rem",
                                  fontWeight: 700,
                                  color: token.labelColor,
                                  display: "block",
                                  marginBottom: "0.35rem",
                                }}
                              >
                                {label}
                              </span>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: "0.4rem",
                                }}
                              >
                                {options.map((opt) => {
                                  const sel = (line[field] || []).includes(opt);
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => togglePill(field, opt)}
                                      style={{
                                        padding: "0.3rem 0.75rem",
                                        borderRadius: "999px",
                                        border: `1.5px solid ${sel ? colors.polynesianBlue : "#d1d5db"}`,
                                        background: sel
                                          ? `${colors.polynesianBlue}12`
                                          : "#fff",
                                        color: sel
                                          ? colors.polynesianBlue
                                          : "#374151",
                                        fontSize: "0.78rem",
                                        fontWeight: sel ? 600 : 400,
                                        cursor: "pointer",
                                        transition: "all 0.15s",
                                      }}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                          return (
                            <div
                              style={{
                                border: "1px solid #e5e9f2",
                                borderRadius: "0.5rem",
                                overflow: "hidden",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.4rem",
                                  padding: "0.5rem 0.75rem",
                                  background: "#f8f9fc",
                                  cursor: "pointer",
                                  userSelect: "none",
                                }}
                                onClick={() =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    fleetConfigOpen: !prev.fleetConfigOpen,
                                  }))
                                }
                              >
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#9ca3af"
                                  strokeWidth="2.5"
                                  style={{
                                    transform: line.fleetConfigOpen
                                      ? "rotate(0deg)"
                                      : "rotate(-90deg)",
                                    transition: "transform 0.2s",
                                    flexShrink: 0,
                                  }}
                                >
                                  <polyline points="6 9 12 15 18 9" />
                                </svg>
                                <span
                                  style={{
                                    fontSize: "0.8125rem",
                                    fontWeight: 600,
                                    color: "#374151",
                                  }}
                                >
                                  Configuration Options
                                </span>
                              </div>
                              {line.fleetConfigOpen && (
                                <div
                                  style={{
                                    padding: "0.75rem 0.875rem",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "0.25rem",
                                  }}
                                >
                                  <PillGroup
                                    label="Door Options"
                                    field="fleetDoorOptions"
                                    options={DOOR_OPTIONS}
                                  />
                                  <div style={g("repeat(2,1fr)")}>
                                    <Field label="Floor Type">
                                      <Select
                                        value={line.fleetFloorType || ""}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            fleetFloorType: e.target.value,
                                          }))
                                        }
                                      >
                                        <option value="">
                                          Select floor type...
                                        </option>
                                        <option value="wood">Wood</option>
                                        <option value="aluminum">
                                          Aluminum
                                        </option>
                                        <option value="steel">Steel</option>
                                        <option value="composite">
                                          Composite
                                        </option>
                                      </Select>
                                    </Field>
                                    <Field label="Requires Electrician for Install/Uninstall?">
                                      <Select
                                        value={
                                          line.fleetRequiresElectrician || ""
                                        }
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            fleetRequiresElectrician:
                                              e.target.value,
                                          }))
                                        }
                                      >
                                        <option value="">Select</option>
                                        <option value="Yes">Yes</option>
                                        <option value="No">No</option>
                                      </Select>
                                    </Field>
                                  </div>
                                  <PillGroup
                                    label="Dock Access"
                                    field="fleetDockAccess"
                                    options={DOCK_OPTIONS}
                                  />
                                  <PillGroup
                                    label="Power Options"
                                    field="fleetPowerOptions"
                                    options={POWER_OPTIONS}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* MONITORING & TRACKING — fleet level */}
                        {(() => {
                          const MONITORING_OPTIONS = [
                            "Temperature Alerts",
                            "Humidity Monitoring",
                            "Door Open/Close Alerts",
                            "GPS Tracking",
                            "Remote Dashboard",
                            "Compliance Logging",
                          ];
                          const toggleMonitor = (key) =>
                            updateLine(line.id, (prev) => {
                              const m = { ...(prev.fleetMonitoring || {}) };
                              m[key] = !m[key];
                              return { ...prev, fleetMonitoring: m };
                            });
                          return (
                            <div
                              style={{
                                borderTop: "1px solid #f0f2f7",
                                paddingTop: "0.875rem",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.8125rem",
                                  fontWeight: 700,
                                  color: token.labelColor,
                                  display: "block",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                Monitoring &amp; Tracking
                              </span>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "0",
                                }}
                              >
                                {MONITORING_OPTIONS.map((opt) => {
                                  const on = !!(line.fleetMonitoring || {})[
                                    opt
                                  ];
                                  return (
                                    <div
                                      key={opt}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        padding: "0.5rem 0.25rem",
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontSize: "0.8375rem",
                                          color: "#374151",
                                        }}
                                      >
                                        {opt}
                                      </span>
                                      {/* Toggle switch */}
                                      <div
                                        onClick={() => toggleMonitor(opt)}
                                        style={{
                                          width: "40px",
                                          height: "22px",
                                          borderRadius: "999px",
                                          background: on
                                            ? colors.polynesianBlue
                                            : "#d1d5db",
                                          cursor: "pointer",
                                          position: "relative",
                                          transition: "background 0.2s",
                                          flexShrink: 0,
                                        }}
                                      >
                                        <div
                                          style={{
                                            position: "absolute",
                                            top: "3px",
                                            left: on ? "21px" : "3px",
                                            width: "16px",
                                            height: "16px",
                                            borderRadius: "50%",
                                            background: "#fff",
                                            transition: "left 0.2s",
                                            boxShadow:
                                              "0 1px 3px rgba(0,0,0,0.2)",
                                          }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Truck Fleet — only for Cold Chain Transport */}
                  {line.categoryKey === "COLD_TRUCK_RENTALS" && (
                    <div
                      style={{
                        border: "1px solid #eaecf2",
                        borderRadius: "0.75rem",
                        overflow: "hidden",
                        marginTop: "1rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "0.75rem 1rem",
                          borderBottom: "1px solid #f0f2f7",
                          background: "#fafbff",
                        }}
                      >
                        <div>
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 700,
                              color: "#1a2035",
                            }}
                          >
                            Truck Fleet
                          </span>
                          <p
                            style={{
                              margin: "0.15rem 0 0",
                              fontSize: "0.75rem",
                              color: "#9ca3af",
                            }}
                          >
                            Add each type of truck in your fleet. Pallet
                            capacity is auto-estimated from cargo dimensions —
                            you can override it.
                          </p>
                        </div>
                        {/* <button type="button" onClick={() => updateLine(line.id, prev => ({ ...prev, truckFleet: [...(prev.truckFleet||[]).map(t=>({...t,isOpen:false})), { id:`tr-${Date.now()}`, name:`Truck Type ${(prev.truckFleet||[]).length+1}`, sizePreset:"", quantity:"", lengthFt:"", widthFt:"", tempZone:"", estPallets:"", axels:"", dimensionUnit:"ft", isOpen:true }] }))}
                        style={{ display:'flex', alignItems:'center', gap:'0.35rem', background:colors.polynesianBlue, color:'#fff', border:'none', borderRadius:'0.5rem', padding:'0.4rem 0.875rem', fontSize:'0.8rem', fontWeight:600, cursor:'pointer' }}>
                        <span style={{ fontSize:'1rem', lineHeight:1 }}>+</span> Add Truck
                      </button> */}
                      </div>
                      <div
                        style={{
                          padding: "0.75rem 1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.75rem",
                        }}
                      >
                        {(line.truckFleet || []).map((tr, ti) => (
                          <div
                            key={tr.id}
                            style={{
                              border: "1px solid #e5e9f2",
                              borderRadius: "0.625rem",
                              overflow: "hidden",
                            }}
                          >
                            {/* Truck header */}
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "0.5rem 0.875rem",
                                background: "#f5f7fc",
                                borderBottom: tr.isOpen
                                  ? "1px solid #e5e9f2"
                                  : "none",
                                cursor: "pointer",
                                userSelect: "none",
                              }}
                              onClick={() =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  truckFleet: prev.truckFleet.map((t, i) =>
                                    i === ti ? { ...t, isOpen: !t.isOpen } : t,
                                  ),
                                }))
                              }
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 36 36"
                                  fill="none"
                                >
                                  <rect
                                    x="2"
                                    y="10"
                                    width="22"
                                    height="15"
                                    rx="2"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                  />
                                  <path
                                    d="M24 14h5l4 5v6h-9V14z"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                    strokeLinejoin="round"
                                  />
                                  <circle
                                    cx="8"
                                    cy="28"
                                    r="3"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                  />
                                  <circle
                                    cx="28"
                                    cy="28"
                                    r="3"
                                    stroke={colors.polynesianBlue}
                                    strokeWidth="2"
                                    fill="none"
                                  />
                                </svg>
                                <input
                                  value={tr.name}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      truckFleet: prev.truckFleet.map((t, i) =>
                                        i === ti
                                          ? { ...t, name: e.target.value }
                                          : t,
                                      ),
                                    }))
                                  }
                                  style={{
                                    border: "none",
                                    outline: "none",
                                    background: "transparent",
                                    fontSize: "0.8375rem",
                                    fontWeight: 600,
                                    color: "#1a2035",
                                    minWidth: 0,
                                    flex: 1,
                                    cursor: "text",
                                  }}
                                />
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                {(line.truckFleet || []).length > 1 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        truckFleet: prev.truckFleet.filter(
                                          (_, i) => i !== ti,
                                        ),
                                      }));
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                      color: "#ef4444",
                                      padding: "0.25rem",
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                                      <path d="M10 11v6M14 11v6" />
                                      <path d="M9 6V4h6v2" />
                                    </svg>
                                  </button>
                                )}
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="#9ca3af"
                                  strokeWidth="2.5"
                                  style={{
                                    transform: tr.isOpen
                                      ? "rotate(180deg)"
                                      : "rotate(0deg)",
                                    transition: "transform 0.2s",
                                  }}
                                >
                                  <polyline points="6 9 12 15 18 9" />
                                </svg>
                              </div>
                            </div>
                            {/* Truck fields */}
                            {tr.isOpen && (
                              <div
                                style={{
                                  padding: "0.875rem 1rem",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "0.75rem",
                                }}
                              >
                                {/* Row 1: Size Preset + Quantity */}
                                <div style={g("repeat(2,1fr)")}>
                                  <Field label="Size Preset" required>
                                    <Select
                                      value={tr.sizePreset}
                                      onChange={(e) =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          truckFleet: prev.truckFleet.map(
                                            (t, i) =>
                                              i === ti
                                                ? {
                                                    ...t,
                                                    sizePreset: e.target.value,
                                                    customSizeLabel: "",
                                                  }
                                                : t,
                                          ),
                                        }))
                                      }
                                    >
                                      <option value="">Select size...</option>
                                      <option value="16ft">16 ft</option>
                                      <option value="20ft">20 ft</option>
                                      <option value="24ft">24 ft</option>
                                      <option value="26ft">26 ft</option>
                                      <option value="48ft">
                                        48 ft Trailer
                                      </option>
                                      <option value="53ft">
                                        53 ft Trailer
                                      </option>
                                      <option value="custom">Custom</option>
                                    </Select>
                                  </Field>
                                  <Field
                                    label="Quantity"
                                    required
                                    error={
                                      fieldErrors[line.id]?.[
                                        `truck_${ti}_quantity`
                                      ] || fieldErrors[line.id]?.quantity
                                    }
                                  >
                                    <Input
                                      type="number"
                                      min="0"
                                      error={
                                        !!(
                                          fieldErrors[line.id]?.[
                                            `truck_${ti}_quantity`
                                          ] || fieldErrors[line.id]?.quantity
                                        )
                                      }
                                      value={tr.quantity}
                                      onChange={(e) => {
                                        clearFieldError(
                                          line.id,
                                          `truck_${ti}_quantity`,
                                        );
                                        clearFieldError(line.id, "quantity");
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          truckFleet: prev.truckFleet.map(
                                            (t, i) =>
                                              i === ti
                                                ? {
                                                    ...t,
                                                    quantity: e.target.value,
                                                  }
                                                : t,
                                          ),
                                        }));
                                      }}
                                      placeholder="0"
                                    />
                                  </Field>
                                </div>
                                {/* Cargo Dimensions */}
                                <div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      marginBottom: "0.375rem",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        color: "#6b7280",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.04em",
                                      }}
                                    >
                                      Cargo Dimensions (
                                      {tr.dimensionUnit || "ft"})
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          truckFleet: prev.truckFleet.map(
                                            (t, i) =>
                                              i === ti
                                                ? {
                                                    ...t,
                                                    dimensionUnit:
                                                      t.dimensionUnit === "ft"
                                                        ? "m"
                                                        : "ft",
                                                  }
                                                : t,
                                          ),
                                        }))
                                      }
                                      style={{
                                        fontSize: "0.7rem",
                                        color: colors.polynesianBlue,
                                        background: `${colors.polynesianBlue}12`,
                                        border: "none",
                                        borderRadius: "0.375rem",
                                        padding: "0.2rem 0.5rem",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                      }}
                                    >
                                      Switch to{" "}
                                      {tr.dimensionUnit === "ft" ? "m" : "ft"}
                                    </button>
                                  </div>
                                  <div style={g("repeat(2,1fr)")}>
                                    <Field label="Length">
                                      <Input
                                        type="number"
                                        min="0"
                                        value={tr.lengthFt}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            truckFleet: prev.truckFleet.map(
                                              (t, i) =>
                                                i === ti
                                                  ? {
                                                      ...t,
                                                      lengthFt: e.target.value,
                                                    }
                                                  : t,
                                            ),
                                          }))
                                        }
                                        placeholder="0"
                                      />
                                    </Field>
                                    <Field label="Width">
                                      <Input
                                        type="number"
                                        min="0"
                                        value={tr.widthFt}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            truckFleet: prev.truckFleet.map(
                                              (t, i) =>
                                                i === ti
                                                  ? {
                                                      ...t,
                                                      widthFt: e.target.value,
                                                    }
                                                  : t,
                                            ),
                                          }))
                                        }
                                        placeholder="0"
                                      />
                                    </Field>
                                  </div>
                                </div>
                                {/* Row 3: Temp Zone + Est. Pallets + Axels */}
                                <div style={g("repeat(3,1fr)")}>
                                  <Field label="Temp Zone" required>
                                    <Select
                                      value={tr.tempZone}
                                      onChange={(e) =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          truckFleet: prev.truckFleet.map(
                                            (t, i) =>
                                              i === ti
                                                ? {
                                                    ...t,
                                                    tempZone: e.target.value,
                                                  }
                                                : t,
                                          ),
                                        }))
                                      }
                                    >
                                      <option value="">Select...</option>
                                      <option value="frozen">
                                        Frozen (≤ -10°F)
                                      </option>
                                      <option value="freezer">
                                        Freezer (0°F – 32°F)
                                      </option>
                                      <option value="cooler">
                                        Cooler (33°F – 41°F)
                                      </option>
                                      <option value="produce">
                                        Produce (42°F – 55°F)
                                      </option>
                                      <option value="multi">Multi-Temp</option>
                                    </Select>
                                  </Field>
                                  <Field
                                    label="MAX Recommended Pallets"
                                    required
                                    error={
                                      fieldErrors[line.id]?.[
                                        `truck_${ti}_estPallets`
                                      ]
                                    }
                                  >
                                    <Input
                                      type="number"
                                      min="0"
                                      error={
                                        !!fieldErrors[line.id]?.[
                                          `truck_${ti}_estPallets`
                                        ]
                                      }
                                      value={tr.estPallets}
                                      onChange={(e) => {
                                        clearFieldError(
                                          line.id,
                                          `truck_${ti}_estPallets`,
                                        );
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          truckFleet: prev.truckFleet.map(
                                            (t, i) =>
                                              i === ti
                                                ? {
                                                    ...t,
                                                    estPallets: e.target.value,
                                                  }
                                                : t,
                                          ),
                                        }));
                                      }}
                                      placeholder="48"
                                    />
                                  </Field>
                                  <Field label="Axels">
                                    <Select
                                      value={tr.axels}
                                      onChange={(e) =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          truckFleet: prev.truckFleet.map(
                                            (t, i) =>
                                              i === ti
                                                ? {
                                                    ...t,
                                                    axels: e.target.value,
                                                  }
                                                : t,
                                          ),
                                        }))
                                      }
                                    >
                                      <option value="">Select...</option>
                                      <option value="2">2 Axels</option>
                                      <option value="3">3 Axels</option>
                                      <option value="4">4 Axels</option>
                                      <option value="5">5 Axels</option>
                                      <option value="6">6 Axels</option>
                                    </Select>
                                  </Field>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}

                        {/* Refrigeration / Fuel / Liftgate + Normal Intake Lead Time */}
                        <div
                          style={{
                            borderTop: "1px solid #f0f2f7",
                            paddingTop: "0.875rem",
                            ...g("repeat(4,1fr)"),
                          }}
                        >
                          <Field label="Refrigeration Unit">
                            <Select
                              value={line.truckRefrigerationUnit || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  truckRefrigerationUnit: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select unit...</option>
                              <option value="thermo_king">Thermo King</option>
                              <option value="carrier">Carrier</option>
                              <option value="daikin">Daikin</option>
                              <option value="other">Other</option>
                            </Select>
                          </Field>
                          <Field label="Fuel Type">
                            <Select
                              value={line.truckFuelType || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  truckFuelType: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select fuel type...</option>
                              <option value="diesel">Diesel</option>
                              <option value="gasoline">Gasoline</option>
                              <option value="electric">Electric</option>
                              <option value="hybrid">Hybrid</option>
                              <option value="cng">CNG</option>
                            </Select>
                          </Field>
                          <Field label="Liftgate">
                            <Select
                              value={line.truckLiftgate || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  truckLiftgate: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select liftgate...</option>
                              <option value="none">None</option>
                              <option value="rail">Rail Gate</option>
                              <option value="tuck_under">Tuck Under</option>
                              <option value="column">Column Lift</option>
                            </Select>
                          </Field>
                          <Field label="Normal Intake Lead Time">
                            <Select
                              value={line.truckIntakeLeadTime || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  truckIntakeLeadTime: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select...</option>
                              <option value="same_day">Same Day</option>
                              <option value="1_day">1 Day</option>
                              <option value="2_3_days">2–3 Days</option>
                              <option value="1_week">1 Week</option>
                              <option value="2_weeks">2 Weeks</option>
                              <option value="1_month">1 Month</option>
                            </Select>
                          </Field>
                        </div>

                        {/* Telematics & Tracking */}
                        <div
                          style={{
                            borderTop: "1px solid #f0f2f7",
                            paddingTop: "0.875rem",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.8125rem",
                              fontWeight: 700,
                              color: token.labelColor,
                              display: "block",
                              marginBottom: "0.5rem",
                            }}
                          >
                            Telematics &amp; Tracking
                          </span>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "0",
                            }}
                          >
                            {[
                              "GPS Tracking",
                              "Temp Monitoring",
                              "ELD Compliant",
                              "Dash Cam",
                            ].map((opt) => {
                              const on = !!(line.truckTelematics || {})[opt];
                              return (
                                <div
                                  key={opt}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "0.5rem 0.25rem",
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: "0.8375rem",
                                      color: "#374151",
                                    }}
                                  >
                                    {opt}
                                  </span>
                                  <div
                                    onClick={() =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        truckTelematics: {
                                          ...(prev.truckTelematics || {}),
                                          [opt]: !prev.truckTelematics?.[opt],
                                        },
                                      }))
                                    }
                                    style={{
                                      width: "40px",
                                      height: "22px",
                                      borderRadius: "999px",
                                      background: on
                                        ? colors.polynesianBlue
                                        : "#d1d5db",
                                      cursor: "pointer",
                                      position: "relative",
                                      transition: "background 0.2s",
                                      flexShrink: 0,
                                    }}
                                  >
                                    <div
                                      style={{
                                        position: "absolute",
                                        top: "3px",
                                        left: on ? "21px" : "3px",
                                        width: "16px",
                                        height: "16px",
                                        borderRadius: "50%",
                                        background: "#fff",
                                        transition: "left 0.2s",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Storage Zones & Capacity — for Cold Storage Warehouse & Pallet Services */}
                  {(line.categoryKey === "COLD_WAREHOUSING" ||
                    line.categoryKey === "COMMERCIAL_GENERATORS") && (
                    <div
                      style={{
                        border: "1px solid #eaecf2",
                        borderRadius: "0.75rem",
                        overflow: "hidden",
                        marginTop: "1rem",
                      }}
                    >
                      {/* Header */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "0.75rem 1rem",
                          borderBottom: "1px solid #f0f2f7",
                          background: "#fafbff",
                        }}
                      >
                        <div>
                          <span
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 700,
                              color: "#1a2035",
                            }}
                          >
                            Storage Zones &amp; Capacity
                          </span>
                          <p
                            style={{
                              margin: "0.15rem 0 0",
                              fontSize: "0.75rem",
                              color: "#9ca3af",
                            }}
                          >
                            Define each cold storage zone. Set temperature,
                            capacity, and assign products per zone.
                          </p>
                        </div>
                        {/* <button type="button"
                      onClick={() => updateLine(line.id, prev => ({ ...prev, zones: [...prev.zones, createZone()] }))}
                      style={{ padding:'0 0.875rem', height:'2.25rem', background:token.accentGradient, color:'#fff', border:'none', borderRadius:token.radius, fontWeight:700, fontSize:'0.78rem', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.35rem', boxShadow:'0 2px 8px rgba(249,115,22,0.3)', flexShrink:0 }}>
                      <Plus size={13} strokeWidth={2.5} /> Add Zone
                    </button> */}
                      </div>

                      <div
                        style={{
                          padding: "1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "1rem",
                        }}
                      >
                        {(line.zones || []).map((zone, zi) => (
                          <div
                            key={zone.id}
                            style={{
                              border: "1px solid #e5e7eb",
                              borderRadius: "0.625rem",
                              overflow: "hidden",
                            }}
                          >
                            {/* Zone accordion header */}
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                background: "#f8faff",
                                borderBottom: zone.isOpen
                                  ? "1px solid #e5e7eb"
                                  : "none",
                                padding: "0",
                                cursor: "pointer",
                              }}
                              onClick={() =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  zones: prev.zones.map((z, i) =>
                                    i === zi ? { ...z, isOpen: !z.isOpen } : z,
                                  ),
                                }))
                              }
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                  padding: "0.6rem 1rem",
                                }}
                              >
                                <ChevronDown
                                  size={15}
                                  color="#6b7280"
                                  style={{
                                    transition: "transform 0.2s",
                                    transform: zone.isOpen
                                      ? "rotate(0deg)"
                                      : "rotate(-90deg)",
                                    flexShrink: 0,
                                  }}
                                />
                                <input
                                  value={zone.name}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) =>
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      zones: prev.zones.map((z, i) =>
                                        i === zi
                                          ? { ...z, name: e.target.value }
                                          : z,
                                      ),
                                    }))
                                  }
                                  style={{
                                    border: "none",
                                    background: "transparent",
                                    fontSize: "0.875rem",
                                    fontWeight: 600,
                                    color: "#1a2035",
                                    outline: "none",
                                    minWidth: "120px",
                                    maxWidth: "200px",
                                    cursor: "text",
                                  }}
                                />
                              </div>
                              {(line.zones || []).length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      zones: prev.zones.filter(
                                        (_, i) => i !== zi,
                                      ),
                                    }));
                                  }}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.25rem",
                                    padding: "0.4rem 0.75rem",
                                    border: "none",
                                    background: "transparent",
                                    color: "#ef4444",
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    marginRight: "0.25rem",
                                  }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>

                            {zone.isOpen && (
                              <div
                                style={{
                                  padding: "1rem",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "0.875rem",
                                }}
                              >
                                {/* Temperature */}
                                <div>
                                  <label
                                    style={{
                                      fontSize: "0.8125rem",
                                      fontWeight: 700,
                                      color:
                                        fieldErrors[line.id]?.[
                                          `zone_${zi}_temperature`
                                        ] ||
                                        fieldErrors[line.id]?.temperature_type
                                          ? token.errorColor
                                          : token.labelColor,
                                      display: "block",
                                      marginBottom: "0.5rem",
                                    }}
                                  >
                                    Temperature
                                    <span
                                      style={{
                                        color: token.errorColor,
                                        marginLeft: 2,
                                      }}
                                    >
                                      *
                                    </span>
                                  </label>
                                  <div
                                    style={{
                                      display: "flex",
                                      gap: "0.5rem",
                                      flexWrap: "wrap",
                                      marginBottom: "0.5rem",
                                    }}
                                  >
                                    {Object.keys(TEMP_PRESETS).map((preset) => {
                                      const sel = zone.temperature === preset;
                                      return (
                                        <button
                                          key={preset}
                                          type="button"
                                          onClick={() => {
                                            const p = TEMP_PRESETS[preset];
                                            clearFieldError(
                                              line.id,
                                              `zone_${zi}_temperature`,
                                            );
                                            clearFieldError(
                                              line.id,
                                              "temperature_type",
                                            );
                                            updateLine(line.id, (prev) => ({
                                              ...prev,
                                              zones: prev.zones.map((z, i) =>
                                                i === zi
                                                  ? {
                                                      ...z,
                                                      temperature: preset,
                                                      tempFrom: p.from,
                                                      tempTo: p.to,
                                                    }
                                                  : z,
                                              ),
                                            }));
                                          }}
                                          style={{
                                            padding: "0.3rem 0.875rem",
                                            borderRadius: "999px",
                                            fontSize: "0.8125rem",
                                            fontWeight: sel ? 600 : 400,
                                            cursor: "pointer",
                                            border: `1.5px solid ${sel ? colors.polynesianBlue : "#d1d5db"}`,
                                            background: sel
                                              ? colors.polynesianBlue
                                              : "#fff",
                                            color: sel ? "#fff" : "#374151",
                                            transition: "all 0.15s",
                                          }}
                                        >
                                          {preset}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {(fieldErrors[line.id]?.[
                                    `zone_${zi}_temperature`
                                  ] ||
                                    fieldErrors[line.id]?.temperature_type) && (
                                    <span
                                      style={{
                                        fontSize: "0.72rem",
                                        color: token.errorColor,
                                        fontWeight: 600,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 3,
                                        marginBottom: "0.5rem",
                                      }}
                                    >
                                      <AlertCircle
                                        size={11}
                                        style={{ flexShrink: 0 }}
                                      />
                                      {fieldErrors[line.id]?.[
                                        `zone_${zi}_temperature`
                                      ] ||
                                        fieldErrors[line.id]?.temperature_type}
                                    </span>
                                  )}
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "0.5rem",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <div
                                      data-field-error={
                                        fieldErrors[line.id]?.[
                                          `zone_${zi}_tempFrom`
                                        ]
                                          ? "true"
                                          : undefined
                                      }
                                      style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 3,
                                      }}
                                    >
                                      <Input
                                        type="number"
                                        allowNegative
                                        error={
                                          !!fieldErrors[line.id]?.[
                                            `zone_${zi}_tempFrom`
                                          ]
                                        }
                                        value={zone.tempFrom}
                                        onChange={(e) => {
                                          clearFieldError(
                                            line.id,
                                            `zone_${zi}_tempFrom`,
                                          );
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            zones: prev.zones.map((z, i) =>
                                              i === zi
                                                ? {
                                                    ...z,
                                                    tempFrom: e.target.value,
                                                  }
                                                : z,
                                            ),
                                          }));
                                        }}
                                        style={{ width: "80px" }}
                                        placeholder="-33"
                                      />
                                      {fieldErrors[line.id]?.[
                                        `zone_${zi}_tempFrom`
                                      ] && (
                                        <span
                                          style={{
                                            fontSize: "0.72rem",
                                            color: token.errorColor,
                                            fontWeight: 600,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 3,
                                          }}
                                        >
                                          <AlertCircle
                                            size={11}
                                            style={{ flexShrink: 0 }}
                                          />
                                          {
                                            fieldErrors[line.id][
                                              `zone_${zi}_tempFrom`
                                            ]
                                          }
                                        </span>
                                      )}
                                    </div>
                                    <span
                                      style={{
                                        color: "#9ca3af",
                                        fontSize: "0.875rem",
                                      }}
                                    >
                                      to
                                    </span>
                                    <div
                                      data-field-error={
                                        fieldErrors[line.id]?.[
                                          `zone_${zi}_tempTo`
                                        ]
                                          ? "true"
                                          : undefined
                                      }
                                      style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 3,
                                      }}
                                    >
                                      <Input
                                        type="number"
                                        allowNegative
                                        error={
                                          !!fieldErrors[line.id]?.[
                                            `zone_${zi}_tempTo`
                                          ]
                                        }
                                        value={zone.tempTo}
                                        onChange={(e) => {
                                          clearFieldError(
                                            line.id,
                                            `zone_${zi}_tempTo`,
                                          );
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            zones: prev.zones.map((z, i) =>
                                              i === zi
                                                ? {
                                                    ...z,
                                                    tempTo: e.target.value,
                                                  }
                                                : z,
                                            ),
                                          }));
                                        }}
                                        style={{ width: "80px" }}
                                        placeholder="-40"
                                      />
                                      {fieldErrors[line.id]?.[
                                        `zone_${zi}_tempTo`
                                      ] && (
                                        <span
                                          style={{
                                            fontSize: "0.72rem",
                                            color: token.errorColor,
                                            fontWeight: 600,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 3,
                                          }}
                                        >
                                          <AlertCircle
                                            size={11}
                                            style={{ flexShrink: 0 }}
                                          />
                                          {
                                            fieldErrors[line.id][
                                              `zone_${zi}_tempTo`
                                            ]
                                          }
                                        </span>
                                      )}
                                    </div>
                                    <span
                                      style={{
                                        color: "#6b7280",
                                        fontSize: "0.8125rem",
                                        fontWeight: 500,
                                      }}
                                    >
                                      °F
                                    </span>
                                  </div>
                                </div>

                                {/* Pallet Capacity */}
                                <div>
                                  <label
                                    style={{
                                      fontSize: "0.8125rem",
                                      fontWeight: 700,
                                      color: fieldErrors[line.id]?.[
                                        `zone_${zi}_palletCapacity`
                                      ]
                                        ? token.errorColor
                                        : token.labelColor,
                                      display: "block",
                                      marginBottom: "0.4rem",
                                    }}
                                  >
                                    Max Serviceable Pallets
                                    <span
                                      style={{
                                        color: "#dc2626",
                                        marginLeft: 2,
                                      }}
                                    >
                                      *
                                    </span>
                                  </label>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "1.25rem",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <div
                                      data-field-error={
                                        fieldErrors[line.id]?.[
                                          `zone_${zi}_palletCapacity`
                                        ]
                                          ? "true"
                                          : undefined
                                      }
                                      style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 3,
                                      }}
                                    >
                                      <Input
                                        type="number"
                                        min="0"
                                        error={
                                          !!fieldErrors[line.id]?.[
                                            `zone_${zi}_palletCapacity`
                                          ]
                                        }
                                        value={zone.palletCapacity}
                                        onChange={(e) => {
                                          clearFieldError(
                                            line.id,
                                            `zone_${zi}_palletCapacity`,
                                          );
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            zones: prev.zones.map((z, i) =>
                                              i === zi
                                                ? {
                                                    ...z,
                                                    palletCapacity:
                                                      e.target.value,
                                                  }
                                                : z,
                                            ),
                                          }));
                                        }}
                                        style={{ width: "140px" }}
                                        placeholder="e.g., 500"
                                      />
                                      {fieldErrors[line.id]?.[
                                        `zone_${zi}_palletCapacity`
                                      ] && (
                                        <span
                                          style={{
                                            fontSize: "0.72rem",
                                            color: token.errorColor,
                                            fontWeight: 600,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 3,
                                          }}
                                        >
                                          <AlertCircle
                                            size={11}
                                            style={{ flexShrink: 0 }}
                                          />
                                          {
                                            fieldErrors[line.id][
                                              `zone_${zi}_palletCapacity`
                                            ]
                                          }
                                        </span>
                                      )}
                                    </div>
                                    {/* <label
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.4rem",
                                        fontSize: "0.8125rem",
                                        color: "#374151",
                                        cursor: "pointer",
                                        userSelect: "none",
                                      }}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={zone.palletServicesWhenFull}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            zones: prev.zones.map((z, i) =>
                                              i === zi
                                                ? {
                                                    ...z,
                                                    palletServicesWhenFull:
                                                      e.target.checked,
                                                  }
                                                : z,
                                            ),
                                          }))
                                        }
                                        style={{
                                          width: "14px",
                                          height: "14px",
                                          cursor: "pointer",
                                        }}
                                      />
                                      Pallet services when full
                                    </label> */}
                                    <label
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.4rem",
                                        fontSize: "0.8125rem",
                                        color: "#374151",
                                        cursor: "pointer",
                                        userSelect: "none",
                                      }}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={zone.emergencyStorage}
                                        onChange={(e) =>
                                          updateLine(line.id, (prev) => ({
                                            ...prev,
                                            zones: prev.zones.map((z, i) =>
                                              i === zi
                                                ? {
                                                    ...z,
                                                    emergencyStorage:
                                                      e.target.checked,
                                                    ...(!e.target.checked
                                                      ? { surgePremium: "" }
                                                      : {}),
                                                  }
                                                : z,
                                            ),
                                          }))
                                        }
                                        style={{
                                          width: "14px",
                                          height: "14px",
                                          cursor: "pointer",
                                        }}
                                      />
                                      Emergency storage (&lt;24hr)
                                    </label>
                                  </div>
                                  {zone.emergencyStorage && (
                                    <div
                                      style={{
                                        marginTop: "0.625rem",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.75rem",
                                        padding: "0.625rem 0.875rem",
                                        borderRadius: "0.5rem",
                                        background: "#fffbeb",
                                        border: "1px solid #fde68a",
                                      }}
                                    >
                                      <label
                                        style={{
                                          fontSize: "0.8125rem",
                                          fontWeight: 700,
                                          color: "#92400e",
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        Surge Premium %{" "}
                                        <span
                                          style={{
                                            fontSize: "0.7rem",
                                            fontWeight: 400,
                                            color: "#9ca3af",
                                          }}
                                        >
                                          (Optional)
                                        </span>
                                      </label>
                                      <div
                                        style={{
                                          position: "relative",
                                          width: "140px",
                                        }}
                                      >
                                        <Input
                                          type="number"
                                          min="0"
                                          max="100"
                                          placeholder="e.g., 25"
                                          value={zone.surgePremium || ""}
                                          onChange={(e) =>
                                            updateLine(line.id, (prev) => ({
                                              ...prev,
                                              zones: prev.zones.map((z, i) =>
                                                i === zi
                                                  ? {
                                                      ...z,
                                                      surgePremium:
                                                        e.target.value,
                                                    }
                                                  : z,
                                              ),
                                            }))
                                          }
                                          style={{ paddingRight: "2rem" }}
                                        />
                                        <span
                                          style={{
                                            position: "absolute",
                                            right: "0.625rem",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            fontSize: "0.8125rem",
                                            fontWeight: 700,
                                            color: "#94a3b8",
                                            pointerEvents: "none",
                                          }}
                                        >
                                          %
                                        </span>
                                      </div>
                                      <span
                                        style={{
                                          fontSize: "0.72rem",
                                          color: "#92400e",
                                          lineHeight: 1.4,
                                        }}
                                      >
                                        Applied on emergency bookings under 24
                                        hrs
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Services Offered — only for Dedicated Pallet Services */}
                  {line.categoryKey === "COMMERCIAL_GENERATORS" && (
                    <div
                      style={{
                        border: "1px solid #eaecf2",
                        borderRadius: "0.75rem",
                        overflow: "hidden",
                        marginTop: "1rem",
                      }}
                    >
                      <div
                        style={{
                          padding: "0.5rem 0.875rem",
                          borderBottom: "1px solid #f0f2f7",
                          background: "#fafbff",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.8125rem",
                            fontWeight: 700,
                            color: "#1a2035",
                          }}
                        >
                          Services Offered
                        </span>
                      </div>
                      {/* Column headers */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto",
                          gap: "0.5rem",
                          padding: "0.3rem 0.875rem 0.15rem",
                          borderBottom: "1px solid #f0f2f7",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                          }}
                        >
                          Service
                        </span>
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            color: "#9ca3af",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                            minWidth: "160px",
                            textAlign: "right",
                          }}
                        >
                          $ / Pallet Serviced
                        </span>
                      </div>
                      <div
                        style={{
                          padding: "0.375rem 0.625rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.1rem",
                        }}
                      >
                        {PALLET_SERVICES.map((svc) => {
                          const checked = !!(
                            line.servicesOffered || {}
                          ).hasOwnProperty(svc);
                          const toggleSvc = () =>
                            updateLine(line.id, (prev) => {
                              const so = { ...(prev.servicesOffered || {}) };
                              if (so.hasOwnProperty(svc)) delete so[svc];
                              else so[svc] = "";
                              return { ...prev, servicesOffered: so };
                            });
                          return (
                            <div
                              key={svc}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "0.5rem",
                                padding: "0.4rem 0.5rem",
                                borderRadius: "0.375rem",
                                background: checked
                                  ? `${colors.polynesianBlue}08`
                                  : "transparent",
                                transition: "all 0.15s",
                                cursor: "pointer",
                              }}
                              onClick={toggleSvc}
                            >
                              {/* Checkbox + label */}
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                  pointerEvents: "none",
                                  flex: 1,
                                  minWidth: 0,
                                }}
                              >
                                <div
                                  style={{
                                    width: "15px",
                                    height: "15px",
                                    borderRadius: "3px",
                                    border: `2px solid ${checked ? colors.polynesianBlue : "#d1d5db"}`,
                                    background: checked
                                      ? colors.polynesianBlue
                                      : "#fff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                    transition: "all 0.15s",
                                  }}
                                >
                                  {checked && (
                                    <svg
                                      width="8"
                                      height="7"
                                      viewBox="0 0 10 8"
                                      fill="none"
                                    >
                                      <path
                                        d="M1 4l3 3 5-6"
                                        stroke="#fff"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  )}
                                </div>
                                <span
                                  style={{
                                    fontSize: "0.7875rem",
                                    fontWeight: checked ? 600 : 400,
                                    color: checked ? "#1a2035" : "#6b7280",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {svc}
                                </span>
                              </div>
                              {/* Price input */}
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.25rem",
                                  minWidth: "120px",
                                  justifyContent: "flex-end",
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span
                                  style={{
                                    color: checked
                                      ? colors.polynesianBlue
                                      : "#9ca3af",
                                    fontWeight: 700,
                                    fontSize: "0.8125rem",
                                    flexShrink: 0,
                                  }}
                                >
                                  $
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  disabled={!checked}
                                  value={
                                    (line.servicesOffered || {})[svc] || ""
                                  }
                                  onChange={(e) => {
                                    if (
                                      e.target.value !== "" &&
                                      Number(e.target.value) < 0
                                    ) {
                                      e.target.value = "";
                                      return;
                                    }
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      servicesOffered: {
                                        ...(prev.servicesOffered || {}),
                                        [svc]: e.target.value,
                                      },
                                    }));
                                  }}
                                  onKeyDown={(e) => {
                                    if (
                                      e.key === "-" ||
                                      e.key === "e" ||
                                      e.key === "E"
                                    )
                                      e.preventDefault();
                                  }}
                                  placeholder="0.00"
                                  style={{
                                    border: "none",
                                    outline: "none",
                                    width: "56px",
                                    fontSize: "0.7875rem",
                                    background: "transparent",
                                    textAlign: "right",
                                    color: checked ? "#1a2035" : "#9ca3af",
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}

                        {/* Other row */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                            padding: "0.4rem 0.5rem",
                            borderRadius: "0.375rem",
                            background: line.servicesOtherText
                              ? `${colors.polynesianBlue}08`
                              : "transparent",
                            marginTop: "0.25rem",
                            borderTop: "1px dashed #e5e7eb",
                            paddingTop: "0.5rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              flex: 1,
                              minWidth: 0,
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.7rem",
                                fontWeight: 600,
                                color: "#9ca3af",
                                flexShrink: 0,
                              }}
                            >
                              OTHER
                            </span>
                            <input
                              value={line.servicesOtherText || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  servicesOtherText: e.target.value,
                                }))
                              }
                              style={{
                                border: "none",
                                borderBottom: "1px solid #e5e7eb",
                                outline: "none",
                                flex: 1,
                                fontSize: "0.7875rem",
                                background: "transparent",
                                padding: "0.1rem 0",
                                minWidth: 0,
                              }}
                              placeholder="Custom service name"
                            />
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                              minWidth: "120px",
                              justifyContent: "flex-end",
                            }}
                          >
                            <span
                              style={{
                                color: line.servicesOtherText
                                  ? colors.polynesianBlue
                                  : "#9ca3af",
                                fontWeight: 700,
                                fontSize: "0.8125rem",
                                flexShrink: 0,
                              }}
                            >
                              $
                            </span>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={!line.servicesOtherText}
                              value={line.servicesOtherPrice || ""}
                              onChange={(e) => {
                                if (
                                  e.target.value !== "" &&
                                  Number(e.target.value) < 0
                                ) {
                                  e.target.value = "";
                                  return;
                                }
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  servicesOtherPrice: e.target.value,
                                }));
                              }}
                              onKeyDown={(e) => {
                                if (
                                  e.key === "-" ||
                                  e.key === "e" ||
                                  e.key === "E"
                                )
                                  e.preventDefault();
                              }}
                              placeholder="0.00"
                              style={{
                                border: "none",
                                outline: "none",
                                width: "56px",
                                fontSize: "0.7875rem",
                                background: "transparent",
                                textAlign: "right",
                                color: line.servicesOtherText
                                  ? "#1a2035"
                                  : "#9ca3af",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Accepted / Not Accepted Products */}
                  <div
                    style={{
                      border: "1px solid #eaecf2",
                      borderRadius: "0.75rem",
                      overflow: "hidden",
                      marginTop: "1rem",
                    }}
                  >
                    <div
                      style={{
                        padding: "0.75rem 1rem",
                        borderBottom: "1px solid #f0f2f7",
                        background: "#fafbff",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 700,
                          color: "#1a2035",
                        }}
                      >
                        Accepted Products
                      </span>
                      <p
                        style={{
                          margin: "0.15rem 0 0",
                          fontSize: "0.75rem",
                          color: "#9ca3af",
                        }}
                      >
                        Uncheck a product to mark it as not accepted. Click +
                        Re-add to restore it. Use the ★ star to mark your
                        specialties.
                      </p>
                    </div>
                    <div
                      style={{
                        padding: "1rem",
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "1rem",
                      }}
                    >
                      {/* Accepted list */}
                      <div
                        style={{
                          border: "1.5px solid #bbf7d0",
                          borderRadius: "0.625rem",
                          background: "#f0fdf4",
                          padding: "0.75rem",
                        }}
                      >
                        <div
                          style={{
                            background: "#f0fdf4",
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <p
                            style={{
                              margin: "0 0 0.625rem",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#15803d",
                              letterSpacing: "0.04em",
                            }}
                          >
                            ACCEPTED ({(line.acceptedProducts || []).length})
                          </p>
                          <p
                            style={{
                              margin: "0 0 0.625rem",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#15803d",
                              letterSpacing: "0.04em",
                            }}
                          >
                            SPECIALITY
                          </p>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.4rem",
                          }}
                        >
                          {(line.acceptedProducts || []).map((prod) => {
                            const isStar = (
                              line.specialtyProducts || []
                            ).includes(prod);
                            return (
                              <div
                                key={prod}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  background: "#fff",
                                  border: "1px solid #dcfce7",
                                  borderRadius: "0.4rem",
                                  padding: "0.45rem 0.625rem",
                                }}
                              >
                                <label
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    cursor: "pointer",
                                    fontSize: "0.8125rem",
                                    color: "#111827",
                                    userSelect: "none",
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked
                                    onChange={() =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        acceptedProducts:
                                          prev.acceptedProducts.filter(
                                            (p) => p !== prod,
                                          ),
                                      }))
                                    }
                                    style={{
                                      width: "15px",
                                      height: "15px",
                                      accentColor: "#16a34a",
                                      cursor: "pointer",
                                      flexShrink: 0,
                                    }}
                                  />
                                  {prod}
                                </label>
                                <button
                                  type="button"
                                  title="Mark as specialty"
                                  onClick={() =>
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      specialtyProducts: isStar
                                        ? prev.specialtyProducts.filter(
                                            (p) => p !== prod,
                                          )
                                        : [
                                            ...(prev.specialtyProducts || []),
                                            prod,
                                          ],
                                    }))
                                  }
                                  style={{
                                    border: "none",
                                    background: "transparent",
                                    cursor: "pointer",
                                    padding: "0 0.1rem",
                                    fontSize: "1rem",
                                    lineHeight: 1,
                                    color: isStar ? "#f59e0b" : "#d1d5db",
                                  }}
                                >
                                  ★
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      {/* Not Accepted list */}
                      <div
                        style={{
                          border: "1.5px solid #fecaca",
                          borderRadius: "0.625rem",
                          background: "#fff5f5",
                          padding: "0.75rem",
                        }}
                      >
                        <p
                          style={{
                            margin: "0 0 0.625rem",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            color: "#b91c1c",
                            letterSpacing: "0.04em",
                          }}
                        >
                          NOT ACCEPTED (
                          {
                            PRODUCT_CATEGORIES.filter(
                              (p) => !(line.acceptedProducts || []).includes(p),
                            ).length
                          }
                          )
                        </p>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.4rem",
                          }}
                        >
                          {PRODUCT_CATEGORIES.filter(
                            (p) => !(line.acceptedProducts || []).includes(p),
                          ).map((prod) => (
                            <div
                              key={prod}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                background: "#fff",
                                border: "1px solid #fecaca",
                                borderRadius: "0.4rem",
                                padding: "0.45rem 0.625rem",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                }}
                              >
                                <span
                                  style={{
                                    color: "#ef4444",
                                    fontSize: "0.85rem",
                                    fontWeight: 700,
                                    lineHeight: 1,
                                  }}
                                >
                                  ×
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.8125rem",
                                    color: "#9ca3af",
                                    textDecoration: "line-through",
                                  }}
                                >
                                  {prod}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    acceptedProducts: [
                                      ...prev.acceptedProducts,
                                      prod,
                                    ],
                                  }))
                                }
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  cursor: "pointer",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  color: "#16a34a",
                                  whiteSpace: "nowrap",
                                  padding: 0,
                                }}
                              >
                                + Re-add
                              </button>
                            </div>
                          ))}
                          {PRODUCT_CATEGORIES.filter(
                            (p) => !(line.acceptedProducts || []).includes(p),
                          ).length === 0 && (
                            <p
                              style={{
                                margin: 0,
                                fontSize: "0.78rem",
                                color: "#9ca3af",
                                textAlign: "center",
                                padding: "0.5rem 0",
                              }}
                            >
                              All products accepted
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Custom Products */}
                  <div
                    style={{
                      border: "1px solid #eaecf2",
                      borderRadius: "0.75rem",
                      overflow: "hidden",
                      marginTop: "1rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.75rem 1rem",
                        borderBottom: (line.customProducts || []).length
                          ? "1px solid #f0f2f7"
                          : "none",
                        background: "#fafbff",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.875rem",
                          fontWeight: 700,
                          color: "#1a2035",
                        }}
                      >
                        Custom Products
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateLine(line.id, (prev) => ({
                            ...prev,
                            customProducts: [
                              ...(prev.customProducts || []),
                              { id: `cp-${Date.now()}`, value: "" },
                            ],
                          }))
                        }
                        style={{
                          border: "none",
                          background: "transparent",
                          cursor: "pointer",
                          fontSize: "0.8125rem",
                          fontWeight: 700,
                          color: colors.polynesianBlue,
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        <Plus size={13} strokeWidth={2.5} /> Add
                      </button>
                    </div>
                    {(line.customProducts || []).length > 0 && (
                      <div
                        style={{
                          padding: "0.75rem 1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.5rem",
                        }}
                      >
                        {(line.customProducts || []).map((cp, ci) => (
                          <div
                            key={cp.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <input
                              value={cp.value}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  customProducts: prev.customProducts.map(
                                    (p, i) =>
                                      i === ci
                                        ? { ...p, value: e.target.value }
                                        : p,
                                  ),
                                }))
                              }
                              placeholder="Enter custom product name"
                              style={{ ...baseInput, flex: 1 }}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  customProducts: prev.customProducts.filter(
                                    (_, i) => i !== ci,
                                  ),
                                }))
                              }
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "34px",
                                height: "34px",
                                border: "1px solid #fca5a5",
                                borderRadius: "0.4rem",
                                background: "#fef2f2",
                                color: "#b91c1c",
                                cursor: "pointer",
                                flexShrink: 0,
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Truck Rental Details — only for Cold Chain Transport */}
                  {line.categoryKey === "COLD_TRUCK_RENTALS" && (
                    <div
                      style={{
                        border: "1px solid #eaecf2",
                        borderRadius: "0.75rem",
                        overflow: "hidden",
                        marginTop: "1rem",
                      }}
                    >
                      <div
                        style={{
                          padding: "0.75rem 1rem",
                          borderBottom: "1px solid #f0f2f7",
                          background: "#fafbff",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 700,
                            color: "#1a2035",
                          }}
                        >
                          Truck Rental Details
                        </span>
                      </div>
                      <div
                        style={{
                          padding: "1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "1rem",
                        }}
                      >
                        {/* Min Rental Period */}
                        <Field label="Min. Rental Period">
                          <Select
                            value={line.truckRentalMinPeriod || ""}
                            onChange={(e) =>
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                truckRentalMinPeriod: e.target.value,
                              }))
                            }
                          >
                            <option value="">Select...</option>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="biweekly">Bi-Weekly</option>
                            <option value="monthly">Monthly</option>
                          </Select>
                        </Field>

                        {/* Extended Distance Surcharges */}
                        {/* Emergency Truck Dispatch */}
                        <div
                          style={{
                            border: `1.5px solid ${line.truckEmergencyDispatch ? colors.polynesianBlue + "55" : "#e5e7eb"}`,
                            borderRadius: "0.625rem",
                            padding: "0.75rem 1rem",
                            background: line.truckEmergencyDispatch
                              ? `${colors.polynesianBlue}06`
                              : "#fafbff",
                            transition: "all 0.2s",
                          }}
                        >
                          <label
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "0.625rem",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={!!line.truckEmergencyDispatch}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  truckEmergencyDispatch: e.target.checked,
                                }))
                              }
                              style={{
                                width: "16px",
                                height: "16px",
                                marginTop: "2px",
                                cursor: "pointer",
                                accentColor: colors.polynesianBlue,
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <span
                                style={{
                                  fontSize: "0.875rem",
                                  fontWeight: 700,
                                  color: "#1a2035",
                                }}
                              >
                                Emergency Availability
                              </span>
                              <p
                                style={{
                                  margin: "0.1rem 0 0",
                                  fontSize: "0.75rem",
                                  color: "#9ca3af",
                                }}
                              >
                                Offer emergency truck deployment on short notice
                              </p>
                            </div>
                          </label>
                          {line.truckEmergencyDispatch && (
                            <div
                              style={{
                                marginTop: "0.875rem",
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.75rem",
                              }}
                            >
                              {/* Emergency Trucks by Type */}
                              {(line.truckFleet || []).length > 0 && (
                                <div>
                                  <span
                                    style={{
                                      fontSize: "0.8125rem",
                                      fontWeight: 600,
                                      color: "#374151",
                                      display: "block",
                                      marginBottom: "0.375rem",
                                    }}
                                  >
                                    Emergency Trucks by Type
                                  </span>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "0.375rem",
                                    }}
                                  >
                                    {(line.truckFleet || []).map((tr) => {
                                      const sel = (
                                        line.truckEmergencyTrucks || []
                                      ).includes(tr.id);
                                      const details = [
                                        tr.sizePreset,
                                        tr.tempZone,
                                        tr.estPallets
                                          ? `${tr.estPallets} total`
                                          : null,
                                      ]
                                        .filter(Boolean)
                                        .join(" · ");
                                      return (
                                        <label
                                          key={tr.id}
                                          style={{
                                            display: "flex",
                                            alignItems: "flex-start",
                                            gap: "0.625rem",
                                            padding: "0.5rem 0.75rem",
                                            borderRadius: "0.5rem",
                                            border: "1px solid #e5e7eb",
                                            background: "#fff",
                                            cursor: "pointer",
                                          }}
                                        >
                                          <input
                                            type="checkbox"
                                            checked={!!line.truckEmergencyType}
                                            onChange={(e) =>
                                              updateLine(line.id, (prev) => ({
                                                ...prev,
                                                truckEmergencyType:
                                                  e.target.checked,
                                              }))
                                            }
                                            style={{
                                              width: "15px",
                                              height: "15px",
                                              marginTop: "2px",
                                              cursor: "pointer",
                                              accentColor:
                                                colors.polynesianBlue,
                                              flexShrink: 0,
                                            }}
                                          />
                                          <div>
                                            <span
                                              style={{
                                                fontSize: "0.8375rem",
                                                fontWeight: 600,
                                                color: "#1a2035",
                                              }}
                                            >
                                              {tr.name}
                                            </span>
                                            {details && (
                                              <p
                                                style={{
                                                  margin: "0.1rem 0 0",
                                                  fontSize: "0.75rem",
                                                  color: "#9ca3af",
                                                }}
                                              >
                                                {details}
                                              </p>
                                            )}
                                          </div>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                              {/* Min Lead Time + Surge Premium */}
                              <div style={g("repeat(2,1fr)")}>
                                <Field label="Min. Lead Time">
                                  <Select
                                    value={line.truckEmergencyMinLeadTime || ""}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        truckEmergencyMinLeadTime:
                                          e.target.value,
                                      }))
                                    }
                                  >
                                    <option value="">Select...</option>
                                    <option value="same_day">Same Day</option>
                                    <option value="4_hours">4 Hours</option>
                                    <option value="8_hours">8 Hours</option>
                                    <option value="24_hours">24 Hours</option>
                                    <option value="48_hours">48 Hours</option>
                                  </Select>
                                </Field>
                                <Field
                                  label={
                                    <>
                                      Surge Premium %{" "}
                                      <span
                                        style={{
                                          fontSize: "0.7rem",
                                          fontWeight: 400,
                                          color: "#9ca3af",
                                        }}
                                      >
                                        (Optional)
                                      </span>
                                    </>
                                  }
                                >
                                  <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={
                                      line.truckEmergencySurgePremium || ""
                                    }
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        truckEmergencySurgePremium:
                                          e.target.value,
                                      }))
                                    }
                                    placeholder="e.g., 25"
                                  />
                                </Field>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Container Rental Details — only for Portable Cold Storage */}
                  {line.categoryKey === "PORTABLE_COLD_CONTAINER" && (
                    <div
                      style={{
                        border: "1px solid #eaecf2",
                        borderRadius: "0.75rem",
                        overflow: "hidden",
                        marginTop: "1rem",
                      }}
                    >
                      <div
                        style={{
                          padding: "0.75rem 1rem",
                          borderBottom: "1px solid #f0f2f7",
                          background: "#fafbff",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.875rem",
                            fontWeight: 700,
                            color: "#1a2035",
                          }}
                        >
                          Container Rental Details
                        </span>
                      </div>
                      <div
                        style={{
                          padding: "1rem",
                          display: "flex",
                          flexDirection: "column",
                          gap: "1rem",
                        }}
                      >
                        {/* Normal Intake Lead Time + Min Rental Period + Service Radius */}
                        <div style={g("repeat(3,1fr)")}>
                          <Field label="Normal Intake Lead Time">
                            <Select
                              value={line.intakeLeadTime || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  intakeLeadTime: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select...</option>
                              <option value="same_day">Same Day</option>
                              <option value="1_day">1 Day</option>
                              <option value="2_3_days">2–3 Days</option>
                              <option value="1_week">1 Week</option>
                              <option value="2_weeks">2 Weeks</option>
                              <option value="1_month">1 Month</option>
                            </Select>
                          </Field>
                          <Field label="Min. Rental Period">
                            <Select
                              value={line.rentalMinPeriod || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  rentalMinPeriod: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select...</option>
                              <option value="daily">Daily</option>
                              <option value="weekly">Weekly</option>
                              <option value="biweekly">Bi-Weekly</option>
                              <option value="monthly">Monthly</option>
                            </Select>
                          </Field>
                          <Field label="Service Radius">
                            <div style={{ display: "flex", gap: "0.375rem" }}>
                              <Input
                                type="number"
                                min="0"
                                value={line.rentalServiceRadius || ""}
                                onChange={(e) =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    rentalServiceRadius: e.target.value,
                                  }))
                                }
                                placeholder="e.g., 45"
                                style={{ flex: 1 }}
                              />
                              <Select
                                value={line.rentalRadiusUnit || "mi"}
                                onChange={(e) =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    rentalRadiusUnit: e.target.value,
                                  }))
                                }
                                style={{
                                  width: "64px",
                                  padding: "0.45rem 0.25rem",
                                }}
                              >
                                <option value="mi">mi</option>
                                <option value="km">km</option>
                              </Select>
                            </div>
                          </Field>
                        </div>

                        {/* Extended Distance Surcharges */}
                        <div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginBottom: "0.5rem",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "0.8125rem",
                                fontWeight: 700,
                                color: token.labelColor,
                              }}
                            >
                              Extended Distance Surcharges
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  rentalSurchargeTiers: [
                                    ...(prev.rentalSurchargeTiers || []),
                                    {
                                      id: `st-${Date.now()}`,
                                      from: "",
                                      to: "",
                                      surcharge: "",
                                    },
                                  ],
                                }))
                              }
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.3rem",
                                fontSize: "0.78rem",
                                fontWeight: 600,
                                color: colors.polynesianBlue,
                                background: `${colors.polynesianBlue}12`,
                                border: `1px solid ${colors.polynesianBlue}30`,
                                borderRadius: "0.375rem",
                                padding: "0.25rem 0.625rem",
                                cursor: "pointer",
                              }}
                            >
                              <Plus size={12} strokeWidth={2.5} /> Add Tier
                            </button>
                          </div>
                          {/* Column headers */}
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr 1fr 32px",
                              gap: "0.5rem",
                              marginBottom: "0.375rem",
                              padding: "0 0.25rem",
                            }}
                          >
                            {["FROM (MI)", "TO (MI)", "SURCHARGE ($)", ""].map(
                              (h) => (
                                <span
                                  key={h}
                                  style={{
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    color: "#9ca3af",
                                    letterSpacing: "0.05em",
                                  }}
                                >
                                  {h}
                                </span>
                              ),
                            )}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "0.5rem",
                            }}
                          >
                            {(line.rentalSurchargeTiers || []).map(
                              (tier, ti) => (
                                <div
                                  key={tier.id}
                                  style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr 1fr 32px",
                                    gap: "0.5rem",
                                    alignItems: "center",
                                  }}
                                >
                                  <Input
                                    type="number"
                                    min="0"
                                    value={tier.from}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        rentalSurchargeTiers:
                                          prev.rentalSurchargeTiers.map(
                                            (t, i) =>
                                              i === ti
                                                ? { ...t, from: e.target.value }
                                                : t,
                                          ),
                                      }))
                                    }
                                    placeholder="0"
                                  />
                                  <Input
                                    type="number"
                                    min="0"
                                    value={tier.to}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        rentalSurchargeTiers:
                                          prev.rentalSurchargeTiers.map(
                                            (t, i) =>
                                              i === ti
                                                ? { ...t, to: e.target.value }
                                                : t,
                                          ),
                                      }))
                                    }
                                    placeholder="100"
                                  />
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "0.25rem",
                                    }}
                                  >
                                    <span
                                      style={{
                                        color: "#6b7280",
                                        fontWeight: 600,
                                        fontSize: "0.875rem",
                                      }}
                                    >
                                      $
                                    </span>
                                    <Input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={tier.surcharge}
                                      onChange={(e) =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          rentalSurchargeTiers:
                                            prev.rentalSurchargeTiers.map(
                                              (t, i) =>
                                                i === ti
                                                  ? {
                                                      ...t,
                                                      surcharge: e.target.value,
                                                    }
                                                  : t,
                                            ),
                                        }))
                                      }
                                      placeholder="0"
                                    />
                                  </div>
                                  {(line.rentalSurchargeTiers || []).length >
                                  1 ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateLine(line.id, (prev) => ({
                                          ...prev,
                                          rentalSurchargeTiers:
                                            prev.rentalSurchargeTiers.filter(
                                              (_, i) => i !== ti,
                                            ),
                                        }))
                                      }
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "28px",
                                        height: "28px",
                                        border: "1px solid #fca5a5",
                                        borderRadius: "0.375rem",
                                        background: "#fef2f2",
                                        color: "#b91c1c",
                                        cursor: "pointer",
                                        flexShrink: 0,
                                      }}
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  ) : (
                                    <div />
                                  )}
                                </div>
                              ),
                            )}
                          </div>
                        </div>

                        {/* Emergency Container Dispatch */}
                        <div
                          style={{
                            border: `1.5px solid ${line.emergencyDispatch ? colors.polynesianBlue + "55" : "#e5e7eb"}`,
                            borderRadius: "0.625rem",
                            padding: "0.75rem 1rem",
                            background: line.emergencyDispatch
                              ? `${colors.polynesianBlue}06`
                              : "#fafbff",
                            transition: "all 0.2s",
                          }}
                        >
                          <label
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "0.625rem",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={!!line.emergencyDispatch}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  emergencyDispatch: e.target.checked,
                                }))
                              }
                              style={{
                                width: "16px",
                                height: "16px",
                                marginTop: "2px",
                                cursor: "pointer",
                                accentColor: colors.polynesianBlue,
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <span
                                style={{
                                  fontSize: "0.875rem",
                                  fontWeight: 700,
                                  color: "#1a2035",
                                }}
                              >
                                Emergency Container Dispatch
                              </span>
                              <p
                                style={{
                                  margin: "0.1rem 0 0",
                                  fontSize: "0.75rem",
                                  color: "#9ca3af",
                                }}
                              >
                                Offer emergency container deployment on short
                                notice
                              </p>
                            </div>
                          </label>
                          {line.emergencyDispatch && (
                            <div
                              style={{
                                ...g("repeat(2,1fr)"),
                                marginTop: "0.875rem",
                              }}
                            >
                              <Field label="Min. Lead Time">
                                <Select
                                  value={line.emergencyMinLeadTime || ""}
                                  onChange={(e) =>
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      emergencyMinLeadTime: e.target.value,
                                    }))
                                  }
                                >
                                  <option value="">Select...</option>
                                  <option value="same_day">Same Day</option>
                                  <option value="4_hours">4 Hours</option>
                                  <option value="8_hours">8 Hours</option>
                                  <option value="24_hours">24 Hours</option>
                                  <option value="48_hours">48 Hours</option>
                                </Select>
                              </Field>
                              <Field
                                label={
                                  <>
                                    Surge Premium %{" "}
                                    <span
                                      style={{
                                        fontSize: "0.7rem",
                                        fontWeight: 400,
                                        color: "#9ca3af",
                                      }}
                                    >
                                      (Optional)
                                    </span>
                                  </>
                                }
                              >
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={line.emergencySurgePremium || ""}
                                  onChange={(e) =>
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      emergencySurgePremium: e.target.value,
                                    }))
                                  }
                                  placeholder="e.g., 25"
                                />
                              </Field>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Measurements & Availability */}
                  {line.categoryKey !== "PORTABLE_COLD_CONTAINER" &&
                    line.categoryKey !== "COLD_TRUCK_RENTALS" && (
                      <SubCard
                        icon={Ruler}
                        title="Measurements & Availability"
                        iconColor="#0ea5e9"
                        iconBg="#e8f7fe"
                      >
                        <div style={g("repeat(3, 1fr)")}>
                          <Field label="Min Pallet Order">
                            <Input
                              type="number"
                              min="0"
                              value={line.minPalletOrder || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  minPalletOrder: e.target.value,
                                }))
                              }
                              placeholder="e.g., 10"
                            />
                          </Field>
                          <Field label="Max Pallet Height (in)">
                            <Input
                              type="number"
                              min="0"
                              value={line.maxPalletHeight || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  maxPalletHeight: e.target.value,
                                }))
                              }
                              placeholder="84"
                            />
                          </Field>
                          <Field label="Normal Intake Lead Time">
                            <Select
                              value={line.intakeLeadTime || ""}
                              onChange={(e) =>
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  intakeLeadTime: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select...</option>
                              <option value="same_day">Same Day</option>
                              <option value="1_day">1 Day</option>
                              <option value="2_3_days">2–3 Days</option>
                              <option value="1_week">1 Week</option>
                              <option value="2_weeks">2 Weeks</option>
                              <option value="1_month">1 Month</option>
                            </Select>
                          </Field>
                        </div>
                        {line.categoryKey === "COMMERCIAL_GENERATORS" && (
                          <div
                            style={{
                              ...g("repeat(4, 1fr)"),
                              marginTop: "0.875rem",
                            }}
                          >
                            <Field label="Warehousing While Pallets Being Serviced?">
                              <Select
                                value={line.stWarehousingWhileServiced || "Yes"}
                                onChange={(e) =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    stWarehousingWhileServiced: e.target.value,
                                  }))
                                }
                              >
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                              </Select>
                            </Field>
                            <Field label="Maximum Duration">
                              <Select
                                value={line.maxServiceDuration || ""}
                                onChange={(e) =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    maxServiceDuration: e.target.value,
                                  }))
                                }
                              >
                                <option value="">Select...</option>
                                <option value="24_hours">24 Hours</option>
                                <option value="48_hours">48 Hours</option>
                                <option value="72_hours">72 Hours</option>
                                <option value="1_week">1 Week</option>
                                <option value="2_weeks">2 Weeks</option>
                                <option value="1_month">1 Month</option>
                                <option value="no_limit">No Limit</option>
                              </Select>
                            </Field>
                            <Field label="Max Pallet Order">
                              <Input
                                type="number"
                                min="0"
                                value={line.maxPalletOrder || ""}
                                onChange={(e) =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    maxPalletOrder: e.target.value,
                                  }))
                                }
                                placeholder="e.g., 10"
                              />
                            </Field>
                            <Field label="Max Temp Storage Time">
                              <Input
                                type="number"
                                min="0"
                                value={line.maxTempStorageTime || ""}
                                onChange={(e) =>
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    maxTempStorageTime: e.target.value,
                                  }))
                                }
                                placeholder="e.g., 10"
                              />
                            </Field>
                          </div>
                        )}
                      </SubCard>
                    )}

                  {/* Pricing — only for Cold Warehousing */}
                  {line.categoryKey === "COLD_WAREHOUSING" && (
                    <SubCard
                      icon={DollarSign}
                      title="Pricing"
                      iconColor="#d97706"
                      iconBg="#fffbeb"
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(4,1fr)",
                          gap: "0.5rem",
                        }}
                      >
                        {category.priceFields.map((f) => {
                          const isNA = line.pricing[f.key + "_na"] === "Yes";
                          return (
                            <div
                              key={f.key}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.25rem",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.8125rem",
                                  fontWeight: 700,
                                  color: token.labelColor,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {f.label}
                              </span>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.4rem",
                                }}
                              >
                                <div
                                  style={{
                                    position: "relative",
                                    flexShrink: 0,
                                  }}
                                >
                                  <span
                                    style={{
                                      position: "absolute",
                                      left: "0.5rem",
                                      top: "50%",
                                      transform: "translateY(-50%)",
                                      fontSize: "0.78rem",
                                      color: "#9ca3af",
                                      pointerEvents: "none",
                                    }}
                                  >
                                    $
                                  </span>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={line.pricing[f.key]}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        pricing: {
                                          ...prev.pricing,
                                          [f.key]: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder="0.00"
                                    disabled={isNA}
                                    style={{
                                      paddingLeft: "1.25rem",
                                      paddingTop: "0.3rem",
                                      paddingBottom: "0.3rem",
                                      fontSize: "0.8rem",
                                      width: "90px",
                                      opacity: isNA ? 0.4 : 1,
                                      cursor: isNA ? "not-allowed" : "auto",
                                    }}
                                  />
                                </div>
                                <label
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.25rem",
                                    fontSize: "0.75rem",
                                    color: "#374151",
                                    cursor: "pointer",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isNA}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        pricing: {
                                          ...prev.pricing,
                                          [f.key + "_na"]: e.target.checked
                                            ? "Yes"
                                            : "No",
                                        },
                                      }))
                                    }
                                    style={{
                                      width: "12px",
                                      height: "12px",
                                      cursor: "pointer",
                                    }}
                                  />
                                  N/A
                                </label>
                              </div>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  color: "#9ca3af",
                                }}
                              >
                                /pallet/month
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </SubCard>
                  )}

                  {/* Pricing — only for Portable Cold Storage */}
                  {line.categoryKey === "PORTABLE_COLD_CONTAINER" && (
                    <SubCard
                      icon={DollarSign}
                      title="Pricing"
                      iconColor="#d97706"
                      iconBg="#fffbeb"
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3,1fr)",
                          gap: "0.5rem",
                        }}
                      >
                        {category.priceFields.map((f) => {
                          const isNA = line.pricing[f.key + "_na"] === "Yes";
                          return (
                            <div
                              key={f.key}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.25rem",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.8125rem",
                                  fontWeight: 700,
                                  color: token.labelColor,
                                }}
                              >
                                {f.label}
                              </span>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.4rem",
                                }}
                              >
                                <div
                                  style={{
                                    position: "relative",
                                    flexShrink: 0,
                                  }}
                                >
                                  <span
                                    style={{
                                      position: "absolute",
                                      left: "0.5rem",
                                      top: "50%",
                                      transform: "translateY(-50%)",
                                      fontSize: "0.78rem",
                                      color: "#9ca3af",
                                      pointerEvents: "none",
                                    }}
                                  >
                                    $
                                  </span>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={line.pricing[f.key] || ""}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        pricing: {
                                          ...prev.pricing,
                                          [f.key]: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder="0.00"
                                    disabled={isNA}
                                    style={{
                                      paddingLeft: "1.25rem",
                                      paddingTop: "0.3rem",
                                      paddingBottom: "0.3rem",
                                      fontSize: "0.8rem",
                                      width: "90px",
                                      opacity: isNA ? 0.4 : 1,
                                      cursor: isNA ? "not-allowed" : "auto",
                                    }}
                                  />
                                </div>
                                <label
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.25rem",
                                    fontSize: "0.75rem",
                                    color: "#374151",
                                    cursor: "pointer",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isNA}
                                    onChange={(e) =>
                                      updateLine(line.id, (prev) => ({
                                        ...prev,
                                        pricing: {
                                          ...prev.pricing,
                                          [f.key + "_na"]: e.target.checked
                                            ? "Yes"
                                            : "No",
                                        },
                                      }))
                                    }
                                    style={{
                                      width: "12px",
                                      height: "12px",
                                      cursor: "pointer",
                                    }}
                                  />
                                  N/A
                                </label>
                              </div>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  color: "#9ca3af",
                                }}
                              >
                                {f.unit}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </SubCard>
                  )}

                  {/* Pricing — only for Cold Chain Transport */}
                  {line.categoryKey === "COLD_TRUCK_RENTALS" && (
                    <SubCard
                      icon={DollarSign}
                      title="Pricing"
                      iconColor="#d97706"
                      iconBg="#fffbeb"
                    >
                      <div style={g("repeat(3,1fr)")}>
                        <Field label="Short-term (daily)">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.truckPricingShortTerm || ""}
                            onChange={(e) =>
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                truckPricingShortTerm: e.target.value,
                              }))
                            }
                            placeholder="$0.00"
                          />
                        </Field>
                        <Field label="Medium (weekly)">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.truckPricingMedium || ""}
                            onChange={(e) =>
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                truckPricingMedium: e.target.value,
                              }))
                            }
                            placeholder="$0.00"
                          />
                        </Field>
                        <Field label="Long-term (monthly)">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.truckPricingLongTerm || ""}
                            onChange={(e) =>
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                truckPricingLongTerm: e.target.value,
                              }))
                            }
                            placeholder="$0.00"
                          />
                        </Field>
                        <Field label="Per Mile">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.truckPricingPerMile || ""}
                            onChange={(e) =>
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                truckPricingPerMile: e.target.value,
                              }))
                            }
                            placeholder="$0.00"
                          />
                        </Field>
                        <Field label="Refill Cost">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.truckPricingRefillCost || ""}
                            onChange={(e) =>
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                truckPricingRefillCost: e.target.value,
                              }))
                            }
                            placeholder="$0.00"
                          />
                        </Field>
                      </div>
                    </SubCard>
                  )}

                  {/* Image */}
                  <SubCard
                    icon={Image}
                    title="Product Image"
                    iconColor="#f97316"
                    iconBg="#fff3e8"
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "1rem 1.25rem",
                      }}
                    >
                      {/* Image upload */}
                      <div>
                        <label
                          style={{
                            fontSize: "0.8125rem",
                            fontWeight: 700,
                            color: token.labelColor,
                            display: "block",
                            marginBottom: "0.4rem",
                          }}
                        >
                          Upload Image
                        </label>
                        <label
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem",
                            border: `2px dashed ${line.imagePreview ? "#f97316" : "#d1d5db"}`,
                            borderRadius: "0.625rem",
                            padding: "0.625rem 0.75rem",
                            background: line.imagePreview
                              ? "#fff8f3"
                              : "#fafafa",
                            cursor: "pointer",
                            transition: "border-color 0.18s, background 0.18s",
                          }}
                        >
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const f = e.target.files?.[0] || null;
                              const preview = f ? URL.createObjectURL(f) : "";
                              updateLine(line.id, (prev) => ({
                                ...prev,
                                imageFile: f,
                                imagePreview: preview,
                              }));
                            }}
                          />
                          {line.imagePreview ? (
                            <div
                              style={{
                                position: "relative",
                                display: "inline-flex",
                              }}
                            >
                              <img
                                src={resolveFileUrl(line.imagePreview)}
                                alt="preview"
                                style={{
                                  width: "44px",
                                  height: "44px",
                                  objectFit: "cover",
                                  borderRadius: "0.4rem",
                                  border: "2px solid #f97316",
                                }}
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  updateLine(line.id, (prev) => ({
                                    ...prev,
                                    imageFile: null,
                                    imagePreview: "",
                                  }));
                                }}
                                style={{
                                  position: "absolute",
                                  top: "-8px",
                                  right: "-8px",
                                  width: "20px",
                                  height: "20px",
                                  borderRadius: "50%",
                                  background: "#ef4444",
                                  border: "2px solid #fff",
                                  color: "#fff",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                  padding: 0,
                                }}
                              >
                                <X size={10} strokeWidth={3} />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div
                                style={{
                                  width: "30px",
                                  height: "30px",
                                  borderRadius: "50%",
                                  background: "#fff3e8",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <Image size={14} color="#f97316" />
                              </div>
                              <span
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#6b7280",
                                  textAlign: "center",
                                }}
                              >
                                <span
                                  style={{
                                    color: colors.polynesianBlue,
                                    fontWeight: 600,
                                  }}
                                >
                                  Click to upload
                                </span>
                              </span>
                            </>
                          )}
                        </label>
                      </div>

                      {/* Contract upload */}
                      <div>
                        <label
                          style={{
                            fontSize: "0.8125rem",
                            fontWeight: 700,
                            color: token.labelColor,
                            display: "block",
                            marginBottom: "0.4rem",
                          }}
                        >
                          Contract Agreement Document{" "}
                          <span style={{ fontWeight: 400, color: "#9ca3af" }}>
                            (Additional)
                          </span>
                        </label>

                        {/* Show existing contract from DB */}
                        {!line.contractFile && line.contractUrl ? (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              border: `1.5px solid ${colors.polynesianBlue}40`,
                              borderRadius: "0.625rem",
                              padding: "0.625rem 0.75rem",
                              background: "#f0f4ff",
                            }}
                          >
                            <div
                              style={{
                                width: "28px",
                                height: "28px",
                                borderRadius: "0.4rem",
                                background: `${colors.polynesianBlue}15`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                              }}
                            >
                              <Tag size={13} color={colors.polynesianBlue} />
                            </div>
                            <a
                              href={resolveFileUrl(line.contractUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: "0.78rem",
                                color: colors.polynesianBlue,
                                fontWeight: 600,
                                flex: 1,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                textDecoration: "underline",
                              }}
                            >
                              {line.contractUrl.split("/").pop()}
                            </a>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  contractUrl: "",
                                  contractFile: null,
                                  contractFileName: "",
                                }));
                              }}
                              style={{
                                width: "20px",
                                height: "20px",
                                borderRadius: "50%",
                                background: "#ef4444",
                                border: "2px solid #fff",
                                color: "#fff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                padding: 0,
                                flexShrink: 0,
                              }}
                            >
                              <X size={10} strokeWidth={3} />
                            </button>
                          </div>
                        ) : (
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.5rem",
                              border: `2px dashed ${line.contractFileName ? colors.polynesianBlue : "#d1d5db"}`,
                              borderRadius: "0.625rem",
                              padding: "0.625rem 0.75rem",
                              background: line.contractFileName
                                ? "#f0f4ff"
                                : "#fafafa",
                              cursor: "pointer",
                              transition:
                                "border-color 0.18s, background 0.18s",
                            }}
                          >
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.txt"
                              style={{ display: "none" }}
                              onChange={(e) => {
                                const f = e.target.files?.[0] || null;
                                updateLine(line.id, (prev) => ({
                                  ...prev,
                                  contractFile: f,
                                  contractFileName: f?.name || "",
                                  contractUrl: "",
                                }));
                              }}
                            />
                            {line.contractFileName ? (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                  width: "100%",
                                  padding: "0 0.25rem",
                                }}
                              >
                                <div
                                  style={{
                                    width: "28px",
                                    height: "28px",
                                    borderRadius: "0.4rem",
                                    background: `${colors.polynesianBlue}15`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                  }}
                                >
                                  <Tag
                                    size={13}
                                    color={colors.polynesianBlue}
                                  />
                                </div>
                                <span
                                  style={{
                                    fontSize: "0.78rem",
                                    color: "#1a2035",
                                    fontWeight: 600,
                                    flex: 1,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {line.contractFileName}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    updateLine(line.id, (prev) => ({
                                      ...prev,
                                      contractFile: null,
                                      contractFileName: "",
                                    }));
                                  }}
                                  style={{
                                    width: "20px",
                                    height: "20px",
                                    borderRadius: "50%",
                                    background: "#ef4444",
                                    border: "2px solid #fff",
                                    color: "#fff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    padding: 0,
                                    flexShrink: 0,
                                  }}
                                >
                                  <X size={10} strokeWidth={3} />
                                </button>
                              </div>
                            ) : (
                              <>
                                <div
                                  style={{
                                    width: "30px",
                                    height: "30px",
                                    borderRadius: "50%",
                                    background: `${colors.polynesianBlue}12`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  <Tag
                                    size={14}
                                    color={colors.polynesianBlue}
                                  />
                                </div>
                                <span
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "#6b7280",
                                    textAlign: "center",
                                  }}
                                >
                                  <span
                                    style={{
                                      color: colors.polynesianBlue,
                                      fontWeight: 600,
                                    }}
                                  >
                                    Click to upload
                                  </span>
                                </span>
                              </>
                            )}
                          </label>
                        )}
                      </div>
                    </div>
                  </SubCard>
                </div>
              )}
            </div>
          );
        })}

        {/* Footer */}
        <div style={{ display:"flex", justifyContent:"flex-end", paddingTop:"1rem", borderTop:"1px solid #f0f2f7", marginTop:"0.25rem" }}>
          <button type="button" onClick={handleSaveProducts} disabled={saveDisabled}
            style={{ padding:"0 1.5rem", height:token.inputH, background:saveDisabled?"#d1d5db":token.accentGradient, color:"#fff", border:"none", borderRadius:token.radius, fontSize:"0.8125rem", fontWeight:700, cursor:saveDisabled?"not-allowed":"pointer", display:"flex", alignItems:"center", gap:"0.4rem", boxShadow:saveDisabled?"none":"0 3px 10px rgba(249,115,22,0.38)", transition:"opacity 0.15s" }}
            onMouseEnter={e=>{ if(!saveDisabled)e.currentTarget.style.opacity="0.92"; }}
            onMouseLeave={e=>e.currentTarget.style.opacity="1"}
          >
            <Save size={15} strokeWidth={2.5} />
            {isSaving?(isEditMode?"Updating…":"Saving…"):isEditMode?"Update":"Save"}
          </button>
        </div>
      </div>
    </div>
  );
}