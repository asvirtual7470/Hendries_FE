import React from 'react';
import { ColdWarehouseTemperatureZone, ColdWarehouseTemperatureZoneLabels, StoredProduct, StoredProductLabels, RegulatoryOrg, RegulatoryOrgLabels, YesNo } from '../../../constants/industryEnums';
import { Field, Input, Select, Textarea, CheckboxGroup, g } from '../FacilityDetailsTab';

export default function ColdWarehousingForm({ formData, onInputChange, onCheckboxChange, errors = {} }) {
  const hasStoredProductOther = formData.warehouse_stored_products?.includes(StoredProduct.OTHER);
  const hasRegulatoryOther = formData.regulatory_orgs?.includes(RegulatoryOrg.OTHER);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={g('repeat(2, 1fr)')}>
        <Field label="Facility Square Feet" required error={errors.facility_square_feet}>
          <Input type="number" min="0" name="facility_square_feet" value={formData.facility_square_feet || ''} onChange={onInputChange} placeholder="e.g., 50000" />
        </Field>
        <Field label="Facility Cubic Feet" required error={errors.facility_cubic_feet}>
          <Input type="number" min="0" name="facility_cubic_feet" value={formData.facility_cubic_feet || ''} onChange={onInputChange} placeholder="e.g., 500000" />
        </Field>
        <Field label="Estimated % Utilization" required error={errors.estimated_utilization_percent}>
          <Input type="number" step="0.01" min="0" name="estimated_utilization_percent" value={formData.estimated_utilization_percent || ''} onChange={onInputChange} placeholder="e.g., 75" />
        </Field>
        <Field label="Estimated Total Pallet Capacity" required error={errors.estimated_total_pallet_capacity}>
          <Input type="number" min="0" name="estimated_total_pallet_capacity" value={formData.estimated_total_pallet_capacity || ''} onChange={onInputChange} placeholder="Auto-calculated" />
          <small style={{ color: '#9ca3af', fontSize: '0.7rem' }}>Default: (Cubic Feet × Utilization / 65) rounded down to nearest 100</small>
        </Field>
        <Field label="Current Availability" required error={errors.current_availability}>
          <Input type="text" name="current_availability" value={formData.current_availability || ''} onChange={onInputChange} placeholder="e.g., 500 pallets available" />
        </Field>
        <Field label="Does your facility have a raised loading bay?" required error={errors.has_raised_loading_bay}>
          <Select name="has_raised_loading_bay" value={formData.has_raised_loading_bay || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
      </div>

      <CheckboxGroup label="Temperature Zones" required multi fieldName="warehouse_temperature_zones" options={ColdWarehouseTemperatureZone} labels={ColdWarehouseTemperatureZoneLabels} formData={formData} onChange={onCheckboxChange} error={errors.warehouse_temperature_zones} />

      <div style={g('repeat(2, 1fr)')}>
        <Field label="Minimum Pallet Order" required error={errors.min_pallet_order}>
          <Input type="number" min="0" name="min_pallet_order" value={formData.min_pallet_order || ''} onChange={onInputChange} placeholder="e.g., 10" />
        </Field>
        <Field label="Max Pallet Height Allowed (inches)" required error={errors.max_pallet_height_inches}>
          <Input type="number" min="0" name="max_pallet_height_inches" value={formData.max_pallet_height_inches || ''} onChange={onInputChange} placeholder="e.g., 84" />
        </Field>
        <Field label="Does your facility have internal Shipping/Trucking services?" required error={errors.has_internal_shipping}>
          <Select name="has_internal_shipping" value={formData.has_internal_shipping || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
      </div>

      <CheckboxGroup label="Stored Products Allowed" required multi fieldName="warehouse_stored_products" options={StoredProduct} labels={StoredProductLabels} formData={formData} onChange={onCheckboxChange} error={errors.warehouse_stored_products} />

      {hasStoredProductOther && (
        <Field label='If "Other" selected, please specify' required error={errors.warehouse_stored_products_other}>
          <Textarea name="warehouse_stored_products_other" value={formData.warehouse_stored_products_other || ''} onChange={onInputChange} rows={2} />
        </Field>
      )}

      <div style={g('repeat(2, 1fr)')}>
        <Field label="What stored products are your specialty?" required error={errors.warehouse_specialty_products}>
          <Textarea name="warehouse_specialty_products" value={formData.warehouse_specialty_products || ''} onChange={onInputChange} rows={3} />
        </Field>
        <Field label="What businesses do you typically cater to?" required error={errors.typical_businesses}>
          <Textarea name="typical_businesses" value={formData.typical_businesses || ''} onChange={onInputChange} rows={3} />
        </Field>
      </div>

      <CheckboxGroup label="Affiliated Regulatory Organizations" required multi fieldName="regulatory_orgs" options={RegulatoryOrg} labels={RegulatoryOrgLabels} formData={formData} onChange={onCheckboxChange} error={errors.regulatory_orgs} />

      {hasRegulatoryOther && (
        <Field label='If "Other" selected, please specify' required error={errors.regulatory_orgs_other}>
          <Input type="text" name="regulatory_orgs_other" value={formData.regulatory_orgs_other || ''} onChange={onInputChange} />
        </Field>
      )}

      <div style={g('repeat(2, 1fr)')}>
        <Field label="If near full capacity, would you still offer Pallet Services?" required error={errors.offer_pallet_services_when_full}>
          <Select name="offer_pallet_services_when_full" value={formData.offer_pallet_services_when_full || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Can you provide pallet space for Emergency <24hr storage requests (at premium)?" required error={errors.warehouse_emergency_storage_available}>
          <Select name="warehouse_emergency_storage_available" value={formData.warehouse_emergency_storage_available || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
      </div>
    </div>
  );
}