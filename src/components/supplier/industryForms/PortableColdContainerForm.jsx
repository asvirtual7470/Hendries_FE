import React from 'react';
import { ContainerType, ContainerTypeLabels, ColdContainerTemperatureZone, ColdContainerTemperatureZoneLabels, ColdContainerServicesOffered, ColdContainerServicesOfferedLabels, YesNo } from '../../../constants/industryEnums';
import { Field, Select, CheckboxGroup, g } from '../FacilityDetailsTab';

export default function PortableColdContainerForm({ formData, onInputChange, onCheckboxChange, errors = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <CheckboxGroup label="Container Type" required multi fieldName="container_type" options={ContainerType} labels={ContainerTypeLabels} formData={formData} onChange={onCheckboxChange} error={errors.container_type} />
      <CheckboxGroup label="Temperature Zone" required multi fieldName="container_temperature_zone" options={ColdContainerTemperatureZone} labels={ColdContainerTemperatureZoneLabels} formData={formData} onChange={onCheckboxChange} error={errors.container_temperature_zone} />
      <CheckboxGroup label="Services Offered" required multi fieldName="container_services_offered" options={ColdContainerServicesOffered} labels={ColdContainerServicesOfferedLabels} formData={formData} onChange={onCheckboxChange} error={errors.container_services_offered} />

      <div style={g('repeat(2, 1fr)')}>
        <Field label="Do your containers require an electrician install/uninstall?" required error={errors.container_requires_electrician}>
          <Select name="container_requires_electrician" value={formData.container_requires_electrician || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Can you drop-off containers for Emergency (<24hr) requests (at premium)?" required error={errors.container_emergency_dropOff_available}>
          <Select name="container_emergency_dropOff_available" value={formData.container_emergency_dropOff_available || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
      </div>
    </div>
  );
}
