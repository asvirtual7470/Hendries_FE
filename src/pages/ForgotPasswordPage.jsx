import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Mail, ArrowLeft, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';
import { colors } from '../constants';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await axios.post('/forgot/password', { email });
      setSent(true);
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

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
            Reset Your{' '}
            <span style={{ color: colors.sunglow }}>Password</span>{' '}
            <span style={{ whiteSpace: 'nowrap' }}>in Seconds</span>
          </h1>
          <p style={{ fontSize: '1.125rem', color: colors.gray[300], lineHeight: 1.6, marginBottom: '3rem' }}>
            Enter your registered email address and we'll send you a secure link to create a new password. The link expires in 30 minutes.
          </p>

          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {[
              {
                icon: Mail,
                title: 'Check Your Inbox',
                description: 'A reset link will be delivered to your registered email address within seconds.',
              },
              {
                icon: Shield,
                title: 'Secure & Single-Use',
                description: 'Each reset link is encrypted and automatically expires for your protection.',
              },
              {
                icon: Clock,
                title: 'Link Expires in 30 Min',
                description: 'Request a new link any time if the previous one expires before you use it.',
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

          {sent ? (
            /* ── Success state ── */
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
                Check Your Email
              </h2>
              <p style={{ color: colors.gray[600], lineHeight: 1.7, marginBottom: '0.5rem' }}>
                We sent a reset link to
              </p>
              <p style={{ fontWeight: 700, color: colors.oxfordBlue, marginBottom: '2rem', wordBreak: 'break-all' }}>
                {email}
              </p>
              <p style={{ fontSize: '0.875rem', color: colors.gray[500], marginBottom: '2rem', lineHeight: 1.6 }}>
                Didn't receive it? Check your spam folder or request a new link below.
              </p>
              <button
                onClick={() => { setSent(false); }}
                style={{
                  width: '100%', padding: '0.875rem 2rem',
                  background: colors.gray[100], color: colors.gray[700],
                  fontWeight: 700, fontSize: '0.875rem',
                  borderRadius: '0.75rem', border: `2px solid ${colors.gray[200]}`,
                  cursor: 'pointer', marginBottom: '1rem', transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = colors.gray[200]; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = colors.gray[100]; }}
              >
                Resend Email
              </button>
              <button
                onClick={() => navigate('/login')}
                className="hover-scale"
                style={{
                  width: '100%', padding: '1rem 2rem',
                  background: colors.sunglow, color: colors.oxfordBlue,
                  fontWeight: 700, fontSize: '1.125rem',
                  borderRadius: '0.75rem', border: 'none',
                  cursor: 'pointer', boxShadow: '0 4px 12px rgba(252,202,65,0.4)',
                }}
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            /* ── Email form ── */
            <>
              <h2 style={{ fontSize: '1.875rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '0.5rem' }}>
                Forgot Password?
              </h2>
              <p style={{ color: colors.gray[600], marginBottom: '2rem', lineHeight: 1.6 }}>
                No worries — enter your email and we'll send you a link to reset your password.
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

                <div>
                  <label style={{
                    display: 'block', fontSize: '0.875rem', fontWeight: 600,
                    color: colors.oxfordBlue, marginBottom: '0.5rem',
                  }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    placeholder="you@company.com"
                    required
                    disabled={isLoading}
                    style={{
                      width: '100%', padding: '0.75rem', fontSize: '1rem',
                      border: `2px solid ${error ? colors.orangeDark : colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      backgroundColor: isLoading ? colors.gray[50] : colors.white,
                      outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
                    }}
                    onFocus={(e) => { if (!error) e.target.style.borderColor = colors.polynesianBlue; }}
                    onBlur={(e) => { if (!error) e.target.style.borderColor = colors.gray[300]; }}
                  />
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
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>

              <div style={{
                marginTop: '2rem', padding: '1rem',
                background: colors.gray[50], borderRadius: '0.75rem', textAlign: 'center',
              }}>
                <p style={{ fontSize: '0.875rem', color: colors.gray[600], marginBottom: '0.75rem' }}>
                  Remember your password?
                </p>
                <button
                  onClick={() => navigate('/login')}
                  style={{
                    background: 'transparent', color: colors.polynesianBlue,
                    fontWeight: 700, fontSize: '0.875rem',
                    border: 'none', cursor: 'pointer', textDecoration: 'underline',
                  }}
                >
                  Sign in instead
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
