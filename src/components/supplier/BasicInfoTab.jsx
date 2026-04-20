import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFormData } from '../../store/vendorSlice';
import { colors } from '../../constants';
import { Industry, IndustryLabels, CompanySize, YesNo } from '../../constants/industryEnums';
import { ArrowRight, Plus, Minus, Building2, MapPin, Phone, ChevronDown } from 'lucide-react';
import axios from 'axios';

// ─── Global focus outline reset ───────────────────────────────────────────────
const globalStyle = document.createElement('style');
globalStyle.textContent = `input:focus, select:focus, textarea:focus, button:focus { outline: none !important; box-shadow: none !important; }`;
if (!document.head.querySelector('[data-basic-info-reset]')) {
  globalStyle.setAttribute('data-basic-info-reset', '1');
  document.head.appendChild(globalStyle);
}

// ─── Design tokens ────────────────────────────────────────────────────────────
const token = {
  radius: '0.5rem',
  inputH: '2.75rem',
  border: '1px solid #d1d5db',
  borderFocus: '1.5px solid #4b5563',
  shadow: 'none',
  shadowFocus: 'none',
  cardShadow: '0 2px 8px rgba(0,0,0,0.06)',
  labelColor: '#1a2035',
  textColor: '#111827',
  placeholderColor: '#9ca3af',
  bg: '#ffffff',
  inputBg: '#ffffff',
  errorColor: '#dc2626',
  accentGradient: 'linear-gradient(135deg, #f97316 0%, #fbbf24 100%)',
};

// ─── Floating-label input wrapper ─────────────────────────────────────────────
function FloatField({ label, error, required, children, style }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', ...style }}>
      <label style={{
        fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.01em',
        color: error ? token.errorColor : token.labelColor,
      }}>
        {label}{required && <span style={{ color: '#f97316', marginLeft: '2px' }}>*</span>}
      </label>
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

// ─── Styled input / select / textarea ────────────────────────────────────────
const baseInput = {
  width: '100%', height: token.inputH, padding: '0 0.875rem',
  border: token.border, borderRadius: token.radius,
  fontSize: '0.875rem', color: token.textColor, background: '#fff',
  boxSizing: 'border-box', outline: '0 none', WebkitAppearance: 'none', transition: 'border 0.18s',
  boxShadow: 'none', fontFamily: 'inherit',
};

function Input({ style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <input
      {...props}
              style={{ ...baseInput, ...(focus ? { border: token.borderFocus, boxShadow: token.shadowFocus } : {}), ...style }}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
    />
  );
}

function Select({ children, style, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <select
        {...props}
        style={{
          ...baseInput, appearance: 'none', paddingRight: '2.25rem', cursor: 'pointer',
          ...(focus ? { border: token.borderFocus, boxShadow: token.shadowFocus } : {}),
          ...style,
        }}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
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
    <textarea
      {...props}
      style={{
        ...baseInput, height: 'auto', padding: '0.625rem 0.875rem', resize: 'vertical', lineHeight: '1.55',
        ...(focus ? { border: token.borderFocus, boxShadow: token.shadowFocus, background: '#fff' } : {}),
        ...style,
      }}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
    />
  );
}

// ─── Section card ─────────────────────────────────────────────────────────────
function SectionCard({ icon: Icon, title, subtitle, iconColor, iconBg, children }) {
  return (
    <div style={{
      background: '#fff', borderRadius: '0.875rem', marginBottom: '1.25rem',
      boxShadow: token.cardShadow, border: '1px solid #eaecf2', overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        padding: '1rem 1.5rem', borderBottom: '1px solid #f0f2f7',
      }}>
        <span style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: '36px', height: '36px', borderRadius: '0.5rem', background: iconBg, flexShrink: 0,
        }}>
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

// ─── Grid helpers ─────────────────────────────────────────────────────────────
const g = (cols, gap = '1rem 1.25rem') => ({ display: 'grid', gridTemplateColumns: cols, gap });

export default function BasicInfoTab({ onContinue, showToast }) {
  const dispatch = useDispatch();
  const formData = useSelector(s => s.vendor.formData);
  const vendorId = useSelector(s => s.vendor.vendorId || s.vendor.formData.id);
  const [errors, setErrors] = useState({});
  const [localFormData, setLocalFormData] = useState(formData);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState('');

  const resetValues = {
    company_name: '', industry: [], summary: '', company_size: '',
    logo_url: null, media_urls: [], chain_facility: '', store_number: '',
    addresses: [{ address_line_1: '', address_line_2: '', street: '', city: '', state: '', postal_code: '', country: 'U.S.' }],
    contact_name: '', contact_title: '', email: '', phone: '',
  };

  const getText = v => String(v ?? '').trim();
  const toPhone = v => String(v ?? '').replace(/\D/g, '').slice(0, 10);

  const getSupplier = () => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null');
      return String(u?.role || '').toUpperCase() === 'SUPPLIER' ? u : null;
    } catch { return null; }
  };

  useEffect(() => {
    const su = getSupplier();
    if (!su) { setLocalFormData(formData); return; }
    const fullName = [getText(su.firstName), getText(su.lastName)].filter(Boolean).join(' ');
    const roleTitle = getText(su.role).toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    const ca = formData?.addresses?.[0] || {};
    const nextAddr = { ...ca, street: getText(ca.street) || getText(su.company_address), postal_code: getText(ca.postal_code) || getText(su.zip_code).replace(/\D/g, '').slice(0, 5), city: getText(ca.city) || getText(su.city), state: getText(ca.state) || getText(su.state), country: getText(ca.country) || 'U.S.' };
    const next = { ...formData, contact_name: getText(formData.contact_name) || fullName, contact_title: getText(formData.contact_title) || roleTitle, email: getText(formData.email) || getText(su.email), phone: getText(formData.phone) || toPhone(su.phone), addresses: [nextAddr] };
    setLocalFormData(next);
    const changed = next.contact_name !== formData.contact_name || next.contact_title !== formData.contact_title || next.email !== formData.email || next.phone !== formData.phone || nextAddr.street !== ca.street || nextAddr.postal_code !== ca.postal_code || nextAddr.city !== ca.city || nextAddr.state !== ca.state || nextAddr.country !== ca.country;
    if (changed) dispatch(setFormData({ contact_name: next.contact_name, contact_title: next.contact_title, email: next.email, phone: next.phone, addresses: next.addresses }));
  }, [formData, dispatch]);

  useEffect(() => {
    if (!localFormData.logo_url) { setLogoPreviewUrl(''); return; }
    if (typeof localFormData.logo_url === 'string') { setLogoPreviewUrl(axios.defaults.baseURL.replace('/api/', '') + localFormData.logo_url); return; }
    const url = URL.createObjectURL(localFormData.logo_url);
    setLogoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [localFormData.logo_url]);

  const clearError = f => setErrors(p => { if (!p[f]) return p; const n = { ...p }; delete n[f]; return n; });

  const handleInput = e => {
    const { name, value, files } = e.target;
    if (files && name === 'logo_url') { setLocalFormData(p => ({ ...p, [name]: files[0] })); return; }
    let v = value;
    if (name === 'phone') v = value.replace(/\D/g, '').slice(0, 10);
    if (name === 'store_number' && value) v = Math.max(0, parseInt(value) || 0).toString();
    setLocalFormData(p => ({ ...p, [name]: v }));
    clearError(name);
  };

  const handleAddress = e => {
    const { name, value } = e.target;
    let v = name === 'postal_code' ? value.replace(/\D/g, '').slice(0, 5) : value;
    setLocalFormData(p => ({ ...p, addresses: [{ ...p.addresses?.[0], [name]: v, ...(name === 'postal_code' && v.length < 5 ? { city: '', state: '', country: '' } : {}) }] }));
    clearError(name);
    if (name === 'postal_code' && v.length === 5) fetchZip(v);
  };

  const fetchZip = async zip => {
    try {
      const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
      if (!res.ok) { setLocalFormData(p => ({ ...p, addresses: [{ ...p.addresses?.[0], city: '', state: '', country: '' }] })); showToast?.('Invalid ZIP code.', 'danger'); return; }
      const data = await res.json();
      if (data?.places?.length) {
        const pl = data.places[0];
        setLocalFormData(p => ({ ...p, addresses: [{ ...p.addresses?.[0], city: pl['place name'] || '', state: pl['state abbreviation'] || '', country: data.country || 'U.S' }] }));
        ['city', 'state', 'country'].forEach(clearError);
      }
    } catch { setLocalFormData(p => ({ ...p, addresses: [{ ...p.addresses?.[0], city: '', state: '', country: '' }] })); showToast?.('Unable to validate ZIP code.', 'danger'); }
  };

  const handleMediaChange = (i, v) => setLocalFormData(p => { const u = [...(p.media_urls || [])]; u[i] = v; return { ...p, media_urls: u }; });
  const addMedia = () => setLocalFormData(p => ({ ...p, media_urls: [...(p.media_urls || []), ''] }));
  const removeMedia = i => setLocalFormData(p => { const u = [...(p.media_urls || [])]; u.splice(i, 1); return { ...p, media_urls: u.length ? u : [''] }; });

  const handleRemoveLogo = async () => {
    try {
      if (vendorId && (typeof formData.logo_url === 'string' || typeof localFormData.logo_url === 'string')) await axios.delete(`/delete/vendor/logo/${vendorId}`);
      setLocalFormData(p => ({ ...p, logo_url: null }));
      dispatch(setFormData({ logo_url: null }));
      clearError('logo_url');
    } catch (err) { setErrors(p => ({ ...p, logo_url: err?.response?.data?.message || 'Failed to remove logo.' })); }
  };

  const handleReset = () => {
    if (!window.confirm('Reset this tab? All entered data will be cleared.')) return;
    setLocalFormData(p => ({ ...p, ...resetValues }));
    setErrors({});
    dispatch(setFormData(resetValues));
  };

  const handleCheckbox = (field, val) => {
    setLocalFormData(p => { const cur = p[field] || []; return { ...p, [field]: cur.includes(val) ? cur.filter(v => v !== val) : [...cur, val] }; });
    clearError(field);
  };

  const handleContinue = e => {
    e.preventDefault();
    const next = {};
    const phone = (localFormData.phone || '').replace(/\D/g, '');
    const email = (localFormData.email || '').trim();
    const addr = localFormData.addresses?.[0] || {};
    if (!localFormData.company_name) next.company_name = 'Company name is required.';
    if (!localFormData.industry?.length) next.industry = 'Select at least one industry.';
    if (!addr.street) next.street = 'Street address is required.';
    if (!addr.city) next.city = 'City is required.';
    if (!addr.state) next.state = 'State is required.';
    if (!addr.postal_code) next.postal_code = 'Postal code is required.';
    if (!localFormData.contact_name) next.contact_name = 'Name is required.';
    if (!localFormData.contact_title) next.contact_title = 'Contact title is required.';
    if (!email) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!localFormData.phone) next.phone = 'Phone is required.';
    else if (phone.length !== 10) next.phone = 'Phone must be exactly 10 digits.';
    if (!localFormData.company_size) next.company_size = 'Company size is required.';
    if (!localFormData.chain_facility) next.chain_facility = 'Chain facility selection is required.';
    if (Object.keys(next).length) { setErrors(next); showToast?.('Please fill all required fields.', 'danger'); return; }
    setErrors({});
    dispatch(setFormData(localFormData));
    if (onContinue) onContinue();
  };

  const addr = localFormData.addresses?.[0] || {};
  const mediaUrls = localFormData.media_urls?.length ? localFormData.media_urls : [''];

  return (
    <div style={{ fontFamily: 'inherit', fontSize: '0.875rem', color: token.textColor }}>

      {/* ── Company Information ─────────────────────────────────────────── */}
      <SectionCard icon={Building2} title="Company Information" subtitle="Basic details about your business" iconColor="#f97316" iconBg="#fff3e8">

        <div style={g('repeat(2, 1fr)')}>
          <FloatField label="Company Name" required error={errors.company_name}>
            <Input name="company_name" value={localFormData.company_name} onChange={handleInput} placeholder="Acme Corp" />
          </FloatField>

          <FloatField label="Company Size" required error={errors.company_size}>
            <Select name="company_size" value={localFormData.company_size} onChange={handleInput}>
              <option value="">Select size</option>
              {Object.values(CompanySize).map(sz => <option key={sz} value={sz}>{sz} employees</option>)}
            </Select>
          </FloatField>
        </div>

        {/* Industry pills */}
        <div style={{ marginTop: '1rem' }}>
          <FloatField label="Industry" required error={errors.industry}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.25rem' }}>
              {Object.values(Industry).map(ind => {
                const on = localFormData.industry?.includes(ind);
                return (
                  <button key={ind} type="button" onClick={() => handleCheckbox('industry', ind)}
                    style={{
                      padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 600,
                      cursor: 'pointer', transition: 'all 0.15s', border: `1.5px solid ${on ? '#f97316' : '#dde1ea'}`,
                      background: on ? token.accentGradient : '#f8f9fc',
                      color: on ? '#fff' : '#5a6272',
                      boxShadow: on ? '0 2px 6px rgba(249,115,22,0.25)' : 'none',
                    }}>
                    {IndustryLabels[ind]}
                  </button>
                );
              })}
            </div>
          </FloatField>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <FloatField label="Summary">
            <Textarea name="summary" value={localFormData.summary} onChange={handleInput} rows={3} placeholder="Brief description of your company…" />
          </FloatField>
        </div>

        <div style={{ ...g('repeat(2, 1fr)'), marginTop: '1rem' }}>
          {/* Logo upload */}
          <FloatField label="Company Logo" error={errors.logo_url}>
            {!logoPreviewUrl ? (
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                height: '7rem', border: '2px dashed #dde1ea', borderRadius: token.radius,
                background: '#f8f9fc', cursor: 'pointer', gap: '0.375rem', transition: 'border 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#f97316'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#dde1ea'}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#b0b8c8" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 500 }}>Click to upload logo</span>
                <span style={{ fontSize: '0.68rem', color: '#c0c7d4' }}>PNG, JPG, SVG</span>
                <input type="file" name="logo_url" onChange={handleInput} accept="image/*" style={{ display: 'none' }} />
              </label>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem', border: token.border, borderRadius: token.radius, background: '#f8f9fc' }}>
                <img src={logoPreviewUrl} alt="Logo" style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '0.5rem', border: '1px solid #e2e5ec', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  {localFormData.logo_url?.name && <p style={{ margin: '0 0 0.3rem', fontSize: '0.75rem', color: '#374151', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{localFormData.logo_url.name}</p>}
                  <button type="button" onClick={handleRemoveLogo}
                    style={{ padding: '0.2rem 0.65rem', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '0.375rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}>
                    Remove
                  </button>
                </div>
              </div>
            )}
          </FloatField>

          {/* Media URLs */}
          <FloatField label="Media URLs">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              {mediaUrls.map((url, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                  <Input type="url" value={url} onChange={e => handleMediaChange(i, e.target.value)} placeholder="https://example.com/media" style={{ flex: 1 }} />
                  <button type="button" onClick={addMedia}
                    style={{ width: '2.1rem', height: '2.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #e2e5ec', borderRadius: '0.5rem', background: '#f8f9fc', cursor: 'pointer', flexShrink: 0 }}>
                    <Plus size={13} color="#6b7280" />
                  </button>
                  <button type="button" onClick={() => removeMedia(i)} disabled={mediaUrls.length <= 1}
                    style={{ width: '2.1rem', height: '2.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #e2e5ec', borderRadius: '0.5rem', background: '#f8f9fc', cursor: 'pointer', flexShrink: 0, opacity: mediaUrls.length <= 1 ? 0.35 : 1 }}>
                    <Minus size={13} color="#6b7280" />
                  </button>
                </div>
              ))}
            </div>
          </FloatField>
        </div>

        <div style={{ ...g('repeat(2, 1fr)'), marginTop: '1rem' }}>
          <FloatField label="Chain Facility?" required error={errors.chain_facility}>
            <Select name="chain_facility" value={localFormData.chain_facility} onChange={handleInput}>
              <option value="">Select</option>
              {Object.values(YesNo).map(v => <option key={v} value={v}>{v}</option>)}
            </Select>
          </FloatField>

          {localFormData.chain_facility === YesNo.YES && (
            <FloatField label="Store Number">
              <Input type="number" name="store_number" value={localFormData.store_number} onChange={handleInput} min="0" placeholder="0" />
            </FloatField>
          )}
        </div>
      </SectionCard>

      {/* ── Address Information ─────────────────────────────────────────── */}
      <SectionCard icon={MapPin} title="Address Information" subtitle="Your company's main office location" iconColor="#7c3aed" iconBg="#f3efff">
        <div style={g('3fr 1fr')}>
          <FloatField label="Street Address" required error={errors.street}>
            <Input name="street" value={addr.street || ''} onChange={handleAddress} placeholder="123 Main Street" />
          </FloatField>
          <FloatField label="Postal Code" required error={errors.postal_code}>
            <Input name="postal_code" value={addr.postal_code || ''} onChange={handleAddress} placeholder="12345" maxLength="5" />
          </FloatField>
        </div>
        <div style={{ ...g('repeat(3, 1fr)'), marginTop: '1rem' }}>
          <FloatField label="City" required error={errors.city}>
            <Input name="city" value={addr.city || ''} onChange={handleAddress} placeholder="New York" />
          </FloatField>
          <FloatField label="State" required error={errors.state}>
            <Input name="state" value={addr.state || ''} onChange={handleAddress} placeholder="NY" />
          </FloatField>
          <FloatField label="Country">
            <Input name="country" value={addr.country || 'U.S.'} onChange={handleAddress} placeholder="U.S." />
          </FloatField>
        </div>
      </SectionCard>

      {/* ── Contact Information ─────────────────────────────────────────── */}
      <SectionCard icon={Phone} title="Contact Information" subtitle="Primary point of contact for this vendor" iconColor="#0ea5e9" iconBg="#e8f7fe">
        <div style={g('repeat(2, 1fr)')}>
          <FloatField label="Full Name" required error={errors.contact_name}>
            <Input name="contact_name" value={localFormData.contact_name} onChange={handleInput} placeholder="Jane Smith" />
          </FloatField>
          <FloatField label="Title" required error={errors.contact_title}>
            <Input name="contact_title" value={localFormData.contact_title} onChange={handleInput} placeholder="Operations Manager" />
          </FloatField>
          <FloatField label="Email Address" required error={errors.email}>
            <Input type="email" name="email" value={localFormData.email} onChange={handleInput} placeholder="jane@company.com" />
          </FloatField>
          <FloatField label="Phone Number" required error={errors.phone}>
            <Input type="tel" name="phone" value={localFormData.phone} onChange={handleInput} inputMode="numeric" pattern="[0-9]*" maxLength={10} placeholder="10-digit number" />
          </FloatField>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1.125rem', borderTop: '1px solid #f0f2f7' }}>
          <button type="button" onClick={handleReset}
            style={{ padding: '0.5rem 1.25rem', height: token.inputH, background: '#f3f4f6', color: '#374151', border: '1.5px solid #e2e5ec', borderRadius: token.radius, fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#e5e7eb'}
            onMouseLeave={e => e.currentTarget.style.background = '#f3f4f6'}
          >
            Reset
          </button>
          <button type="button" onClick={handleContinue}
            style={{ padding: '0 1.5rem', height: token.inputH, background: token.accentGradient, color: '#fff', border: 'none', borderRadius: token.radius, fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: '0 3px 10px rgba(249,115,22,0.38)', transition: 'opacity 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.92'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            Continue <ArrowRight size={15} strokeWidth={2.5} />
          </button>
        </div>
      </SectionCard>
    </div>
  );
}