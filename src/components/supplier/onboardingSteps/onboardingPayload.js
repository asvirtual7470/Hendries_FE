// ─── Mappers ─────────────────────────────────────────────────────────────────
export const mapTemperatureZone = (v) =>
  ({
    "Blast Freezer (-40°F to -10°F)": "BLAST_FREEZER",
    "Freezer (0°F to -10°F)": "FREEZER",
    "Cooler (32°F to 40°F)": "COOLER",
    "Chilled (40°F to 50°F)": "CHILLED",
    "Ambient (60°F+)": "AMBIENT",
  }[v] ?? v);

export const mapService = (v) =>
  ({
    "Inventory Management": "INVENTORY_MANAGEMENT",
    "Cross-Docking": "CROSS_DOCKING",
    "Order Fulfillment": "ORDER_FULFILLMENT",
    "Blast Freezing": "BLAST_FREEZING",
    "Labeling & Repackaging": "LABELING_REPACKAGING",
    "Quality Inspections": "QUALITY_INSPECTIONS",
    "Transportation Services": "TRANSPORTATION",
    "Dry Storage": "DRY_STORAGE",
    "Pallet Storage": "PALLET_STORAGE",
    "Pallet Sorting": "PALLET_SORTING",
    "Pallet Wrapping": "PALLET_WRAPPING",
    "Pallet Labeling": "PALLET_LABELING",
    "Pallet Pick & Pack": "PALLET_PICK_PACK",
    "Delivery & Setup": "DELIVERY_SETUP",
    "On-site Temperature Monitoring": "ONSITE_TEMPERATURE_MONITORING",
    "Emergency Rentals": "EMERGENCY_RENTALS",
    "Maintenance & Support": "MAINTENANCE_SUPPORT",
    "Generator Integration": "GENERATOR_INTEGRATION",
    "Relocation Services": "RELOCATION_SERVICES",
    "Reefer Truck Rental": "REEFER_TRUCK_RENTAL",
    "Dedicated Routes": "DEDICATED_ROUTES",
    "Last-Mile Delivery": "LAST_MILE_DELIVERY",
    "Emergency Dispatch": "EMERGENCY_DISPATCH",
    "Real-time Tracking": "REAL_TIME_TRACKING",
    "Scheduled Fleet Service": "SCHEDULED_FLEET_SERVICE",
  }[v] ?? v);

export const mapCertification = (v) =>
  ({
    "FDA Registered": "FDA_REGISTERED",
    "USDA Approved": "USDA_APPROVED",
    "HACCP Certified": "HACCP_CERTIFIED",
    "ISO 9001": "ISO_9001",
    "SQF Certified": "SQF_CERTIFIED",
    "Organic Certified": "ORGANIC_CERTIFIED",
    "Kosher Certified": "KOSHER_CERTIFIED",
    "AIB Certified": "AIB_CERTIFIED",
  }[v] ?? v);

export const mapProductCategory = (v) =>
  ({
    "Meat & Poultry": "MEAT_POULTRY",
    Seafood: "SEAFOOD",
    "Dairy Products": "DAIRY_PRODUCTS",
    "Fruits & Vegetables": "FRUITS_VEGETABLES",
    "Frozen Foods": "FROZEN_FOODS",
    "Bakery Products": "BAKERY_PRODUCTS",
    Beverages: "BEVERAGES",
    Pharmaceuticals: "PHARMACEUTICALS",
    Chemicals: "CHEMICALS",
    "Cannabis Products": "CANNABIS_PRODUCTS",
  }[v] ?? v);

export const mapPricingUnit = (v) =>
  ({ pallet: "PALLET", sqft: "SQFT", cuft: "CUBIC_FOOT" }[v] ?? v);

export const mapBusinessType = (v) =>
  ({
    COLD_STORAGE_WAREHOUSE: "COLD_WAREHOUSING",
    PORTABLE_COLD_STORAGE: "PORTABLE_COLD_STORAGE",
    COLD_STORAGE_TRANSPORT: "COLD_STORAGE_TRANSPORT",
    DEDICATED_PALLET: "PALLET_SERVICES",
  }[v] ?? v);

// ─── Validation ───────────────────────────────────────────────────────────────
export function validateStep(step, { formData, captchaChecked, setFieldErrors, setShowAgreedError, showToast }) {
  const errors = {};
  let toastMessage = "";

  switch (step) {
    case 1:
      if (!formData.business_type) {
        errors.business_type = "Please select a business type";
        if (!toastMessage) toastMessage = "Please select a business type";
      }
      if (!formData.company_name) errors.company_name = "Required";
      if (!formData.first_name) errors.first_name = "Required";
      if (!formData.last_name) errors.last_name = "Required";
      if (!formData.company_name || !formData.first_name || !formData.last_name) {
        if (!toastMessage) toastMessage = "Please fill in all required company and contact information";
      }
      if (!formData.email) {
        errors.email = "Required";
        if (!toastMessage) toastMessage = "Please fill in all required company and contact information";
      } else if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(formData.email)) {
        errors.email = "Please enter a valid email address";
        if (!toastMessage) toastMessage = "Please enter a valid email address";
      }
      if (!formData.hq_street_address) errors.hq_street_address = "Required";
      if (!formData.hq_postal_code) {
        errors.hq_postal_code = "Required";
      } else if ((formData.hq_postal_code || "").replace(/\D/g, "").length !== 5) {
        errors.hq_postal_code = "Please enter a valid 5-digit Headquarters ZIP code";
        if (!toastMessage) toastMessage = "Please enter a valid 5-digit Headquarters ZIP code";
      }
      if (!formData.hq_city) errors.hq_city = "Required";
      if (!formData.hq_state) errors.hq_state = "Required";
      if (!(formData.hq_country || "")) errors.hq_country = "Required";
      if (!formData.hq_street_address || !formData.hq_postal_code || !formData.hq_city || !formData.hq_state || !(formData.hq_country || "")) {
        if (!toastMessage) toastMessage = "Please fill in Headquarters Street Address, ZIP Code, City, State, and Country";
      }
      {
        const officeDigits = (formData.office_phone || "").replace(/\D/g, "");
        const mobileDigits = (formData.mobile_phone || "").replace(/\D/g, "");
        if (officeDigits.length !== 10) {
          errors.office_phone = "Please enter a valid 10-digit phone number";
          if (!toastMessage) toastMessage = "Please enter a valid 10-digit office phone number";
        }
        if (mobileDigits.length !== 10) {
          errors.mobile_phone = "Please enter a valid 10-digit phone number";
          if (!toastMessage) toastMessage = "Please enter a valid 10-digit mobile phone number";
        }
      }
      if (formData.website && !/^https?:\/\/.+\..+/.test(formData.website)) {
        errors.website = "Please enter a valid URL (e.g. https://www.company.com)";
        if (!toastMessage) toastMessage = "Please enter a valid URL (e.g. https://www.company.com)";
      }
      if (!captchaChecked) {
        errors.captcha = "Please confirm you are not a robot";
        if (!toastMessage) toastMessage = "Please confirm you are not a robot";
      }
      break;

    case 2: {
      const facilityCountry = formData.country || formData.hq_country || "";
      const missingAddress = !formData.street_address || !formData.city || !formData.state || !formData.zip_code || !facilityCountry;
      if (!formData.street_address) errors.street_address = "Required";
      if (!formData.city) errors.city = "Required";
      if (!formData.state) errors.state = "Required";
      if (!formData.zip_code) {
        errors.zip_code = "Required";
      } else if (formData.zip_code.length !== 5) {
        errors.zip_code = "Please enter a valid 5-digit ZIP code";
        toastMessage = "Please enter a valid 5-digit ZIP code";
      }
      if (!facilityCountry) errors.country = "Required";
      if (missingAddress && !toastMessage) {
        toastMessage = "Please fill in Street Address, ZIP Code, City, State, and Country";
      }
      if ((formData.chain_facility || "") === "Yes") {
        const sn = (formData.store_number || "").toString().trim();
        if (!sn) {
          errors.store_number = "Please enter a Store ID for Chain Facility";
          if (!toastMessage) toastMessage = "Please enter a Store ID for Chain Facility";
        } else {
          const snNum = parseInt(sn, 10);
          if (!Number.isFinite(snNum) || snNum <= 0) {
            errors.store_number = "Store ID must be a positive integer";
            if (!toastMessage) toastMessage = "Store ID must be a positive integer";
          }
        }
      }
      break;
    }

    case 3:
      break;

    case 4: {
      if (!formData.agreed_to_ownership) {
        errors.agreed_to_ownership = "Please confirm the ownership statement to continue";
      }
      if (!formData.agreed_to_terms) {
        setShowAgreedError(true);
        errors.agreed_to_terms = "Please accept the Terms of Service to continue";
      } else {
        setShowAgreedError(false);
      }
      const pwd = formData.password || "";
      const cpwd = formData.confirm_password || "";
      if (!pwd) {
        errors.password = "Required";
      } else if (pwd.length < 8) {
        errors.password = "Must be at least 8 characters";
      } else if (!/[A-Z]/.test(pwd)) {
        errors.password = "Must include at least one uppercase letter";
      } else if (!/[!@#$%^&*()_\-+=\[\]{};:'"\\|,<.>\/\?`~]/.test(pwd)) {
        errors.password = "Must include at least one special character";
      }
      if (!cpwd) {
        errors.confirm_password = "Required";
      } else if (pwd && cpwd !== pwd) {
        errors.confirm_password = "Passwords do not match";
      }
      break;
    }

    default:
      return true;
  }

  if (Object.keys(errors).length > 0) {
    setFieldErrors(errors);
    showToast(toastMessage || Object.values(errors)[0], "danger");
    const firstErrorField = Object.keys(errors)[0];
    setTimeout(() => {
      const el =
        document.querySelector(`[name="${firstErrorField}"]`) ||
        document.querySelector(`[data-error="${firstErrorField}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
    return false;
  }

  setFieldErrors({});
  return true;
}

export function buildPayload(formData, { siteLat, siteLng, hqLat, hqLng }) {
  const isPortable  = formData.business_type === "PORTABLE_COLD_STORAGE";
  const isTransport = formData.business_type === "COLD_STORAGE_TRANSPORT";

  const payload = {
    company_name: formData.company_name,
    business_type: mapBusinessType(formData.business_type),
    tax_id: formData.tax_id || undefined,
    website: formData.website || undefined,
    business_description: formData.summary || undefined,
    additional_information: formData.additional_information || undefined,
    business_served: isPortable
      ? (formData.business_served_portable || [])
      : isTransport
      ? (formData.business_served_transport || formData.business_served || [])
      : (formData.business_served || []),
    shipping_services: formData.shipping_services || [],
    facility_security: formData.facility_security || [],
    first_name: formData.first_name,
    last_name: formData.last_name,
    title: formData.title || undefined,
    email: (formData.email || "").toLowerCase(),
    phone: formData.phone || "",
    mobile_phone: formData.mobile_phone || formData.phone || "",
    office_phone: formData.office_phone || undefined,
    password: formData.password,
  };

  payload.addresses = [
    {
      street_address: formData.hq_street_address || "",
      suite: formData.hq_suite_unit || null,
      city: formData.hq_city || "",
      state: formData.hq_state || "",
      zip_code: formData.hq_postal_code || "",
      country: formData.hq_country || "US",
      address_type: "HEAD_QUARTER",
      latitude: hqLat,
      longitude: hqLng,
    },
    {
      street_address: formData.street_address || "",
      suite: formData.suite_unit || null,
      city: formData.city || "",
      state: formData.state || "",
      zip_code: formData.zip_code || "",
      country: formData.country || formData.hq_country || "US",
      address_type: "SITE",
      latitude: siteLat,
      longitude: siteLng,
    },
  ];

  payload.facility_square_feet = parseInt(formData.facility_square_feet) || 0;
  payload.facility_cubic_feet  = parseInt(formData.facility_cubic_feet) || 0;
  payload.estimated_pallets    = parseInt(formData.estimated_pallets) || 0;

  payload.temperature_zone = (isPortable || isTransport)
    ? (Array.isArray(formData.container_temperature_zone) ? formData.container_temperature_zone : [])
    : (Array.isArray(formData.temperature_zone) ? formData.temperature_zone.map(mapTemperatureZone) : []);

  payload.store_stack_able_pallets = formData.store_stack_able_pallets || "No";
  payload.loading_bay        = formData.loading_bay || undefined;
  payload.chain_facility     = formData.chain_facility || undefined;
  payload.store_number       = formData.store_number ? String(formData.store_number).trim() : undefined;
  payload.facility_measurement = formData.facility_measurement || undefined;

  const mappedServicesOffered = Array.isArray(formData.services_offered)
    ? formData.services_offered.map(mapService)
    : [];
  const trimmedOtherService = typeof formData.other_service === "string"
    ? formData.other_service.trim()
    : "";
  payload.services_offered = trimmedOtherService
    ? Array.from(new Set([...mappedServicesOffered, trimmedOtherService]))
    : mappedServicesOffered;
  payload.other_service = trimmedOtherService || undefined;

  payload.certifications = Array.isArray(formData.certifications)
    ? formData.certifications.map(mapCertification)
    : [];

  // cert number map — keys are mapped to backend enum values
  if (formData.certification_numbers && typeof formData.certification_numbers === "object") {
    payload.certification_numbers = Object.fromEntries(
      Object.entries(formData.certification_numbers)
        .filter(([, v]) => v)
        .map(([k, v]) => [mapCertification(k), v])
    );
  }

  payload.facility_business = Array.isArray(formData.facility_business)
    ? formData.facility_business.map(mapProductCategory)
    : [];

  if (isPortable) {
    payload.container_type = Array.isArray(formData.container_types) ? formData.container_types : [];
    payload.service_radius = formData.service_radius || undefined;
    payload.compliance     = Array.isArray(formData.regulatory_compliance) ? formData.regulatory_compliance : [];
    const rawSvcs = Array.isArray(formData.portable_container_services) ? formData.portable_container_services : [];
    payload.container_services = rawSvcs.map(({ minimumCost, ...rest }) =>
      minimumCost != null ? { ...rest, minimumCost } : rest
    );
  }

  if (isTransport) {
    payload.container_type = Array.isArray(formData.container_types) ? formData.container_types : [];
    payload.service_radius = formData.service_radius || undefined;
    payload.compliance     = Array.isArray(formData.regulatory_compliance) ? formData.regulatory_compliance : [];
    if (Array.isArray(formData.transport_services)) {
      payload.transport_services = formData.transport_services.map(({ included, min_cost, minimumCost, enabled, ...rest }) => {
        const isEnabled = enabled !== undefined ? Boolean(enabled) : Boolean(included);
        const cost = minimumCost ?? (min_cost ? Number(min_cost) : undefined);
        return cost != null && cost !== "" ? { ...rest, enabled: isEnabled, minimumCost: cost } : { ...rest, enabled: isEnabled };
      });
    }
    if (Array.isArray(formData.transport_fleet_safety)) {
      payload.safety_and_tracking = formData.transport_fleet_safety;
    }
    if (formData.transport_service_other_name) {
      const otherName = String(formData.transport_service_other_name).trim();
      payload.transport_service_other_name     = otherName;
      payload.transport_service_other_min_cost = formData.transport_service_other_min_cost || undefined;
      payload.transport_service_other_included = formData.transport_service_other_included || false;
      const otherCostNum = formData.transport_service_other_min_cost != null && formData.transport_service_other_min_cost !== ""
        ? Number(formData.transport_service_other_min_cost)
        : undefined;
      const otherTransportRow = otherCostNum !== undefined
        ? { name: otherName, enabled: true, minimumCost: otherCostNum }
        : { name: otherName, enabled: true };
      const baseRows = Array.isArray(payload.transport_services) ? payload.transport_services : [];
      payload.transport_services = [...baseRows, otherTransportRow];
    }
  }

  payload.base_rate        = Number.isFinite(parseFloat(formData.base_rate)) ? parseFloat(formData.base_rate) : 0;
  payload.rate_unit        = formData.rate_unit || "pallet";
  payload.min_pallet_order = formData.min_pallet_order ? parseInt(formData.min_pallet_order) : 0;
  payload.role             = "SUPPLIER";

  return payload;
}

export async function submitWithFormData(payload, companyLogoFile, signupSupplier) {
  const fd = new FormData();
  Object.keys(payload).forEach((k) => {
    const val = payload[k];
    if (val === undefined || val === null) return;
    if (Array.isArray(val)) {
      if (k === "addresses") return;
      const isObjectArray = val.some((it) => it !== null && typeof it === "object");
      if (isObjectArray) {
        val.forEach((it) => {
          if (it === null || typeof it !== "object") return;
          Object.entries(it).forEach(([ik, iv]) => {
            if (iv === undefined || iv === null) return;
            fd.append(`${k}[][${ik}]`, String(iv));
          });
        });
      } else {
        val.forEach((it) => fd.append(`${k}[]`, String(it)));
      }
      return;
    }
    fd.append(k, typeof val === "object" ? JSON.stringify(val) : String(val));
  });
  if (Array.isArray(payload.addresses)) {
    payload.addresses.forEach((addr, i) => {
      Object.keys(addr).forEach((ak) => {
        const aval = addr[ak];
        if (aval === undefined || aval === null) return;
        fd.append(`addresses[${i}][${ak}]`, String(aval));
      });
    });
  }
  fd.append("company_logo", companyLogoFile);
  return signupSupplier(fd);
}
