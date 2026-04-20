import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  vendorId: '',
  formData: {
    // Basic Info
    company_name: '', 
    industry: [], // Changed to array for multiple selections
    summary: '', 
    business_description: '',
    addresses: [{
      address_line_1: '',
      address_line_2: '',
      street: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'U.S.',
    }],
    contact_name: '', 
    contact_title: '', 
    email: '', 
    phone: '', 
    company_size: '', 
    chain_facility: 'No', 
    store_number: '',
    suite_unit: '',
    stackable_pallets: 'Yes',
    store_stack_able_pallets: 'No',
    business_served: [],
    shipping_services: [],
    facility_security: [],
    logo_url: null,
    media_urls: [],

    // Supplier Onboarding Fields
    business_type: '',
    first_name: '',
    last_name: '',
    tax_id: '',
    website: '',
    mobile_phone: '',
    office_phone: '',
    hq_street_address: '',
    hq_postal_code: '',
    hq_city: '',
    hq_state: '',
    hq_country: 'US',
    // facility_name: '',
    street_address: '',
    city: '',
    state: '',
    zip_code: '',
    company_logo_file: null,
    company_logo_preview: null,
    additional_information: '',
    services_offered: [],
    base_rate: '',
    rate_unit: 'pallet',
    password: '',
    confirm_password: '',
    
    // Cold Warehousing Fields
    facility_square_feet: '',
    facility_cubic_feet: '',
    estimated_pallets: '',
    estimated_utilization_percent: '',
    estimated_total_pallet_capacity: '',
    has_raised_loading_bay: 'No',
    temperature_zone: [],
    warehouse_temperature_zones: [], 
    min_pallet_order: '',
    max_pallet_height_inches: '',
    has_internal_shipping: '',
    warehouse_stored_products: [],
    // warehouse_stored_products_other: '',
    warehouse_specialty_products: '', // Backend uses specialty not speciality
    typical_businesses: '',
    regulatory_orgs: [],
    regulatory_orgs_other: '',
    offer_pallet_services_when_full: '',
    
    // Pallet Services Fields
    pallet_services: [],
    pallet_temperature_zone: [],
    pallet_min_pallet_order: '',
    loading_bay: 'No',
    pallet_services_offered: [],
    pallet_product_categories: [],
    facility_caters_business: '',
    facility_caters_products: '',
    facility_measurement: '',

    // Security Fields
    security_monitoring: false,
    cctv_surveillance: false,
    gated_access: false,
    onsite_security_guard: false,
    fire_suppression: false,
    alarm_system: false,
    temp_monitoring_alerts: false,
    backup_power_generator: false,
    
    // Portable Cold Container Fields
    container_type: "",
    container_temperature_zone: '',
    container_services_offered: '',
    container_requires_electrician: '',
    container_emergency_dropOff_available: '',
    
    // Commercial Generator Fields
    generator_type: '',
    generator_fuel: '',
    generator_services_offered: '',
    generator_requires_electrician: '',
    generator_power_on_demand_subscription: '',
    
    // Cold Truck Rental Fields
    truck_type: '',
    cold_truck_temperature_zones: '',
    cold_truck_services_offered: '',
    keep_cold_truck_emergency: '',
    
    // Legacy/Optional Fields
    warehouse_capacity_measurements: [], 
    current_availability: '', 
    pallet_height_description: '', 
    other_storage_limitation_description: '', 
    cannot_store_items: '',
    inquiry_frequency: '', 
    contract_frequency: '', 
    container_products: [], 
    warehouse_backup_power_types: [], 
    security_on_premises: '',
    warehouse_emergency_storage_available: 'No', 
    logistics_brokerage_services: [], 
    // logistics_brokerage_other_description: '', 
    preferred_logistics_companies: '', 
    restricted_logistics_companies: '',
    custom_questions: ['', '', '', ''], 
    payment_methods: [],
    cancellation_policy_url: null,
    contract_agreement_url: null
  }
};

const vendorSlice = createSlice({
  name: 'vendor',
  initialState,
  reducers: {
    setVendorId: (state, action) => {
      state.vendorId = action.payload;
    },
    setFormData: (state, action) => {
      const merged = { ...state.formData, ...action.payload };

      // Keep `summary` and `business_description` in sync so all UI paths can read/write interchangeably.
      const normalizedDescription = merged.business_description || merged.summary || "";
      merged.business_description = normalizedDescription;
      merged.summary = normalizedDescription;

      state.formData = merged;
    },
    updateFormField: (state, action) => {
      const { field, value } = action.payload;
      state.formData[field] = value;

      if (field === "summary" || field === "business_description") {
        state.formData.summary = value;
        state.formData.business_description = value;
      }
    },
    resetFormData: (state) => {
      state.formData = initialState.formData;
      state.vendorId = '';
    }
  }
});

export const { setVendorId, setFormData, updateFormField, resetFormData } = vendorSlice.actions;
export default vendorSlice.reducer;
