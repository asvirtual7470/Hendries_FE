import React from 'react';
import { ColdWarehouseTemperatureZone, ColdWarehouseTemperatureZoneLabels, PalletService, PalletServiceLabels, ColdContainerServicesOffered, ColdContainerServicesOfferedLabels, StoredProduct, StoredProductLabels, YesNo } from '../../../constants/industryEnums';
import { Field, Input, Select, Textarea, CheckboxGroup, g } from '../FacilityDetailsTab';

export default function PalletServicesForm({ formData, onCheckboxChange, onInputChange, errors = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={g('repeat(2, 1fr)')}>
        <Field label="Minimum Pallet Order" required error={errors.pallet_min_pallet_order}>
          <Input type="number" min="0" name="pallet_min_pallet_order" value={formData.pallet_min_pallet_order || ''} onChange={onInputChange} placeholder="e.g., 10" />
        </Field>
        <Field label="Loading Bay" required error={errors.loading_bay}>
          <Select name="loading_bay" value={formData.loading_bay || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
      </div>

      <CheckboxGroup label="Pallet Temperature Zone" required multi fieldName="pallet_temperature_zone" options={ColdWarehouseTemperatureZone} labels={ColdWarehouseTemperatureZoneLabels} formData={formData} onChange={onCheckboxChange} error={errors.pallet_temperature_zone} />
      <CheckboxGroup label="Services Offered" required multi fieldName="pallet_services" options={PalletService} labels={PalletServiceLabels} formData={formData} onChange={onCheckboxChange} error={errors.pallet_services} />
      <CheckboxGroup label="Pallet Services Offered" required multi fieldName="pallet_services_offered" options={ColdContainerServicesOffered} labels={ColdContainerServicesOfferedLabels} formData={formData} onChange={onCheckboxChange} error={errors.pallet_services_offered} />
      <CheckboxGroup label="Pallet Product Categories" required multi fieldName="pallet_product_categories" options={StoredProduct} labels={StoredProductLabels} formData={formData} onChange={onCheckboxChange} error={errors.pallet_product_categories} />

      <div style={g('repeat(2, 1fr)')}>
        <Field label="What businesses does your facility cater to?" required error={errors.facility_caters_business}>
          <Textarea name="facility_caters_business" value={formData.facility_caters_business || ''} onChange={onInputChange} rows={3} />
        </Field>
        <Field label="What products does your facility cater to?" required error={errors.facility_caters_products}>
          <Textarea name="facility_caters_products" value={formData.facility_caters_products || ''} onChange={onInputChange} rows={3} />
        </Field>
      </div>
    </div>
  );
}