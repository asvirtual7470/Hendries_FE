import React from 'react';
import { GeneratorType, GeneratorTypeLabels, GeneratorFuel, GeneratorFuelLabels, ColdContainerServicesOffered, ColdContainerServicesOfferedLabels, YesNo } from '../../../constants/industryEnums';
import { Field, Select, CheckboxGroup, g } from '../FacilityDetailsTab';

export default function CommercialGeneratorsForm({ formData, onInputChange, onCheckboxChange, errors = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <CheckboxGroup label="Generator Type" required multi={false} fieldName="generator_type" options={GeneratorType} labels={GeneratorTypeLabels} formData={formData} onChange={onInputChange} error={errors.generator_type} />
      <CheckboxGroup label="Generator Fuel" required multi={false} fieldName="generator_fuel" options={GeneratorFuel} labels={GeneratorFuelLabels} formData={formData} onChange={onInputChange} error={errors.generator_fuel} />
      <CheckboxGroup label="Services Offered" required multi={false} fieldName="generator_services_offered" options={ColdContainerServicesOffered} labels={ColdContainerServicesOfferedLabels} formData={formData} onChange={onInputChange} error={errors.generator_services_offered} />

      <div style={g('repeat(2, 1fr)')}>
        <Field label="Do your generators require an electrician install/uninstall?" required error={errors.generator_requires_electrician}>
          <Select name="generator_requires_electrician" value={formData.generator_requires_electrician || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
        <Field label='Are you offering a "Power-on-Demand" subscription?' required error={errors.generator_power_on_demand_subscription}>
          <Select name="generator_power_on_demand_subscription" value={formData.generator_power_on_demand_subscription || ''} onChange={onInputChange}>
            <option value="">Select</option>
            {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
          </Select>
        </Field>
      </div>
    </div>
  );
}