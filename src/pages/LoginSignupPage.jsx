import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Package, ArrowRight, Clock, Shield, MapPin, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { colors } from '../constants';

export default function LoginSignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const REMEMBER_LOGIN_KEY = 'rememberedLoginCredentials';
  const LAST_ACTIVE_ROLE_KEY = 'lastActiveRole';

  // Default to login since most users are returning
  const initialMode = window.location.hash === '#signup' ? 'signup' : 'login';
  const normalizeRole = (role) =>
    role === 'supplier' || role === 'customer' ? role : null;

  const getInitialUserType = () => {
    const roleFromState = normalizeRole(location?.state?.preferredRole);
    if (roleFromState) return roleFromState;

    const roleFromLastActive = normalizeRole(localStorage.getItem(LAST_ACTIVE_ROLE_KEY));
    if (roleFromLastActive) return roleFromLastActive;

    const roleFromLastRegistered = normalizeRole(localStorage.getItem('lastRegisteredRole'));
    if (roleFromLastRegistered) return roleFromLastRegistered;

    const roleFromUserType = normalizeRole(localStorage.getItem('userType'));
    if (roleFromUserType) return roleFromUserType;

    return 'customer';
  };

  const [mode, setMode] = useState(initialMode);
  const [userType, setUserType] = useState(getInitialUserType); // 'customer' or 'supplier'
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const rememberedRaw = localStorage.getItem(REMEMBER_LOGIN_KEY);
    if (!rememberedRaw) return;

    try {
      const remembered = JSON.parse(rememberedRaw);
      const rememberedRole = normalizeRole(remembered?.userType);
      const shouldUseRememberedCredentials = !rememberedRole || rememberedRole === userType;

      if (shouldUseRememberedCredentials && (remembered?.email || remembered?.password)) {
        setLoginData({
          email: remembered?.email || '',
          password: remembered?.password || '',
        });
        setRememberMe(true);
      } else if (!shouldUseRememberedCredentials) {
        setLoginData({ email: '', password: '' });
        setRememberMe(false);
      }
    } catch (error) {
      localStorage.removeItem(REMEMBER_LOGIN_KEY);
    }
  }, [userType]);

  useEffect(() => {
    const roleFromState = normalizeRole(location?.state?.preferredRole);
    if (roleFromState) {
      setUserType(roleFromState);
    }
  }, [location?.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      // Authenticate user with email and password
      await login(loginData.email, loginData.password, userType);

      if (rememberMe) {
        localStorage.setItem(
          REMEMBER_LOGIN_KEY,
          JSON.stringify({
            email: loginData.email,
            password: loginData.password,
            userType,
          })
        );
      } else {
        localStorage.removeItem(REMEMBER_LOGIN_KEY);
      }

      localStorage.setItem(LAST_ACTIVE_ROLE_KEY, userType);

      // Route based on userType
      if (userType === 'supplier') {
        navigate('/supplier/dashboard');
      } else {
        navigate('/customers');
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoginError(error.message);
      setIsLoggingIn(false);
    }
  };

  const handleSignup = () => {
    if (userType === 'customer') {
      navigate('/get-started');
    } else if (userType === 'supplier') {
      navigate('/supplier/signup');
    }
  };

  const handleAdminAccess = () => {
    navigate('/admin');
  };

  const handleLogoClick = () => {
    navigate('/');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'row',
      background: `linear-gradient(135deg, ${colors.oxfordBlue} 0%, ${colors.polynesianBlue} 50%, ${colors.prussianBlue} 100%)`,
      position: 'relative',
      overflow: 'hidden'
    }} className="login-container">
      {/* Animated Background Elements */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '10%',
        width: '300px',
        height: '300px',
        background: colors.sunglow,
        borderRadius: '50%',
        filter: 'blur(80px)',
        opacity: 0.1,
        animation: 'float 6s ease-in-out infinite'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '10%',
        width: '400px',
        height: '400px',
        background: colors.mintGreen,
        borderRadius: '50%',
        filter: 'blur(80px)',
        opacity: 0.1,
        animation: 'float 8s ease-in-out infinite'
      }} />

      {/* Left Side - Branding & Features */}
      <div className="login-left" style={{
        flex: 1,
        padding: '3rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        color: colors.white,
        position: 'relative',
        zIndex: 1,
        overflow: 'hidden'
      }}>
        {/* Video Background */}
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.08,
            zIndex: -1
          }}
        >
          <source src="/ice.mp4" type="video/mp4" />
        </video>

        <div style={{ maxWidth: '500px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <img
              src="/hendries-logo.png"
              alt="Hendrie's"
              onClick={handleLogoClick}
              style={{ height: '60px', cursor: 'pointer' }}
            />
            <button
              onClick={handleAdminAccess}
              style={{
                background: 'transparent',
                border: 'none',
                color: colors.gray[300],
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'none',
                padding: '0.5rem',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = colors.sunglow;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = colors.gray[300];
              }}
            >
              <Shield size={14} />
              Admin
            </button>
          </div>

          {userType === 'customer' ? (
            <>
              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: 900,
                lineHeight: 1.2,
                marginBottom: '1rem'
              }}>
                Search & Book <span style={{ color: colors.sunglow }}>Cold Storage</span>{' '}
                <span style={{ whiteSpace: 'nowrap' }}>in Minutes,</span>{' '}
                <span style={{ whiteSpace: 'nowrap' }}>Not Days</span>
              </h1>

              <p style={{
                fontSize: '1.125rem',
                color: colors.gray[300],
                lineHeight: 1.6,
                marginBottom: '3rem'
              }}>
                Lightning-fast booking connecting you with local cold storage facilities. Emergency access when you need it most. Automated reservations and payments transform fulfillment from days to hours.
              </p>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {[
                  {
                    icon: Clock,
                    title: 'Instant Availability',
                    description: 'Real-time capacity from facilities with 1-15% available for short-term contracts'
                  },
                  {
                    icon: MapPin,
                    title: 'Location-Based Matching',
                    description: 'Find facilities near all your shipping locations nationwide'
                  },
                  {
                    icon: Shield,
                    title: 'Verified & Compliant',
                    description: 'Includes FDA, USDA certified facilities. Trusted since 1885.'
                  }
                ].map((feature, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'flex-start'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '0.5rem',
                      background: 'rgba(252, 202, 65, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <feature.icon size={24} color={colors.sunglow} />
                    </div>
                    <div>
                      <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: 700,
                        marginBottom: '0.25rem'
                      }}>
                        {feature.title}
                      </h3>
                      <p style={{
                        fontSize: '0.875rem',
                        color: colors.gray[400],
                        lineHeight: 1.5
                      }}>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: 900,
                lineHeight: 1.2,
                marginBottom: '1rem'
              }}>
                Maximize Your <span style={{ color: colors.iceCyan }}>Facility Revenue</span>{' '}
                <span style={{ whiteSpace: 'nowrap' }}>with Direct</span>{' '}
                <span style={{ whiteSpace: 'nowrap' }}>Customer Access</span>
              </h1>

              <p style={{
                fontSize: '1.125rem',
                color: colors.gray[300],
                lineHeight: 1.6,
                marginBottom: '3rem'
              }}>
                Join the Hendries network and connect your cold storage facilities with customers nationwide. Fill empty capacity, increase revenue, and manage bookings all in one platform.
              </p>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {[
                  {
                    icon: Package,
                    title: 'Fill Empty Capacity',
                    description: 'Get matched with customers actively searching for storage space in your area'
                  },
                  {
                    icon: Shield,
                    title: 'Manage Your Facilities',
                    description: 'Dashboard to track bookings, capacity, and revenue across all your locations'
                  },
                  {
                    icon: Clock,
                    title: 'Instant Notifications',
                    description: 'Receive and respond to quote requests immediately as they come in'
                  }
                ].map((feature, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'flex-start'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '0.5rem',
                      background: 'rgba(79, 195, 247, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <feature.icon size={24} color={colors.iceCyan} />
                    </div>
                    <div>
                      <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: 700,
                        marginBottom: '0.25rem'
                      }}>
                        {feature.title}
                      </h3>
                      <p style={{
                        fontSize: '0.875rem',
                        color: colors.gray[400],
                        lineHeight: 1.5
                      }}>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Side - Login/Signup Form */}
      <div className="login-right" style={{
        width: '550px',
        background: colors.white,
        padding: '3rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxShadow: '-10px 0 50px rgba(0, 0, 0, 0.3)',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
          {/* Account Type Selection */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            marginBottom: '2rem'
          }}>
            <button
              onClick={() => setUserType('customer')}
              style={{
                padding: '1.25rem',
                background: userType === 'customer'
                  ? colors.sunglow
                  : colors.white,
                color: userType === 'customer' ? colors.oxfordBlue : colors.gray[600],
                fontWeight: 800,
                fontSize: '1.125rem',
                border: userType === 'customer' ? 'none' : `2px solid ${colors.gray[300]}`,
                borderRadius: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: userType === 'customer'
                  ? '0 4px 12px rgba(252, 202, 65, 0.4)'
                  : '0 2px 4px rgba(0,0,0,0.05)'
              }}
              onMouseEnter={(e) => {
                if (userType !== 'customer') {
                  e.currentTarget.style.borderColor = colors.sunglow;
                  e.currentTarget.style.color = colors.sunglow;
                }
              }}
              onMouseLeave={(e) => {
                if (userType !== 'customer') {
                  e.currentTarget.style.borderColor = colors.gray[300];
                  e.currentTarget.style.color = colors.gray[600];
                }
              }}
            >
              Customer
            </button>
            <button
              onClick={() => setUserType('supplier')}
              style={{
                padding: '1.25rem',
                background: userType === 'supplier'
                  ? `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`
                  : colors.white,
                color: userType === 'supplier' ? colors.white : colors.gray[600],
                fontWeight: 800,
                fontSize: '1.125rem',
                border: userType === 'supplier' ? 'none' : `2px solid ${colors.gray[300]}`,
                borderRadius: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: userType === 'supplier'
                  ? '0 4px 12px rgba(17, 71, 134, 0.3)'
                  : '0 2px 4px rgba(0,0,0,0.05)'
              }}
              onMouseEnter={(e) => {
                if (userType !== 'supplier') {
                  e.currentTarget.style.borderColor = colors.polynesianBlue;
                  e.currentTarget.style.color = colors.polynesianBlue;
                }
              }}
              onMouseLeave={(e) => {
                if (userType !== 'supplier') {
                  e.currentTarget.style.borderColor = colors.gray[300];
                  e.currentTarget.style.color = colors.gray[600];
                }
              }}
            >
              Supplier
            </button>
          </div>

          {/* Customer Door */}
          {userType === 'customer' && (
            <div>
              {mode === 'login' ? (
                // Customer Sign In
                <div>
                  <h2 style={{
                    fontSize: '1.875rem',
                    fontWeight: 900,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Welcome Back
                  </h2>
                  <p style={{
                    color: colors.gray[600],
                    marginBottom: '2rem',
                    lineHeight: 1.6
                  }}>
                    Sign in to view your reservations and find new storage facilities.
                  </p>

                  <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1.5rem' }}>
                    {loginError && (
                      <div style={{
                        padding: '1rem',
                        background: colors.orangeDark + '15',
                        border: `2px solid ${colors.orangeDark}`,
                        borderRadius: '0.5rem',
                        color: colors.orangeDark,
                        fontSize: '0.875rem',
                        fontWeight: 600
                      }}>
                        {loginError}
                      </div>
                    )}

                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: colors.oxfordBlue,
                        marginBottom: '0.5rem'
                      }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={loginData.email}
                        onChange={(e) => {
                          setLoginData({ ...loginData, email: e.target.value });
                          setLoginError('');
                        }}
                        placeholder="you@company.com"
                        required
                        disabled={isLoggingIn}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          fontSize: '1rem',
                          border: `2px solid ${loginError ? colors.orangeDark : colors.gray[300]}`,
                          borderRadius: '0.5rem',
                          backgroundColor: isLoggingIn ? colors.gray[50] : colors.white
                        }}
                      />
                    </div>

                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: colors.oxfordBlue,
                        marginBottom: '0.5rem'
                      }}>
                        Password
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={loginData.password}
                          onChange={(e) => {
                            setLoginData({ ...loginData, password: e.target.value });
                            setLoginError('');
                          }}
                          placeholder="Enter your password"
                          required
                          disabled={isLoggingIn}
                          style={{
                            width: '100%',
                            padding: '0.75rem 2.6rem 0.75rem 0.75rem',
                            fontSize: '1rem',
                            border: `2px solid ${loginError ? colors.orangeDark : colors.gray[300]}`,
                            borderRadius: '0.5rem',
                            backgroundColor: isLoggingIn ? colors.gray[50] : colors.white
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          disabled={isLoggingIn}
                          style={{
                            position: 'absolute',
                            right: '0.75rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            border: 'none',
                            background: 'transparent',
                            cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                            color: colors.gray[600],
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 0,
                          }}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.875rem',
                      color: colors.gray[700],
                      cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                      userSelect: 'none'
                    }}>
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        disabled={isLoggingIn}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRememberMe(checked);
                          if (!checked) {
                            localStorage.removeItem(REMEMBER_LOGIN_KEY);
                          }
                        }}
                        style={{ cursor: isLoggingIn ? 'not-allowed' : 'pointer' }}
                      />
                      Remember me
                    </label>

                    <button
                      type="submit"
                      disabled={isLoggingIn}
                      className="hover-scale"
                      style={{
                        width: '100%',
                        padding: '1rem 2rem',
                        background: isLoggingIn ? colors.gray[300] : colors.sunglow,
                        color: isLoggingIn ? colors.gray[600] : colors.oxfordBlue,
                        fontWeight: 700,
                        fontSize: '1.125rem',
                        borderRadius: '0.75rem',
                        border: 'none',
                        cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                        boxShadow: isLoggingIn ? 'none' : '0 4px 12px rgba(252, 202, 65, 0.4)'
                      }}
                    >
                      {isLoggingIn ? 'Signing In...' : 'Sign In'}
                    </button>

                    <div style={{
                      textAlign: 'center',
                      fontSize: '0.875rem',
                      color: colors.gray[600]
                    }}>
                      <Link to="/forgot-password" style={{
                        color: colors.polynesianBlue,
                        textDecoration: 'none',
                        fontWeight: 600
                      }}>
                        Forgot password?
                      </Link>
                    </div>
                  </form>

                  <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: colors.gray[50],
                    borderRadius: '0.75rem',
                    textAlign: 'center'
                  }}>
                    <p style={{
                      fontSize: '0.875rem',
                      color: colors.gray[600],
                      marginBottom: '0.75rem'
                    }}>
                      Don't have an account?
                    </p>
                    <button
                      onClick={() => setMode('signup')}
                      style={{
                        background: 'transparent',
                        color: colors.polynesianBlue,
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        border: 'none',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Create a new account
                    </button>
                  </div>
                </div>
              ) : (
                // Customer Sign Up
                <div>
                  <h2 style={{
                    fontSize: '1.875rem',
                    fontWeight: 900,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Reserve Storage Now
                  </h2>
                  <p style={{
                    color: colors.gray[600],
                    marginBottom: '2rem',
                    lineHeight: 1.6
                  }}>
                    Get started by telling us about your storage needs. We'll match you with nearby facilities in minutes.
                  </p>

                  <div style={{
                    background: colors.aliceBlue,
                    padding: '1.5rem',
                    borderRadius: '0.75rem',
                    marginBottom: '2rem',
                    border: `2px solid ${colors.polynesianBlue}`
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '1rem'
                    }}>
                      <Package size={24} color={colors.polynesianBlue} />
                      <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: 700,
                        color: colors.oxfordBlue
                      }}>
                        What We'll Ask You:
                      </h3>
                    </div>
                    <ul style={{
                      margin: 0,
                      paddingLeft: '1.5rem',
                      color: colors.gray[700],
                      lineHeight: 1.8
                    }}>
                      <li>Your company information</li>
                      <li>What products you need to store</li>
                      <li>Temperature requirements</li>
                      <li>Storage capacity & duration needed</li>
                      <li>Your shipping locations</li>
                    </ul>
                    <p style={{
                      marginTop: '1rem',
                      fontSize: '0.875rem',
                      color: colors.gray[600],
                      fontStyle: 'italic'
                    }}>
                      Takes less than 5 minutes to complete
                    </p>
                  </div>

                  <button
                    onClick={handleSignup}
                    className="hover-scale hover-glow"
                    style={{
                      width: '100%',
                      padding: '1rem 2rem',
                      background: colors.sunglow,
                      color: colors.oxfordBlue,
                      fontWeight: 700,
                      fontSize: '1.125rem',
                      borderRadius: '0.75rem',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.75rem',
                      boxShadow: '0 4px 12px rgba(252, 202, 65, 0.4)'
                    }}
                  >
                    Get Started
                    <ArrowRight size={20} />
                  </button>

                  <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: colors.gray[50],
                    borderRadius: '0.75rem',
                    textAlign: 'center'
                  }}>
                    <p style={{
                      fontSize: '0.875rem',
                      color: colors.gray[600],
                      marginBottom: '0.75rem'
                    }}>
                      Already have an account?
                    </p>
                    <button
                      onClick={() => setMode('login')}
                      style={{
                        background: 'transparent',
                        color: colors.polynesianBlue,
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        border: 'none',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Sign in instead
                    </button>
                  </div>

                  <p style={{
                    marginTop: '1.5rem',
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    color: colors.gray[600]
                  }}>
                    Trusted by businesses since 1885
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Supplier Door */}
          {userType === 'supplier' && (
            <div>
              {mode === 'login' ? (
                // Supplier Sign In
                <div>
                  <h2 style={{
                    fontSize: '1.875rem',
                    fontWeight: 900,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Welcome Back
                  </h2>
                  <p style={{
                    color: colors.gray[600],
                    marginBottom: '2rem',
                    lineHeight: 1.6
                  }}>
                    Sign in to manage your facilities and respond to quote requests.
                  </p>

                  <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1.5rem' }}>
                    {loginError && (
                      <div style={{
                        padding: '1rem',
                        background: colors.orangeDark + '15',
                        border: `2px solid ${colors.orangeDark}`,
                        borderRadius: '0.5rem',
                        color: colors.orangeDark,
                        fontSize: '0.875rem',
                        fontWeight: 600
                      }}>
                        {loginError}
                      </div>
                    )}

                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: colors.oxfordBlue,
                        marginBottom: '0.5rem'
                      }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={loginData.email}
                        onChange={(e) => {
                          setLoginData({ ...loginData, email: e.target.value });
                          setLoginError('');
                        }}
                        placeholder="you@company.com"
                        required
                        disabled={isLoggingIn}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          fontSize: '1rem',
                          border: `2px solid ${loginError ? colors.orangeDark : colors.gray[300]}`,
                          borderRadius: '0.5rem',
                          backgroundColor: isLoggingIn ? colors.gray[50] : colors.white
                        }}
                      />
                    </div>

                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: colors.oxfordBlue,
                        marginBottom: '0.5rem'
                      }}>
                        Password
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={loginData.password}
                          onChange={(e) => {
                            setLoginData({ ...loginData, password: e.target.value });
                            setLoginError('');
                          }}
                          placeholder="Enter your password"
                          required
                          disabled={isLoggingIn}
                          style={{
                            width: '100%',
                            padding: '0.75rem 2.6rem 0.75rem 0.75rem',
                            fontSize: '1rem',
                            border: `2px solid ${loginError ? colors.orangeDark : colors.gray[300]}`,
                            borderRadius: '0.5rem',
                            backgroundColor: isLoggingIn ? colors.gray[50] : colors.white
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          disabled={isLoggingIn}
                          style={{
                            position: 'absolute',
                            right: '0.75rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            border: 'none',
                            background: 'transparent',
                            cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                            color: colors.gray[600],
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 0,
                          }}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.875rem',
                      color: colors.gray[700],
                      cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                      userSelect: 'none'
                    }}>
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        disabled={isLoggingIn}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRememberMe(checked);
                          if (!checked) {
                            localStorage.removeItem(REMEMBER_LOGIN_KEY);
                          }
                        }}
                        style={{ cursor: isLoggingIn ? 'not-allowed' : 'pointer' }}
                      />
                      Remember me
                    </label>

                    <button
                      type="submit"
                      disabled={isLoggingIn}
                      className="hover-scale"
                      style={{
                        width: '100%',
                        padding: '1rem 2rem',
                        background: isLoggingIn ? colors.gray[300] : `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`,
                        color: isLoggingIn ? colors.gray[600] : colors.white,
                        fontWeight: 700,
                        fontSize: '1.125rem',
                        borderRadius: '0.75rem',
                        border: 'none',
                        cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                        boxShadow: isLoggingIn ? 'none' : '0 4px 12px rgba(17, 71, 134, 0.4)'
                      }}
                    >
                      {isLoggingIn ? 'Signing In...' : 'Sign In'}
                    </button>

                    <div style={{
                      textAlign: 'center',
                      fontSize: '0.875rem',
                      color: colors.gray[600]
                    }}>
                      <Link to="/forgot-password" style={{
                        color: colors.polynesianBlue,
                        textDecoration: 'none',
                        fontWeight: 600
                      }}>
                        Forgot password?
                      </Link>
                    </div>
                  </form>

                  <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: colors.gray[50],
                    borderRadius: '0.75rem',
                    textAlign: 'center'
                  }}>
                    <p style={{
                      fontSize: '0.875rem',
                      color: colors.gray[600],
                      marginBottom: '0.75rem'
                    }}>
                      Don't have an account?
                    </p>
                    <button
                      onClick={() => setMode('signup')}
                      style={{
                        background: 'transparent',
                        color: colors.polynesianBlue,
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        border: 'none',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Create a new account
                    </button>
                  </div>
                </div>
              ) : (
                // Supplier Sign Up
                <div>
              <h2 style={{
                fontSize: '1.875rem',
                fontWeight: 900,
                color: colors.oxfordBlue,
                marginBottom: '0.5rem'
              }}>
                Join as a Supplier
              </h2>
              <p style={{
                color: colors.gray[600],
                marginBottom: '2rem',
                lineHeight: 1.6
              }}>
                List your cold storage facilities and connect with customers looking for storage space.
              </p>

              <div style={{
                background: colors.aliceBlue,
                padding: '1.5rem',
                borderRadius: '0.75rem',
                marginBottom: '2rem',
                border: `2px solid ${colors.polynesianBlue}`
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1rem'
                }}>
                  <Package size={24} color={colors.polynesianBlue} />
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 700,
                    color: colors.oxfordBlue
                  }}>
                    What We'll Ask You:
                  </h3>
                </div>
                <ul style={{
                  margin: 0,
                  paddingLeft: '1.5rem',
                  color: colors.gray[700],
                  lineHeight: 1.8
                }}>
                  <li>Company and contact information</li>
                  <li>Facility location and capacity</li>
                  <li>Temperature zones available</li>
                  <li>Services and certifications</li>
                  <li>Pricing and minimum orders</li>
                </ul>
                <p style={{
                  marginTop: '1rem',
                  fontSize: '0.875rem',
                  color: colors.gray[600],
                  fontStyle: 'italic'
                }}>
                  Takes about 10 minutes to complete
                </p>
              </div>

              <button
                onClick={handleSignup}
                className="hover-scale hover-glow"
                style={{
                  width: '100%',
                  padding: '1rem 2rem',
                  background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.iceCyan} 100%)`,
                  color: colors.white,
                  fontWeight: 700,
                  fontSize: '1.125rem',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  boxShadow: '0 4px 12px rgba(17, 71, 134, 0.4)'
                }}
              >
                Register as Supplier
                <ArrowRight size={20} />
              </button>

              <div style={{
                marginTop: '2rem',
                padding: '1rem',
                background: colors.gray[50],
                borderRadius: '0.75rem',
                textAlign: 'center'
              }}>
                <p style={{
                  fontSize: '0.875rem',
                  color: colors.gray[600],
                  marginBottom: '0.75rem'
                }}>
                  Already have an account?
                </p>
                <button
                  onClick={() => setMode('login')}
                  style={{
                    background: 'transparent',
                    color: colors.polynesianBlue,
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    border: 'none',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Sign in instead
                </button>
              </div>

              <p style={{
                marginTop: '1.5rem',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: colors.gray[600]
              }}>
                Start receiving quote requests immediately
              </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Responsive Styles */}
      <style>{`
        @media (max-width: 1024px) {
          .login-container {
            flex-direction: column !important;
          }
          .login-left {
            padding: 2rem !important;
            min-height: 50vh;
          }
          .login-right {
            width: 100% !important;
            padding: 2rem !important;
          }
        }

        @media (max-width: 768px) {
          .login-left {
            padding: 1.5rem !important;
            min-height: 40vh;
          }
          .login-right {
            padding: 1.5rem !important;
          }
          .login-left h1 {
            font-size: 1.75rem !important;
          }
          .login-left p {
            font-size: 1rem !important;
          }
          .login-left img {
            height: 50px !important;
          }
        }

        @media (max-width: 480px) {
          .login-left {
            padding: 1rem !important;
            min-height: 35vh;
          }
          .login-right {
            padding: 1rem !important;
          }
          .login-left h1 {
            font-size: 1.5rem !important;
          }
          .login-left p {
            font-size: 0.875rem !important;
          }
          .login-left img {
            height: 40px !important;
          }
        }
      `}</style>
    </div>
  );
}
