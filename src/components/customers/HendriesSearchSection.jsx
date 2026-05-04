import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Warehouse,
  Package,
  Truck,
  Layers,
  Zap,
  Building2,
  MapPin,
  Map,
  List,
  Eye,
} from "lucide-react";
import {
  CATEGORIES,
  TEMPERATURE_FILTERS,
  INDUSTRY_ENUM_BY_CATEGORY,
  SEARCH_PER_PAGE,
  CAL_MONTHS,
  CAL_DAYS,
  calToStr,
  calDaysInMonth,
  calFirstDay,
  calNextMonth,
  calPrevMonth,
  calFmtLabel,
} from "./searchConstants";
import {
  makeVendorIcon,
  geocodeAddress,
  toTitleCase,
  getVendorsFromPayload,
  mapVendorToCompany,
  parsePaginationMeta,
  getProductsFromPayload,
  mapProductToDisplay,
} from "./vendorHelpers";
import SearchBar, { SearchIconSvg } from "./SearchBar";
import SupplierDetailModal from "./SupplierDetailModalForCustomer";

function VerifiedIconSvg() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function MapFlyTo({ vendors }) {
  const map = useMap();
  useEffect(() => {
    const valid = vendors.filter((v) => v.lat && v.lng);
    if (!valid.length) return;
    map.fitBounds(L.latLngBounds(valid.map((v) => [v.lat, v.lng])), { padding: [40, 40] });
  }, [vendors.length]);
  return null;
}

const INDUSTRY_ICONS = {
  "cold warehousing": <Warehouse size={18} />,
  "pallet services": <Layers size={18} />,
  "portable cold containers": <Package size={18} />,
  "commercial generators": <Zap size={18} />,
  "backup power": <Zap size={18} />,
  "cold truck rentals": <Truck size={18} />,
  default: <Building2 size={18} />,
};

function getIndustryIcon(industry) {
  const key = (industry || "").toLowerCase();
  for (const k of Object.keys(INDUSTRY_ICONS)) {
    if (k !== "default" && key.includes(k)) return INDUSTRY_ICONS[k];
  }
  return INDUSTRY_ICONS.default;
}

/* ════════════════════════════════════════════════════════════
   SEARCH SECTION
═══════════════════════════════════════════════════════════ */
export default function HendriesSearchSection({ onReserveProduct }) {
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [distanceMiles, setDistanceMiles] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeCategories, setActiveCategories] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [vendorProducts, setVendorProducts] = useState([]);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState("");
  const [productCurrentPage, setProductCurrentPage] = useState(1);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productTotalCount, setProductTotalCount] = useState(0);
  const [selectedProductsById, setSelectedProductsById] = useState({});
  const [rightTab, setRightTab] = useState("products");
  const [mapFocusedVendorId, setMapFocusedVendorId] = useState(null);
  const [supplierModalId, setSupplierModalId] = useState(null);
  const [supplierModalBasic, setSupplierModalBasic] = useState(null);
  const [supplierModalInitialTab, setSupplierModalInitialTab] = useState("overview");

  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);
  const productReqIdRef = useRef(0);
  const modalOpenRef = useRef(false);
  const mapFocusTimerRef = useRef(null);
  const mapGeocodedRef = useRef(new Set());

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [radiusOpen, setRadiusOpen] = useState(false);
  const [calHover, setCalHover] = useState('');
  const [calMonth, setCalMonth] = useState(() => { const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() }; });
  const datePickerRef = useRef(null);
  const radiusRef = useRef(null);

  /* ── pagination helper ── */
  const parsePaginationMetaLocal = (payload, fallbackPage) => {
    const base = payload && payload.data != null ? payload.data : payload;
    const totalCountValue = Number(
      base &&
        (base.totalRecord ??
          base.totalCount ??
          base.total_count ??
          (base.pagination &&
            (base.pagination.totalCount ?? base.pagination.total)) ??
          0),
    );
    const pageValue = Number(
      base &&
        (base.page ??
          base.currentPage ??
          (base.pagination && base.pagination.page) ??
          fallbackPage),
    );
    const perPageValue = Number(
      base &&
        (base.perPage ??
          base.per_page ??
          base.limit ??
          (base.pagination && base.pagination.perPage) ??
          SEARCH_PER_PAGE),
    );
    const totalPagesValue = Number(
      base &&
        (base.totalPage ??
          base.totalPages ??
          base.total_pages ??
          (base.pagination && base.pagination.totalPages) ??
          0),
    );
    const nTotal = Number.isFinite(totalCountValue) ? totalCountValue : 0;
    const nPage =
      Number.isFinite(pageValue) && pageValue > 0 ? pageValue : fallbackPage;
    const nPages =
      totalPagesValue > 0
        ? totalPagesValue
        : Math.max(1, Math.ceil(nTotal / (perPageValue || SEARCH_PER_PAGE)));
    return { totalCount: nTotal, page: nPage, totalPages: nPages };
  };

  const isFullZipCode = function (value) {
    return /^\d{5}$/.test(String(value || "").trim());
  };

  const haversineMiles = function (lat1, lng1, lat2, lng2) {
    const toRad = function (value) {
      return value * (Math.PI / 180);
    };
    const earthRadiusMiles = 3958.8;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return earthRadiusMiles * c;
  };

  const canRunVendorSearch = function (categoryValue, zipValue, radiusValue) {
    const zip = zipValue != null ? zipValue : zipCode;
    const radius = radiusValue != null ? radiusValue : distanceMiles;
    return isFullZipCode(zip) && Number(radius) > 0;
  };

  const formatSelectedIndustriesLabel = function (categories) {
    if (!Array.isArray(categories) || categories.length === 0)
      return "Select industry";
    if (categories.length <= 2) return categories.join(", ");
    return categories.length + " industries selected";
  };

  /* ── product helpers ── */
  const getProductsFromPayloadLocal = (payload) => {
    const base = payload && payload.data != null ? payload.data : payload;
    if (Array.isArray(base)) return base;
    if (Array.isArray(base && base.list)) return base.list;
    if (Array.isArray(base && base.items)) return base.items;
    if (Array.isArray(base && base.results)) return base.results;
    return [];
  };

  /* ── Map product — also pulls postal_code/city/state for geocoding ── */
  const mapProductToDisplayLocal = (product, fallbackId) => {
    const address = product && product.address;
    const location = [
      address && (address.street || address.address_line_1),
      address && address.city,
      address && address.state,
      address && (address.postal_code || address.zip),
    ]
      .filter(Boolean)
      .join(", ");
    return {
      id: (product && (product.id || product._id)) || fallbackId,
      name: toTitleCase(
        (product &&
          (product.name || product.product_name || product.product_type)) ||
          "N/A",
      ),
      headline: (product && product.product_headline) || "",
      category: toTitleCase((product && product.category) || "N/A"),
      productType: toTitleCase((product && product.product_type) || "N/A"),
      description: (product && product.description) || "N/A",
      acceptedProducts: Array.isArray(product && product.accepted_products)
        ? product.accepted_products.map(function (p) {
            return typeof p === "string" ? p : p && p.name ? p.name : null;
          }).filter(Boolean)
        : [],
      location: location,
      maxAvailability:
        (product &&
          (product.max_availability != null
            ? product.max_availability
            : product.maxAvailability)) != null
          ? product.max_availability != null
            ? product.max_availability
            : product.maxAvailability
          : "N/A",
      maximumDuration: (product && product.maximum_duration) || "",
      businessType: toTitleCase(
        (
          (product && (product.business_type || product.businessType)) ||
          ""
        ).replace(/_/g, " "),
      ),
      imageUrl:
        (product &&
          (product.product_image ||
            product.product_url ||
            product.image ||
            product.image_url ||
            product.product_image_url)) ||
        "",
      /* raw address fields used for geocoding */
      _postal_code: (address && address.postal_code) || "",
      _city: (address && address.city) || "",
      _state: (address && address.state) || "",
      _country: (address && address.country) || "United States",
    };
  };

  /* ── API: search vendors ── */
  const searchVendors = async (
    searchText,
    pageToLoad,
    category,
    zipToSearch,
    _unused,
    startDateVal,
    endDateVal,
  ) => {
    pageToLoad = pageToLoad || 1;
    category = category != null ? category : activeCategories;
    const selectedCategories = Array.isArray(category)
      ? category
      : [category].filter(Boolean);
    const resolvedZip =
      zipToSearch != null
        ? String(zipToSearch).trim()
        : String(zipCode || "").trim();
    const validZip = isFullZipCode(resolvedZip) ? String(resolvedZip).trim() : null;
    const resolvedRadius = Number(distanceMiles) || 0;
    if (
      !canRunVendorSearch(selectedCategories, resolvedZip, distanceMiles) ||
      validZip == null
    ) {
      setCompanies([]);
      setSelected(null);
      setHasSearched(false);
      setCurrentPage(1);
      setTotalPages(1);
      setTotalCount(0);
      setVendorProducts([]);
      setProductCurrentPage(1);
      setProductTotalPages(1);
      setProductTotalCount(0);
      setProductsError("");
      return;
    }
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setHasSearched(true);
    setSelected(null);
    try {
      const trimmedSearch = String(searchText || "").trim();
      const body = {
        page: pageToLoad,
        perPage: SEARCH_PER_PAGE,
        zipcode: String(validZip),
        radius: resolvedRadius,
      };
      if (trimmedSearch) body.companyName = trimmedSearch;
      const selectedBusinessTypes = selectedCategories
        .map(function (cat) {
          return INDUSTRY_ENUM_BY_CATEGORY[cat];
        })
        .filter(Boolean);
      if (selectedBusinessTypes.length > 0)
        body.business_type = selectedBusinessTypes;
      const resolvedStart = startDateVal != null ? startDateVal : startDate;
      const resolvedEnd = endDateVal != null ? endDateVal : endDate;
      if (resolvedStart)
        body.startDate =
          resolvedStart.includes("T") || resolvedStart.includes(" ")
            ? resolvedStart
            : resolvedStart + " 00:00:00.000";
      if (resolvedEnd)
        body.endDate =
          resolvedEnd.includes("T") || resolvedEnd.includes(" ")
            ? resolvedEnd
            : resolvedEnd + " 23:59:59.999";
      /* Fire zip geocoding in parallel with supplier API call for instant fallback coords */
      const searchCenterPromise = geocodeAddress(validZip, "", "", "United States").catch(function () { return null; });
      const response = await axios.post("/search/supplier", body);
      if (requestId !== requestIdRef.current) return;
      const searchCenter = await searchCenterPromise;

      const vendors = getVendorsFromPayload(response.data);
      const mapped = vendors.map(mapVendorToCompany);
      const filtered = trimmedSearch
        ? mapped.filter(function (company) {
            return String((company && company.name) || "")
              .toLowerCase()
              .includes(trimmedSearch.toLowerCase());
          })
        : mapped;

      /* Assign fallback coords (ring around search zip) to vendors with no coordinates */
      const withFallback = filtered.map(function (company, idx) {
        if (company.lat && company.lng) return company;
        if (!searchCenter) return company;
        const angle = (idx / Math.max(filtered.length, 1)) * 2 * Math.PI;
        const r = 0.04;
        return Object.assign({}, company, {
          lat: searchCenter.lat + Math.cos(angle) * r,
          lng: searchCenter.lng + Math.sin(angle) * r,
          _approximate: true,
        });
      });

      const meta = parsePaginationMetaLocal(response.data, pageToLoad);
      setCompanies(withFallback);
      setSelected(withFallback[0] || null);
      setCurrentPage(meta.page);
      setTotalPages(meta.totalPages);
      setTotalCount(meta.totalCount || withFallback.length);

      /* Geocode ALL vendors to get exact coords (replaces approximate fallback as they resolve) */
      mapGeocodedRef.current = new Set();
      withFallback.forEach(function (company) {
        if (company.lat && company.lng && !company._approximate) return;
        if (mapGeocodedRef.current.has(company.id)) return;
        mapGeocodedRef.current.add(company.id);

        const applyCoords = function (coords) {
          if (!coords) return;
          setCompanies(function (prev) {
            return prev.map(function (c) {
              if (c.id !== company.id) return c;
              if (c.lat && c.lng && !c._approximate) return c;
              return Object.assign({}, c, { lat: coords.lat, lng: coords.lng, _approximate: false });
            });
          });
        };

        const tryProductFetch = function () {
          axios
            .get("/supplier/" + company.id + "/products", { params: { page: 1, perPage: 1 } })
            .then(function (resp) {
              const list = getProductsFromPayloadLocal(resp && resp.data);
              /* Always update _hasProducts flag so marker color is correct */
              setCompanies(function (prev) {
                return prev.map(function (c) {
                  if (c.id !== company.id) return c;
                  return Object.assign({}, c, { _hasProducts: list.length > 0 });
                });
              });
              if (!list.length) return;
              const p = mapProductToDisplayLocal(list[0], "geo_" + company.id);
              if (p._postal_code || p._city) {
                geocodeAddress(p._postal_code, p._city, p._state, p._country || "United States")
                  .then(applyCoords)
                  .catch(function () {});
              }
            })
            .catch(function () {});
        };

        if (company._geocodeZip || company._geocodeCity) {
          geocodeAddress(company._geocodeZip, company._geocodeCity, company._geocodeState, "United States")
            .then(function (coords) {
              if (coords) { applyCoords(coords); return; }
              tryProductFetch();
            })
            .catch(function () { tryProductFetch(); });
        } else {
          tryProductFetch();
        }
      });
    } catch (_) {
      if (requestId !== requestIdRef.current) return;
      setCompanies([]);
      setCurrentPage(pageToLoad);
      setTotalPages(1);
      setTotalCount(0);
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  };

  /* ── API: fetch vendor products + geocode from postal_code ── */
  const fetchVendorProducts = async (vendorId, pageToLoad) => {
    pageToLoad = pageToLoad || 1;
    if (!vendorId) {
      setVendorProducts([]);
      return;
    }
    const requestId = ++productReqIdRef.current;
    setIsProductsLoading(true);
    setProductsError("");
    try {
      const response = await axios.get("/supplier/" + vendorId + "/products", {
        params: { page: pageToLoad, perPage: SEARCH_PER_PAGE },
      });
      if (requestId !== productReqIdRef.current) return;
      const list = getProductsFromPayloadLocal(response && response.data);
      const meta = parsePaginationMetaLocal(response && response.data, pageToLoad);
      const mapped = list.map(function (p, i) {
        return mapProductToDisplayLocal(p, "p_" + pageToLoad + "_" + i);
      });
      setVendorProducts(mapped);
      setProductCurrentPage(meta.page);
      setProductTotalPages(meta.totalPages);
      setProductTotalCount(meta.totalCount || list.length);

      /* Mark whether this supplier has products (drives map marker color) */
      setCompanies(function (prev) {
        return prev.map(function (c) {
          if (c.id !== vendorId) return c;
          return Object.assign({}, c, { _hasProducts: list.length > 0 });
        });
      });

      /* Geocode using first product's address if vendor has no exact coords */
      if (mapped.length > 0) {
        const first = mapped[0];
        if (first._postal_code || first._city) {
          geocodeAddress(first._postal_code, first._city, first._state, first._country)
            .then(function (coords) {
              if (!coords) return;
              setCompanies(function (prev) {
                return prev.map(function (c) {
                  if (c.id !== vendorId) return c;
                  if (c.lat && c.lng && !c._approximate) return c;
                  return Object.assign({}, c, { lat: coords.lat, lng: coords.lng, _approximate: false });
                });
              });
            });
        }
      }
    } catch (_) {
      if (requestId !== productReqIdRef.current) return;
      setVendorProducts([]);
      setProductCurrentPage(pageToLoad);
      setProductTotalPages(1);
      setProductTotalCount(0);
      setProductsError("Unable to load products for this supplier.");
    } finally {
      if (requestId === productReqIdRef.current) setIsProductsLoading(false);
    }
  };

  /* ── sync modal open ref ── */
  useEffect(function () {
    modalOpenRef.current = !!supplierModalId;
  }, [supplierModalId]);

  /* ── effects ── */
  useEffect(function () {
    function onClickOutside(e) {
      if (modalOpenRef.current) return;
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setIsExpanded(false);
      if (datePickerRef.current && !datePickerRef.current.contains(e.target))
        setDatePickerOpen(false);
      if (radiusRef.current && !radiusRef.current.contains(e.target))
        setRadiusOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return function () {
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(
    function () {
      clearTimeout(debounceRef.current);
      const trimmedQuery = query.trim();
      if (!canRunVendorSearch(activeCategories, zipCode)) {
        setCompanies([]);
        setHasSearched(false);
        setSelected(null);
        setCurrentPage(1);
        setTotalPages(1);
        setTotalCount(0);
        setVendorProducts([]);
        setProductCurrentPage(1);
        setProductTotalPages(1);
        setProductTotalCount(0);
        setProductsError("");
        return;
      }
      debounceRef.current = setTimeout(function () {
        searchVendors(
          trimmedQuery,
          1,
          activeCategories,
          zipCode.trim(),
          null,
          startDate,
          endDate,
        );
      }, 350);
      return function () {
        clearTimeout(debounceRef.current);
      };
    },
    [query, zipCode, activeCategories, distanceMiles, startDate, endDate],
  );

  useEffect(
    function () {
      if (!selected || !selected.id) {
        setVendorProducts([]);
        setProductCurrentPage(1);
        setProductTotalPages(1);
        setProductTotalCount(0);
        setProductsError("");
        return;
      }
      setSelectedProductsById({});
      fetchVendorProducts(selected.id, 1);
    },
    [selected && selected.id],
  );

  useEffect(function () {
    return function () {
      if (mapFocusTimerRef.current) clearTimeout(mapFocusTimerRef.current);
    };
  }, []);

  /* ── When Map View opens, try to get exact coords for approximate-location vendors ── */
  useEffect(
    function () {
      if (rightTab !== "map" || !companies.length) return;
      companies.forEach(function (company) {
        if (company.lat && company.lng && !company._approximate) return;
        if (mapGeocodedRef.current.has(company.id)) return;
        mapGeocodedRef.current.add(company.id);

        const applyCoords = function (coords) {
          if (!coords) return;
          setCompanies(function (prev) {
            return prev.map(function (c) {
              if (c.id !== company.id) return c;
              if (c.lat && c.lng && !c._approximate) return c;
              return Object.assign({}, c, { lat: coords.lat, lng: coords.lng, _approximate: false });
            });
          });
        };

        const tryProductFetch = function () {
          axios
            .get("/supplier/" + company.id + "/products", { params: { page: 1, perPage: 1 } })
            .then(function (resp) {
              const list = getProductsFromPayloadLocal(resp && resp.data);
              /* Always update _hasProducts flag so marker color is correct */
              setCompanies(function (prev) {
                return prev.map(function (c) {
                  if (c.id !== company.id) return c;
                  return Object.assign({}, c, { _hasProducts: list.length > 0 });
                });
              });
              if (!list.length) return;
              const p = mapProductToDisplayLocal(list[0], "geo_" + company.id);
              if (p._postal_code || p._city) {
                geocodeAddress(p._postal_code, p._city, p._state, p._country || "United States")
                  .then(applyCoords)
                  .catch(function () {});
              }
            })
            .catch(function () {});
        };

        if (company._geocodeZip || company._geocodeCity) {
          geocodeAddress(company._geocodeZip, company._geocodeCity, company._geocodeState, "United States")
            .then(function (coords) {
              if (coords) { applyCoords(coords); return; }
              tryProductFetch();
            })
            .catch(function () { tryProductFetch(); });
        } else {
          tryProductFetch();
        }
      });
    },
    [rightTab, companies.length],
  );

  const getProductSelectionKey = function (product, index) {
    return String((product && product.id) || "row_" + productCurrentPage + "_" + index);
  };

  // const toggleProductSelection = function (product, index) {
  //   const key = getProductSelectionKey(product, index);
  //   setSelectedProductsById(function (prev) {
  //     if (prev[key]) {
  //       const next = Object.assign({}, prev);
  //       delete next[key];
  //       return next;
  //     }
  //     return Object.assign({}, prev, { [key]: product });
  //   });
  // };

  const selectedProductCount = Object.keys(selectedProductsById).length;

  const openSupplierModal = function (company, tab) {
    setSupplierModalId(company.id);
    setSupplierModalBasic(company);
    setSupplierModalInitialTab(tab || "overview");
    modalOpenRef.current = true;
  };

  useEffect(() => {
    const { reopenSupplierId, reopenSupplierBasic } = location.state || {};
    if (reopenSupplierId && reopenSupplierBasic) {
      openSupplierModal(reopenSupplierBasic, "overview");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const focusProductsFromMap = function (company) {
    if (!company) return;
    setSelected(company);
    setRightTab("products");
    setMapFocusedVendorId(company.id || null);
    if (mapFocusTimerRef.current) clearTimeout(mapFocusTimerRef.current);
    mapFocusTimerRef.current = setTimeout(function () {
      setMapFocusedVendorId(null);
    }, 1800);
  };

  /* ── pagination controls ── */
  const goToPreviousPage = function () {
    if (
      !isLoading &&
      currentPage > 1 &&
      canRunVendorSearch(activeCategories, zipCode)
    )
      searchVendors(query.trim(), currentPage - 1, activeCategories, zipCode);
  };
  const goToNextPage = function () {
    if (
      !isLoading &&
      currentPage < totalPages &&
      canRunVendorSearch(activeCategories, zipCode)
    )
      searchVendors(query.trim(), currentPage + 1, activeCategories, zipCode);
  };
  const goToPreviousProductPage = function () {
    if (!isProductsLoading && productCurrentPage > 1 && selected && selected.id)
      fetchVendorProducts(selected.id, productCurrentPage - 1);
  };
  const goToNextProductPage = function () {
    if (
      !isProductsLoading &&
      productCurrentPage < productTotalPages &&
      selected &&
      selected.id
    )
      fetchVendorProducts(selected.id, productCurrentPage + 1);
  };

  const handleCategoryChange = function (cat) {
    const nextCategories = activeCategories.includes(cat)
      ? activeCategories.filter(function (c) { return c !== cat; })
      : activeCategories.concat(cat);
    setActiveCategories(nextCategories);
    if (canRunVendorSearch(nextCategories, zipCode)) {
      searchVendors(query.trim(), 1, nextCategories, zipCode);
    }
  };


  const handleDayClick = function(dateStr) {
    if (!startDate || (startDate && endDate)) {
      setStartDate(dateStr);
      setEndDate('');
    } else {
      if (dateStr >= startDate) {
        setEndDate(dateStr);
        setDatePickerOpen(false);
        setCalHover('');
      } else {
        setStartDate(dateStr);
        setEndDate('');
      }
    }
  };


  const clearSearch = function (e) {
    if (e) e.stopPropagation();
    setQuery("");
    setZipCode("");
    setDistanceMiles("");
    setStartDate("");
    setEndDate("");
    setActiveCategories([]);
    setCompanies([]);
    setSelected(null);
    setHasSearched(false);
    setCurrentPage(1);
    setTotalPages(1);
    setTotalCount(0);
    if (inputRef.current) inputRef.current.focus();
  };

  const showPanel = isExpanded && (isLoading || hasSearched);



  /* ════ EXPANDED STATE ════ */
  return (
    <div
      ref={wrapRef}
      style={{
        position: "relative",
        zIndex: 10,
        width: "min(100%,1180px)",
        margin: "0 auto",
      }}
    >
      <style>{`
        @keyframes hFadeIn  { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes hSlideUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes hSpin    { to{transform:rotate(360deg)} }
        @keyframes hPulse   { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes hMapFocus{ 0%{box-shadow:0 0 0 0 rgba(29,78,216,.45)} 70%{box-shadow:0 0 0 10px rgba(29,78,216,0)} 100%{box-shadow:0 0 0 0 rgba(29,78,216,0)} }
        .hNoFocus:focus,.hNoFocus:focus-visible,.hNoFocus:active{outline:none!important;box-shadow:none!important;}
        .hCatBtn{display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 10px;border:none;background:none;cursor:pointer;border-bottom:2px solid transparent;transition:all 0.15s;}
        .hCatBtn:hover{background:#f8fafc;}
        .hCatBtn.active{border-bottom-color:#1D4ED8;}
        .leaflet-popup-content-wrapper{border-radius:12px!important;padding:0!important;overflow:hidden;box-shadow:0 8px 32px rgba(15,23,42,0.18)!important;border:1px solid #E2E8F0!important;}
        .leaflet-popup-content{margin:10px 15px 14px!important;}
        .leaflet-popup-tip-container{display:none!important;}
        .h-map-tooltip.leaflet-tooltip{background:white!important;border:1.5px solid #E2E8F0!important;border-radius:12px!important;padding:10px 12px!important;box-shadow:0 8px 24px rgba(15,23,42,0.14)!important;font-family:inherit!important;}
        .h-map-tooltip.leaflet-tooltip-top::before{border-top-color:#E2E8F0!important;}
        .leaflet-control-zoom{border:none!important;box-shadow:0 4px 16px rgba(0,0,0,0.12)!important;border-radius:10px!important;overflow:hidden;}
        .leaflet-control-zoom a{background:white!important;color:#0F172A!important;font-weight:800!important;border:none!important;border-bottom:1px solid #f1f5f9!important;}
        .leaflet-control-zoom a:hover{background:#EFF6FF!important;color:#1D4ED8!important;}
      `}</style>

      <SearchBar
        query={query}
        setQuery={setQuery}
        zipCode={zipCode}
        setZipCode={setZipCode}
        distanceMiles={distanceMiles}
        setDistanceMiles={setDistanceMiles}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        activeCategories={activeCategories}
        isLoading={isLoading}
        isExpanded={isExpanded}
        onOpen={() => { setIsExpanded(true); setTimeout(() => { if (inputRef.current) inputRef.current.focus(); }, 40); }}
        onClear={clearSearch}
        onSearch={() => { if (canRunVendorSearch(activeCategories, zipCode)) searchVendors(query.trim(), 1, activeCategories, zipCode); }}
        onCategoryChange={handleCategoryChange}
        onDayClick={handleDayClick}
        canRunVendorSearch={() => canRunVendorSearch(activeCategories, zipCode)}
        inputRef={inputRef}
      />

      {/* ── Results panel ── */}
      {showPanel && (
        <div
          style={{
            display: "flex",
            height: 560,
            marginTop: 12,
            border: "1px solid #DDDDDD",
            borderRadius: 16,
            overflow: "hidden",
            animation: "hFadeIn .2s ease",
          }}
        >
          {/* LEFT – vendor list */}
          <div
            style={{
              width: 320,
              flexShrink: 0,
              borderRight: "1px solid #E2E8F0",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              background: "linear-gradient(180deg,#F8FAFC 0%,#F1F5F9 100%)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 14px 8px",
                gap: 8,
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: "#0F172A",
                  margin: 0,
                }}
              >
                Suppliers
              </p>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  color: "#475569",
                  background: "#E2E8F0",
                  borderRadius: 999,
                  padding: "3px 8px",
                }}
              >
                {isLoading
                  ? "Searching…"
                  : totalCount +
                    " " +
                    (totalCount === 1 ? "result" : "results")}
              </span>
            </div>

            {isLoading && (
              <div
                style={{
                  padding: "4px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                {[0, 1, 2, 3].map(function (i) {
                  return (
                    <div
                      key={i}
                      style={{
                        height: 64,
                        borderRadius: 12,
                        background: "#f0efeb",
                        animation: "hPulse 1.3s ease infinite",
                        animationDelay: i * 110 + "ms",
                      }}
                    />
                  );
                })}
              </div>
            )}

            {!isLoading && hasSearched && companies.length === 0 && (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  textAlign: "center",
                  padding: 24,
                }}
              >
                <span style={{ fontSize: 32 }}>🔍</span>
                <p
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#999",
                    margin: 0,
                  }}
                >
                  No suppliers found
                </p>
                <p style={{ fontSize: 12, color: "#ccc", margin: 0 }}>
                  Try a different keyword or industry
                </p>
              </div>
            )}

            {!isLoading &&
              companies.map(function (company, index) {
                const active = selected && selected.id === company.id;
                return (
                  <button
                    key={company.id}
                    onClick={function () { setSelected(company); }}
                    onMouseEnter={function (e) {
                      if (!active) {
                        e.currentTarget.style.transform = "translateY(-1px)";
                        e.currentTarget.style.boxShadow =
                          "0 8px 16px rgba(15,23,42,0.10)";
                      }
                    }}
                    onMouseLeave={function (e) {
                      if (!active) {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(15,23,42,0.05)";
                      }
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      width: "calc(100% - 18px)",
                      margin: "0 9px 8px",
                      padding: "12px",
                      border: "1px solid " + (active ? "#93C5FD" : "#E2E8F0"),
                      borderRadius: 14,
                      cursor: "pointer",
                      textAlign: "left",
                      background: active
                        ? "linear-gradient(135deg,#EFF6FF 0%,#F8FAFF 100%)"
                        : "#FFFFFF",
                      animation: "hSlideUp .22s ease both",
                      animationDelay: index * 40 + "ms",
                      boxShadow: active
                        ? "0 10px 22px rgba(37,99,235,0.16)"
                        : "0 2px 8px rgba(15,23,42,0.05)",
                      transition: "all 0.2s ease",
                      outline: "none",
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        flexShrink: 0,
                        background: active
                          ? "linear-gradient(135deg,#DBEAFE 0%,#EFF6FF 100%)"
                          : "#F1F5F9",
                        border: "1px solid " + (active ? "#BFDBFE" : "#E2E8F0"),
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: active ? "#2563EB" : "#64748B",
                      }}
                    >
                      {getIndustryIcon(company.industry)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          marginBottom: 3,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: active ? "#1D4ED8" : "#0F172A",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {company.name}
                        </span>
                        {company.verified && (
                          <span
                            style={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              background: "#22c55e",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <VerifiedIconSvg />
                          </span>
                        )}
                      </div>
                      {company.businessType && (
                        <span style={{
                          display: "inline-block",
                          fontSize: 10,
                          fontWeight: 700,
                          color: "white",
                          background: "linear-gradient(135deg, #0F172A 0%, #1E3A5F 60%, #1D4ED8 100%)",
                          padding: "3px 9px",
                          borderRadius: 20,
                          marginTop: 4,
                          boxShadow: "0 2px 6px rgba(15,23,42,0.35)",
                          border: "1px solid rgba(255,255,255,0.12)",
                        }}>
                          {company.businessType}
                        </span>
                      )}
                    </div>
                    {active && (
                      <button
                        onClick={function (e) {
                          e.stopPropagation();
                          openSupplierModal(company, "overview");
                        }}
                        title="View products"
                        style={{
                          flexShrink: 0,
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          border: "1px solid #BFDBFE",
                          background: "#DBEAFE",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: "#2563EB",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={function (e) {
                          e.currentTarget.style.background = "#BFDBFE";
                          e.currentTarget.style.borderColor = "#60A5FA";
                        }}
                        onMouseLeave={function (e) {
                          e.currentTarget.style.background = "#DBEAFE";
                          e.currentTarget.style.borderColor = "#BFDBFE";
                        }}
                      >
                        <Eye size={10} strokeWidth={2} />
                      </button>
                    )}
                  </button>
                );
              })}

            {hasSearched && totalPages > 1 && (
              <div
                style={{
                  marginTop: "auto",
                  borderTop: "1px solid #f0efeb",
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <button
                  className="hNoFocus"
                  onClick={goToPreviousPage}
                  disabled={isLoading || currentPage <= 1}
                  style={{
                    border: "1px solid #e3e3df",
                    background: "white",
                    color: "#666",
                    borderRadius: 8,
                    padding: "5px 10px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor:
                      isLoading || currentPage <= 1 ? "not-allowed" : "pointer",
                    opacity: isLoading || currentPage <= 1 ? 0.45 : 1,
                  }}
                >
                  Prev
                </button>
                <span style={{ fontSize: 11, color: "#999", fontWeight: 700 }}>
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  className="hNoFocus"
                  onClick={goToNextPage}
                  disabled={isLoading || currentPage >= totalPages}
                  style={{
                    border: "1px solid #e3e3df",
                    background: "white",
                    color: "#666",
                    borderRadius: 8,
                    padding: "5px 10px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor:
                      isLoading || currentPage >= totalPages
                        ? "not-allowed"
                        : "pointer",
                    opacity: isLoading || currentPage >= totalPages ? 0.45 : 1,
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* RIGHT panel */}
          <div
            style={{
              flex: 1,
              overflow: "hidden",
              background: "#fdfcfb",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Tab bar — always visible once search has results */}
            {(hasSearched || companies.length > 0) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "12px 20px 0",
                  borderBottom: "1px solid #E2E8F0",
                  background: "white",
                  flexShrink: 0,
                }}
              >
                {[
                  {
                    id: "products",
                    label: "Products",
                    icon: React.createElement(List, { size: 14 }),
                  },
                  {
                    id: "map",
                    label: "Map View",
                    icon: React.createElement(Map, { size: 14 }),
                  },
                ].map(function (tab) {
                  const active = rightTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      className="hNoFocus"
                      onClick={function () {
                        setRightTab(tab.id);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "8px 16px",
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                        fontSize: 13,
                        fontWeight: active ? 800 : 600,
                        color: active ? "#1D4ED8" : "#64748B",
                        borderBottom: active
                          ? "2px solid #1D4ED8"
                          : "2px solid transparent",
                        marginBottom: -1,
                        borderRadius: 0,
                        transition: "all 0.15s",
                      }}
                    >
                      {tab.icon}
                      <span style={{ marginLeft: 4 }}>{tab.label}</span>
                    </button>
                  );
                })}

                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#475569",
                    background: "#F1F5F9",
                    borderRadius: 999,
                    padding: "4px 10px",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <MapPin size={10} />
                </span>
              </div>
            )}

            {/* MAP TAB */}
            {rightTab === "map" && (
              <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
                <div style={{ position: "relative", height: "100%" }}>
                  <MapContainer
                    center={[39.5, -98.35]}
                    zoom={4}
                    style={{ height: "100%", width: "100%" }}
                    scrollWheelZoom={true}
                    zoomControl={false}
                    attributionControl={false}
                  >
                    {/* Carto Positron – clean, light, modern */}
                    <TileLayer
                      attribution=""
                      url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                      subdomains="abcd"
                      maxZoom={19}
                    />
                    <MapFlyTo vendors={companies} />
                    {companies
                      .filter(function (c) { return c.lat && c.lng; })
                      .map(function (company) {
                        const isActive = selected && selected.id === company.id;
                        const hasProducts =
                          (company.products && company.products.length > 0) ||
                          company._hasProducts === true;
                        const label =
                          company.name.length > 18
                            ? company.name.slice(0, 16) + "…"
                            : company.name;
                        const addrs =
                          !company._approximate &&
                          company.allAddresses &&
                          company.allAddresses.length > 0
                            ? company.allAddresses
                            : [{ lat: company.lat, lng: company.lng, location: company.location }];
                        return addrs.map(function (addr, addrIdx) {
                          return (
                            <Marker
                              key={company.id + "_addr_" + addrIdx}
                              position={[addr.lat, addr.lng]}
                              icon={makeVendorIcon(isActive, label, hasProducts)}
                              eventHandlers={{ click: function () { focusProductsFromMap(company); } }}
                              opacity={company._approximate ? 0.7 : 1}
                            >
                              <Tooltip direction="top" offset={[0, -10]} opacity={1} className="h-map-tooltip">
                                <div style={{ minWidth: 200, maxWidth: 260, fontFamily: "inherit", padding: 2 }}>
                                  <div style={{ fontWeight: 800, fontSize: 12, color: "#0F172A", marginBottom: 6, paddingBottom: 6, borderBottom: "1px solid #E2E8F0" }}>
                                    {company.name}
                                  </div>
                                  {company._approximate && (
                                    <div style={{ fontSize: 10, color: "#F59E0B", marginBottom: 6, display: "flex", alignItems: "center", gap: 4 }}>
                                      <span>📍</span><span>Approximate location</span>
                                    </div>
                                  )}
                                  {(function () {
                                    const prods = (company.products && company.products.length > 0)
                                      ? company.products
                                      : isActive ? vendorProducts : [];
                                    return Array.isArray(prods) && prods.length > 0 ? (
                                      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                                        {prods.slice(0, 3).map(function (prod) {
                                          return (
                                            <div key={prod.id} style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                                              <span style={{ fontSize: 11, fontWeight: 700, color: "#1E293B" }}>{prod.headline || prod.name}</span>
                                              <span style={{ fontSize: 9, fontWeight: 700, color: "#0284C7", background: "#E0F2FE", border: "1px solid #BAE6FD", borderRadius: 999, padding: "1px 6px", whiteSpace: "nowrap" }}>{prod.productType}</span>
                                            </div>
                                          );
                                        })}
                                        {prods.length > 3 && (
                                          <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 2 }}>+{prods.length - 3} more products</div>
                                        )}
                                      </div>
                                    ) : (
                                      <div style={{ fontSize: 11, color: "#94A3B8" }}>No products listed</div>
                                    );
                                  }())}
                                </div>
                              </Tooltip>
                              <Popup className="h-popup" closeButton={false}>
                                <div style={{ minWidth: 210, fontFamily: "inherit" }}>
                                  <div
                                    style={{
                                      background: hasProducts
                                        ? "linear-gradient(135deg,#1D4ED8 0%,#1e3a8a 100%)"
                                        : "linear-gradient(135deg,#64748B 0%,#475569 100%)",
                                      borderRadius: "10px 10px 0 0",
                                      padding: "12px 14px",
                                      margin: "-10px -15px 12px",
                                    }}
                                  >
                                    <div
                                      style={{
                                        fontWeight: 800,
                                        fontSize: 13,
                                        color: "white",
                                        marginBottom: 2,
                                      }}
                                    >
                                      {company.name}
                                    </div>
                                    <div
                                      style={{ fontSize: 11, color: "#BFDBFE" }}
                                    >
                                      {company.industry}
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "flex-start",
                                      gap: 6,
                                      marginBottom: 12,
                                      padding: "0 2px",
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: 20,
                                        height: 20,
                                        borderRadius: "50%",
                                        background: "#EFF6FF",
                                        border: "1px solid #BFDBFE",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                        marginTop: 1,
                                      }}
                                    >
                                      <MapPin size={10} color="#3B82F6" />
                                    </div>
                                    <span
                                      style={{
                                        fontSize: 11,
                                        color: "#475569",
                                        lineHeight: 1.5,
                                      }}
                                    >
                                      {company._approximate
                                        ? "Exact location not available"
                                        : addr.location}
                                    </span>
                                  </div>
                                  {addrs.length > 1 && (
                                    <div
                                      style={{
                                        fontSize: 10,
                                        color: "#64748B",
                                        background: "#F1F5F9",
                                        borderRadius: 6,
                                        padding: "4px 8px",
                                        marginBottom: 10,
                                      }}
                                    >
                                      Location {addrIdx + 1} of {addrs.length}
                                    </div>
                                  )}
                                  <div
                                    style={{
                                      display: "flex",
                                      gap: 8,
                                      marginBottom: 12,
                                    }}
                                  >
                                    <div
                                      style={{
                                        flex: 1,
                                        background: "#F8FAFC",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: 8,
                                        padding: "6px 10px",
                                        textAlign: "center",
                                      }}
                                    >
                                      <div style={{ fontSize: 16 }}>🏭</div>
                                      <div
                                        style={{
                                          fontSize: 10,
                                          fontWeight: 700,
                                          color: "#64748B",
                                          marginTop: 2,
                                        }}
                                      >
                                        {company.facilities}{" "}
                                        {company.facilities === 1
                                          ? "Facility"
                                          : "Facilities"}
                                      </div>
                                    </div>
                                    <div
                                      style={{
                                        flex: 1,
                                        background: "#F8FAFC",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: 8,
                                        padding: "6px 10px",
                                        textAlign: "center",
                                      }}
                                    >
                                      <div style={{ fontSize: 16 }}>⭐</div>
                                      <div
                                        style={{
                                          fontSize: 10,
                                          fontWeight: 700,
                                          color: "#64748B",
                                          marginTop: 2,
                                        }}
                                      >
                                        {company.rating}
                                      </div>
                                    </div>
                                  </div>
                                  <button
                                    onClick={function () {
                                      focusProductsFromMap(company);
                                    }}
                                    style={{
                                      width: "100%",
                                      padding: "8px 12px",
                                      background:
                                        "linear-gradient(135deg,#1D4ED8 0%,#1e3a8a 100%)",
                                      color: "white",
                                      border: "none",
                                      borderRadius: 8,
                                      fontSize: 12,
                                      fontWeight: 800,
                                      cursor: "pointer",
                                      boxShadow:
                                        "0 4px 12px rgba(29,78,216,0.35)",
                                      letterSpacing: 0.3,
                                    }}
                                  >
                                    View Products →
                                  </button>
                                </div>
                              </Popup>
                            </Marker>
                          );
                        });
                      })}
                  </MapContainer>

                  {/* ── Floating badge + legend ── */}
                  {(function () {
                    const withCoords = companies.filter(function (c) { return c.lat && c.lng; });
                    const activeCount = withCoords.filter(function (c) {
                      return (c.products && c.products.length > 0) && !c._approximate;
                    }).length;
                    const greyCount = withCoords.length - activeCount;
                    return (
                      <>
                        {/* Top-left: total count */}
                        <div style={{ position: "absolute", top: 12, left: 12, zIndex: 1000, background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "8px 14px", boxShadow: "0 4px 16px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 0 3px rgba(34,197,94,0.2)" }} />
                          <span style={{ fontSize: 12, fontWeight: 800, color: "#0F172A" }}>
                            {withCoords.length} supplier{withCoords.length !== 1 ? "s" : ""} on map
                          </span>
                        </div>
                        {/* Top-right: legend */}
                        <div style={{ position: "absolute", top: 12, right: 12, zIndex: 1000, background: "white", border: "1px solid #E2E8F0", borderRadius: 12, padding: "8px 12px", boxShadow: "0 4px 16px rgba(0,0,0,0.12)", display: "flex", flexDirection: "column", gap: 5 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "linear-gradient(135deg,#2563EB,#3B82F6)", flexShrink: 0 }} />
                            <span style={{ fontSize: 10, fontWeight: 700, color: "#0F172A" }}>📦 With products ({activeCount})</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "linear-gradient(135deg,#94A3B8,#64748B)", flexShrink: 0 }} />
                            <span style={{ fontSize: 10, fontWeight: 700, color: "#64748B" }}>🏢 No products ({greyCount})</span>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* PRODUCTS TAB + empty states */}
            {rightTab === "products" && (
              <div style={{ flex: 1, overflowY: "auto" }}>
                {!selected && !isLoading && companies.length > 0 && (
                  <div
                    style={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      textAlign: "center",
                      padding: 32,
                    }}
                  >
                    <span style={{ fontSize: 40 }}>👈</span>
                    <p
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#999",
                        marginTop: 6,
                      }}
                    >
                      Select a supplier
                    </p>
                    <p
                      style={{
                        fontSize: 12,
                        color: "#bbb",
                        maxWidth: 190,
                        lineHeight: 1.7,
                      }}
                    >
                      Click any result on the left to view their products
                    </p>
                  </div>
                )}
                {!selected && (isLoading || companies.length === 0) && (
                  <div
                    style={{
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {isLoading && (
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          border: "3px solid #f0efeb",
                          borderTop: "3px solid #FF385C",
                          borderRadius: "50%",
                          animation: "hSpin .75s linear infinite",
                        }}
                      />
                    )}
                  </div>
                )}
                {selected && (
                  <div
                    style={{
                      padding: "22px 20px",
                      animation: "hFadeIn .2s ease",
                      border:
                        mapFocusedVendorId &&
                        selected &&
                        selected.id === mapFocusedVendorId
                          ? "2px solid #93C5FD"
                          : "2px solid transparent",
                      borderRadius: 14,
                      boxShadow:
                        mapFocusedVendorId &&
                        selected &&
                        selected.id === mapFocusedVendorId
                          ? "0 0 0 4px rgba(147,197,253,0.35)"
                          : "none",
                      background:
                        mapFocusedVendorId &&
                        selected &&
                        selected.id === mapFocusedVendorId
                          ? "#F8FAFF"
                          : "transparent",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        marginBottom: 14,
                      }}
                    >
                      <h3
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#0F172A",
                          margin: 0,
                          animation:
                            mapFocusedVendorId &&
                            selected &&
                            selected.id === mapFocusedVendorId
                              ? "hMapFocus 1.1s ease 1"
                              : "none",
                        }}
                      >
                        Products ({productTotalCount})
                      </h3>
                      {vendorProducts.length > 0 && (
                        <button
                          className="hNoFocus"
                          onClick={function () { openSupplierModal(selected, "products"); }}
                          style={{
                            padding: "7px 16px",
                            background: "linear-gradient(135deg,#0F172A 0%,#1E3A5F 60%,#1D4ED8 100%)",
                            color: "white",
                            border: "none",
                            borderRadius: 8,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            boxShadow: "0 2px 8px rgba(15,23,42,0.25)",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            flexShrink: 0,
                          }}
                        >
                          View Products
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </button>
                      )}
                    </div>

                    {isProductsLoading && (
                      <div
                        style={{
                          fontSize: 13,
                          color: "#64748B",
                          padding: "10px 0",
                        }}
                      >
                        Loading products…
                      </div>
                    )}
                    {!isProductsLoading && productsError && (
                      <div
                        style={{
                          fontSize: 13,
                          color: "#B91C1C",
                          padding: "10px 0",
                        }}
                      >
                        {productsError}
                      </div>
                    )}
                    {!isProductsLoading &&
                      !productsError &&
                      vendorProducts.length === 0 && (
                        <div
                          style={{
                            fontSize: 13,
                            color: "#64748B",
                            padding: "10px 0",
                          }}
                        >
                          No products found for this supplier.
                        </div>
                      )}

                    {!isProductsLoading &&
                      !productsError &&
                      vendorProducts.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                          }}
                        >
                          {vendorProducts.map(function (product, index) {
                            const selKey = getProductSelectionKey(product, index);
                            const isProdSel = Boolean(selectedProductsById[selKey]);
                            return (
                              <div
                                key={product.id}
                                // onClick={function () { toggleProductSelection(product, index); }}
                                onMouseEnter={function (e) {
                                  if (!isProdSel) {
                                    e.currentTarget.style.transform = "translateY(-2px)";
                                    e.currentTarget.style.boxShadow = "0 12px 28px rgba(15,23,42,0.13)";
                                  }
                                }}
                                onMouseLeave={function (e) {
                                  if (!isProdSel) {
                                    e.currentTarget.style.transform = "translateY(0)";
                                    e.currentTarget.style.boxShadow = "0 2px 10px rgba(15,23,42,0.07)";
                                  }
                                }}
                                style={{
                                  border: "1.5px solid " + (isProdSel ? "#93C5FD" : "#E2E8F0"),
                                  borderRadius: 18,
                                  background: isProdSel ? "linear-gradient(135deg,#EFF6FF 0%,#F0F7FF 100%)" : "#FFFFFF",
                                  boxShadow: isProdSel ? "0 12px 28px rgba(37,99,235,0.18)" : "0 2px 10px rgba(15,23,42,0.07)",
                                  padding: 0,
                                  display: "flex",
                                  alignItems: "stretch",
                                  cursor: "pointer",
                                  transition: "all 0.22s ease",
                                  overflow: "hidden",
                                }}
                              >
                                {/* Left accent bar */}
                                <div
                                  style={{
                                    width: 4,
                                    flexShrink: 0,
                                    background: "linear-gradient(180deg,#0F172A,#1D4ED8)",
                                    borderRadius: "18px 0 0 18px",
                                  }}
                                />

                                {/* Content column */}
                                <div
                                  style={{
                                    flex: 1,
                                    minWidth: 0,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 6,
                                    padding: "14px 12px 14px 10px",
                                  }}
                                >
                                  {/* Row 1: headline + product type badge */}
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 7,
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: 13,
                                        fontWeight: 800,
                                        color: "#0F172A",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {product.headline || product.name}
                                    </span>
                                    <span
                                      style={{
                                        fontSize: 10,
                                        fontWeight: 700,
                                        color: "white",
                                        background: "#1E3A5F",
                                        borderRadius: 999,
                                        padding: "2px 9px",
                                        flexShrink: 0,
                                        whiteSpace: "nowrap",
                                        letterSpacing: 0.2,
                                      }}
                                    >
                                      {product.productType}
                                    </span>
                                  </div>
                                  {/* Row 2: location */}
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: "50%",
                                        background: "#F1F5F9",
                                        border: "1px solid #E2E8F0",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                      }}
                                    >
                                      <MapPin size={10} color="#64748B" />
                                    </div>
                                    <span
                                      style={{
                                        fontSize: 11,
                                        color: "#64748B",
                                        fontWeight: 500,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {product.location}
                                    </span>
                                  </div>
                                  {/* Row 3: description */}
                                  {product.description &&
                                    product.description !== "N/A" && (
                                      <div
                                        style={{
                                          fontSize: 11,
                                          color: "#94A3B8",
                                          lineHeight: 1.6,
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          display: "-webkit-box",
                                          WebkitLineClamp: 2,
                                          WebkitBoxOrient: "vertical",
                                        }}
                                      >
                                        {product.description}
                                      </div>
                                    )}
                                  {/* Row 4: accepted products pills */}
                                  {product.acceptedProducts && product.acceptedProducts.length > 0 && (
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 4 }}>
                                      {(function () {
                                        const TAG_COLORS = [
                                          { bg: "#EFF6FF", border: "#BFDBFE", text: "#1D4ED8" },
                                          { bg: "#F0FDF4", border: "#BBF7D0", text: "#15803D" },
                                          { bg: "#FFF7ED", border: "#FED7AA", text: "#C2410C" },
                                          { bg: "#F5F3FF", border: "#DDD6FE", text: "#6D28D9" },
                                          { bg: "#FFF1F2", border: "#FECDD3", text: "#BE123C" },
                                          { bg: "#ECFEFF", border: "#A5F3FC", text: "#0E7490" },
                                        ];
                                        const visible = product.acceptedProducts.slice(0, 4);
                                        const extra = product.acceptedProducts.length - 4;
                                        return (
                                          <>
                                            {visible.map(function (name, idx) {
                                              const c = TAG_COLORS[idx % TAG_COLORS.length];
                                              return (
                                                <span
                                                  key={name}
                                                  style={{
                                                    fontSize: 11, fontWeight: 600,
                                                    color: c.text, background: c.bg,
                                                    border: "1px solid " + c.border,
                                                    borderRadius: 999, padding: "3px 10px",
                                                    whiteSpace: "nowrap",
                                                    display: "inline-flex", alignItems: "center", gap: 5,
                                                  }}
                                                >
                                                  <span style={{
                                                    width: 5, height: 5, borderRadius: "50%",
                                                    background: c.text, opacity: 0.5, flexShrink: 0,
                                                  }} />
                                                  {name}
                                                </span>
                                              );
                                            })}
                                            {extra > 0 && (
                                              <span style={{
                                                fontSize: 11, fontWeight: 600,
                                                color: "#64748B", background: "#F1F5F9",
                                                border: "1px solid #E2E8F0",
                                                borderRadius: 999, padding: "3px 10px",
                                                whiteSpace: "nowrap",
                                              }}>+{extra} more</span>
                                            )}
                                          </>
                                        );
                                      })()}
                                    </div>
                                  )}
                                </div>

                                {/* Product image */}
                                <div
                                  style={{
                                    width: 92,
                                    flexShrink: 0,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "10px 12px 10px 0",
                                  }}
                                >
                                  {product.imageUrl ? (
                                    <img
                                      src={product.imageUrl}
                                      alt={product.headline || product.name}
                                      style={{
                                        width: 80,
                                        height: 80,
                                        borderRadius: 14,
                                        objectFit: "cover",
                                        border: "2px solid #E2E8F0",
                                        boxShadow:
                                          "0 4px 14px rgba(15,23,42,0.12)",
                                      }}
                                    />
                                  ) : (
                                    <div
                                      style={{
                                        width: 80,
                                        height: 80,
                                        borderRadius: 14,
                                        border: "1.5px dashed #CBD5E1",
                                        background:
                                          "linear-gradient(135deg,#F8FAFC 0%,#F1F5F9 100%)",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: 5,
                                      }}
                                    >
                                      <Package size={20} color="#CBD5E1" />
                                      <span
                                        style={{
                                          fontSize: 9,
                                          fontWeight: 700,
                                          color: "#CBD5E1",
                                          letterSpacing: 0.3,
                                        }}
                                      >
                                        No Image
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {productTotalPages > 1 && (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "10px 12px",
                                borderTop: "1px solid #E2E8F0",
                                background: "#FFFFFF",
                              }}
                            >
                              <button
                                className="hNoFocus"
                                onClick={goToPreviousProductPage}
                                disabled={
                                  isProductsLoading || productCurrentPage <= 1
                                }
                                style={{
                                  border: "1px solid #e3e3df",
                                  background: "white",
                                  color: "#475569",
                                  borderRadius: 8,
                                  padding: "5px 10px",
                                  fontSize: 12,
                                  fontWeight: 700,
                                  cursor:
                                    isProductsLoading || productCurrentPage <= 1
                                      ? "not-allowed"
                                      : "pointer",
                                  opacity:
                                    isProductsLoading || productCurrentPage <= 1
                                      ? 0.45
                                      : 1,
                                }}
                              >
                                Prev
                              </button>
                              <span
                                style={{
                                  fontSize: 11,
                                  color: "#64748B",
                                  fontWeight: 700,
                                }}
                              >
                                Page {productCurrentPage} / {productTotalPages}
                              </span>
                              <button
                                className="hNoFocus"
                                onClick={goToNextProductPage}
                                disabled={
                                  isProductsLoading ||
                                  productCurrentPage >= productTotalPages
                                }
                                style={{
                                  border: "1px solid #e3e3df",
                                  background: "white",
                                  color: "#475569",
                                  borderRadius: 8,
                                  padding: "5px 10px",
                                  fontSize: 12,
                                  fontWeight: 700,
                                  cursor:
                                    isProductsLoading ||
                                    productCurrentPage >= productTotalPages
                                      ? "not-allowed"
                                      : "pointer",
                                  opacity:
                                    isProductsLoading ||
                                    productCurrentPage >= productTotalPages
                                      ? 0.45
                                      : 1,
                                }}
                              >
                                Next
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                  </div>
                )}
              </div>
            )}
          </div>
          {/* end right panel */}
        </div>
      )}

      {/* ── Supplier Detail Modal ── */}
      {supplierModalId && (
        <SupplierDetailModal
          supplierId={supplierModalId}
          supplierBasic={supplierModalBasic}
          initialTab={supplierModalInitialTab}
          onClose={() => { setSupplierModalId(null); setSupplierModalBasic(null); modalOpenRef.current = false; }}
          onReserveProduct={onReserveProduct}
        />
      )}
    </div>
  );
}
