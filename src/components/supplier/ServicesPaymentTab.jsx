import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setFormData, setVendorId } from "../../store/vendorSlice";
import { Frequency, YesNo } from "../../constants/industryEnums";
import axios from "axios";
import { Save, Settings, Truck, CreditCard, ChevronDown } from "lucide-react";

// ─── Global focus reset ───────────────────────────────────────────────────────
if (!document.head.querySelector('[data-sp-reset]')) {
  const s = document.createElement('style');
  s.setAttribute('data-sp-reset', '1');
  s.textContent = 'input:focus,select:focus,textarea:focus,button:focus{outline:none!important;box-shadow:none!important;}';
  document.head.appendChild(s);
}

// ─── Tokens (same as BasicInfoTab) ───────────────────────────────────────────
const token = {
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

const g = (cols, gap = '1rem 1.25rem') => ({ display: 'grid', gridTemplateColumns: cols, gap });

const baseInput = {
  width: '100%', height: token.inputH, padding: '0 0.875rem',
  border: token.border, borderRadius: token.radius,
  fontSize: '0.875rem', color: token.textColor, background: '#fff',
  boxSizing: 'border-box', outline: '0 none', WebkitAppearance: 'none',
  transition: 'border 0.18s', boxShadow: 'none', fontFamily: 'inherit',
};

// ─── Shared field components ──────────────────────────────────────────────────
function Field({ label, error, required, children, style }) {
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

function Input({ style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <input {...props}
      style={{ ...baseInput, ...(focus ? { border: token.borderFocus } : {}), ...style }}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    />
  );
}

function Select({ children, style, ...props }) {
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

function Textarea({ style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <textarea {...props}
      style={{ ...baseInput, height: 'auto', padding: '0.625rem 0.875rem', resize: 'vertical', lineHeight: '1.55', ...(focus ? { border: token.borderFocus } : {}), ...style }}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
    />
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

// ─── Constants ────────────────────────────────────────────────────────────────
const paymentMethodOptions = ["Credit Card", "Venmo", "Check", "Paypal", "Other"];

export default function ServicesPaymentTab({ showToast }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.vendor.formData);
  const vendorId = useSelector((state) => state.vendor.formData.id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({});
  const [success, setSuccess] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [localFormData, setLocalFormData] = useState(formData);
  const [files, setFiles] = useState({ cancellation_policy_url: null, contract_agreement_url: null });
  const [showAddProductPrompt, setShowAddProductPrompt] = useState(false);

  const resetValues = {
    inquiry_frequency: '', contract_frequency: '', security_on_premises: '',
    preferred_logistics_companies: '', restricted_logistics_companies: '',
    payment_methods: [], cancellation_policy_url: null, contract_agreement_url: null,
  };

  useEffect(() => {
    const cleaned = { ...formData };
    if (Array.isArray(cleaned.addresses)) {
      cleaned.addresses = cleaned.addresses.map(a => ({
        address_line_1: a.address_line_1 || '', address_line_2: a.address_line_2 || '',
        street: a.street || '', city: a.city || '', state: a.state || '',
        postal_code: a.postal_code || '', country: a.country || 'U.S.',
      }));
    }
    setLocalFormData(cleaned);
    setIsSaved(false);
  }, [formData]);

  const clearErr = name => setError(p => { if (!p[name]) return p; const n = { ...p }; delete n[name]; return n; });

  const handleInputChange = e => {
    const { name, value, files: f } = e.target;
    setIsSaved(false);
    if (f && f.length > 0) {
      setFiles(p => ({ ...p, [name]: f[0] }));
      setLocalFormData(p => ({ ...p, [name]: '' }));
    } else {
      setLocalFormData(p => ({ ...p, [name]: value }));
    }
    clearErr(name);
  };

  const handleCheckboxChange = (fieldName, value) => {
    setIsSaved(false);
    setLocalFormData(p => {
      const cur = p[fieldName] || [];
      return { ...p, [fieldName]: cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value] };
    });
    clearErr(fieldName);
  };

  const handleRemoveDocument = fieldName => {
    setIsSaved(false);
    setFiles(p => ({ ...p, [fieldName]: null }));
    setLocalFormData(p => ({ ...p, [fieldName]: '' }));
  };

  const handleReset = () => {
    if (!window.confirm('Are you sure you want to reset this form? All entered data in this tab will be cleared.')) return;
    setLocalFormData(p => ({ ...p, ...resetValues }));
    setFiles({ cancellation_policy_url: null, contract_agreement_url: null });
    setError({});
    setSuccess('');
    setIsSaved(false);
    dispatch(setFormData(resetValues));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError({});
    setSuccess('');
    const isBlank = v => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
    const nextErrors = {};
    if (!localFormData.payment_methods?.length) nextErrors.payment_methods = 'Select at least one payment method.';
    if (isBlank(localFormData.inquiry_frequency)) nextErrors.inquiry_frequency = 'Inquiry frequency is required.';
    if (isBlank(localFormData.contract_frequency)) nextErrors.contract_frequency = 'Contract frequency is required.';
    if (isBlank(localFormData.security_on_premises)) nextErrors.security_on_premises = 'Security selection is required.';
    if (isBlank(localFormData.preferred_logistics_companies)) nextErrors.preferred_logistics_companies = 'Preferred logistics companies are required.';
    if (isBlank(localFormData.restricted_logistics_companies)) nextErrors.restricted_logistics_companies = 'Restricted logistics companies are required.';
    if (Object.keys(nextErrors).length) { setError(nextErrors); showToast?.('Please complete all required Services & Payment fields.', 'danger'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

    setLoading(true);
    const wasCreating = !vendorId;
    try {
      dispatch(setFormData(localFormData));
      const completeFormData = { ...formData, ...localFormData };
      const submitData = new FormData();
      const numericFields = ['facility_square_feet','facility_cubic_feet','estimated_utilization_percent','estimated_total_pallet_capacity','min_pallet_order','pallet_min_pallet_order','max_pallet_height_inches'];

      Object.keys(completeFormData).forEach(key => {
        if (key === 'cold_warehouse_warehouse_temperature_zones' || key === 'logo') return;
        if (key === 'cancellation_policy_url' && !files.cancellation_policy_url) return;
        if (key === 'contract_agreement_url' && !files.contract_agreement_url) return;
        if (key === 'addresses' && Array.isArray(completeFormData[key])) {
          completeFormData[key].forEach((addr, i) => {
            if (typeof addr === 'object' && addr !== null) {
              Object.keys(addr).forEach(f => {
                if (['id','_id','vendor_id','createdAt','updatedAt','vendor'].includes(f)) return;
                const v = addr[f];
                if (v !== null && v !== undefined && (typeof v !== 'string' || v.trim() !== '')) submitData.append(`addresses[${i}][${f}]`, v);
              });
            }
          });
          return;
        }
        let value = completeFormData[key];
        if (value === null || value === undefined) return;
        if (Array.isArray(value)) { if (!value.length) return; value.forEach(item => { if (item !== null && item !== undefined && (typeof item !== 'string' || item.trim() !== '')) submitData.append(key + '[]', item); }); return; }
        if (typeof value === 'string' && value.trim() === '') return;
        if (numericFields.includes(key)) { const n = parseFloat(value); if (!isNaN(n)) submitData.append(key, n); return; }
        submitData.append(key, value);
      });

      if (files.cancellation_policy_url) submitData.append('cancellation_policy_url', files.cancellation_policy_url);
      if (files.contract_agreement_url) submitData.append('contract_agreement_url', files.contract_agreement_url);

      const response = vendorId
        ? await axios.put(`/update/vendor/${vendorId}`, submitData, { headers: { 'Content-Type': 'multipart/form-data' } })
        : await axios.post('/add/vendors', submitData, { headers: { 'Content-Type': 'multipart/form-data' } });

      const savedData = response?.data?.data;
      if (savedData) {
        const cleanedData = { ...savedData };
        if (Array.isArray(cleanedData.addresses)) {
          cleanedData.addresses = cleanedData.addresses.map(a => ({ address_line_1: a.address_line_1||'', address_line_2: a.address_line_2||'', street: a.street||'', city: a.city||'', state: a.state||'', postal_code: a.postal_code||'', country: a.country||'U.S.' }));
        }
        dispatch(setFormData(cleanedData));
        if (savedData._id || savedData.vendorId || savedData.id) dispatch(setVendorId(savedData._id || savedData.vendorId || savedData.id));
      }
      const msg = vendorId ? 'Vendor profile updated successfully!' : 'Vendor profile created successfully!';
      setSuccess(msg);
      showToast?.(msg, 'success');
      setIsSaved(true);
      if (wasCreating) {
        setShowAddProductPrompt(true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const backendErrors = err?.response?.data?.errors;
      const firstMsg = Array.isArray(backendErrors) && backendErrors.length > 0 ? backendErrors[0]?.msg || backendErrors[0]?.message : '';
      const statusCode = err?.response?.status;
      const backendMessage = err?.response?.data?.message || err?.response?.data?.error;
      const backendRaw = typeof err?.response?.data === 'string' ? err.response.data : '';
      const errorMessage = firstMsg || (statusCode && (backendMessage || backendRaw) ? `[${statusCode}] ${backendMessage || backendRaw}` : '') || 'Failed to save vendor profile';
      setError({ form: errorMessage });
      showToast?.(errorMessage, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const isUrlValue = v => typeof v === 'string' && v.trim() !== '';

  // ─── Document field ───────────────────────────────────────────────────────
  function DocField({ label, required = false, error, fieldName, downloadLabel }) {
    return (
      <Field label={label} required={required} error={error}>
        <Input type="file" name={fieldName} onChange={handleInputChange} accept="application/pdf,.pdf,.doc,.docx" style={{ height: 'auto', padding: '0.4rem 0.875rem', cursor: 'pointer' }} />
        {files[fieldName] && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.375rem', padding: '0.5rem 0.75rem', border: token.border, borderRadius: token.radius, background: '#f9fafb' }}>
            <span style={{ fontSize: '0.78rem', color: token.textColor, fontWeight: 500 }}>{files[fieldName].name}</span>
            <button type="button" onClick={() => handleRemoveDocument(fieldName)}
              style={{ padding: '0.2rem 0.6rem', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '0.375rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}>
              Remove
            </button>
          </div>
        )}
        {isUrlValue(localFormData[fieldName]) && !files[fieldName] && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.375rem' }}>
            <a href={localFormData[fieldName].startsWith('http') ? localFormData[fieldName] : axios.defaults.baseURL.replace('/api/', '') + localFormData[fieldName]}
              target="_blank" rel="noreferrer"
              style={{ fontSize: '0.78rem', color: '#0ea5e9', fontWeight: 500 }}>
              {downloadLabel}
            </a>
            <button type="button" onClick={() => handleRemoveDocument(fieldName)}
              style={{ padding: '0.2rem 0.6rem', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '0.375rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}>
              Remove
            </button>
          </div>
        )}
      </Field>
    );
  }

  return (
    <div style={{ fontFamily: 'inherit', fontSize: '0.875rem', color: token.textColor }}>

      {showAddProductPrompt && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2600,
            padding: '1rem',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '430px',
              background: '#fff',
              borderRadius: '0.9rem',
              border: '1px solid #e5e7eb',
              boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
              padding: '1.2rem 1.25rem',
              textAlign: 'center',
            }}
          >
            <h3 style={{ margin: '0 0 0.45rem 0', fontSize: '1.1rem', fontWeight: 800, color: '#111827' }}>
              Do you want to add Product?
            </h3>
            <p style={{ margin: '0 0 2.5rem 0', fontSize: '0.86rem', color: '#6b7280' }}>
              Your supplier profile is saved successfully.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.7rem' }}>
              <button
                type="button"
                onClick={() => {
                  setShowAddProductPrompt(false);
                  localStorage.setItem('supplierDashboardActiveTab', 'products');
                  navigate('/supplier/dashboard');
                }}
                style={{
                  minWidth: '92px',
                  padding: '0.55rem 1rem',
                  border: 'none',
                  borderRadius: '0.55rem',
                  background: token.accentGradient,
                  color: '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setShowAddProductPrompt(false)}
                style={{
                  minWidth: '92px',
                  padding: '0.55rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.55rem',
                  background: '#fff',
                  color: '#374151',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Operations & Security ─────────────────────────────────────────── */}
      <SectionCard icon={Settings} title="Operations & Security" subtitle="Frequency and security settings for your facility" iconColor="#7c3aed" iconBg="#f3efff">
        <div style={g('repeat(3, 1fr)')}>
          <Field label="Inquiry Frequency" required error={error.inquiry_frequency}>
            <Select name="inquiry_frequency" value={localFormData.inquiry_frequency || ''} onChange={handleInputChange}>
              <option value="">Select</option>
              {Object.values(Frequency).map(v => <option key={v} value={v}>{v}</option>)}
            </Select>
          </Field>
          <Field label="Contract Frequency" required error={error.contract_frequency}>
            <Select name="contract_frequency" value={localFormData.contract_frequency || ''} onChange={handleInputChange}>
              <option value="">Select</option>
              {Object.values(Frequency).map(v => <option key={v} value={v}>{v}</option>)}
            </Select>
          </Field>
          <Field label="Security On Premises" required error={error.security_on_premises}>
            <Select name="security_on_premises" value={localFormData.security_on_premises || ''} onChange={handleInputChange}>
              <option value="">Select</option>
              {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
            </Select>
          </Field>
        </div>
      </SectionCard>

      {/* ── Logistics & Shipping ──────────────────────────────────────────── */}
      <SectionCard icon={Truck} title="Logistics & Shipping" subtitle="Preferred and restricted logistics partners" iconColor="#059669" iconBg="#ecfdf5">
        <div style={g('repeat(2, 1fr)')}>
          <Field label="Preferred Logistics Companies" required error={error.preferred_logistics_companies}>
            <Textarea name="preferred_logistics_companies" value={localFormData.preferred_logistics_companies || ''} onChange={handleInputChange} rows={3} placeholder="List preferred logistics companies or N/A" />
          </Field>
          <Field label="Restricted Logistics Companies" required error={error.restricted_logistics_companies}>
            <Textarea name="restricted_logistics_companies" value={localFormData.restricted_logistics_companies || ''} onChange={handleInputChange} rows={3} placeholder="List restricted logistics companies or N/A" />
          </Field>
        </div>
      </SectionCard>

      {/* ── Payment & Documents ───────────────────────────────────────────── */}
      <SectionCard icon={CreditCard} title="Payment & Documents" subtitle="Accepted payment methods and policy documents" iconColor="#f97316" iconBg="#fff3e8">

        <Field label="Payment Methods Accepted" required error={error.payment_methods}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem 1.25rem', paddingTop: '0.25rem' }}>
            {paymentMethodOptions.map(opt => (
              <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.875rem', color: token.textColor, minWidth: '130px' }}>
                <input
                  type="checkbox"
                  checked={localFormData.payment_methods?.includes(opt) || false}
                  onChange={() => handleCheckboxChange('payment_methods', opt)}
                  style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#f97316', flexShrink: 0 }}
                />
                {opt}
              </label>
            ))}
          </div>
        </Field>

        <div style={{ ...g('repeat(2, 1fr)'), marginTop: '1rem' }}>
          <DocField label="Cancellation Policy Document" required error={error.cancellation_policy_url} fieldName="cancellation_policy_url" downloadLabel="Download current policy" />
          <DocField label="General Contract Agreement Document" required error={error.contract_agreement_url} fieldName="contract_agreement_url" downloadLabel="Download current agreement" />
        </div>
      </SectionCard>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '1.125rem', borderTop: '1px solid #f0f2f7' }}>
        <button type="button" onClick={handleReset}
          style={{ padding: '0.5rem 1.25rem', height: token.inputH, background: '#f3f4f6', color: '#374151', border: '1.5px solid #e2e5ec', borderRadius: token.radius, fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'}
          onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}
        >
          Reset
        </button>
        <button type="button" onClick={handleSubmit} disabled={loading || isSaved}
          style={{ padding: '0 1.5rem', height: token.inputH, background: loading || isSaved ? '#d1d5db' : token.accentGradient, color: '#fff', border: 'none', borderRadius: token.radius, fontSize: '0.8125rem', fontWeight: 700, cursor: loading || isSaved ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: loading || isSaved ? 'none' : '0 3px 10px rgba(249,115,22,0.38)', transition: 'opacity 0.15s' }}
          onMouseEnter={e => { if (!loading && !isSaved) e.currentTarget.style.opacity = '0.92'; }}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <Save size={15} strokeWidth={2.5} />
          {loading ? 'Saving...' : isSaved ? 'Saved' : vendorId ? 'Update' : 'Save'}
        </button>
      </div>
    </div>
  );
}