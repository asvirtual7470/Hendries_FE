import React from 'react';
import { TruckType, TruckTypeLabels, ColdTruckTemperatureZone, ColdTruckTemperatureZoneLabels, ColdTruckServicesOffered, ColdTruckServicesOfferedLabels, YesNo } from '../../../constants/industryEnums';
import { Field, Select, CheckboxGroup } from '../FacilityDetailsTab';

export default function ColdTruckRentalsForm({ formData, onInputChange, onCheckboxChange, errors = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <CheckboxGroup label="Truck Type" required multi={false} fieldName="truck_type" options={TruckType} labels={TruckTypeLabels} formData={formData} onChange={onInputChange} error={errors.truck_type} />
      <CheckboxGroup label="Cold Truck Temperature Zone" required multi={false} fieldName="cold_truck_temperature_zones" options={ColdTruckTemperatureZone} labels={ColdTruckTemperatureZoneLabels} formData={formData} onChange={onInputChange} error={errors.cold_truck_temperature_zones} />
      <CheckboxGroup label="Services Offered" required multi={false} fieldName="cold_truck_services_offered" options={ColdTruckServicesOffered} labels={ColdTruckServicesOfferedLabels} formData={formData} onChange={onInputChange} error={errors.cold_truck_services_offered} />

      <Field label='Can you "keep cold" trucks available in emergencies at a premium pricing?' required error={errors.keep_cold_truck_emergency}>
        <Select name="keep_cold_truck_emergency" value={formData.keep_cold_truck_emergency || ''} onChange={onInputChange}>
          <option value="">Select</option>
          {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
        </Select>
      </Field>
    </div>
  );
}