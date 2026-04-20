import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Building2, MapPin, Bell, Lock, Save, Edit2, X, DollarSign, Phone, Warehouse, Globe, Thermometer, Package, Award, ShoppingCart, Plus, Trash2, ChevronDown, ChevronUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../constants';

// Phone number formatting helper
const formatPhoneNumber = (value) => {
  const phoneNumber = value.replace(/\D/g, '');
  if (phoneNumber.length === 0) return '';
  if (phoneNumber.length <= 3) return `(${phoneNumber}`;
  if (phoneNumber.length <= 6) return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
  return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
};

const parseStoredJson = (rawValue, fallback = {}) => {
  if (!rawValue || rawValue === 'undefined' || rawValue === 'null') {
    return fallback;
  }

  try {
    return JSON.parse(rawValue);
  } catch (error) {
    return fallback;
  }
};

export default function SupplierAccountPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Facilities management
  const [facilities, setFacilities] = useState([]);
  const [editingFacilityIndex, setEditingFacilityIndex] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    temperatureZones: true,
    servicesOffered: false,
    certifications: false,
    storedProductsAllowed: false
  });

  const initialProfileData = {
    // Company Info
    companyName: user?.company || 'Demo Cold Storage Co.',
    contactName: user?.name || 'John Smith',
    email: user?.email || 'john.smith@coldstorage.com',
    phone: '(555) 123-4567',
    website: 'www.democoldstorage.com',
    address: '123 Industrial Parkway',
    city: 'Oakland',
    state: 'CA',
    zip: '94607',

    // Facility Info
    facilityName: 'Oakland Cold Storage Facility',
    capacityPallets: '5000',
    capacitySquareFeet: '100000',
    capacityCubicFeet: '1000000',
    temperatureZones: ['Freezer (0°F to -10°F)', 'Cooler (32°F to 40°F)', 'Ambient (60°F+)'],
    servicesOffered: ['Inventory Management', 'Cross-Docking', 'Order Fulfillment'],
    certifications: ['FDA Registered', 'HACCP Certified', 'ISO 9001'],
    storedProductsAllowed: ['Meat & Poultry', 'Seafood', 'Frozen Foods'],

    // Pricing
    baseRate: '32',
    rateUnit: 'pallet/month',
    minimumOrder: '100',

    // Financial
    taxId: '12-3456789',
    bankAccount: '****5678',
    routingNumber: '****1234'
  };

  const [profileData, setProfileData] = useState(initialProfileData);
  const [originalData, setOriginalData] = useState(initialProfileData);

  const [notifications, setNotifications] = useState({
    emailNewRequests: true,
    emailBookingConfirmations: true,
    emailPayments: true,
    smsUrgentRequests: false,
    smsPayments: true,
    marketingEmails: false
  });

  // Load saved profile data from localStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('supplierProfile');
    if (savedProfile && savedProfile !== 'undefined' && savedProfile !== 'null') {
      const parsed = parseStoredJson(savedProfile, {});
      const loadedData = {
        // Company Info
        companyName: parsed.companyName || initialProfileData.companyName,
        contactName: parsed.contactName || parsed.firstName && parsed.lastName
          ? `${parsed.firstName} ${parsed.lastName}`
          : initialProfileData.contactName,
        email: parsed.email || initialProfileData.email,
        phone: parsed.phone || initialProfileData.phone,
        website: parsed.website || initialProfileData.website,
        address: parsed.address || initialProfileData.address,
        city: parsed.city || initialProfileData.city,
        state: parsed.state || initialProfileData.state,
        zip: parsed.zip || initialProfileData.zip,

        // Financial
        taxId: parsed.taxId || initialProfileData.taxId,
        bankAccount: parsed.bankAccount || initialProfileData.bankAccount,
        routingNumber: parsed.routingNumber || initialProfileData.routingNumber
      };
      setProfileData(loadedData);
      setOriginalData(loadedData);

      // Load facilities
      if (parsed.facilities && Array.isArray(parsed.facilities)) {
        setFacilities(parsed.facilities);
      } else {
        // Migration: Create initial facility from old data structure
        const initialFacility = {
          id: Date.now(),
          facilityName: parsed.facilityName || initialProfileData.facilityName,
          address: parsed.address || initialProfileData.address,
          city: parsed.city || initialProfileData.city,
          state: parsed.state || initialProfileData.state,
          zip: parsed.zip || initialProfileData.zip,
          capacityPallets: parsed.capacityPallets || initialProfileData.capacityPallets,
          capacitySquareFeet: parsed.capacitySquareFeet || initialProfileData.capacitySquareFeet,
          capacityCubicFeet: parsed.capacityCubicFeet || initialProfileData.capacityCubicFeet,
          temperatureZones: parsed.temperatureZones || initialProfileData.temperatureZones,
          servicesOffered: parsed.servicesOffered || initialProfileData.servicesOffered,
          certifications: parsed.certifications || initialProfileData.certifications,
          storedProductsAllowed: parsed.storedProductsAllowed || initialProfileData.storedProductsAllowed,
          baseRate: parsed.baseRate || initialProfileData.baseRate,
          rateUnit: parsed.rateUnit || initialProfileData.rateUnit,
          minimumOrder: parsed.minimumOrder || initialProfileData.minimumOrder
        };
        setFacilities([initialFacility]);
      }
    } else {
      // Create default facility
      const defaultFacility = {
        id: Date.now(),
        facilityName: initialProfileData.facilityName,
        address: initialProfileData.address,
        city: initialProfileData.city,
        state: initialProfileData.state,
        zip: initialProfileData.zip,
        capacityPallets: initialProfileData.capacityPallets,
        capacitySquareFeet: initialProfileData.capacitySquareFeet,
        capacityCubicFeet: initialProfileData.capacityCubicFeet,
        temperatureZones: initialProfileData.temperatureZones,
        servicesOffered: initialProfileData.servicesOffered,
        certifications: initialProfileData.certifications,
        storedProductsAllowed: initialProfileData.storedProductsAllowed,
        baseRate: initialProfileData.baseRate,
        rateUnit: initialProfileData.rateUnit,
        minimumOrder: initialProfileData.minimumOrder
      };
      setFacilities([defaultFacility]);
    }

    const savedNotifications = localStorage.getItem('supplierNotifications');
    if (savedNotifications && savedNotifications !== 'undefined' && savedNotifications !== 'null') {
      setNotifications(parseStoredJson(savedNotifications, notifications));
    }
  }, []);

  const handleSave = () => {
    // Save to localStorage
    const savedProfile = localStorage.getItem('supplierProfile') || '{}';
    const parsed = parseStoredJson(savedProfile, {});

    const dataToSave = {
      ...parsed,
      ...profileData
    };

    localStorage.setItem('supplierProfile', JSON.stringify(dataToSave));
    setOriginalData(profileData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setProfileData(originalData);
    setIsEditing(false);
  };

  const handleNotificationChange = (key) => {
    const updated = {
      ...notifications,
      [key]: !notifications[key]
    };
    setNotifications(updated);
    localStorage.setItem('supplierNotifications', JSON.stringify(updated));
  };

  const handleCheckboxChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  // Facility management functions
  const handleAddFacility = () => {
    const newFacility = {
      id: Date.now(),
      facilityName: 'New Facility',
      address: '',
      city: '',
      state: '',
      zip: '',
      capacityPallets: '',
      capacitySquareFeet: '',
      capacityCubicFeet: '',
      temperatureZones: [],
      servicesOffered: [],
      certifications: [],
      storedProductsAllowed: [],
      baseRate: '',
      rateUnit: 'pallet/month',
      minimumOrder: ''
    };
    setFacilities([...facilities, newFacility]);
    setEditingFacilityIndex(facilities.length);
  };

  const handleUpdateFacility = (index, field, value) => {
    const updated = [...facilities];
    updated[index] = { ...updated[index], [field]: value };
    setFacilities(updated);
  };

  const handleFacilityCheckboxChange = (index, field, value) => {
    const updated = [...facilities];
    const facility = updated[index];
    updated[index] = {
      ...facility,
      [field]: facility[field].includes(value)
        ? facility[field].filter(item => item !== value)
        : [...facility[field], value]
    };
    setFacilities(updated);
  };

  const handleDeleteFacility = (index) => {
    if (facilities.length === 1) {
      alert('You must have at least one facility');
      return;
    }
    if (confirm('Are you sure you want to delete this facility?')) {
      const updated = facilities.filter((_, i) => i !== index);
      setFacilities(updated);
      if (editingFacilityIndex === index) {
        setEditingFacilityIndex(null);
      }
    }
  };

  const handleSaveFacilities = () => {
    const savedProfile = localStorage.getItem('supplierProfile') || '{}';
    const parsed = parseStoredJson(savedProfile, {});

    const dataToSave = {
      ...parsed,
      facilities: facilities
    };

    localStorage.setItem('supplierProfile', JSON.stringify(dataToSave));
    setEditingFacilityIndex(null);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Options for multi-select criteria
  const temperatureZoneOptions = [
    'Blast Freezer (-40°F to -10°F)',
    'Freezer (0°F to -10°F)',
    'Cooler (32°F to 40°F)',
    'Chilled (40°F to 50°F)',
    'Ambient (60°F+)'
  ];

  const serviceOptions = [
    'LPN Tracking',
    'Cross Docking',
    'Short-Term Storage',
    'Custom Labeling',
    'Overnight Emergency Shipping',
    'Pallet Selection',
    'Transloading',
    'Repacking',
    'Case Picking',
    'Blast Freezing'
  ];

  const certificationOptions = [
    'FDA Registered',
    'USDA Approved',
    'HACCP Certified',
    'ISO 9001',
    'SQF Certified',
    'Organic Certified',
    'Kosher Certified',
    'AIB Certified'
  ];

  const productCategories = [
    'Meat & Poultry',
    'Seafood',
    'Dairy Products',
    'Fruits & Vegetables',
    'Frozen Foods',
    'Bakery Products',
    'Beverages',
    'Pharmaceuticals',
    'Chemicals',
    'Cannabis Products'
  ];

  const tabs = [
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'facilities', label: 'Facilities', icon: Warehouse },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security & Billing', icon: Lock }
  ];

  return (
    <div style={{ minHeight: '100vh', background: colors.gray[50], paddingTop: '80px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2.5rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2.25rem',
            fontWeight: 800,
            color: colors.gray[700]
          }}>
            Account Settings
          </h1>
          <p style={{ color: colors.gray[600], fontSize: '1rem', marginTop: '0.5rem' }}>
            Manage your company profile and notification preferences
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '0.75rem',
          marginBottom: '2rem',
          borderBottom: `2px solid ${colors.gray[200]}`
        }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '1rem 1.5rem',
                  background: 'transparent',
                  color: isActive ? colors.polynesianBlue : colors.gray[600],
                  border: 'none',
                  borderBottom: isActive ? `3px solid ${colors.polynesianBlue}` : '3px solid transparent',
                  marginBottom: '-2px',
                  cursor: 'pointer',
                  fontWeight: isActive ? 700 : 600,
                  fontSize: '0.95rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = colors.gray[800];
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = colors.gray[600];
                }}
              >
                <Icon size={20} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div style={{
          background: colors.white,
          borderRadius: '1rem',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          border: `2px solid ${colors.gray[200]}`
        }}>
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: colors.gray[800]
                }}>
                  Company Information
                </h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1.5rem',
                      background: colors.polynesianBlue,
                      color: colors.white,
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Edit2 size={18} />
                    Edit Profile
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={handleCancel}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1.25rem',
                        background: colors.white,
                        color: colors.gray[700],
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        transition: 'all 0.2s'
                      }}
                    >
                      <X size={18} />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1.5rem',
                        background: colors.polynesianBlue,
                        color: colors.white,
                        border: 'none',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      <Save size={18} />
                      Save Changes
                    </button>
                  </div>
                )}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem'
              }}>
                {/* Company Name */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.gray[700],
                    marginBottom: '0.5rem'
                  }}>
                    <Building2 size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={profileData.companyName}
                    onChange={(e) => setProfileData({ ...profileData, companyName: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      backgroundColor: isEditing ? colors.white : colors.gray[50],
                      color: colors.gray[800]
                    }}
                  />
                </div>

                {/* Contact Name */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.gray[700],
                    marginBottom: '0.5rem'
                  }}>
                    <User size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Contact Name
                  </label>
                  <input
                    type="text"
                    value={profileData.contactName}
                    onChange={(e) => setProfileData({ ...profileData, contactName: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      backgroundColor: isEditing ? colors.white : colors.gray[50],
                      color: colors.gray[800]
                    }}
                  />
                </div>

                {/* Email */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.gray[700],
                    marginBottom: '0.5rem'
                  }}>
                    <Mail size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      backgroundColor: isEditing ? colors.white : colors.gray[50],
                      color: colors.gray[800]
                    }}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.gray[700],
                    marginBottom: '0.5rem'
                  }}>
                    <Phone size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: formatPhoneNumber(e.target.value) })}
                    disabled={!isEditing}
                    placeholder="(555) 123-4567"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      backgroundColor: isEditing ? colors.white : colors.gray[50],
                      color: colors.gray[800]
                    }}
                  />
                </div>

                {/* Website */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.gray[700],
                    marginBottom: '0.5rem'
                  }}>
                    <Globe size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Website
                  </label>
                  <input
                    type="text"
                    value={profileData.website}
                    onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                    disabled={!isEditing}
                    placeholder="www.yourcompany.com"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      fontSize: '1rem',
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      backgroundColor: isEditing ? colors.white : colors.gray[50],
                      color: colors.gray[800]
                    }}
                  />
                </div>

                {/* Address */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: colors.gray[700],
                    marginBottom: '0.5rem'
                  }}>
                    <MapPin size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Business Address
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
                      backgroundColor: isEditing ? colors.white : colors.gray[50],
                      color: colors.gray[800],
                      marginBottom: '1rem'
                    }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
                    <input
                      type="text"
                      value={profileData.city}
                      onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                      disabled={!isEditing}
                      placeholder="City"
                      style={{
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        backgroundColor: isEditing ? colors.white : colors.gray[50],
                        color: colors.gray[800]
                      }}
                    />
                    <input
                      type="text"
                      value={profileData.state}
                      onChange={(e) => setProfileData({ ...profileData, state: e.target.value.toUpperCase() })}
                      disabled={!isEditing}
                      placeholder="State"
                      maxLength={2}
                      style={{
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        backgroundColor: isEditing ? colors.white : colors.gray[50],
                        color: colors.gray[800]
                      }}
                    />
                    <input
                      type="text"
                      value={profileData.zip}
                      onChange={(e) => setProfileData({ ...profileData, zip: e.target.value })}
                      disabled={!isEditing}
                      placeholder="ZIP"
                      maxLength={5}
                      style={{
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        backgroundColor: isEditing ? colors.white : colors.gray[50],
                        color: colors.gray[800]
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Facilities Tab */}
          {activeTab === 'facilities' && (
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
              }}>
                <div>
                  <h2 style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: colors.gray[800]
                  }}>
                    Your Facilities
                  </h2>
                  <p style={{ color: colors.gray[600], fontSize: '0.95rem', marginTop: '0.5rem' }}>
                    Manage your cold storage locations and capabilities
                  </p>
                </div>
                <button
                  onClick={handleAddFacility}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    background: colors.sunglow,
                    color: colors.oxfordBlue,
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <Plus size={18} />
                  Add Facility
                </button>
              </div>

              {/* Facilities List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {facilities.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '3rem',
                    color: colors.gray[600]
                  }}>
                    Loading facilities...
                  </div>
                ) : facilities.map((facility, index) => (
                  <div
                    key={facility.id}
                    style={{
                      background: colors.white,
                      borderRadius: '0.75rem',
                      border: `2px solid ${editingFacilityIndex === index ? colors.polynesianBlue : colors.gray[200]}`,
                      overflow: 'hidden',
                      transition: 'all 0.2s'
                    }}
                  >
                    {/* Facility Card Header */}
                    <div style={{
                      padding: '1.5rem',
                      background: editingFacilityIndex === index ? colors.aliceBlue : colors.gray[50]
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start'
                      }}>
                        <div style={{ flex: 1 }}>
                          {editingFacilityIndex === index ? (
                            <input
                              type="text"
                              value={facility.facilityName}
                              onChange={(e) => handleUpdateFacility(index, 'facilityName', e.target.value)}
                              style={{
                                fontSize: '1.25rem',
                                fontWeight: 700,
                                color: colors.gray[800],
                                background: colors.white,
                                border: `2px solid ${colors.gray[300]}`,
                                borderRadius: '0.5rem',
                                padding: '0.5rem',
                                width: '100%',
                                marginBottom: '0.75rem'
                              }}
                            />
                          ) : (
                            <h3 style={{
                              fontSize: '1.25rem',
                              fontWeight: 700,
                              color: colors.gray[800],
                              marginBottom: '0.75rem'
                            }}>
                              {facility.facilityName}
                            </h3>
                          )}
                          <div style={{
                            display: 'flex',
                            gap: '1.5rem',
                            flexWrap: 'wrap',
                            fontSize: '0.875rem',
                            color: colors.gray[600]
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <MapPin size={16} />
                              <span>{facility.city}, {facility.state}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Warehouse size={16} />
                              <span>{facility.capacityPallets || 0} pallets</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Thermometer size={16} />
                              <span>{facility.temperatureZones?.length || 0} zones</span>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginLeft: '1rem' }}>
                          {editingFacilityIndex === index ? (
                            <>
                              <button
                                onClick={() => setEditingFacilityIndex(null)}
                                style={{
                                  padding: '0.5rem 1rem',
                                  background: colors.white,
                                  color: colors.gray[700],
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  fontSize: '0.875rem'
                                }}
                              >
                                <X size={16} />
                              </button>
                              <button
                                onClick={handleSaveFacilities}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                  padding: '0.5rem 1rem',
                                  background: colors.polynesianBlue,
                                  color: colors.white,
                                  border: 'none',
                                  borderRadius: '0.5rem',
                                  cursor: 'pointer',
                                  fontWeight: 700,
                                  fontSize: '0.875rem'
                                }}
                              >
                                <Save size={16} />
                                Save
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => setEditingFacilityIndex(index)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                  padding: '0.5rem 1rem',
                                  background: colors.polynesianBlue,
                                  color: colors.white,
                                  border: 'none',
                                  borderRadius: '0.5rem',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  fontSize: '0.875rem'
                                }}
                              >
                                <Edit2 size={16} />
                                Edit
                              </button>
                              {facilities.length > 1 && (
                                <button
                                  onClick={() => handleDeleteFacility(index)}
                                  style={{
                                    padding: '0.5rem 1rem',
                                    background: colors.white,
                                    color: '#DC2626',
                                    border: `2px solid #DC2626`,
                                    borderRadius: '0.5rem',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.875rem'
                                  }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Facility Details (shown when editing) */}
                    {editingFacilityIndex === index && (
                      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* Location & Capacity */}
                        <div>
                          <h4 style={{
                            fontSize: '1rem',
                            fontWeight: 700,
                            color: colors.gray[800],
                            marginBottom: '1rem'
                          }}>
                            Location & Capacity
                          </h4>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '1rem'
                          }}>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Address
                              </label>
                              <input
                                type="text"
                                value={facility.address}
                                onChange={(e) => handleUpdateFacility(index, 'address', e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                City
                              </label>
                              <input
                                type="text"
                                value={facility.city}
                                onChange={(e) => handleUpdateFacility(index, 'city', e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                State
                              </label>
                              <input
                                type="text"
                                value={facility.state}
                                onChange={(e) => handleUpdateFacility(index, 'state', e.target.value.toUpperCase())}
                                maxLength={2}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                ZIP Code
                              </label>
                              <input
                                type="text"
                                value={facility.zip}
                                onChange={(e) => handleUpdateFacility(index, 'zip', e.target.value)}
                                maxLength={5}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Capacity (Pallets)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={facility.capacityPallets}
                                onChange={(e) => handleUpdateFacility(index, 'capacityPallets', Math.max(0, parseInt(e.target.value) || 0).toString())}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Square Feet
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={facility.capacitySquareFeet}
                                onChange={(e) => handleUpdateFacility(index, 'capacitySquareFeet', Math.max(0, parseInt(e.target.value) || 0).toString())}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Cubic Feet
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={facility.capacityCubicFeet}
                                onChange={(e) => handleUpdateFacility(index, 'capacityCubicFeet', Math.max(0, parseInt(e.target.value) || 0).toString())}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Temperature Zones - Collapsible */}
                        <div>
                          <div
                            onClick={() => toggleSection('temperatureZones')}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              cursor: 'pointer',
                              marginBottom: '1rem'
                            }}
                          >
                            <h4 style={{
                              fontSize: '1rem',
                              fontWeight: 700,
                              color: colors.gray[800],
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem'
                            }}>
                              <Thermometer size={18} />
                              Temperature Zones ({facility.temperatureZones?.length || 0})
                            </h4>
                            {expandedSections.temperatureZones ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                          {expandedSections.temperatureZones && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                              {temperatureZoneOptions.map((zone) => (
                                <label
                                  key={zone}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem',
                                    border: `2px solid ${facility.temperatureZones?.includes(zone) ? colors.polynesianBlue : colors.gray[300]}`,
                                    borderRadius: '0.375rem',
                                    cursor: 'pointer',
                                    backgroundColor: facility.temperatureZones?.includes(zone) ? colors.aliceBlue : 'white',
                                    transition: 'all 0.2s ease',
                                    fontSize: '0.8rem'
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={facility.temperatureZones?.includes(zone)}
                                    onChange={() => handleFacilityCheckboxChange(index, 'temperatureZones', zone)}
                                    style={{ width: '14px', height: '14px', cursor: 'pointer', flexShrink: 0 }}
                                  />
                                  <span style={{ color: colors.oxfordBlue, fontWeight: 500, lineHeight: 1.2 }}>
                                    {zone}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Services Offered - Collapsible */}
                        <div>
                          <div
                            onClick={() => toggleSection('servicesOffered')}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              cursor: 'pointer',
                              marginBottom: '1rem'
                            }}
                          >
                            <h4 style={{
                              fontSize: '1rem',
                              fontWeight: 700,
                              color: colors.gray[800],
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem'
                            }}>
                              <Package size={18} />
                              Services Offered ({facility.servicesOffered?.length || 0})
                            </h4>
                            {expandedSections.servicesOffered ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                          {expandedSections.servicesOffered && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                              {serviceOptions.map((service) => (
                                <label
                                  key={service}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem',
                                    border: `2px solid ${facility.servicesOffered?.includes(service) ? colors.polynesianBlue : colors.gray[300]}`,
                                    borderRadius: '0.375rem',
                                    cursor: 'pointer',
                                    backgroundColor: facility.servicesOffered?.includes(service) ? colors.aliceBlue : 'white',
                                    transition: 'all 0.2s ease',
                                    fontSize: '0.8rem'
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={facility.servicesOffered?.includes(service)}
                                    onChange={() => handleFacilityCheckboxChange(index, 'servicesOffered', service)}
                                    style={{ width: '14px', height: '14px', cursor: 'pointer', flexShrink: 0 }}
                                  />
                                  <span style={{ color: colors.oxfordBlue, fontWeight: 500, lineHeight: 1.2 }}>
                                    {service}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Certifications - Collapsible */}
                        <div>
                          <div
                            onClick={() => toggleSection('certifications')}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              cursor: 'pointer',
                              marginBottom: '1rem'
                            }}
                          >
                            <h4 style={{
                              fontSize: '1rem',
                              fontWeight: 700,
                              color: colors.gray[800],
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem'
                            }}>
                              <Award size={18} />
                              Certifications ({facility.certifications?.length || 0})
                            </h4>
                            {expandedSections.certifications ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                          {expandedSections.certifications && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                              {certificationOptions.map((cert) => (
                                <label
                                  key={cert}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem',
                                    border: `2px solid ${facility.certifications?.includes(cert) ? colors.polynesianBlue : colors.gray[300]}`,
                                    borderRadius: '0.375rem',
                                    cursor: 'pointer',
                                    backgroundColor: facility.certifications?.includes(cert) ? colors.aliceBlue : 'white',
                                    transition: 'all 0.2s ease',
                                    fontSize: '0.8rem'
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={facility.certifications?.includes(cert)}
                                    onChange={() => handleFacilityCheckboxChange(index, 'certifications', cert)}
                                    style={{ width: '14px', height: '14px', cursor: 'pointer', flexShrink: 0 }}
                                  />
                                  <span style={{ color: colors.oxfordBlue, fontWeight: 500, lineHeight: 1.2 }}>
                                    {cert}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Products Stored - Collapsible */}
                        <div>
                          <div
                            onClick={() => toggleSection('storedProductsAllowed')}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              cursor: 'pointer',
                              marginBottom: '1rem'
                            }}
                          >
                            <h4 style={{
                              fontSize: '1rem',
                              fontWeight: 700,
                              color: colors.gray[800],
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem'
                            }}>
                              <ShoppingCart size={18} />
                              Products Stored ({facility.storedProductsAllowed?.length || 0})
                            </h4>
                            {expandedSections.storedProductsAllowed ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                          {expandedSections.storedProductsAllowed && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                              {productCategories.map((product) => (
                                <label
                                  key={product}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem',
                                    border: `2px solid ${facility.storedProductsAllowed?.includes(product) ? colors.polynesianBlue : colors.gray[300]}`,
                                    borderRadius: '0.375rem',
                                    cursor: 'pointer',
                                    backgroundColor: facility.storedProductsAllowed?.includes(product) ? colors.aliceBlue : 'white',
                                    transition: 'all 0.2s ease',
                                    fontSize: '0.8rem'
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={facility.storedProductsAllowed?.includes(product)}
                                    onChange={() => handleFacilityCheckboxChange(index, 'storedProductsAllowed', product)}
                                    style={{ width: '14px', height: '14px', cursor: 'pointer', flexShrink: 0 }}
                                  />
                                  <span style={{ color: colors.oxfordBlue, fontWeight: 500, lineHeight: 1.2 }}>
                                    {product}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Pricing */}
                        <div>
                          <h4 style={{
                            fontSize: '1rem',
                            fontWeight: 700,
                            color: colors.gray[800],
                            marginBottom: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            <DollarSign size={18} />
                            Pricing
                          </h4>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                            gap: '1rem'
                          }}>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Base Rate ($)
                              </label>
                              <input
                                type="number"
                                value={facility.baseRate}
                                onChange={(e) => handleUpdateFacility(index, 'baseRate', e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Rate Unit
                              </label>
                              <input
                                type="text"
                                value={facility.rateUnit}
                                onChange={(e) => handleUpdateFacility(index, 'rateUnit', e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                            <div>
                              <label style={{
                                display: 'block',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                color: colors.gray[700],
                                marginBottom: '0.5rem'
                              }}>
                                Min. Order
                              </label>
                              <input
                                type="number"
                                value={facility.minimumOrder}
                                onChange={(e) => handleUpdateFacility(index, 'minimumOrder', e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '0.75rem',
                                  fontSize: '1rem',
                                  border: `2px solid ${colors.gray[300]}`,
                                  borderRadius: '0.5rem',
                                  color: colors.gray[800]
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: colors.gray[800],
                marginBottom: '1rem'
              }}>
                Notification Preferences
              </h2>
              <p style={{
                color: colors.gray[600],
                marginBottom: '2rem'
              }}>
                Choose how you want to be notified about customer requests and bookings
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {[
                  { key: 'emailNewRequests', label: 'New Customer Requests', description: 'Get notified when customers request quotes for your facilities' },
                  { key: 'emailBookingConfirmations', label: 'Booking Confirmations', description: 'Receive confirmation emails when bookings are made' },
                  { key: 'emailPayments', label: 'Payment Notifications', description: 'Get notified when payments are processed' },
                  { key: 'smsUrgentRequests', label: 'SMS for Urgent Requests', description: 'Receive text messages for time-sensitive customer requests' },
                  { key: 'smsPayments', label: 'SMS for Payments', description: 'Get text alerts when payments are received' },
                  { key: 'marketingEmails', label: 'Marketing Emails', description: 'Receive tips and updates about maximizing your revenue on Hendries' }
                ].map(item => (
                  <div key={item.key} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1.25rem',
                    background: colors.gray[50],
                    borderRadius: '0.75rem',
                    border: `2px solid ${colors.gray[200]}`
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '1rem',
                        fontWeight: 700,
                        color: colors.gray[800],
                        marginBottom: '0.25rem'
                      }}>
                        {item.label}
                      </div>
                      <div style={{
                        fontSize: '0.875rem',
                        color: colors.gray[600]
                      }}>
                        {item.description}
                      </div>
                    </div>
                    <label style={{
                      position: 'relative',
                      display: 'inline-block',
                      width: '52px',
                      height: '28px',
                      marginLeft: '1rem'
                    }}>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={() => handleNotificationChange(item.key)}
                        style={{ opacity: 0, width: 0, height: 0 }}
                      />
                      <span style={{
                        position: 'absolute',
                        cursor: 'pointer',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: notifications[item.key] ? colors.polynesianBlue : colors.gray[300],
                        borderRadius: '28px',
                        transition: '0.3s'
                      }}>
                        <span style={{
                          position: 'absolute',
                          content: '',
                          height: '20px',
                          width: '20px',
                          left: notifications[item.key] ? '28px' : '4px',
                          bottom: '4px',
                          backgroundColor: colors.white,
                          borderRadius: '50%',
                          transition: '0.3s'
                        }} />
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security & Billing Tab */}
          {activeTab === 'security' && (
            <div>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: colors.gray[800],
                marginBottom: '1rem'
              }}>
                Security & Payment Information
              </h2>
              <p style={{
                color: colors.gray[600],
                marginBottom: '2rem'
              }}>
                Manage your account security and payment details
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Tax Information */}
                <div>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 700,
                    color: colors.gray[800],
                    marginBottom: '1rem'
                  }}>
                    Tax Information
                  </h3>
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: colors.gray[700],
                      marginBottom: '0.5rem'
                    }}>
                      Tax ID / EIN
                    </label>
                    <input
                      type="text"
                      value={profileData.taxId}
                      disabled
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        padding: '0.75rem',
                        fontSize: '1rem',
                        border: `2px solid ${colors.gray[300]}`,
                        borderRadius: '0.5rem',
                        backgroundColor: colors.gray[50],
                        color: colors.gray[800]
                      }}
                    />
                  </div>
                </div>

                {/* Payment Information */}
                <div>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 700,
                    color: colors.gray[800],
                    marginBottom: '1rem'
                  }}>
                    Payment Information
                  </h3>
                  <div style={{
                    background: colors.aliceBlue,
                    padding: '1.5rem',
                    borderRadius: '0.75rem',
                    border: `2px solid ${colors.polynesianBlue}40`
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '1rem'
                    }}>
                      <DollarSign size={24} color={colors.polynesianBlue} />
                      <div>
                        <div style={{
                          fontSize: '1rem',
                          fontWeight: 700,
                          color: colors.gray[800]
                        }}>
                          Bank Account
                        </div>
                        <div style={{
                          fontSize: '0.875rem',
                          color: colors.gray[600]
                        }}>
                          Account ending in {profileData.bankAccount}
                        </div>
                      </div>
                    </div>
                    <div style={{
                      fontSize: '0.875rem',
                      color: colors.gray[600]
                    }}>
                      Routing Number: {profileData.routingNumber}
                    </div>
                    <button
                      style={{
                        marginTop: '1rem',
                        padding: '0.625rem 1.25rem',
                        background: colors.polynesianBlue,
                        color: colors.white,
                        border: 'none',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '0.875rem'
                      }}
                    >
                      Update Payment Method
                    </button>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 700,
                    color: colors.gray[800],
                    marginBottom: '1rem'
                  }}>
                    Password
                  </h3>
                  <button
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: colors.white,
                      color: colors.gray[700],
                      border: `2px solid ${colors.gray[300]}`,
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = colors.gray[400];
                      e.currentTarget.style.background = colors.gray[50];
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = colors.gray[300];
                      e.currentTarget.style.background = colors.white;
                    }}
                  >
                    Change Password
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

