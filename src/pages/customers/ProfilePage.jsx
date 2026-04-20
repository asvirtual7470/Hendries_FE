import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Building2, MapPin, Bell, Lock, Save, Edit2, X, Trash2, Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../constants';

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

// Helper function to geocode an address to lat/long using Nominatim
const geocodeAddress = async (address1, address2, city, state, zip) => {
  try {
    const fullAddress = `${address1}${address2 ? ' ' + address2 : ''}, ${city}, ${state} ${zip}, USA`;
    const encodedAddress = encodeURIComponent(fullAddress);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'Hendries Cold Storage Broker'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }

    const data = await response.json();

    if (data.length === 0) {
      // Try with just city, state, zip if full address fails
      const simpleAddress = `${city}, ${state} ${zip}, USA`;
      const simpleEncoded = encodeURIComponent(simpleAddress);
      const simpleResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${simpleEncoded}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'Hendries Cold Storage Broker'
          }
        }
      );
      const simpleData = await simpleResponse.json();

      if (simpleData.length === 0) {
        return { success: false, error: 'Unable to find coordinates for this address' };
      }

      return {
        success: true,
        lat: parseFloat(simpleData[0].lat),
        lng: parseFloat(simpleData[0].lon)
      };
    }

    return {
      success: true,
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon)
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return { success: false, error: 'Unable to geocode address. Please check your internet connection.' };
  }
};

// Placeholder for US ZIP validation (reuse validateZipCode)
const validateUSZipCode = async (zip, city, state) => {
  const result = await validateZipCode(zip);
  if (!result.valid) return result;
  
  // Check if city and state match
  if (result.city.toLowerCase() !== city.toLowerCase() || result.state !== state) {
    return { 
      valid: false, 
      error: `ZIP code ${zip} does not match ${city}, ${state}. Expected: ${result.city}, ${result.state}` 
    };
  }
  
  return { valid: true };
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'notifications', 'security'
  const hasGeocodedRef = useRef(false); // Track if we've already run auto-geocoding
  const [profileZipValidationError, setProfileZipValidationError] = useState('');
  const [profileZipValidating, setProfileZipValidating] = useState(false);
  const [shippingZipErrors, setShippingZipErrors] = useState({});
  const [shippingZipValidating, setShippingZipValidating] = useState({});

  const initialProfileData = {
    firstName: user?.name?.split(' ')[0] || 'John',
    lastName: user?.name?.split(' ').slice(1).join(' ') || 'Smith',
    email: user?.email || 'john.smith@company.com',
    company: user?.company || 'ABC Distribution Inc.',
    phone: '(555) 123-4567',
    address: '123 Business Ave, Suite 100',
    city: 'New York',
    state: 'NY',
    zip: '10001'
  };

  const [profileData, setProfileData] = useState(initialProfileData);

  const [notifications, setNotifications] = useState({
    emailReservations: true,
    emailPriceUpdates: false,
    emailNewsletter: true,
    smsReservations: false,
    smsDeliveries: true
  });

  const [shippingLocations, setShippingLocations] = useState([
    {
      id: 1,
      name: 'New York Distribution Center',
      address1: '123 Business Ave',
      address2: '',
      city: 'New York',
      state: 'NY',
      zip: '10001',
      lat: 40.7128,
      lng: -74.0060
    },
    {
      id: 2,
      name: 'New Jersey Warehouse',
      address1: '456 Industrial Blvd',
      address2: '',
      city: 'Newark',
      state: 'NJ',
      zip: '07102',
      lat: 40.7357,
      lng: -74.1724
    }
  ]);

  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingLocationId, setEditingLocationId] = useState(null);
  const [locationForm, setLocationForm] = useState({
    name: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    zip: ''
  });
  const [zipValidationError, setZipValidationError] = useState('');
  const [isValidatingZip, setIsValidatingZip] = useState(false);
  const [isGeocodingAddress, setIsGeocodingAddress] = useState(false);

  // Load saved profile data from localStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('customerProfile');
    if (savedProfile && savedProfile !== 'undefined' && savedProfile !== 'null') {
      try {
        const parsed = JSON.parse(savedProfile);
        if (parsed.firstName && parsed.lastName) {
          setProfileData({
            firstName: parsed.firstName,
            lastName: parsed.lastName,
            email: parsed.email || initialProfileData.email,
            company: parsed.company || initialProfileData.company,
            phone: parsed.phone || initialProfileData.phone,
            address: parsed.address || initialProfileData.address,
            city: parsed.city || initialProfileData.city,
            state: parsed.state || initialProfileData.state,
            zip: parsed.zip || initialProfileData.zip
          });
        }
        if (parsed.shippingLocations && Array.isArray(parsed.shippingLocations)) {
          setShippingLocations(parsed.shippingLocations);
        }
      } catch (error) {
        // Silent fail on invalid JSON
      }
    }
  }, []);

  // Auto-geocode locations missing coordinates
  useEffect(() => {
    const geocodeMissingLocations = async () => {
      // Prevent running multiple times
      if (hasGeocodedRef.current) {
        return;
      }

      const locationsNeedingGeocode = shippingLocations.filter(
        loc => !loc.lat || !loc.lng || isNaN(loc.lat) || isNaN(loc.lng)
      );

      if (locationsNeedingGeocode.length === 0) {
        hasGeocodedRef.current = true;
        return; // All locations have coordinates
      }

      hasGeocodedRef.current = true; // Mark as started

      let updated = false;
      const updatedLocations = [...shippingLocations];

      for (const location of locationsNeedingGeocode) {
        // Only geocode if we have the required address fields
        if (!location.address1 || !location.city || !location.state || !location.zip) {
          continue;
        }
        const result = await geocodeAddress(
          location.address1,
          location.address2 || '',
          location.city,
          location.state,
          location.zip
        );

        if (result.success) {
          const index = updatedLocations.findIndex(loc => loc.id === location.id);
          if (index !== -1) {
            updatedLocations[index] = {
              ...updatedLocations[index],
              lat: result.lat,
              lng: result.lng
            };
            updated = true;
          }
        } else {
          console.error(`Failed to geocode ${location.name}:`, result.error);
        }

        // Add delay between requests to respect API rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      if (updated) {
        setShippingLocations(updatedLocations);
        // Save to localStorage
        const savedProfile = localStorage.getItem('customerProfile');
        if (savedProfile && savedProfile !== 'undefined' && savedProfile !== 'null') {
          try {
            const parsed = JSON.parse(savedProfile);
            const dataToSave = {
              ...parsed,
              shippingLocations: updatedLocations
            };
            localStorage.setItem('customerProfile', JSON.stringify(dataToSave));
          } catch (error) {
            // Silent fail on invalid JSON
          }
        }
      }
    };

    // Only run if we have locations loaded from localStorage and haven't run yet
    if (shippingLocations.length > 0 && !hasGeocodedRef.current) {
      geocodeMissingLocations();
    }
  }, [shippingLocations.length]); // Run when locations are first loaded

  const handleProfileZipBlur = async () => {
    const zip = profileData.zip;
    if (!zip) return;

    setProfileZipValidating(true);
    setProfileZipValidationError('');

    const result = await validateZipCode(zip);

    if (result.valid) {
      // Auto-fill city and state
      setProfileData({
        ...profileData,
        city: result.city,
        state: result.state
      });
    } else {
      setProfileZipValidationError(result.error);
    }

    setProfileZipValidating(false);
  };

  const handleShippingZipBlur = async (locationId) => {
    const location = shippingLocations.find(loc => loc.id === locationId);
    if (!location || !location.zip) return;

    setShippingZipValidating({ ...shippingZipValidating, [locationId]: true });
    setShippingZipErrors({ ...shippingZipErrors, [locationId]: '' });

    const result = await validateZipCode(location.zip);

    if (result.valid) {
      // Auto-fill city and state
      setShippingLocations(shippingLocations.map(loc =>
        loc.id === locationId
          ? { ...loc, city: result.city, state: result.state }
          : loc
      ));
    } else {
      setShippingZipErrors({ ...shippingZipErrors, [locationId]: result.error });
    }

    setShippingZipValidating({ ...shippingZipValidating, [locationId]: false });
  };

  const handleSave = () => {
    setIsEditing(false);
    // Save to localStorage so dashboard can use location for recommendations
    const dataToSave = {
      ...profileData,
      shippingLocations
    };
    localStorage.setItem('customerProfile', JSON.stringify(dataToSave));
    // Trigger a storage event so other tabs/components can react
    window.dispatchEvent(new Event('storage'));
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original data
    setProfileData(initialProfileData);
  };

  const handleAddLocation = () => {
    setLocationForm({
      name: '',
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: ''
    });
    setEditingLocationId(null);
    setZipValidationError('');
    setShowLocationForm(true);
  };

  const handleEditLocation = (location) => {
    setLocationForm({
      name: location.name,
      address1: location.address1 || '',
      address2: location.address2 || '',
      city: location.city || '',
      state: location.state || '',
      zip: location.zip || ''
    });
    setEditingLocationId(location.id);
    setZipValidationError('');
    setShowLocationForm(true);
  };

  const handleDeleteLocation = (id) => {
    if (window.confirm('Are you sure you want to delete this shipping location?')) {
      setShippingLocations(shippingLocations.filter(loc => loc.id !== id));
    }
  };

  const handleSaveLocation = async () => {
    // Validate required fields and build specific error message
    const missingFields = [];
    if (!locationForm.name) missingFields.push('Location Name');
    if (!locationForm.address1) missingFields.push('Address Line 1');
    if (!locationForm.city) missingFields.push('City');
    if (!locationForm.state) missingFields.push('State');
    if (!locationForm.zip) missingFields.push('Zip Code');

    if (missingFields.length > 0) {
      const fieldsList = missingFields.join(', ');
      alert(`Missing required field${missingFields.length > 1 ? 's' : ''}: ${fieldsList}`);
      return;
    }

    // Validate state format (2 letters)
    if (locationForm.state.length !== 2) {
      alert('State must be a 2-letter abbreviation (e.g., CA, NY, TX)');
      return;
    }

    // Validate zip code format
    if (!/^\d{5}(-\d{4})?$/.test(locationForm.zip)) {
      setZipValidationError('Zip code must be 5 digits (e.g., 92101) or 9 digits with hyphen (e.g., 92101-1234)');
      return;
    }

    setIsValidatingZip(true);
    setZipValidationError('');

    // Validate zip code matches city/state
    const zipValidation = await validateUSZipCode(
      locationForm.zip.split('-')[0], // Use only 5-digit part
      locationForm.city,
      locationForm.state
    );

    setIsValidatingZip(false);

    if (!zipValidation.valid) {
      setZipValidationError(zipValidation.error);
      return;
    }

    // Geocode the address
    setIsGeocodingAddress(true);
    const geocodeResult = await geocodeAddress(
      locationForm.address1,
      locationForm.address2,
      locationForm.city,
      locationForm.state,
      locationForm.zip
    );
    setIsGeocodingAddress(false);

    if (!geocodeResult.success) {
      alert(geocodeResult.error || 'Unable to find coordinates for this address. Please verify the address is correct.');
      return;
    }

    const locationData = {
      ...locationForm,
      lat: geocodeResult.lat,
      lng: geocodeResult.lng
    };

    if (editingLocationId) {
      // Update existing location
      setShippingLocations(shippingLocations.map(loc =>
        loc.id === editingLocationId ? { ...loc, ...locationData } : loc
      ));
    } else {
      // Add new location
      const newLocation = {
        id: Math.max(...shippingLocations.map(l => l.id), 0) + 1,
        ...locationData
      };
      setShippingLocations([...shippingLocations, newLocation]);
    }

    setShowLocationForm(false);
    setLocationForm({
      name: '',
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: ''
    });
    setEditingLocationId(null);
    setZipValidationError('');
  };

  const handleCancelLocation = () => {
    setShowLocationForm(false);
    setLocationForm({
      name: '',
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: ''
    });
    setEditingLocationId(null);
    setZipValidationError('');
  };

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
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: 900,
            color: colors.oxfordBlue,
            marginBottom: '0.5rem'
          }}>
            Account Settings
          </h1>
          <p style={{ color: colors.gray[600], fontSize: '1.1rem' }}>
            Manage your profile and preferences
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          borderBottom: `2px solid ${colors.gray[200]}`
        }}>
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'security', label: 'Security', icon: Lock }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '1rem 1.5rem',
                background: 'transparent',
                color: activeTab === tab.id ? colors.polynesianBlue : colors.gray[600],
                fontWeight: activeTab === tab.id ? 700 : 600,
                fontSize: '1rem',
                border: 'none',
                borderBottom: activeTab === tab.id ? `3px solid ${colors.polynesianBlue}` : '3px solid transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
                marginBottom: '-2px'
              }}
            >
              <tab.icon size={20} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gap: '2rem' }}>
            {/* Profile Information */}
            <div style={{
              background: colors.white,
              padding: '2rem',
              borderRadius: '0.75rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: colors.oxfordBlue
                }}>
                  Profile Information
                </h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: colors.polynesianBlue,
                      color: colors.white,
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <Edit2 size={16} />
                    Edit
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={handleSave}
                      style={{
                        padding: '0.5rem 1rem',
                        background: colors.sunglow,
                        color: colors.oxfordBlue,
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <Save size={16} />
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      style={{
                        padding: '0.5rem 1rem',
                        background: colors.white,
                        color: colors.gray[700],
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    First Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{
                      position: 'absolute',
                      left: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: colors.gray[400]
                    }} />
                    <input
                      type="text"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                      disabled={!isEditing}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        background: isEditing ? colors.white : colors.gray[50]
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Last Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{
                      position: 'absolute',
                      left: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: colors.gray[400]
                    }} />
                    <input
                      type="text"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                      disabled={!isEditing}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        background: isEditing ? colors.white : colors.gray[50]
                      }}
                    />
                  </div>
                </div>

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
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{
                      position: 'absolute',
                      left: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: colors.gray[400]
                    }} />
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      disabled={!isEditing}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        background: isEditing ? colors.white : colors.gray[50]
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Company Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Building2 size={18} style={{
                      position: 'absolute',
                      left: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: colors.gray[400]
                    }} />
                    <input
                      type="text"
                      value={profileData.company}
                      onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
                      disabled={!isEditing}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        background: isEditing ? colors.white : colors.gray[50]
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: formatPhoneNumber(e.target.value) })}
                    disabled={!isEditing}
                    maxLength="14"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      background: isEditing ? colors.white : colors.gray[50]
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    Address
                  </label>
                  <input
                    type="text"
                    value={profileData.address}
                    onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      background: isEditing ? colors.white : colors.gray[50]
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
                    ZIP Code *
                  </label>
                  <input
                    type="text"
                    value={profileData.zip}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 5);
                      setProfileData({ ...profileData, zip: value });
                      setProfileZipValidationError('');
                    }}
                    onBlur={handleProfileZipBlur}
                    disabled={!isEditing}
                    placeholder="Enter 5-digit ZIP code"
                    maxLength="5"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${profileZipValidationError ? colors.orangeDark : colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      background: profileZipValidating ? colors.gray[50] : (isEditing ? colors.white : colors.gray[50])
                    }}
                  />
                  {profileZipValidating && (
                    <p style={{
                      fontSize: '0.875rem',
                      color: colors.polynesianBlue,
                      marginTop: '0.5rem',
                      fontStyle: 'italic'
                    }}>
                      Validating ZIP code...
                    </p>
                  )}
                  {profileZipValidationError && (
                    <p style={{
                      fontSize: '0.875rem',
                      color: colors.orangeDark,
                      marginTop: '0.5rem'
                    }}>
                      {profileZipValidationError}
                    </p>
                  )}
                  {profileData.city && profileData.state && !profileZipValidationError && isEditing && (
                    <p style={{
                      fontSize: '0.875rem',
                      color: colors.mintGreen,
                      marginTop: '0.5rem',
                      fontWeight: 600
                    }}>
                      ✓ {profileData.city}, {profileData.state}
                    </p>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    City *
                  </label>
                  <input
                    type="text"
                    value={profileData.city}
                    placeholder="Auto-filled from ZIP"
                    readOnly
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      background: colors.gray[50],
                      cursor: 'not-allowed'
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
                    State *
                  </label>
                  <input
                    type="text"
                    value={profileData.state}
                    placeholder="Auto-filled"
                    maxLength="2"
                    readOnly
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      background: colors.gray[50],
                      textTransform: 'uppercase',
                      cursor: 'not-allowed'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Shipping Locations - CONTINUED IN NEXT FILE DUE TO LENGTH */}
            <div style={{
              background: colors.white,
              padding: '2rem',
              borderRadius: '0.75rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: colors.oxfordBlue,
                marginBottom: '1.5rem'
              }}>
                Saved Shipping Locations
              </h2>

              {/* Location Form */}
              {showLocationForm && (
                <div style={{
                  padding: '2rem',
                  background: editingLocationId ? '#fef3c7' : colors.aliceBlue,
                  borderRadius: '0.75rem',
                  border: `2px solid ${editingLocationId ? '#f59e0b' : colors.polynesianBlue}`,
                  marginBottom: '1.5rem',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {editingLocationId ? (
                      <div style={{
                        padding: '0.5rem',
                        background: '#f59e0b',
                        borderRadius: '0.5rem'
                      }}>
                        <Edit2 size={20} color={colors.white} />
                      </div>
                    ) : (
                      <div style={{
                        padding: '0.5rem',
                        background: colors.polynesianBlue,
                        borderRadius: '0.5rem'
                      }}>
                        <Plus size={20} color={colors.white} />
                      </div>
                    )}
                    <h3 style={{
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      color: colors.oxfordBlue,
                      margin: 0
                    }}>
                      {editingLocationId ? 'Editing Location' : 'Add New Location'}
                    </h3>
                  </div>
                  <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: colors.oxfordBlue,
                        marginBottom: '0.5rem'
                      }}>
                        Location Name <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={locationForm.name}
                        onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })}
                        placeholder="e.g., New York Distribution Center"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          fontSize: '1rem',
                          border: `2px solid ${colors.gray[300]}`,
                          borderRadius: '0.5rem'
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
                        Address Line 1 <span style={{ color: '#dc2626' }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={locationForm.address1}
                        onChange={(e) => setLocationForm({ ...locationForm, address1: e.target.value })}
                        placeholder="e.g., 456 Industrial Blvd"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          fontSize: '1rem',
                          border: `2px solid ${colors.gray[300]}`,
                          borderRadius: '0.5rem'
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
                        Address Line 2 <span style={{ fontSize: '0.75rem', color: colors.gray[500] }}>(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={locationForm.address2}
                        onChange={(e) => setLocationForm({ ...locationForm, address2: e.target.value })}
                        placeholder="e.g., Suite 200"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          fontSize: '1rem',
                          border: `2px solid ${colors.gray[300]}`,
                          borderRadius: '0.5rem'
                        }}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.2fr', gap: '1rem' }}>
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          color: colors.oxfordBlue,
                          marginBottom: '0.5rem'
                        }}>
                          City <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={locationForm.city}
                          onChange={(e) => setLocationForm({ ...locationForm, city: e.target.value })}
                          placeholder="e.g., San Diego"
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            fontSize: '1rem',
                            border: `2px solid ${colors.gray[300]}`,
                            borderRadius: '0.5rem'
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
                          State <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={locationForm.state}
                          onChange={(e) => setLocationForm({ ...locationForm, state: e.target.value.toUpperCase() })}
                          placeholder="CA"
                          maxLength={2}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            fontSize: '1rem',
                            border: `2px solid ${colors.gray[300]}`,
                            borderRadius: '0.5rem',
                            textTransform: 'uppercase'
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
                          Zip Code <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={locationForm.zip}
                          onChange={(e) => { setLocationForm({ ...locationForm, zip: e.target.value }); setZipValidationError(''); }}
                          placeholder="92101"
                          maxLength={10}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            fontSize: '1rem',
                            border: `2px solid ${zipValidationError ? '#dc2626' : colors.gray[300]}`,
                            borderRadius: '0.5rem'
                          }}
                        />
                      </div>
                    </div>
                    {zipValidationError && (
                      <div style={{
                        padding: '0.75rem',
                        background: '#fee',
                        border: '1px solid #dc2626',
                        borderRadius: '0.5rem',
                        color: '#dc2626',
                        fontSize: '0.875rem'
                      }}>
                        {zipValidationError}
                      </div>
                    )}
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '1rem',
                    paddingTop: '0.5rem',
                    borderTop: `1px solid ${editingLocationId ? '#fbbf24' : colors.gray[200]}`,
                    marginTop: '1rem'
                  }}>
                    <button
                      onClick={handleSaveLocation}
                      disabled={isValidatingZip || isGeocodingAddress}
                      style={{
                        padding: '1rem 2rem',
                        background: isValidatingZip || isGeocodingAddress ? colors.gray[300] : colors.sunglow,
                        color: colors.oxfordBlue,
                        border: 'none',
                        borderRadius: '0.625rem',
                        cursor: isValidatingZip || isGeocodingAddress ? 'not-allowed' : 'pointer',
                        fontWeight: 700,
                        fontSize: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        transition: 'all 0.2s',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                      }}
                      onMouseEnter={(e) => {
                        if (!isValidatingZip && !isGeocodingAddress) {
                          e.currentTarget.style.background = '#f59e0b';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.15)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isValidatingZip && !isGeocodingAddress) {
                          e.currentTarget.style.background = colors.sunglow;
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                        }
                      }}
                    >
                      <Save size={18} />
                      {isValidatingZip ? 'Validating...' : isGeocodingAddress ? 'Finding Location...' : editingLocationId ? 'Update Location' : 'Save Location'}
                    </button>
                    <button
                      onClick={handleCancelLocation}
                      style={{
                        padding: '1rem 2rem',
                        background: colors.white,
                        color: colors.gray[700],
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.625rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '1rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = colors.gray[100];
                        e.currentTarget.style.borderColor = colors.gray[400];
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = colors.white;
                        e.currentTarget.style.borderColor = colors.gray[300];
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Existing Locations List */}
              {!showLocationForm && shippingLocations.length === 0 && (
                <div style={{
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  background: colors.aliceBlue,
                  borderRadius: '0.75rem',
                  border: `2px dashed ${colors.gray[300]}`,
                  marginBottom: '1rem'
                }}>
                  <MapPin size={48} color={colors.gray[400]} style={{ margin: '0 auto 1rem' }} />
                  <div style={{
                    color: colors.gray[600],
                    fontSize: '1rem',
                    fontWeight: 600,
                    marginBottom: '0.5rem'
                  }}>
                    No shipping locations saved yet
                  </div>
                  <div style={{
                    color: colors.gray[500],
                    fontSize: '0.875rem'
                  }}>
                    Add your first location to get started with searching for storage facilities
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
                {shippingLocations
                  .filter(location => location.id !== editingLocationId)
                  .map(location => {
                    const addressParts = [
                      location.address1,
                      location.address2,
                      `${location.city}, ${location.state} ${location.zip}`
                    ].filter(Boolean);
                    const fullAddress = addressParts.join(', ');

                    return (
                      <div key={location.id} style={{
                        padding: '1.25rem',
                        background: colors.white,
                        borderRadius: '0.625rem',
                        border: `1px solid ${colors.gray[200]}`,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '1rem',
                        transition: 'all 0.2s',
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                      }}>
                        <div style={{
                          padding: '0.75rem',
                          background: colors.aliceBlue,
                          borderRadius: '0.5rem'
                        }}>
                          <MapPin size={20} color={colors.polynesianBlue} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontWeight: 700,
                            color: colors.oxfordBlue,
                            marginBottom: '0.5rem',
                            fontSize: '1.05rem'
                          }}>
                            {location.name}
                          </div>
                          <div style={{
                            fontSize: '0.875rem',
                            color: colors.gray[600],
                            lineHeight: '1.5'
                          }}>
                            {fullAddress}
                          </div>
                          {location.lat && location.lng && (
                            <div style={{
                              fontSize: '0.75rem',
                              color: colors.gray[400],
                              marginTop: '0.5rem',
                              fontStyle: 'italic'
                            }}>
                              Coordinates verified
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleEditLocation(location)}
                            style={{
                              padding: '0.625rem 1rem',
                              background: colors.white,
                              color: colors.polynesianBlue,
                              border: `1.5px solid ${colors.polynesianBlue}`,
                              borderRadius: '0.5rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              fontWeight: 600,
                              fontSize: '0.875rem',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = colors.polynesianBlue;
                              e.currentTarget.style.color = colors.white;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = colors.white;
                              e.currentTarget.style.color = colors.polynesianBlue;
                            }}
                            title="Edit location"
                          >
                            <Edit2 size={16} />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteLocation(location.id)}
                            style={{
                              padding: '0.625rem',
                              background: colors.white,
                              color: '#dc2626',
                              border: `1.5px solid #dc2626`,
                              borderRadius: '0.5rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = '#dc2626';
                              e.currentTarget.style.color = colors.white;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = colors.white;
                              e.currentTarget.style.color = '#dc2626';
                            }}
                            title="Delete location"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Add Location Button */}
              {!showLocationForm && (
                <button
                  onClick={handleAddLocation}
                  style={{
                    padding: '1rem 2rem',
                    background: colors.polynesianBlue,
                    color: colors.white,
                    border: 'none',
                    borderRadius: '0.625rem',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                    transition: 'all 0.2s',
                    width: 'fit-content'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = colors.oxfordBlue;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = colors.polynesianBlue;
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
                  }}
                >
                  <Plus size={20} />
                  Add New Location
                </button>
              )}
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div style={{
            background: colors.white,
            padding: '2rem',
            borderRadius: '0.75rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: colors.oxfordBlue,
              marginBottom: '1.5rem'
            }}>
              Notification Preferences
            </h2>

            <div style={{ display: 'grid', gap: '2rem' }}>
              <div>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  color: colors.oxfordBlue,
                  marginBottom: '1rem'
                }}>
                  Email Notifications
                </h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {[
                    { key: 'emailReservations', label: 'Reservation Updates', description: 'Get notified about reservation confirmations and changes' },
                    { key: 'emailPriceUpdates', label: 'Price Updates', description: 'Receive alerts about price changes at your favorite facilities' },
                    { key: 'emailNewsletter', label: 'Newsletter', description: 'Monthly updates about new facilities and features' }
                  ].map(item => (
                    <label key={item.key} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      padding: '1rem',
                      background: colors.gray[50],
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                        style={{ marginTop: '0.25rem', width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: colors.oxfordBlue, marginBottom: '0.25rem' }}>
                          {item.label}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: colors.gray[600] }}>
                          {item.description}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  color: colors.oxfordBlue,
                  marginBottom: '1rem'
                }}>
                  SMS Notifications
                </h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {[
                    { key: 'smsReservations', label: 'Reservation Reminders', description: 'Text reminders before your reservation starts' },
                    { key: 'smsDeliveries', label: 'Delivery Notifications', description: 'Get notified when shipments arrive or depart' }
                  ].map(item => (
                    <label key={item.key} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      padding: '1rem',
                      background: colors.gray[50],
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                        style={{ marginTop: '0.25rem', width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: colors.oxfordBlue, marginBottom: '0.25rem' }}>
                          {item.label}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: colors.gray[600] }}>
                          {item.description}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button style={{
                alignSelf: 'flex-start',
                padding: '0.75rem 2rem',
                background: colors.sunglow,
                color: colors.oxfordBlue,
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '1rem'
              }}>
                Save Preferences
              </button>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div style={{
            background: colors.white,
            padding: '2rem',
            borderRadius: '0.75rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              color: colors.oxfordBlue,
              marginBottom: '1.5rem'
            }}>
              Security Settings
            </h2>

            <div style={{ display: 'grid', gap: '2rem', maxWidth: '600px' }}>
              <div>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  color: colors.oxfordBlue,
                  marginBottom: '1rem'
                }}>
                  Change Password
                </h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: colors.oxfordBlue,
                      marginBottom: '0.5rem'
                    }}>
                      Current Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter current password"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem'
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
                      New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem'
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
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem'
                      }}
                    />
                  </div>
                  <button style={{
                    padding: '0.75rem 2rem',
                    background: colors.polynesianBlue,
                    color: colors.white,
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '1rem'
                  }}>
                    Update Password
                  </button>
                </div>
              </div>

              <div style={{
                borderTop: `1px solid ${colors.gray[200]}`,
                paddingTop: '2rem'
              }}>
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  color: colors.oxfordBlue,
                  marginBottom: '0.5rem'
                }}>
                  Two-Factor Authentication
                </h3>
                <p style={{
                  fontSize: '0.875rem',
                  color: colors.gray[600],
                  marginBottom: '1rem'
                }}>
                  Add an extra layer of security to your account
                </p>
                <button style={{
                  padding: '0.75rem 2rem',
                  background: colors.white,
                  color: colors.polynesianBlue,
                  border: `2px solid ${colors.polynesianBlue}`,
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '1rem'
                }}>
                  Enable 2FA
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Responsive Styles */}
      <style>{`
        @media (max-width: 1024px) {
          .profile-container {
            padding: 1.5rem 1rem !important;
          }
          .profile-layout {
            flex-direction: column !important;
          }
          .profile-sidebar {
            width: 100% !important;
            max-width: none !important;
            margin-bottom: 1.5rem !important;
          }
          .profile-content {
            width: 100% !important;
          }
        }

        @media (max-width: 768px) {
          .profile-container {
            padding: 1rem !important;
          }
          .profile-header h1 {
            font-size: 1.75rem !important;
          }
          .profile-card {
            padding: 1.5rem !important;
          }
          .profile-form-grid {
            grid-template-columns: 1fr !important;
          }
          .shipping-locations-grid {
            grid-template-columns: 1fr !important;
          }
          .profile-sidebar button {
            font-size: 0.875rem !important;
            padding: 0.75rem 1rem !important;
          }
        }

        @media (max-width: 480px) {
          .profile-container {
            padding: 0.75rem !important;
          }
          .profile-header h1 {
            font-size: 1.5rem !important;
          }
          .profile-card {
            padding: 1rem !important;
          }
          .profile-card h2 {
            font-size: 1.25rem !important;
          }
          .profile-card h3 {
            font-size: 1rem !important;
          }
          .profile-card input,
          .profile-card select,
          .profile-card button {
            font-size: 0.875rem !important;
          }
        }
      `}</style>
    </div>
  );
}

