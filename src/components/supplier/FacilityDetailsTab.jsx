import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFormData } from '../../store/vendorSlice';
import { Industry, RegulatoryOrg, StoredProduct } from '../../constants/industryEnums';
import ColdWarehousingForm from './industryForms/ColdWarehousingForm';
import PalletServicesForm from './industryForms/PalletServicesForm';
import PortableColdContainerForm from './industryForms/PortableColdContainerForm';
import CommercialGeneratorsForm from './industryForms/CommercialGeneratorsForm';
import ColdTruckRentalsForm from './industryForms/ColdTruckRentalsForm';
import { ArrowRight, ClipboardList, Snowflake, Package, Container, Zap, Truck, ChevronDown } from 'lucide-react';

// ─── Global focus reset ───────────────────────────────────────────────────────
if (!document.head.querySelector('[data-facility-reset]')) {
  const s = document.createElement('style');
  s.setAttribute('data-facility-reset', '1');
  s.textContent = 'input:focus,select:focus,textarea:focus,button:focus{outline:none!important;box-shadow:none!important;}';
  document.head.appendChild(s);
}

// ─── Tokens ───────────────────────────────────────────────────────────────────
export const token = {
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

// ─── Shared field components (exported for sub-forms) ─────────────────────────
export const baseInput = {
  width: '100%', height: token.inputH, padding: '0 0.875rem',
  border: token.border, borderRadius: token.radius,
  fontSize: '0.875rem', color: token.textColor, background: '#fff',
  boxSizing: 'border-box', outline: '0 none', WebkitAppearance: 'none',
  transition: 'border 0.18s', boxShadow: 'none', fontFamily: 'inherit',
};

export const g = (cols, gap = '1rem 1.25rem') => ({ display: 'grid', gridTemplateColumns: cols, gap });

export function Field({ label, error, required, children, style }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', ...style }}>
      {label && (
        <label style={{ fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.01em', color: error ? token.errorColor : token.labelColor }}>
          {label}{required && <span style={{ color: '#f97316', marginLeft: '2px' }}>*</span>}
        </label>
      )}
      {children}
      {error && (
        <span style={{ fontSize: '0.7rem', color: token.errorColor, fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="#dc2626"/><path d="M6 3.5v3M6 8v.5" stroke="#dc2626" strokeWidth="1.2" strokeLinecap="round"/></svg>
          {error}
        </span>
      )}
    </div>
  );
}

export function Input({ style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <input {...props}
      style={{ ...baseInput, ...(focus ? { border: token.borderFocus } : {}), ...style }}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    />
  );
}

export function Select({ children, style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <select {...props}
        style={{ ...baseInput, appearance: 'none', paddingRight: '2.25rem', cursor: 'pointer', ...(focus ? { border: token.borderFocus } : {}), ...style }}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      >
        {children}
      </select>
      <ChevronDown size={15} color="#9ca3af" style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
    </div>
  );
}

export function Textarea({ style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <textarea {...props}
      style={{ ...baseInput, height: 'auto', padding: '0.625rem 0.875rem', resize: 'vertical', lineHeight: '1.55', ...(focus ? { border: token.borderFocus } : {}), ...style }}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    />
  );
}

// Plain checkbox group — no pills, matches screenshot
export function CheckboxGroup({ label, required, error, options, labels, fieldName, formData, onChange, multi = true }) {
  if (!options || !Object.keys(options).length) return null;
  return (
    <Field label={label} required={required} error={error}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem 1.25rem', paddingTop: '0.25rem' }}>
        {Object.entries(options).map(([key, value]) => {
          const checked = multi ? (formData[fieldName]?.includes(value) || false) : formData[fieldName] === value;
          return (
            <label key={value} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.875rem', color: token.textColor, minWidth: '160px' }}>
              <input
                type={multi ? 'checkbox' : 'radio'}
                name={!multi ? fieldName : undefined}
                checked={checked}
                onChange={() => multi ? onChange(fieldName, value) : onChange({ target: { name: fieldName, value } })}
                style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#f97316', flexShrink: 0 }}
              />
              {labels ? labels[key] : value}
            </label>
          );
        })}
      </div>
    </Field>
  );
}

// ─── Section card ─────────────────────────────────────────────────────────────
function SectionCard({ icon: Icon, title, subtitle, iconColor, iconBg, children }) {
  return (
    <div style={{ background: '#fff', borderRadius: '0.875rem', marginBottom: '1.25rem', boxShadow: token.cardShadow, border: '1px solid #eaecf2', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.5rem', borderBottom: '1px solid #f0f2f7' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '0.5rem', background: iconBg, flexShrink: 0 }}>
          <Icon size={17} color={iconColor} strokeWidth={2.2} />
        </span>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#1a2035', letterSpacing: '0.01em', lineHeight: 1.3 }}>{title}</h2>
          {subtitle && <p style={{ margin: 0, fontSize: '0.75rem', color: '#9ca3af', fontWeight: 400, marginTop: '0.1rem' }}>{subtitle}</p>}
        </div>
      </div>
      <div style={{ padding: '1.375rem 1.5rem' }}>{children}</div>
    </div>
  );
}

// ─── Industry card config ─────────────────────────────────────────────────────
const industryCardConfig = {
  [Industry.COLD_WAREHOUSING]:       { icon: Snowflake, title: 'Cold Warehousing',        subtitle: 'Temperature-controlled storage facility details', iconColor: '#0ea5e9', iconBg: '#e8f7fe' },
  [Industry.PALLET_SERVICES]:        { icon: Package,   title: 'Pallet Services',          subtitle: 'Pallet handling and storage service details',     iconColor: '#f97316', iconBg: '#fff3e8' },
  [Industry.PORTABLE_COLD_CONTAINER]:{ icon: Container, title: 'Portable Cold Containers', subtitle: 'Mobile refrigeration container details',           iconColor: '#7c3aed', iconBg: '#f3efff' },
  [Industry.COMMERCIAL_GENERATORS]:  { icon: Zap,       title: 'Commercial Generators',    subtitle: 'Power generation equipment details',              iconColor: '#d97706', iconBg: '#fffbeb' },
  [Industry.COLD_TRUCK_RENTALS]:     { icon: Truck,     title: 'Cold Truck Rentals',       subtitle: 'Refrigerated transport vehicle details',          iconColor: '#059669', iconBg: '#ecfdf5' },
};

const industryOrder = [
  Industry.COLD_WAREHOUSING, Industry.PALLET_SERVICES,
  Industry.PORTABLE_COLD_CONTAINER, Industry.COMMERCIAL_GENERATORS, Industry.COLD_TRUCK_RENTALS,
];

// ─── Main component ───────────────────────────────────────────────────────────
export default function FacilityDetailsTab({ onContinue, showToast }) {
  const dispatch = useDispatch();
  const formData = useSelector(s => s.vendor.formData);
  const [error, setError] = useState({});

  const clearErr = name => setError(p => { if (!p[name]) return p; const n = { ...p }; delete n[name]; return n; });

  const handleInputChange = e => {
    const { name, value } = e.target;
    const numeric = ['facility_square_feet','facility_cubic_feet','estimated_utilization_percent','estimated_total_pallet_capacity','min_pallet_order','max_pallet_height_inches','pallet_min_pallet_order'];
    let v = value;
    if (numeric.includes(name) && value) v = Math.max(0, parseFloat(value) || 0).toString();
    const next = { ...formData, [name]: v };
    if (name === 'facility_cubic_feet' || name === 'estimated_utilization_percent') {
      const cf = parseFloat(next.facility_cubic_feet), up = parseFloat(next.estimated_utilization_percent);
      next.estimated_total_pallet_capacity = (!isNaN(cf) && !isNaN(up) && cf > 0 && up >= 0) ? Math.max(0, Math.floor((cf * up / 65) / 100) * 100).toString() : '';
    }
    dispatch(setFormData(next));
    clearErr(name);
  };

  const handleCheckboxChange = (fieldName, value) => {
    const cur = formData[fieldName] || [];
    dispatch(setFormData({ ...formData, [fieldName]: cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value] }));
    clearErr(fieldName);
  };

  const handleContinue = () => {
    const isEmpty = v => v === null || v === undefined || v === '';
    const nextErrors = {};
    const add = (cond, f, msg) => { if (cond) nextErrors[f] = msg; };

    if (formData.industry?.includes(Industry.COLD_WAREHOUSING)) {
      add(isEmpty(formData.facility_square_feet), 'facility_square_feet', 'Facility square feet is required.');
      add(isEmpty(formData.facility_cubic_feet), 'facility_cubic_feet', 'Facility cubic feet is required.');
      add(isEmpty(formData.estimated_utilization_percent), 'estimated_utilization_percent', 'Estimated utilization percent is required.');
      add(isEmpty(formData.estimated_total_pallet_capacity), 'estimated_total_pallet_capacity', 'Estimated total pallet capacity is required.');
      add(isEmpty(formData.current_availability), 'current_availability', 'Current availability is required.');
      add(isEmpty(formData.has_raised_loading_bay), 'has_raised_loading_bay', 'Raised loading bay selection is required.');
      add(!formData.warehouse_temperature_zones?.length, 'warehouse_temperature_zones', 'Select at least one temperature zone.');
      add(isEmpty(formData.min_pallet_order), 'min_pallet_order', 'Minimum pallet order is required.');
      add(isEmpty(formData.max_pallet_height_inches), 'max_pallet_height_inches', 'Max pallet height is required.');
      add(isEmpty(formData.has_internal_shipping), 'has_internal_shipping', 'Internal shipping selection is required.');
      add(!formData.warehouse_stored_products?.length, 'warehouse_stored_products', 'Select at least one stored product.');
      add(isEmpty(formData.warehouse_specialty_products), 'warehouse_specialty_products', 'Specialty products are required.');
      add(isEmpty(formData.typical_businesses), 'typical_businesses', 'Typical businesses are required.');
      add(!formData.regulatory_orgs?.length, 'regulatory_orgs', 'Select at least one regulatory organization.');
      add(isEmpty(formData.offer_pallet_services_when_full), 'offer_pallet_services_when_full', 'Offer pallet services when full is required.');
      add(isEmpty(formData.warehouse_emergency_storage_available), 'warehouse_emergency_storage_available', 'Emergency storage availability is required.');
      if (formData.warehouse_stored_products?.includes(StoredProduct.OTHER)) add(isEmpty(formData.warehouse_stored_products_other), 'warehouse_stored_products_other', 'Stored products (other) is required.');
      if (formData.regulatory_orgs?.includes(RegulatoryOrg.OTHER)) add(isEmpty(formData.regulatory_orgs_other), 'regulatory_orgs_other', 'Regulatory organization (other) is required.');
    }
    if (formData.industry?.includes(Industry.PALLET_SERVICES)) {
      add(!formData.pallet_services?.length, 'pallet_services', 'Select at least one pallet service.');
      add(!formData.pallet_temperature_zone?.length, 'pallet_temperature_zone', 'Select at least one pallet temperature zone.');
      add(isEmpty(formData.pallet_min_pallet_order), 'pallet_min_pallet_order', 'Minimum pallet order is required.');
      add(isEmpty(formData.loading_bay), 'loading_bay', 'Loading bay selection is required.');
      add(!formData.pallet_services_offered?.length, 'pallet_services_offered', 'Select at least one pallet service offered.');
      add(!formData.pallet_product_categories?.length, 'pallet_product_categories', 'Select at least one pallet product category.');
      add(isEmpty(formData.facility_caters_business), 'facility_caters_business', 'Facility caters business is required.');
      add(isEmpty(formData.facility_caters_products), 'facility_caters_products', 'Facility caters products are required.');
    }
    if (formData.industry?.includes(Industry.PORTABLE_COLD_CONTAINER)) {
      add(isEmpty(formData.container_type), 'container_type', 'Container type is required.');
      add(isEmpty(formData.container_temperature_zone), 'container_temperature_zone', 'Temperature zone is required.');
      add(isEmpty(formData.container_services_offered), 'container_services_offered', 'Services offered are required.');
      add(isEmpty(formData.container_requires_electrician), 'container_requires_electrician', 'Electrician requirement is required.');
      add(isEmpty(formData.container_emergency_dropOff_available), 'container_emergency_dropOff_available', 'Emergency drop-off selection is required.');
    }
    if (formData.industry?.includes(Industry.COMMERCIAL_GENERATORS)) {
      add(isEmpty(formData.generator_type), 'generator_type', 'Generator type is required.');
      add(isEmpty(formData.generator_fuel), 'generator_fuel', 'Generator fuel is required.');
      add(isEmpty(formData.generator_services_offered), 'generator_services_offered', 'Generator services offered are required.');
      add(isEmpty(formData.generator_requires_electrician), 'generator_requires_electrician', 'Electrician requirement is required.');
      add(isEmpty(formData.generator_power_on_demand_subscription), 'generator_power_on_demand_subscription', 'Power-on-demand subscription is required.');
    }
    if (formData.industry?.includes(Industry.COLD_TRUCK_RENTALS)) {
      add(isEmpty(formData.truck_type), 'truck_type', 'Truck type is required.');
      add(isEmpty(formData.cold_truck_temperature_zones), 'cold_truck_temperature_zones', 'Cold truck temperature zones are required.');
      add(isEmpty(formData.cold_truck_services_offered), 'cold_truck_services_offered', 'Cold truck services offered are required.');
      add(isEmpty(formData.keep_cold_truck_emergency), 'keep_cold_truck_emergency', 'Keep cold truck emergency is required.');
    }

    if (Object.keys(nextErrors).length) { setError(nextErrors); showToast?.('Please complete all required Facility Details fields.', 'danger'); return; }
    setError({});
    if (onContinue) onContinue();
  };

  if (!formData.industry?.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 2rem', textAlign: 'center', background: '#fff', borderRadius: '0.875rem', border: '1px solid #eaecf2', boxShadow: token.cardShadow }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '52px', height: '52px', borderRadius: '0.75rem', background: '#f3f4f6', marginBottom: '1rem' }}>
          <ClipboardList size={24} color="#9ca3af" strokeWidth={1.8} />
        </span>
        <p style={{ fontSize: '1rem', fontWeight: 600, color: '#374151', margin: '0 0 0.375rem' }}>No Industry Selected</p>
        <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: 0 }}>Please select at least one industry in the Basic Information tab.</p>
      </div>
    );
  }

  const formMap = {
    [Industry.COLD_WAREHOUSING]:        <ColdWarehousingForm formData={formData} onInputChange={handleInputChange} onCheckboxChange={handleCheckboxChange} errors={error} />,
    [Industry.PALLET_SERVICES]:         <PalletServicesForm formData={formData} onCheckboxChange={handleCheckboxChange} onInputChange={handleInputChange} errors={error} />,
    [Industry.PORTABLE_COLD_CONTAINER]: <PortableColdContainerForm formData={formData} onInputChange={handleInputChange} onCheckboxChange={handleCheckboxChange} errors={error} />,
    [Industry.COMMERCIAL_GENERATORS]:   <CommercialGeneratorsForm formData={formData} onInputChange={handleInputChange} onCheckboxChange={handleCheckboxChange} errors={error} />,
    [Industry.COLD_TRUCK_RENTALS]:      <ColdTruckRentalsForm formData={formData} onInputChange={handleInputChange} onCheckboxChange={handleCheckboxChange} errors={error} />,
  };

  return (
    <div style={{ fontFamily: 'inherit', fontSize: '0.875rem', color: token.textColor }}>
      {industryOrder.filter(ind => formData.industry?.includes(ind)).map(ind => {
        const cfg = industryCardConfig[ind];
        return (
          <SectionCard key={ind} icon={cfg.icon} title={cfg.title} subtitle={cfg.subtitle} iconColor={cfg.iconColor} iconBg={cfg.iconBg}>
            {formMap[ind]}
          </SectionCard>
        );
      })}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem', paddingTop: '1.125rem', borderTop: '1px solid #f0f2f7' }}>
        <button type="button" onClick={handleContinue}
          style={{ padding: '0 1.5rem', height: token.inputH, background: token.accentGradient, color: '#fff', border: 'none', borderRadius: token.radius, fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: '0 3px 10px rgba(249,115,22,0.38)', transition: 'opacity 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.92'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          Continue <ArrowRight size={15} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}