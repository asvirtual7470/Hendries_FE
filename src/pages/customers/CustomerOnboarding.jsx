import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, CheckCircle2, Eye, EyeOff, User, Building2, Lock, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../constants';
import OtpVerificationModal from '../../components/supplier/OtpVerificationModal';

// Phone number formatting helper
const formatPhoneNumber = (value) => {
  // Remove all non-digit characters
  const phoneNumber = value.replace(/\D/g, '');

  // Format as (xxx) xxx-xxxx
  if (phoneNumber.length === 0) return '';
  if (phoneNumber.length <= 3) return `(${phoneNumber}`;
  if (phoneNumber.length <= 6) return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
  return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
};

// ZIP code validation using USPS API
const validateZipCode = async (zip) => {
  if (!zip || zip.length !== 5) {
    return { valid: false, error: 'ZIP code must be 5 digits' };
  }

  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zip}`);
    if (response.ok) {
      const data = await response.json();
      return {
        valid: true,
        city: data.places[0]['place name'],
        state: data.places[0]['state abbreviation']
      };
    } else {
      return { valid: false, error: 'Invalid ZIP code' };
    }
  } catch (error) {
    console.error('ZIP validation error:', error);
    return { valid: false, error: 'Unable to validate ZIP code' };
  }
};

export default function CustomerOnboarding() {
  const navigate = useNavigate();
  const { signup, verifyOtp, resendOtp } = useAuth();
  const [customerData, setCustomerData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    companyAddress: '',
    companyCity: '',
    companyState: '',
    companyZip: ''
  });

  const [zipValidationError, setZipValidationError] = useState('');
  const [isValidatingZip, setIsValidatingZip] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [captchaChecked, setCaptchaChecked] = useState(false);
  const [toast, setToast] = useState({ show: false, type: 'success', message: '', id: 0 });
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');

  const showToast = (message, type = 'success') => {
    if (!message) return;
    setToast({ show: true, type, message, id: Date.now() });
  };

  useEffect(() => {
    if (!toast.show) return;
    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast.show, toast.id]);

  const handleZipBlur = async () => {
    const zip = customerData.companyZip;
    if (!zip) return;

    setIsValidatingZip(true);
    setZipValidationError('');

    const result = await validateZipCode(zip);

    if (result.valid) {
      // Auto-fill city and state
      setCustomerData({
        ...customerData,
        companyCity: result.city,
        companyState: result.state
      });
    } else {
      setZipValidationError(result.error);
      showToast(result.error, 'danger');
    }

    setIsValidatingZip(false);
  };

  const handleZipChange = async (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 5);
    setCustomerData((prev) => ({
      ...prev,
      companyZip: value,
      ...(value.length < 5 ? { companyCity: '', companyState: '' } : {})
    }));
    setZipValidationError('');

    if (value.length === 5) {
      setIsValidatingZip(true);
      const result = await validateZipCode(value);

      if (result.valid) {
        setCustomerData((prev) => ({
          ...prev,
          companyCity: result.city,
          companyState: result.state
        }));
      } else {
        setZipValidationError(result.error);
        showToast(result.error, 'danger');
      }

      setIsValidatingZip(false);
    }
  };

  const handlePhoneChange = (e) => {
    const formattedPhone = formatPhoneNumber(e.target.value);
    setCustomerData({ ...customerData, phone: formattedPhone });
  };

  const handlePhoneBlur = () => {
    const phoneDigits = customerData.phone.replace(/\D/g, '');
    if (phoneDigits.length > 0 && phoneDigits.length < 10) {
      showToast('Please enter a valid 10-digit phone number', 'danger');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate ZIP before submitting
    if (!customerData.companyZip || customerData.companyZip.length !== 5) {
      setZipValidationError('Please enter a valid 5-digit ZIP code');
      showToast('Please enter a valid 5-digit ZIP code', 'danger');
      return;
    }

    const phoneDigits = customerData.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      showToast('Please enter a valid 10-digit phone number', 'danger');
      return;
    }

    // Validate password
    if (!customerData.password) {
      showToast('Password is required', 'danger');
      return;
    }

    if (customerData.password.length < 8) {
      showToast('Password must be at least 8 characters long', 'danger');
      return;
    }

    if (!/[A-Z]/.test(customerData.password)) {
      showToast('Password must contain at least one uppercase letter', 'danger');
      return;
    }

    if (!/[0-9]/.test(customerData.password)) {
      showToast('Password must contain at least one number', 'danger');
      return;
    }

    if (!/[^A-Za-z0-9]/.test(customerData.password)) {
      showToast('Password must contain at least one special character', 'danger');
      return;
    }

    if (customerData.password !== customerData.confirmPassword) {
      showToast('Passwords do not match', 'danger');
      return;
    }

    setIsSubmitting(true);

    try {
      // Create first shipping location from company address
      const firstShippingLocation = {
        id: 1,
        name: customerData.companyName,
        address1: customerData.companyAddress,
        address2: '',
        city: customerData.companyCity,
        state: customerData.companyState,
        zip: customerData.companyZip,
        lat: 0, // Will be geocoded by ProfilePage
        lng: 0
      };

      // Profile data - matches ProfilePage structure
      const profileData = {
        email: customerData.email,
        password: customerData.password,
        first_name: customerData.firstName,
        last_name: customerData.lastName,
        company_address: customerData.companyName,
        phone: customerData.phone,
        address: customerData.companyAddress,
        city: customerData.companyCity,
        state: customerData.companyState,
        zip_code: customerData.companyZip,
        // shippingLocations: [firstShippingLocation]
      };

      // Register user — backend sends OTP to email automatically
      await signup(profileData);

      // Hide loader, then show OTP modal
      setIsSubmitting(false);
      setShowOtpModal(true);
    } catch (error) {
      console.error('Registration error:', error);
      showToast(error.message || 'Failed to create account. Please try again.', 'danger');
      setIsSubmitting(false);
    }
  };

  const handleOtpVerify = async (otp) => {
    setOtpLoading(true);
    setOtpError('');
    try {
      await verifyOtp(customerData.email, otp);
      setShowOtpModal(false);
      showToast('Registration successful! Redirecting...', 'success');
      setTimeout(() => navigate('/login', { state: { preferredRole: 'customer' } }), 1200);
    } catch (err) {
      setOtpError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpResend = async () => {
    try {
      await resendOtp(customerData.email);
      showToast('OTP resent to your email', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to resend OTP', 'danger');
    }
  };

  const isFormValid = () => {
    return customerData.firstName && customerData.lastName &&
           customerData.companyName && customerData.email &&
           customerData.phone && customerData.password &&
           customerData.confirmPassword && customerData.companyAddress &&
           customerData.companyCity && customerData.companyState &&
           customerData.companyZip && !zipValidationError && captchaChecked;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${colors.aliceBlue} 0%, ${colors.gray[50]} 50%, ${colors.white} 100%)`,
      paddingTop: '80px',
      paddingBottom: '4rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '-5%',
        width: '400px',
        height: '400px',
        background: `radial-gradient(circle, ${colors.sunglow}15 0%, transparent 70%)`,
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '-5%',
        width: '350px',
        height: '350px',
        background: `radial-gradient(circle, ${colors.mintGreen}15 0%, transparent 70%)`,
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      <div className="onboarding-container" style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {toast.show && (
          <div
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              zIndex: 2500,
              minWidth: '300px',
              maxWidth: '460px',
              borderRadius: '0.8rem',
              border:
                toast.type === 'danger'
                  ? '1px solid rgba(220, 38, 38, 0.25)'
                  : '1px solid rgba(22, 163, 74, 0.25)',
              background:
                toast.type === 'danger'
                  ? 'linear-gradient(135deg, #fff6f6 0%, #ffeaea 100%)'
                  : 'linear-gradient(135deg, #f3fff6 0%, #eaffef 100%)',
              color: toast.type === 'danger' ? '#991b1b' : '#166534',
              boxShadow: '0 14px 30px rgba(0,0,0,0.16)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.9rem 1rem',
              overflow: 'hidden',
              animation: 'toastIn 0.28s ease-out',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '999px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  toast.type === 'danger'
                    ? 'rgba(220, 38, 38, 0.14)'
                    : 'rgba(22, 163, 74, 0.14)',
                flexShrink: 0,
              }}
            >
              {toast.type === 'danger' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  lineHeight: 1.4,
                  letterSpacing: '-0.01em',
                }}
              >
                {toast.message}
              </div>
            </div>
          </div>
        )}

        {/* Form Card */}
        <div className="onboarding-card" style={{
          background: colors.white,
          padding: '2.5rem',
          borderRadius: '1rem',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
        }}>
          {/* Page Header */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '0.4rem' }}>
              Create Your Account
            </h2>
            <p style={{ color: colors.gray[500], fontSize: '0.95rem' }}>
              Tell us about your business to get started
            </p>
          </div>

          {(() => {
            const inputStyle = {
              width: '100%',
              padding: '11px 14px',
              border: `1.5px solid ${colors.gray[300]}`,
              borderRadius: '8px',
              fontSize: '15px',
              boxSizing: 'border-box',
              outline: 'none',
              transition: 'border-color 0.2s',
              backgroundColor: 'white',
              color: colors.oxfordBlue,
            };
            const labelStyle = {
              display: 'block',
              marginBottom: '6px',
              fontWeight: '500',
              fontSize: '13px',
              color: colors.gray[600],
              letterSpacing: '0.02em',
            };
            const sectionCard = {
              backgroundColor: '#e5e7eb2e',
              border: `1.5px solid ${colors.gray[200]}`,
              borderRadius: '14px',
              padding: '28px 28px 24px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              marginBottom: '18px',
            };
            const sectionHeader = {
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '22px',
            };
            const sectionTitle = {
              fontSize: '17px',
              fontWeight: '600',
              color: colors.oxfordBlue,
              margin: 0,
            };
            const iconBox = {
              width: '34px', height: '34px', borderRadius: '9px',
              backgroundColor: `${colors.polynesianBlue}12`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            };
            const fieldRow = { marginBottom: '18px' };
            const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' };

            return (
              <form onSubmit={handleSubmit}>

                {/* Personal Information */}
                <div style={sectionCard}>
                  <div style={sectionHeader}>
                    <div style={iconBox}><User size={18} color={colors.polynesianBlue} /></div>
                    <h3 style={sectionTitle}>Personal Information</h3>
                  </div>

                  <div style={grid2}>
                    <div>
                      <label style={labelStyle}>First Name <span style={{ color: '#dc2626' }}>*</span></label>
                      <input
                        type="text"
                        value={customerData.firstName}
                        onChange={(e) => setCustomerData({ ...customerData, firstName: e.target.value })}
                        placeholder="John"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Last Name <span style={{ color: '#dc2626' }}>*</span></label>
                      <input
                        type="text"
                        value={customerData.lastName}
                        onChange={(e) => setCustomerData({ ...customerData, lastName: e.target.value })}
                        placeholder="Smith"
                        style={inputStyle}
                      />
                    </div>
                  </div>
                </div>

                {/* Company Information */}
                <div style={sectionCard}>
                  <div style={sectionHeader}>
                    <div style={iconBox}><Building2 size={18} color={colors.polynesianBlue} /></div>
                    <h3 style={sectionTitle}>Company Information</h3>
                  </div>

                  <div style={fieldRow}>
                    <label style={labelStyle}>Company Name <span style={{ color: '#dc2626' }}>*</span></label>
                    <input
                      type="text"
                      value={customerData.companyName}
                      onChange={(e) => setCustomerData({ ...customerData, companyName: e.target.value })}
                      placeholder="e.g., Acme Foods Inc."
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldRow}>
                    <label style={labelStyle}>Street Address <span style={{ color: '#dc2626' }}>*</span></label>
                    <input
                      type="text"
                      value={customerData.companyAddress}
                      onChange={(e) => setCustomerData({ ...customerData, companyAddress: e.target.value })}
                      placeholder="123 Business Ave, Suite 100"
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldRow}>
                    <label style={labelStyle}>ZIP Code <span style={{ color: '#dc2626' }}>*</span></label>
                    <input
                      type="text"
                      value={customerData.companyZip}
                      onChange={handleZipChange}
                      placeholder="Enter 5-digit ZIP code"
                      maxLength="5"
                      style={{ ...inputStyle, borderColor: zipValidationError ? '#dc2626' : colors.gray[300], backgroundColor: isValidatingZip ? colors.gray[50] : 'white' }}
                    />
                    {isValidatingZip && (
                      <p style={{ fontSize: '12px', color: colors.polynesianBlue, marginTop: '4px', fontStyle: 'italic' }}>
                        Validating ZIP code...
                      </p>
                    )}
                    {zipValidationError && (
                      <p style={{ fontSize: '12px', color: '#dc2626', marginTop: '4px' }}>{zipValidationError}</p>
                    )}
                    {customerData.companyCity && customerData.companyState && !zipValidationError && (
                      <p style={{ fontSize: '12px', color: '#16a34a', marginTop: '4px', fontWeight: 600 }}>
                        ✓ {customerData.companyCity}, {customerData.companyState}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={labelStyle}>City <span style={{ color: '#dc2626' }}>*</span></label>
                      <input
                        type="text"
                        value={customerData.companyCity}
                        onChange={(e) => setCustomerData({ ...customerData, companyCity: e.target.value })}
                        placeholder="Auto-filled from ZIP"
                        readOnly
                        style={{ ...inputStyle, backgroundColor: colors.gray[50], cursor: 'not-allowed' }}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>State <span style={{ color: '#dc2626' }}>*</span></label>
                      <input
                        type="text"
                        value={customerData.companyState}
                        onChange={(e) => setCustomerData({ ...customerData, companyState: e.target.value.toUpperCase() })}
                        placeholder="Auto-filled"
                        maxLength="2"
                        readOnly
                        style={{ ...inputStyle, backgroundColor: colors.gray[50], cursor: 'not-allowed', textTransform: 'uppercase' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Security */}
                <div style={sectionCard}>
                  <div style={sectionHeader}>
                    <div style={iconBox}><Lock size={18} color={colors.polynesianBlue} /></div>
                    <h3 style={sectionTitle}>Security</h3>
                  </div>

                  <div style={grid2}>
                    <div>
                      <label style={labelStyle}>Email <span style={{ color: '#dc2626' }}>*</span></label>
                      <input
                        type="email"
                        value={customerData.email}
                        onChange={(e) => setCustomerData({ ...customerData, email: e.target.value })}
                        placeholder="you@company.com"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Phone <span style={{ color: '#dc2626' }}>*</span></label>
                      <input
                        type="tel"
                        value={customerData.phone}
                        onChange={handlePhoneChange}
                        onBlur={handlePhoneBlur}
                        placeholder="(555) 123-4567"
                        maxLength="14"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div style={grid2}>
                    <div>
                      <label style={labelStyle}>Password <span style={{ color: '#dc2626' }}>*</span></label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={customerData.password}
                          onChange={(e) => setCustomerData({ ...customerData, password: e.target.value })}
                          placeholder="At least 8 characters"
                          style={{ ...inputStyle, paddingRight: '42px' }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', cursor: 'pointer', color: colors.gray[500], display: 'flex', alignItems: 'center', padding: 0 }}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label style={labelStyle}>Confirm Password <span style={{ color: '#dc2626' }}>*</span></label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={customerData.confirmPassword}
                          onChange={(e) => setCustomerData({ ...customerData, confirmPassword: e.target.value })}
                          placeholder="Re-enter password"
                          style={{ ...inputStyle, paddingRight: '42px' }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', cursor: 'pointer', color: colors.gray[500], display: 'flex', alignItems: 'center', padding: 0 }}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Captcha */}
                <div style={{ ...sectionCard, padding: '18px 24px' }}>
                  <div
                    onClick={() => setCaptchaChecked((p) => !p)}
                    style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', userSelect: 'none' }}
                  >
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '5px', flexShrink: 0,
                      border: `2px solid ${captchaChecked ? colors.polynesianBlue : colors.gray[400]}`,
                      backgroundColor: captchaChecked ? colors.polynesianBlue : 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.18s',
                      boxShadow: captchaChecked ? `0 0 0 3px ${colors.polynesianBlue}22` : 'none',
                    }}>
                      {captchaChecked && (
                        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                          <path d="M2 6.5l3.5 3.5 5.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: '15px', color: colors.oxfordBlue }}>I'm not a robot</span>
                    <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '4px', backgroundColor: `${colors.polynesianBlue}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                          <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 3l2 3H8l2-3zm-4 5h8l-2 3H8l-2-3z" fill={colors.polynesianBlue} fillOpacity="0.7" />
                        </svg>
                      </div>
                      <span style={{ fontSize: '9px', color: colors.gray[500], letterSpacing: '0.03em' }}>reCAPTCHA</span>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!isFormValid() || isSubmitting}
                  className="hover-scale hover-glow"
                  style={{
                    width: '100%',
                    padding: '13px 2rem',
                    marginTop: '8px',
                    background: !isFormValid() || isSubmitting ? colors.gray[300] : colors.sunglow,
                    color: !isFormValid() || isSubmitting ? colors.gray[600] : colors.oxfordBlue,
                    fontWeight: 700,
                    fontSize: '1rem',
                    borderRadius: '10px',
                    border: 'none',
                    cursor: !isFormValid() || isSubmitting ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.75rem',
                    boxShadow: !isFormValid() || isSubmitting ? 'none' : '0 4px 16px rgba(252, 202, 65, 0.4)',
                    transition: 'all 0.3s ease',
                  }}
                >
                  {isSubmitting ? 'Creating Account...' : 'Create Account & Browse Storage'}
                  {!isSubmitting && <ArrowRight size={18} />}
                </button>

                <p style={{ marginTop: '1.2rem', textAlign: 'center', fontSize: '13px', color: colors.gray[500] }}>
                  By creating an account, you agree to our Terms of Service and Privacy Policy
                </p>

                <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: colors.gray[600] }}>
                  Already have an account?{' '}
                  <a href="/login" style={{ color: colors.polynesianBlue, textDecoration: 'none', fontWeight: '600' }}>
                    Sign in
                  </a>
                </div>
              </form>
            );
          })()}
        </div>
      </div>

      {/* Full-screen loader overlay */}
      {isSubmitting && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 4000, gap: "16px" }}>
          <div style={{ width: "52px", height: "52px", borderRadius: "50%", border: "4px solid rgba(255,255,255,0.25)", borderTopColor: "white", animation: "spin 0.8s linear infinite" }} />
          <span style={{ color: "white", fontSize: "15px", fontWeight: "600", letterSpacing: "0.01em" }}>Creating your account…</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {showOtpModal && (
        <OtpVerificationModal
          email={customerData.email}
          onVerify={handleOtpVerify}
          onResend={handleOtpResend}
          onBack={() => { setShowOtpModal(false); setOtpError(''); }}
          isLoading={otpLoading}
          error={otpError}
          colors={colors}
        />
      )}

      {/* Mobile Responsive Styles */}
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 768px) {
          .onboarding-container {
            padding: 1rem !important;
          }
          .onboarding-card {
            padding: 2rem !important;
          }
          .onboarding-card h2 {
            font-size: 1.75rem !important;
          }
          .onboarding-card input,
          .onboarding-card button {
            font-size: 0.875rem !important;
          }
          .grid-2-col,
          .grid-city-state {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 480px) {
          .onboarding-container {
            padding: 0.5rem !important;
          }
          .onboarding-card {
            padding: 1.5rem !important;
          }
          .onboarding-card h2 {
            font-size: 1.5rem !important;
          }
          .onboarding-card input,
          .onboarding-card button {
            font-size: 0.875rem !important;
          }
        }
      `}</style>
    </div>
  );
}

