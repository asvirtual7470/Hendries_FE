import L from "leaflet";
import { SEARCH_PER_PAGE } from "./searchConstants";

// ─── Leaflet marker icon fix ──────────────────────────────────────────────────

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─── Leaflet custom marker icon ───────────────────────────────────────────────

export const makeVendorIcon = (isSelected, label, hasProducts) => {
  const bg = hasProducts
    ? "linear-gradient(135deg,#2563EB,#3B82F6)"
    : "linear-gradient(135deg,#94A3B8,#64748B)";
  const shadow = hasProducts
    ? "0 4px 12px rgba(37,99,235,0.4)"
    : "0 4px 8px rgba(100,116,139,0.3)";
  const borderColor = isSelected
    ? "#fff"
    : hasProducts
      ? "rgba(147,197,253,0.6)"
      : "rgba(255,255,255,0.2)";
  const arrowColor = hasProducts ? "#2563EB" : "#64748B";
  const emoji = hasProducts ? "📦" : "🏢";
  return L.divIcon({
    className: "",
    html: [
      '<div style="position:relative;display:flex;flex-direction:column;align-items:center;">',
      `<div style="background:${bg};color:white;font-size:11px;font-weight:800;padding:6px 12px;border-radius:20px;white-space:nowrap;box-shadow:${shadow};border:2px solid ${borderColor};transform:${isSelected ? "scale(1.15)" : "scale(1)"};transition:all 0.2s;display:flex;align-items:center;gap:5px;">`,
      `<span style="font-size:13px;">${emoji}</span><span>${label || ""}</span></div>`,
      `<div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${arrowColor};margin-top:-1px;"></div>`,
      "</div>",
    ].join(""),
    iconAnchor: [30, 46],
    popupAnchor: [0, -48],
  });
};

// ─── Geocoding ────────────────────────────────────────────────────────────────

const geocodeCache = {};
export async function geocodeAddress(postal_code, city, state, country) {
  const key = [postal_code, city, state, country].filter(Boolean).join("|");
  if (geocodeCache[key]) return geocodeCache[key];
  if (!postal_code && !city) return null;
  try {
    const q = encodeURIComponent([postal_code, city, state, country].filter(Boolean).join(", "));
    const res = await fetch(
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + q,
      { headers: { "Accept-Language": "en", "User-Agent": "HendriesApp/1.0" } },
    );
    const data = await res.json();
    if (data && data[0]) {
      const result = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      geocodeCache[key] = result;
      return result;
    }
  } catch (_) {}
  return null;
}

// ─── Data helpers ─────────────────────────────────────────────────────────────

export const toTitleCase = (value) => {
  if (!value) return "";
  return String(value).replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
};

export const getVendorsFromPayload = (payload) => {
  const base = payload && payload.data != null ? payload.data : payload;
  if (Array.isArray(base)) return base;
  if (Array.isArray(base && base.list)) return base.list;
  if (Array.isArray(base && base.vendors)) return base.vendors;
  if (Array.isArray(base && base.items)) return base.items;
  if (Array.isArray(base && base.results)) return base.results;
  return [];
};

export const mapVendorToCompany = (v) => {
  const normalizedIndustry = Array.isArray(v && v.industry) ? v.industry.join(", ") : (v && v.industry) || "";
  const facilitiesCount = Number(v && v.chain_facility);
  const rawBusinessType = v && (v.business_type || v.businessType);
  const businessType = rawBusinessType ? toTitleCase(String(rawBusinessType).replace(/_/g, " ")) : "";

  const addresses = Array.isArray(v && v.addresses) ? v.addresses : [];
  const validAddresses = addresses.map(function (a) {
    const aLat = parseFloat((a && a.latitude) != null ? a.latitude : (a && a.lat) != null ? a.lat : "");
    const aLng = parseFloat((a && a.longitude) != null ? a.longitude : (a && a.lng) != null ? a.lng : (a && a.lon) != null ? a.lon : "");
    if (!Number.isFinite(aLat) || !Number.isFinite(aLng)) return null;
    return { lat: aLat, lng: aLng };
  }).filter(Boolean);

  const topLat = parseFloat((v && v.lat) != null ? v.lat : (v && v.latitude) != null ? v.latitude : (v && v.coordinates && v.coordinates.lat) != null ? v.coordinates.lat : "");
  const topLng = parseFloat((v && v.lng) != null ? v.lng : (v && v.longitude) != null ? v.longitude : (v && v.lon) != null ? v.lon : (v && v.coordinates && v.coordinates.lng) != null ? v.coordinates.lng : "");

  if (validAddresses.length === 0 && Number.isFinite(topLat) && Number.isFinite(topLng)) {
    validAddresses.push({ lat: topLat, lng: topLng, location: toTitleCase([v && v.city, v && v.state].filter(Boolean).join(", ")) });
  }

  const primaryLat = validAddresses.length > 0 ? validAddresses[0].lat : null;
  const primaryLng = validAddresses.length > 0 ? validAddresses[0].lng : null;
  const primaryLocation = validAddresses.length > 0
    ? validAddresses[0].location
    : toTitleCase([v && v.city, v && v.state].filter(Boolean).join(", ") || "Location unavailable");

  const rawProds = Array.isArray(v && v.products) ? v.products : Array.isArray(v && v.supplier_products) ? v.supplier_products : [];
  const mappedProducts = rawProds.map(function (p) {
    return {
      id: (p && (p.id || p._id)) || Math.random(),
      headline: (p && p.product_headline) || "",
      name: toTitleCase((p && (p.product_name || p.product_type)) || ""),
      productType: toTitleCase((p && p.product_type) || ""),
      description: (p && p.description) || "",
      acceptedProducts: Array.isArray(p && p.accepted_products)
        ? p.accepted_products.map(function (ap) { return typeof ap === "string" ? ap : ap && ap.name ? ap.name : null; }).filter(Boolean)
        : [],
    };
  });

  return {
    id: v && v.id,
    name: toTitleCase((v && v.company_name) || "Unnamed company"),
    industry: toTitleCase(normalizedIndustry),
    businessType,
    location: primaryLocation,
    allAddresses: validAddresses,
    facilities: Number.isFinite(facilitiesCount) && facilitiesCount > 0 ? facilitiesCount : 1,
    rating: "N/A",
    verified: false,
    lat: primaryLat,
    lng: primaryLng,
    products: mappedProducts,
    shippingServices: Array.isArray(v && v.shipping_services) ? v.shipping_services : [],
  };
};

export const parsePaginationMeta = (payload, fallbackPage) => {
  const base = payload && payload.data != null ? payload.data : payload;
  const totalCountValue = Number(base && (base.totalRecord ?? base.totalCount ?? base.total_count ?? (base.pagination && (base.pagination.totalCount ?? base.pagination.total)) ?? 0));
  const pageValue = Number(base && (base.page ?? base.currentPage ?? (base.pagination && base.pagination.page) ?? fallbackPage));
  const perPageValue = Number(base && (base.perPage ?? base.per_page ?? base.limit ?? (base.pagination && base.pagination.perPage) ?? SEARCH_PER_PAGE));
  const totalPagesValue = Number(base && (base.totalPage ?? base.totalPages ?? base.total_pages ?? (base.pagination && base.pagination.totalPages) ?? 0));
  const nTotal = Number.isFinite(totalCountValue) ? totalCountValue : 0;
  const nPage = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : fallbackPage;
  const nPages = totalPagesValue > 0 ? totalPagesValue : Math.max(1, Math.ceil(nTotal / (perPageValue || SEARCH_PER_PAGE)));
  return { totalCount: nTotal, page: nPage, totalPages: nPages };
};

export const getProductsFromPayload = (payload) => {
  const base = payload && payload.data != null ? payload.data : payload;
  if (Array.isArray(base)) return base;
  if (Array.isArray(base && base.list)) return base.list;
  if (Array.isArray(base && base.items)) return base.items;
  if (Array.isArray(base && base.results)) return base.results;
  return [];
};

export const mapProductToDisplay = (product, fallbackId) => {
  const address = product && product.address;
  const location = [
    address && (address.street || address.address_line_1),
    address && address.city,
    address && address.state,
    address && (address.postal_code || address.zip),
  ].filter(Boolean).join(", ");
  return {
    id: (product && (product.id || product._id)) || fallbackId,
    name: toTitleCase((product && (product.name || product.product_name || product.product_type)) || "N/A"),
    headline: (product && product.product_headline) || "",
    category: toTitleCase((product && product.category) || "N/A"),
    productType: toTitleCase((product && product.product_type) || "N/A"),
    description: (product && product.description) || "N/A",
    acceptedProducts: Array.isArray(product && product.accepted_products)
      ? product.accepted_products.map(function (p) { return typeof p === "string" ? p : p && p.name ? p.name : null; }).filter(Boolean)
      : [],
    location,
    maxAvailability: (product && (product.max_availability != null ? product.max_availability : product.maxAvailability)) != null
      ? (product.max_availability != null ? product.max_availability : product.maxAvailability)
      : "N/A",
    maximumDuration: (product && product.maximum_duration) || "",
    businessType: toTitleCase(((product && (product.business_type || product.businessType)) || "").replace(/_/g, " ")),
    imageUrl: (product && (product.product_image || product.product_url || product.image || product.image_url || product.product_image_url)) || "",
    _postal_code: (address && address.postal_code) || "",
    _city: (address && address.city) || "",
    _state: (address && address.state) || "",
    _country: (address && address.country) || "United States",
  };
};
