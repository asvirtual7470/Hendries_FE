import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, Eye, EyeOff, ArrowLeft, CheckCircle, Lock } from 'lucide-react';
import axios from 'axios';
import { colors } from '../constants';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const passwordsMatch = formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword;
  const passwordMismatch = formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!token) {
      setError('Invalid or missing reset token. Please request a new reset link.');
      return;
    }
    setIsLoading(true);
    try {
      await axios.post('/reset/password', { token, password: formData.password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Reset failed. Your link may have expired — please request a new one.');
    } finally {
      setIsLoading(false);
    }
  };

  const sharedInputStyle = (hasError) => ({
    width: '100%',
    padding: '0.75rem 2.6rem 0.75rem 0.75rem',
    fontSize: '1rem',
    border: `2px solid ${hasError ? colors.orangeDark : colors.gray[300]}`,
    borderRadius: '0.5rem',
    backgroundColor: isLoading ? colors.gray[50] : colors.white,
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'row',
        background: `linear-gradient(135deg, ${colors.oxfordBlue} 0%, ${colors.polynesianBlue} 50%, ${colors.prussianBlue} 100%)`,
        position: 'relative',
        overflow: 'hidden',
      }}
      className="login-container"
    >
      {/* Animated background blobs */}
      <div style={{
        position: 'absolute', top: '20%', left: '10%',
        width: '300px', height: '300px', background: colors.sunglow,
        borderRadius: '50%', filter: 'blur(80px)', opacity: 0.1,
        animation: 'float 6s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', right: '10%',
        width: '400px', height: '400px', background: colors.mintGreen,
        borderRadius: '50%', filter: 'blur(80px)', opacity: 0.1,
        animation: 'float 8s ease-in-out infinite',
      }} />

      {/* Left — branding */}
      <div className="login-left" style={{
        flex: 1, padding: '3rem',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        color: colors.white, position: 'relative', zIndex: 1, overflow: 'hidden',
      }}>
        <video autoPlay loop muted playsInline style={{
          position: 'absolute', top: 0, left: 0,
          width: '100%', height: '100%', objectFit: 'cover',
          opacity: 0.08, zIndex: -1,
        }}>
          <source src="/ice.mp4" type="video/mp4" />
        </video>

        <div style={{ maxWidth: '500px' }}>
          <img
            src="/hendries-logo.png"
            alt="Hendrie's"
            onClick={() => navigate('/')}
            style={{ height: '60px', cursor: 'pointer', marginBottom: '2rem' }}
          />

          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1.2, marginBottom: '1rem' }}>
            Create a{' '}
            <span style={{ color: colors.sunglow }}>New Password</span>{' '}
            <span style={{ whiteSpace: 'nowrap' }}>for Your Account</span>
          </h1>
          <p style={{ fontSize: '1.125rem', color: colors.gray[300], lineHeight: 1.6, marginBottom: '3rem' }}>
            Choose a strong password you haven't used before. Your account security is our top priority.
          </p>

          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {[
              {
                icon: Lock,
                title: 'At Least 8 Characters',
                description: 'Mix uppercase, lowercase, numbers and symbols for the strongest protection.',
              },
              {
                icon: Shield,
                title: 'One-Time Link',
                description: 'This reset link is single-use. Once your password is changed it expires immediately.',
              },
              {
                icon: CheckCircle,
                title: 'Instant Access',
                description: 'You\'ll be automatically signed in after your new password is confirmed.',
              },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '0.5rem',
                  background: 'rgba(252, 202, 65, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <item.icon size={24} color={colors.sunglow} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: colors.gray[400], lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="login-right" style={{
        width: '550px', background: colors.white, padding: '3rem',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        boxShadow: '-10px 0 50px rgba(0,0,0,0.3)', position: 'relative', zIndex: 1,
      }}>
        <div style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>

          <button
            onClick={() => navigate('/login')}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: colors.gray[500], fontSize: '0.875rem', fontWeight: 600,
              marginBottom: '2rem', padding: 0, transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = colors.polynesianBlue; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = colors.gray[500]; }}
          >
            <ArrowLeft size={16} />
            Back to Sign In
          </button>

          {/* Invalid token */}
          {!token && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: colors.orangeDark + '15', border: `2px solid ${colors.orangeDark}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1.5rem',
              }}>
                <Shield size={40} color={colors.orangeDark} />
              </div>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '0.75rem' }}>
                Invalid Reset Link
              </h2>
              <p style={{ color: colors.gray[600], lineHeight: 1.7, marginBottom: '2rem' }}>
                This reset link is missing or invalid. Please request a new one from the Forgot Password page.
              </p>
              <button
                onClick={() => navigate('/forgot-password')}
                className="hover-scale"
                style={{
                  width: '100%', padding: '1rem 2rem',
                  background: colors.sunglow, color: colors.oxfordBlue,
                  fontWeight: 700, fontSize: '1.125rem',
                  borderRadius: '0.75rem', border: 'none',
                  cursor: 'pointer', boxShadow: '0 4px 12px rgba(252,202,65,0.4)',
                }}
              >
                Request New Link
              </button>
            </div>
          )}

          {/* Success state */}
          {token && success && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: 'rgba(34,197,94,0.1)', border: '2px solid rgba(34,197,94,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1.5rem',
              }}>
                <CheckCircle size={40} color="#22C55E" />
              </div>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '0.75rem' }}>
                Password Reset!
              </h2>
              <p style={{ color: colors.gray[600], lineHeight: 1.7, marginBottom: '2rem' }}>
                Your password has been updated successfully. Redirecting you to sign in…
              </p>
              <div style={{
                height: '4px', background: colors.gray[100], borderRadius: 999, overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%', background: colors.sunglow, borderRadius: 999,
                  animation: 'shrink 3s linear forwards',
                }} />
              </div>
              <style>{`@keyframes shrink { from { width: 100% } to { width: 0% } }`}</style>
            </div>
          )}

          {/* Reset form */}
          {token && !success && (
            <>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '0.5rem' }}>
                Reset Password
              </h2>
              <p style={{ color: colors.gray[600], marginBottom: '2rem', lineHeight: 1.6 }}>
                Choose a new password for your Hendrie's account.
              </p>

              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
                {error && (
                  <div style={{
                    padding: '1rem',
                    background: colors.orangeDark + '15',
                    border: `2px solid ${colors.orangeDark}`,
                    borderRadius: '0.5rem',
                    color: colors.orangeDark,
                    fontSize: '0.875rem', fontWeight: 600,
                  }}>
                    {error}
                  </div>
                )}

                {/* New password */}
                <div>
                  <label style={{
                    display: 'block', fontSize: '0.875rem', fontWeight: 600,
                    color: colors.oxfordBlue, marginBottom: '0.5rem',
                  }}>
                    New Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => { setFormData((p) => ({ ...p, password: e.target.value })); setError(''); }}
                      placeholder="Min. 8 characters"
                      required
                      disabled={isLoading}
                      style={sharedInputStyle(!!error && !formData.confirmPassword)}
                      onFocus={(e) => { if (!error) e.target.style.borderColor = colors.polynesianBlue; }}
                      onBlur={(e) => { if (!error) e.target.style.borderColor = colors.gray[300]; }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      disabled={isLoading}
                      style={{
                        position: 'absolute', right: '0.75rem', top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none', background: 'transparent',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        color: colors.gray[500], display: 'flex',
                        alignItems: 'center', justifyContent: 'center', padding: 0,
                      }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {formData.password.length > 0 && formData.password.length < 8 && (
                    <p style={{ fontSize: '0.75rem', color: colors.orangeDark, marginTop: '0.375rem', fontWeight: 600 }}>
                      At least 8 characters required
                    </p>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label style={{
                    display: 'block', fontSize: '0.875rem', fontWeight: 600,
                    color: colors.oxfordBlue, marginBottom: '0.5rem',
                  }}>
                    Confirm Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => { setFormData((p) => ({ ...p, confirmPassword: e.target.value })); setError(''); }}
                      placeholder="Re-enter your new password"
                      required
                      disabled={isLoading}
                      style={{
                        ...sharedInputStyle(passwordMismatch),
                        borderColor: passwordMismatch
                          ? colors.orangeDark
                          : passwordsMatch
                            ? '#22C55E'
                            : colors.gray[300],
                      }}
                      onFocus={(e) => {
                        if (!passwordMismatch && !passwordsMatch)
                          e.target.style.borderColor = colors.polynesianBlue;
                      }}
                      onBlur={(e) => {
                        if (!passwordMismatch && !passwordsMatch)
                          e.target.style.borderColor = colors.gray[300];
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      disabled={isLoading}
                      style={{
                        position: 'absolute', right: '0.75rem', top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none', background: 'transparent',
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        color: colors.gray[500], display: 'flex',
                        alignItems: 'center', justifyContent: 'center', padding: 0,
                      }}
                      aria-label={showConfirm ? 'Hide password' : 'Show password'}
                    >
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {passwordMismatch && (
                    <p style={{ fontSize: '0.75rem', color: colors.orangeDark, marginTop: '0.375rem', fontWeight: 600 }}>
                      Passwords do not match
                    </p>
                  )}
                  {passwordsMatch && (
                    <p style={{ fontSize: '0.75rem', color: '#22C55E', marginTop: '0.375rem', fontWeight: 600 }}>
                      Passwords match ✓
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="hover-scale"
                  style={{
                    width: '100%', padding: '1rem 2rem',
                    background: isLoading ? colors.gray[300] : colors.sunglow,
                    color: isLoading ? colors.gray[600] : colors.oxfordBlue,
                    fontWeight: 700, fontSize: '1.125rem',
                    borderRadius: '0.75rem', border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    boxShadow: isLoading ? 'none' : '0 4px 12px rgba(252,202,65,0.4)',
                    transition: 'all 0.2s',
                  }}
                >
                  {isLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>

              <div style={{
                marginTop: '2rem', padding: '1rem',
                background: colors.gray[50], borderRadius: '0.75rem', textAlign: 'center',
              }}>
                <p style={{ fontSize: '0.875rem', color: colors.gray[600], marginBottom: '0.75rem' }}>
                  Link expired or not working?
                </p>
                <button
                  onClick={() => navigate('/forgot-password')}
                  style={{
                    background: 'transparent', color: colors.polynesianBlue,
                    fontWeight: 700, fontSize: '0.875rem',
                    border: 'none', cursor: 'pointer', textDecoration: 'underline',
                  }}
                >
                  Request a new link
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .login-container { flex-direction: column !important; }
          .login-left { padding: 2rem !important; min-height: 50vh; }
          .login-right { width: 100% !important; padding: 2rem !important; }
        }
        @media (max-width: 768px) {
          .login-left { padding: 1.5rem !important; min-height: 40vh; }
          .login-right { padding: 1.5rem !important; }
          .login-left h1 { font-size: 1.75rem !important; }
        }
        @media (max-width: 480px) {
          .login-left { padding: 1rem !important; min-height: 35vh; }
          .login-right { padding: 1rem !important; }
          .login-left h1 { font-size: 1.5rem !important; }
        }
      `}</style>
    </div>
  );
}
