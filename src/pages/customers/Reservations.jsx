import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Package, Calendar, DollarSign, MapPin, Thermometer,
  Clock, TrendingUp, CheckCircle, AlertCircle
} from 'lucide-react';
import { colors } from '../../constants';
import { useAuth } from '../../context/AuthContext';

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function Reservations() {
  const navigate = useNavigate();
  const { quotes, updateQuoteStatus } = useAuth();
  const [warehouses, setWarehouses] = useState([]);
  const [recommendedWarehouses, setRecommendedWarehouses] = useState([]);
  const [profileLocation, setProfileLocation] = useState(null);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'active', 'prior'

  // Demo mode: Set to true to show sample reservations, false for new customer experience
  const SHOW_DEMO_DATA = false;

  // Sample reservations for demo purposes
  const demoReservations = [
    {
      id: 'RES-001',
      facility: 'Los Angeles Cold Storage Co',
      location: 'Los Angeles, CA',
      type: 'Freezer',
      capacity: '500 Pallets',
      startDate: '2026-01-15',
      endDate: '2026-03-15',
      status: 'active',
      temp: '-20°F'
    },
    {
      id: 'RES-002',
      facility: 'Newark Refrigeration Warehouse',
      location: 'Newark, NJ',
      type: 'Cooler',
      capacity: '300 Pallets',
      startDate: '2026-01-10',
      endDate: '2026-02-28',
      status: 'active',
      temp: '35°F'
    },
    {
      id: 'RES-003',
      facility: 'Orlando Cold Chain Facility',
      location: 'Orlando, FL',
      type: 'Blast Freezer',
      capacity: '200 Pallets',
      startDate: '2026-01-20',
      endDate: '2026-04-20',
      status: 'pending',
      temp: '-40°F'
    }
  ];

  // Set to empty array for new customers, or populate with demo data
  const activeReservations = SHOW_DEMO_DATA ? demoReservations : [];

  const [stats, setStats] = useState({
    activeReservations: activeReservations.length,
    totalSpent: activeReservations.length > 0 ? 12450 : 0
  });

  // Helper function to get blur style for a specific quote
  const getBlurStyleForQuote = (quoteStatus) => {
    // Only blur pending quotes - approved and closed quotes are always visible
    const shouldBlur = quoteStatus === 'pending';
    return shouldBlur ? {
      filter: 'blur(8px)',
      WebkitFilter: 'blur(8px)',
      userSelect: 'none',
      pointerEvents: 'none',
      cursor: 'default'
    } : {};
  };

  // Load profile data to get user location
  useEffect(() => {
    const loadProfileLocation = () => {
      const profileData = localStorage.getItem('customerProfile');
      if (profileData && profileData !== 'undefined' && profileData !== 'null') {
        let profile = null;
        try {
          profile = JSON.parse(profileData);
        } catch (error) {
          profile = null;
        }

        if (!profile) {
          setProfileLocation(null);
          return;
        }

        setProfileLocation({
          city: profile.city,
          state: profile.state,
          zip: profile.zip
        });
      } else {
        setProfileLocation(null);
      }
    };

    // Load initially
    loadProfileLocation();

    // Listen for profile changes
    const handleStorageChange = () => {
      loadProfileLocation();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const parseCsvRow = (row) => {
      const cols = [];
      let current = '';
      let insideQuotes = false;

      for (let i = 0; i < row.length; i++) {
        const char = row[i];
        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
          cols.push(current.trim().replace(/^"|"$/g, ''));
          current = '';
        } else {
          current += char;
        }
      }
      cols.push(current.trim().replace(/^"|"$/g, ''));
      return cols;
    };

    const loadWarehouses = async () => {
      try {
        const response = await fetch('/data/Cold_Storage_Facilities_20_Percent_List.csv');
        const contentType = response.headers.get('content-type') || '';
        const text = await response.text();

        if (!response.ok || contentType.includes('text/html') || text.trim().startsWith('<!DOCTYPE')) {
          console.warn('Warehouse data not available. Using empty list.');
          setWarehouses([]);
          return;
        }

        const rows = text.split('\n').slice(1);
        const data = rows
          .map((row, index) => {
            const cols = parseCsvRow(row);
            return {
              vendor_id: index,
              vendor_name: cols[0] || '',
              city: cols[1] || '',
              state: cols[2] || '',
              zip: cols[3] || '',
              lat: parseFloat(cols[4]) || 0,
              lng: parseFloat(cols[5]) || 0,
            };
          })
          .filter((warehouse) => warehouse.city && warehouse.state);

        setWarehouses(data);
      } catch (err) {
        console.error('Error loading warehouses:', err);
        setWarehouses([]);
      }
    };

    loadWarehouses();
  }, []);

  // Filter and sort warehouses based on profile location
  useEffect(() => {
    if (warehouses.length === 0 || !activeReservations.length) {
      setRecommendedWarehouses([]);
      return;
    }

    let filtered = warehouses;

    // If profile location is set, filter by state and sort by distance
    if (profileLocation && profileLocation.state) {
      // Find a reference point in the user's state for distance calculation
      const referenceWarehouse = warehouses.find(w => w.state === profileLocation.state);

      if (referenceWarehouse) {
        // Sort all warehouses by distance from the reference point
        filtered = warehouses
          .map(warehouse => ({
            ...warehouse,
            distance: calculateDistance(
              referenceWarehouse.lat,
              referenceWarehouse.lng,
              warehouse.lat,
              warehouse.lng
            )
          }))
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 6);
      } else {
        // If no warehouse in user's state, just filter by state and take first 6
        filtered = warehouses
          .filter(w => w.state === profileLocation.state)
          .slice(0, 6);
      }
    } else {
      // No location set, just take first 6
      filtered = warehouses.slice(0, 6);
    }

    setRecommendedWarehouses(filtered);
  }, [warehouses, profileLocation, activeReservations.length]);

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${colors.aliceBlue} 0%, ${colors.gray[50]} 50%, ${colors.white} 100%)`,
      paddingTop: '80px',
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
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: 900,
              color: colors.oxfordBlue,
              marginBottom: '0.5rem'
            }}>
              Reservations
            </h1>
            <p style={{ color: colors.gray[600], fontSize: '1.1rem' }}>
              Manage your cold storage reservations
            </p>
          </div>
          <button
            onClick={() => navigate('/browse')}
            className="hover-scale"
            style={{
              padding: '1rem 2rem',
              background: `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`,
              color: colors.oxfordBlue,
              fontWeight: 700,
              fontSize: '1.125rem',
              borderRadius: '0.75rem',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              boxShadow: '0 4px 16px rgba(252, 202, 65, 0.4)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(252, 202, 65, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(252, 202, 65, 0.4)';
            }}
          >
            <Search size={22} />
            Find Storage
          </button>
        </div>

        {/* Reservations with Tab Structure */}
        <div style={{
          background: colors.white,
          padding: '2.5rem',
          borderRadius: '1.25rem',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
          marginBottom: '2rem',
          border: `1px solid ${colors.gray[200]}`
        }}>
          {/* Show CTA when no reservations exist at all */}
          {(quotes.filter(q => q.status === 'pending').length === 0 &&
           activeReservations.filter(r => r.status === 'active').length === 0) ? (
            <div style={{
              background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.oxfordBlue} 100%)`,
              padding: '5rem 3rem',
              borderRadius: '1.5rem',
              textAlign: 'center',
              boxShadow: '0 12px 40px rgba(0, 44, 92, 0.25)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Decorative circles */}
              <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '200px',
                height: '200px',
                background: 'rgba(252, 202, 65, 0.1)',
                borderRadius: '50%',
                filter: 'blur(40px)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '-30px',
                left: '-30px',
                width: '150px',
                height: '150px',
                background: 'rgba(157, 224, 173, 0.1)',
                borderRadius: '50%',
                filter: 'blur(30px)'
              }} />
              <h2 style={{
                fontSize: '2.5rem',
                fontWeight: 900,
                color: colors.white,
                marginBottom: '1rem',
                position: 'relative',
                zIndex: 1
              }}>
                Need More Storage?
              </h2>
              <p style={{
                fontSize: '1.25rem',
                color: colors.white,
                marginBottom: '2.5rem',
                opacity: 0.95,
                maxWidth: '650px',
                margin: '0 auto 2.5rem',
                position: 'relative',
                zIndex: 1,
                lineHeight: 1.6
              }}>
                Search our network of verified cold storage facilities nationwide
              </p>
              <button
                onClick={() => navigate('/browse')}
                className="hover-scale hover-glow"
                style={{
                  padding: '1.5rem 3rem',
                  background: `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`,
                  color: colors.oxfordBlue,
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  borderRadius: '0.875rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.875rem',
                  boxShadow: '0 6px 24px rgba(252, 202, 65, 0.5)',
                  position: 'relative',
                  zIndex: 1,
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 30px rgba(252, 202, 65, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 6px 24px rgba(252, 202, 65, 0.5)';
                }}
              >
                <Search size={26} />
                Search for Storage
              </button>
            </div>
          ) : (
            <>
              {/* Tab Navigation */}
              <div style={{
                display: 'flex',
                gap: '0.75rem',
                marginBottom: '2.5rem',
                padding: '0.5rem',
                background: colors.gray[100],
                borderRadius: '1rem',
                width: 'fit-content'
              }}>
                <button
                  onClick={() => setActiveTab('pending')}
                  style={{
                    padding: '0.875rem 1.75rem',
                    background: activeTab === 'pending'
                      ? `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`
                      : 'transparent',
                    color: activeTab === 'pending' ? colors.oxfordBlue : colors.gray[600],
                    fontWeight: 700,
                    fontSize: '1rem',
                    border: 'none',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: activeTab === 'pending' ? '0 4px 12px rgba(252, 202, 65, 0.3)' : 'none',
                    transform: activeTab === 'pending' ? 'translateY(-1px)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (activeTab !== 'pending') {
                      e.currentTarget.style.background = colors.white;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== 'pending') {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  Pending ({quotes.filter(q => q.status === 'pending').length})
                </button>
                <button
                  onClick={() => setActiveTab('active')}
                  style={{
                    padding: '0.875rem 1.75rem',
                    background: activeTab === 'active'
                      ? `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`
                      : 'transparent',
                    color: activeTab === 'active' ? colors.oxfordBlue : colors.gray[600],
                    fontWeight: 700,
                    fontSize: '1rem',
                    border: 'none',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: activeTab === 'active' ? '0 4px 12px rgba(252, 202, 65, 0.3)' : 'none',
                    transform: activeTab === 'active' ? 'translateY(-1px)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (activeTab !== 'active') {
                      e.currentTarget.style.background = colors.white;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== 'active') {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  Active ({quotes.filter(q => q.status === 'approved').length})
                </button>
                <button
                  onClick={() => setActiveTab('prior')}
                  style={{
                    padding: '0.875rem 1.75rem',
                    background: activeTab === 'prior'
                      ? `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`
                      : 'transparent',
                    color: activeTab === 'prior' ? colors.oxfordBlue : colors.gray[600],
                    fontWeight: 700,
                    fontSize: '1rem',
                    border: 'none',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: activeTab === 'prior' ? '0 4px 12px rgba(252, 202, 65, 0.3)' : 'none',
                    transform: activeTab === 'prior' ? 'translateY(-1px)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (activeTab !== 'prior') {
                      e.currentTarget.style.background = colors.white;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== 'prior') {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  Closed ({quotes.filter(q => q.status === 'closed').length})
                </button>
              </div>

          {/* Tab Content */}
          {activeTab === 'pending' && (
            <div>
              {quotes.filter(q => q.status === 'pending').length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '4rem 2rem',
                  background: `linear-gradient(135deg, ${colors.gray[50]} 0%, ${colors.white} 100%)`,
                  borderRadius: '1rem',
                  border: `2px dashed ${colors.gray[300]}`
                }}>
                  <Clock size={48} color={colors.gray[400]} style={{ marginBottom: '1rem' }} />
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    No Pending Reservations
                  </h3>
                  <p style={{ color: colors.gray[600], marginBottom: '1.5rem' }}>
                    You don't have any pending quote requests at the moment.
                  </p>
                  <button
                    onClick={() => navigate('/browse')}
                    style={{
                      padding: '1rem 2rem',
                      background: `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`,
                      color: colors.oxfordBlue,
                      fontWeight: 700,
                      borderRadius: '0.75rem',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      boxShadow: '0 4px 16px rgba(252, 202, 65, 0.4)',
                      transition: 'all 0.3s ease',
                      fontSize: '1rem'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(252, 202, 65, 0.5)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 16px rgba(252, 202, 65, 0.4)';
                    }}
                  >
                    <Search size={20} />
                    Find Storage
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  {quotes.filter(q => q.status === 'pending').map(quote => (
                    <div key={quote.id} className="hover-lift" style={{
                      padding: '2rem',
                      background: `linear-gradient(135deg, ${colors.aliceBlue} 0%, ${colors.white} 100%)`,
                      borderRadius: '1rem',
                      border: `2px solid ${colors.sunglow}`,
                      position: 'relative',
                      boxShadow: '0 4px 16px rgba(252, 202, 65, 0.15)',
                      transition: 'all 0.3s ease'
                    }}>
                      {/* Pending Badge */}
                      <div
                        onClick={() => updateQuoteStatus(quote.id, 'approved')}
                        style={{
                          position: 'absolute',
                          top: '-10px',
                          right: '16px',
                          background: `linear-gradient(135deg, ${colors.sunglow} 0%, #F4B728 100%)`,
                          color: colors.oxfordBlue,
                          padding: '0.35rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          boxShadow: '0 3px 10px rgba(252, 202, 65, 0.4)',
                          border: `1.5px solid ${colors.white}`,
                          cursor: 'pointer',
                          transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Clock size={14} />
                        Awaiting Approval
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '1rem',
                        marginTop: '0.5rem'
                      }}>
                        <div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            marginBottom: '0.5rem'
                          }}>
                            <h3 style={{
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              color: colors.oxfordBlue,
                              ...getBlurStyleForQuote(quote.status)
                            }}>
                              {quote.facilityName}
                            </h3>
                          </div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: colors.gray[600],
                            fontSize: '0.9rem'
                          }}>
                            <MapPin size={16} />
                            <span style={getBlurStyleForQuote(quote.status)}>
                              {quote.location}
                            </span>
                            {quote.distance && (
                              <span style={{
                                marginLeft: '0.5rem',
                                color: colors.polynesianBlue,
                                fontWeight: 600
                              }}>
                                • {Math.round(quote.distance)} mi away
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{
                          textAlign: 'right',
                          fontSize: '0.875rem',
                          color: colors.gray[600]
                        }}>
                          <div style={{ fontWeight: 600, color: colors.oxfordBlue }}>
                            Quote ID: {quote.id}
                          </div>
                          <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            Submitted {new Date(quote.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '1rem',
                        marginTop: '1rem',
                        paddingTop: '1rem',
                        borderTop: `1px solid ${colors.gray[300]}`
                      }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Product Category
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.productCategory}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Temperature Zone
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.temperatureZone}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Capacity Needed
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.capacityNeeded} {quote.capacityMeasurement}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Duration
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.duration} {quote.durationUnit}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Estimated Price
                          </div>
                          <div style={{ fontWeight: 700, color: colors.polynesianBlue }}>
                            ${quote.estimatedPrice?.toFixed(2) || 'TBD'}/pallet/mo
                          </div>
                        </div>
                      </div>

                      {/* Shipping Locations */}
                      {quote.shippingLocations && quote.shippingLocations.length > 0 && (
                        <div style={{
                          marginTop: '1rem',
                          padding: '1rem',
                          background: colors.aliceBlue,
                          borderRadius: '0.5rem',
                          border: `1px solid ${colors.polynesianBlue}30`
                        }}>
                          <div style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: colors.gray[500],
                            marginBottom: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            <MapPin size={14} />
                            SHIPPING LOCATIONS
                          </div>
                          <div style={{ display: 'grid', gap: '0.375rem' }}>
                            {quote.shippingLocations.map((loc, idx) => (
                              <div key={idx} style={{
                                fontSize: '0.8125rem',
                                color: colors.gray[700],
                                fontWeight: 600,
                                padding: '0.375rem 0.5rem',
                                background: colors.white,
                                borderRadius: '0.25rem'
                              }}>
                                {idx + 1}. {loc.city}, {loc.state} {loc.zip || ''}
                                {quote.closestLocation &&
                                 loc.city === quote.closestLocation.city &&
                                 loc.state === quote.closestLocation.state && (
                                  <span style={{
                                    marginLeft: '0.5rem',
                                    color: colors.mintGreen,
                                    fontSize: '0.75rem'
                                  }}>
                                    (Closest - {Math.round(quote.distance)} mi)
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {quote.valueScore && (
                        <div style={{
                          marginTop: '1rem',
                          padding: '0.75rem',
                          background: `${colors.polynesianBlue}10`,
                          borderRadius: '0.5rem',
                          border: `1px solid ${colors.polynesianBlue}30`
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.875rem',
                            color: colors.polynesianBlue,
                            fontWeight: 600
                          }}>
                            <TrendingUp size={16} />
                            Hendrie's Value Score: {quote.valueScore}/100
                          </div>
                        </div>
                      )}

                      <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        background: colors.white,
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                      }}>
                        <Clock size={20} color={colors.sunglow} />
                        <div style={{
                          fontSize: '0.875rem',
                          color: colors.gray[700],
                          lineHeight: 1.5
                        }}>
                          <strong style={{ color: colors.oxfordBlue }}>Near real-time approval:</strong> The supplier will review your quote request and respond shortly.
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'active' && (
            <div>
              {quotes.filter(q => q.status === 'approved').length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '4rem 2rem',
                  background: `linear-gradient(135deg, ${colors.aliceBlue} 0%, ${colors.gray[50]} 100%)`,
                  borderRadius: '0.75rem',
                  border: `2px dashed ${colors.gray[300]}`
                }}>
                  <h3 style={{
                    fontSize: '2rem',
                    fontWeight: 900,
                    color: colors.oxfordBlue,
                    marginBottom: '1rem'
                  }}>
                    Welcome to Hendrie's!
                  </h3>
                  <p style={{
                    fontSize: '1.125rem',
                    color: colors.gray[600],
                    lineHeight: 1.6,
                    marginBottom: '2rem',
                    maxWidth: '600px',
                    margin: '0 auto 2rem'
                  }}>
                    You don't have any active reservations yet. Let's find the perfect cold storage solution for your products.
                  </p>
                  <button
                    onClick={() => navigate('/browse')}
                    className="hover-scale hover-glow"
                    style={{
                      padding: '1.25rem 2.5rem',
                      background: colors.sunglow,
                      color: colors.oxfordBlue,
                      fontWeight: 700,
                      fontSize: '1.125rem',
                      borderRadius: '0.5rem',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      boxShadow: '0 4px 12px rgba(252, 202, 65, 0.4)'
                    }}
                  >
                    <Search size={24} />
                    Find Storage & Book Now
                  </button>
                  <div style={{
                    marginTop: '2rem',
                    padding: '1.5rem',
                    background: colors.white,
                    borderRadius: '0.5rem',
                    textAlign: 'left',
                    maxWidth: '500px',
                    margin: '2rem auto 0'
                  }}>
                    <div style={{
                      fontWeight: 700,
                      color: colors.oxfordBlue,
                      marginBottom: '0.75rem',
                      fontSize: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{ fontSize: '1.5rem' }}>✨</span>
                      What you can do:
                    </div>
                    <ul style={{
                      margin: 0,
                      paddingLeft: '1.5rem',
                      color: colors.gray[700],
                      lineHeight: 1.8
                    }}>
                      <li>Search verified cold storage facilities nationwide</li>
                      <li>Filter by temperature zone, location, and capacity</li>
                      <li>View Hendrie's Value Scores for the best deals</li>
                      <li>Request quotes and book instantly</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  {quotes.filter(q => q.status === 'approved').map(quote => (
                    <div key={quote.id} className="hover-lift" style={{
                      padding: '2rem',
                      background: `linear-gradient(135deg, ${colors.aliceBlue} 0%, ${colors.white} 100%)`,
                      borderRadius: '1rem',
                      border: `2px solid ${colors.mintGreen}`,
                      boxShadow: '0 4px 16px rgba(157, 224, 173, 0.15)',
                      transition: 'all 0.3s ease'
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '1rem'
                      }}>
                        <div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            marginBottom: '0.5rem'
                          }}>
                            <h3 style={{
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              color: colors.oxfordBlue
                            }}>
                              {quote.facilityName}
                            </h3>
                            <span
                              onClick={() => updateQuoteStatus(quote.id, 'closed')}
                              style={{
                                background: colors.mintGreen,
                                color: colors.oxfordBlue,
                                padding: '0.25rem 0.75rem',
                                borderRadius: '9999px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                cursor: 'pointer',
                                transition: 'transform 0.2s'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                              title="Click to close and move to Closed"
                            >
                              <CheckCircle size={14} /> Active
                            </span>
                          </div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: colors.gray[600],
                            fontSize: '0.9rem'
                          }}>
                            <MapPin size={16} />
                            {quote.location}
                          </div>
                        </div>
                        <div style={{
                          textAlign: 'right',
                          fontSize: '0.875rem',
                          color: colors.gray[600]
                        }}>
                          <div style={{ fontWeight: 600, color: colors.oxfordBlue }}>
                            Quote ID: {quote.id}
                          </div>
                        </div>
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '1rem',
                        marginTop: '1rem',
                        paddingTop: '1rem',
                        borderTop: `1px solid ${colors.gray[300]}`
                      }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Type
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.temperatureZone}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Capacity
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.capacityNeeded} {quote.capacityMeasurement}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Temperature
                          </div>
                          <div style={{
                            fontWeight: 700,
                            color: colors.oxfordBlue,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                          }}>
                            <Thermometer size={16} />
                            {quote.productCategory}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Start Date
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {new Date(quote.updatedAt || quote.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            End Date
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.duration} {quote.durationUnit}
                          </div>
                        </div>
                      </div>

                      <div style={{
                        marginTop: '1rem',
                        display: 'flex',
                        gap: '0.75rem'
                      }}>
                        <button style={{
                          padding: '0.5rem 1rem',
                          background: colors.polynesianBlue,
                          color: colors.white,
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '0.875rem'
                        }}>
                          View Details
                        </button>
                        <button style={{
                          padding: '0.5rem 1rem',
                          background: colors.white,
                          color: colors.oxfordBlue,
                          border: `2px solid ${colors.gray[300]}`,
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '0.875rem'
                        }}>
                          Modify
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'prior' && (
            <div>
              {quotes.filter(q => q.status === 'closed').length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem 2rem',
                  background: colors.gray[50],
                  borderRadius: '0.5rem'
                }}>
                  <Calendar size={48} color={colors.gray[400]} style={{ marginBottom: '1rem' }} />
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    No Closed Reservations
                  </h3>
                  <p style={{ color: colors.gray[600] }}>
                    Your completed or past reservations will appear here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  {quotes.filter(q => q.status === 'closed').map(quote => (
                    <div key={quote.id} className="hover-lift" style={{
                      padding: '2rem',
                      background: `linear-gradient(135deg, ${colors.gray[50]} 0%, ${colors.white} 100%)`,
                      borderRadius: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.3s ease',
                      opacity: 0.85
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '1rem'
                      }}>
                        <div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            marginBottom: '0.5rem'
                          }}>
                            <h3 style={{
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              color: colors.oxfordBlue
                            }}>
                              {quote.facilityName}
                            </h3>
                            <span style={{
                              background: colors.gray[400],
                              color: colors.white,
                              padding: '0.25rem 0.75rem',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}>
                              <CheckCircle size={14} /> Closed
                            </span>
                          </div>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: colors.gray[600],
                            fontSize: '0.9rem'
                          }}>
                            <MapPin size={16} />
                            {quote.location}
                          </div>
                        </div>
                        <div style={{
                          textAlign: 'right',
                          fontSize: '0.875rem',
                          color: colors.gray[600]
                        }}>
                          <div style={{ fontWeight: 600, color: colors.oxfordBlue }}>
                            Quote ID: {quote.id}
                          </div>
                          <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                            Closed {new Date(quote.updatedAt || quote.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '1rem',
                        marginTop: '1rem',
                        paddingTop: '1rem',
                        borderTop: `1px solid ${colors.gray[300]}`
                      }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Type
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.temperatureZone}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Capacity
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.capacityNeeded} {quote.capacityMeasurement}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Temperature
                          </div>
                          <div style={{
                            fontWeight: 700,
                            color: colors.oxfordBlue,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                          }}>
                            <Thermometer size={16} />
                            {quote.productCategory}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Duration
                          </div>
                          <div style={{ fontWeight: 700, color: colors.oxfordBlue }}>
                            {quote.duration} {quote.durationUnit}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: colors.gray[500], marginBottom: '0.25rem' }}>
                            Estimated Price
                          </div>
                          <div style={{ fontWeight: 700, color: colors.gray[600] }}>
                            ${quote.estimatedPrice?.toFixed(2) || 'N/A'}/pallet/mo
                          </div>
                        </div>
                      </div>

                      <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        background: colors.gray[100],
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                      }}>
                        <Calendar size={20} color={colors.gray[500]} />
                        <div style={{
                          fontSize: '0.875rem',
                          color: colors.gray[600],
                          lineHeight: 1.5
                        }}>
                          This reservation has been closed and is no longer active.
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
            </>
          )}
        </div>

        {/* Recommended Facilities - Only show for customers with reservations or profile location set */}
        {activeReservations.length > 0 && recommendedWarehouses.length > 0 && (
          <div style={{
            background: colors.white,
            padding: '2rem',
            borderRadius: '0.75rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{
              fontSize: '1.75rem',
              fontWeight: 700,
              color: colors.oxfordBlue,
              marginBottom: '0.5rem'
            }}>
              Recommended Facilities {profileLocation?.state && `in ${profileLocation.state}`}
            </h2>
            {profileLocation?.city && (
              <p style={{
                color: colors.gray[600],
                fontSize: '0.9rem',
                marginBottom: '1.5rem'
              }}>
                Showing facilities near {profileLocation.city}, {profileLocation.state}
              </p>
            )}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '1.5rem'
            }}>
              {recommendedWarehouses.map((warehouse, index) => (
                <div key={index} className="hover-lift" style={{
                  padding: '1.25rem',
                  background: colors.aliceBlue,
                  borderRadius: '0.5rem',
                  border: `1px solid ${colors.gray[200]}`
                }}>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 700,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    {warehouse.vendor_name}
                  </h3>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: colors.gray[600],
                    fontSize: '0.9rem',
                    marginBottom: '0.5rem'
                  }}>
                    <MapPin size={16} />
                    {warehouse.city}, {warehouse.state}
                  </div>
                  {warehouse.distance !== undefined && (
                    <div style={{
                      fontSize: '0.75rem',
                      color: colors.polynesianBlue,
                      fontWeight: 600,
                      marginBottom: '0.75rem'
                    }}>
                      {warehouse.distance.toFixed(0)} miles away
                    </div>
                  )}
                  <div style={{
                    fontSize: '0.8rem',
                    color: colors.gray[600],
                    marginBottom: '1rem'
                  }}>
                    {warehouse.category_capabilities?.slice(0, 2).join(', ')}
                  </div>
                  <button
                    onClick={() => navigate('/browse')}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: colors.sunglow,
                      color: colors.oxfordBlue,
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.9rem'
                    }}
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Responsive Styles */}
      <style>{`
        @media (max-width: 1024px) {
          .reservations-container {
            padding: 1.5rem 1rem !important;
          }
          .reservations-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 768px) {
          .reservations-container {
            padding: 1rem !important;
          }
          .reservations-header h1 {
            font-size: 1.75rem !important;
          }
          .reservation-card {
            padding: 1.25rem !important;
          }
          .reservation-details-grid {
            grid-template-columns: 1fr !important;
          }
          .recommended-warehouses-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 480px) {
          .reservations-container {
            padding: 0.75rem !important;
          }
          .reservations-header h1 {
            font-size: 1.5rem !important;
          }
          .reservation-card h3 {
            font-size: 1.125rem !important;
          }
          .reservation-card button {
            font-size: 0.875rem !important;
            padding: 0.625rem !important;
          }
        }
      `}</style>
    </div>
  );
}

