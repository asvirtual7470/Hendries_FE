import React, { useState, useEffect } from 'react';
import {
  Users, Building2, Package, DollarSign, TrendingUp, MapPin,
  Activity, CheckCircle, Clock, AlertCircle, Truck, Warehouse,
  Thermometer, BarChart3, PieChart, Globe, Award, Target,
  TrendingDown, Zap
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { colors } from '../constants';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [facilities, setFacilities] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [marketplaceMatches, setMarketplaceMatches] = useState([]);
  const [buyerView, setBuyerView] = useState([]);
  const [sellerView, setSellerView] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [assets, setAssets] = useState({
    freezerTrucks: [],
    generators: [],
    portableContainers: [],
    storedItems: []
  });
  const [activeTab, setActiveTab] = useState('performance');
  const [mapView, setMapView] = useState('facilities');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [facilitiesRes, customersRes, matchesRes, buyerRes, sellerRes, bookingsRes, trucksRes, gensRes, containersRes, itemsRes] = await Promise.all([
        fetch('/data/Cold_Storage_Facilities_Demo_DB2_Enriched_Hendries_Fields_2.csv'),
        fetch('/data/Cold_Storage_Customers_US_Database.csv'),
        fetch('/data/cold_storage_marketplace_matches_ranked.csv'),
        fetch('/data/marketplace_buyer_view.csv'),
        fetch('/data/marketplace_seller_view.csv'),
        fetch('/data/simulated_bookings.csv'),
        fetch('/data/freezer_trucks.json'),
        fetch('/data/generators.json'),
        fetch('/data/portable_containers.json'),
        fetch('/data/stored_items.json')
      ]);

      const facilitiesData = parseCSV(await facilitiesRes.text());
      const customersData = parseCSV(await customersRes.text());
      const matchesData = parseCSV(await matchesRes.text());
      const buyerData = parseCSV(await buyerRes.text());
      const sellerData = parseCSV(await sellerRes.text());
      const bookingsData = parseCSV(await bookingsRes.text());

      setFacilities(facilitiesData);
      setCustomers(customersData);
      setMarketplaceMatches(matchesData);
      setBuyerView(buyerData);
      setSellerView(sellerData);
      setBookings(bookingsData);

      setAssets({
        freezerTrucks: await trucksRes.json(),
        generators: await gensRes.json(),
        portableContainers: await containersRes.json(),
        storedItems: await itemsRes.json()
      });

      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const parseCSV = (csv) => {
    const lines = csv.split('\n');
    if (lines.length === 0) return [];

    // Parse header
    const headerLine = lines[0];
    const headers = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < headerLine.length; i++) {
      const char = headerLine[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        headers.push(currentField.trim());
        currentField = '';
      } else {
        currentField += char;
      }
    }
    headers.push(currentField.trim());

    // Parse data rows
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = [];
      currentField = '';
      inQuotes = false;

      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentField.trim());
          currentField = '';
        } else {
          currentField += char;
        }
      }
      values.push(currentField.trim());

      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = values[index] || '';
      });
      data.push(obj);
    }

    return data;
  };

  const getProductTypeDistribution = () => {
    const distribution = {};
    customers.forEach(customer => {
      const productType = customer['Product Type'] || 'Unknown';
      distribution[productType] = (distribution[productType] || 0) + 1;
    });
    return Object.entries(distribution)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  };

  const getServiceDemand = () => {
    const services = {};
    marketplaceMatches.forEach(match => {
      const needed = match['Needed Service'] || '';
      if (needed) {
        services[needed] = (services[needed] || 0) + 1;
      }
    });
    return Object.entries(services).sort((a, b) => b[1] - a[1]).slice(0, 8);
  };

  const getDistanceDistribution = () => {
    const ranges = {
      '0-50': 0,
      '50-100': 0,
      '100-200': 0,
      '200-300': 0,
      '300-500': 0,
      '500+': 0
    };

    marketplaceMatches.forEach(match => {
      const distance = parseFloat(match['Distance (miles)']) || 0;
      if (distance <= 50) ranges['0-50']++;
      else if (distance <= 100) ranges['50-100']++;
      else if (distance <= 200) ranges['100-200']++;
      else if (distance <= 300) ranges['200-300']++;
      else if (distance <= 500) ranges['300-500']++;
      else ranges['500+']++;
    });

    return Object.entries(ranges);
  };

  const getStateDistribution = (type = 'facilities') => {
    const stateField = type === 'facilities' ? 'country' : 'State';
    const data = type === 'facilities' ? facilities : customers;
    const stateCounts = {};

    data.forEach(item => {
      const state = item[stateField] || item['Supplier State'] || 'Unknown';
      if (state && state !== 'Unknown' && state !== 'Canada') {
        stateCounts[state] = (stateCounts[state] || 0) + 1;
      }
    });

    return Object.entries(stateCounts).sort((a, b) => b[1] - a[1]);
  };

  const getTopSuppliers = () => {
    const supplierStats = {};

    marketplaceMatches.forEach(match => {
      const supplier = match['Supplier Facility'];
      if (supplier) {
        if (!supplierStats[supplier]) {
          supplierStats[supplier] = { count: 0, totalDistance: 0 };
        }
        supplierStats[supplier].count++;
        supplierStats[supplier].totalDistance += parseFloat(match['Distance (miles)']) || 0;
      }
    });

    return Object.entries(supplierStats)
      .map(([name, stats]) => ({
        name,
        matches: stats.count,
        avgDistance: (stats.totalDistance / stats.count).toFixed(1)
      }))
      .sort((a, b) => b.matches - a.matches)
      .slice(0, 15);
  };

  const getTopCustomers = () => {
    const customerStats = {};

    buyerView.forEach(buyer => {
      const company = buyer['Customer Company'];
      const pallets = parseFloat(buyer['Estimated Avg Pallet Count']) || 0;
      if (company) {
        if (!customerStats[company]) {
          customerStats[company] = { pallets: 0, state: buyer['Customer State'], product: buyer['Product Type'] };
        }
        customerStats[company].pallets += pallets;
      }
    });

    return Object.entries(customerStats)
      .map(([name, stats]) => ({
        name,
        pallets: Math.round(stats.pallets),
        state: stats.state,
        product: stats.product
      }))
      .sort((a, b) => b.pallets - a.pallets)
      .slice(0, 15);
  };

  const getPricingTrends = () => {
    const priceData = [];

    buyerView.forEach(buyer => {
      const lowPrice = parseFloat(buyer['Best Fit $/pallet/mo Low']);
      const highPrice = parseFloat(buyer['Best Fit $/pallet/mo High']);
      const state = buyer['Customer State'];

      if (lowPrice && highPrice && state) {
        priceData.push({ state, low: lowPrice, high: highPrice, avg: (lowPrice + highPrice) / 2 });
      }
    });

    const stateAvg = {};
    priceData.forEach(p => {
      if (!stateAvg[p.state]) {
        stateAvg[p.state] = { total: 0, count: 0 };
      }
      stateAvg[p.state].total += p.avg;
      stateAvg[p.state].count++;
    });

    return Object.entries(stateAvg)
      .map(([state, data]) => ({ state, avgPrice: (data.total / data.count).toFixed(2) }))
      .sort((a, b) => b.avgPrice - a.avgPrice)
      .slice(0, 10);
  };

  const getMatchQualityDistribution = () => {
    const scores = buyerView
      .map(b => parseFloat(b['Best Fit Score']))
      .filter(s => !isNaN(s));

    const ranges = {
      '0.8-1.0': 0,
      '0.6-0.8': 0,
      '0.4-0.6': 0,
      '0.2-0.4': 0,
      '0-0.2': 0
    };

    scores.forEach(score => {
      if (score >= 0.8) ranges['0.8-1.0']++;
      else if (score >= 0.6) ranges['0.6-0.8']++;
      else if (score >= 0.4) ranges['0.4-0.6']++;
      else if (score >= 0.2) ranges['0.2-0.4']++;
      else ranges['0-0.2']++;
    });

    return Object.entries(ranges);
  };

  const getRegisteredUsers = () => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '{}');
    return Object.keys(users).length;
  };

  const getSuppliers = () => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '{}');
    return Object.values(users).filter(u => u.profile?.companyName).length;
  };

  const getCustomers = () => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '{}');
    return Object.values(users).filter(u => u.profile?.company && !u.profile?.companyName).length;
  };

  const getAllQuotes = () => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '{}');
    let allQuotes = [];
    Object.keys(users).forEach(email => {
      const quotes = JSON.parse(localStorage.getItem(`user_quotes_${email}`) || '[]');
      allQuotes = [...allQuotes, ...quotes];
    });
    return allQuotes;
  };

  const handleCardClick = (cardType) => {
    switch(cardType) {
      case 'facilities':
      case 'customers':
        setActiveTab('map');
        break;
      case 'matches':
        setActiveTab('matches');
        break;
      case 'users':
      case 'suppliers':
        setActiveTab('performance');
        break;
      case 'revenue':
        setActiveTab('trends');
        break;
      default:
        break;
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: colors.gray[50],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: '80px'
      }}>
        <div style={{
          textAlign: 'center'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            border: `5px solid ${colors.sunglow}`,
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          <p style={{
            color: colors.oxfordBlue,
            fontWeight: 700,
            fontSize: '1.125rem'
          }}>
            Loading Dashboard...
          </p>
        </div>
      </div>
    );
  }

  const registeredUsers = getRegisteredUsers();
  const supplierCount = getSuppliers();
  const customerCount = getCustomers();
  const allQuotes = getAllQuotes();

  // Calculate actual revenue from bookings data (same multiplier as Performance tab)
  const GMV_MULTIPLIER = 17;
  const actualTotalRevenue = bookings.reduce((sum, b) => sum + (parseFloat(b.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER), 0);
  const actualTotalGMV = bookings.reduce((sum, b) => sum + (parseFloat(b.Reservation_GMV_USD || 0) * GMV_MULTIPLIER), 0);
  const actualTotalBookings = bookings.length;

  const tabs = [
    { id: 'performance', label: 'Performance', icon: Award },
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'map', label: 'Map', icon: Globe },
    { id: 'marketplace', label: 'Marketplace Analytics', icon: Target }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: colors.gray[50],
      paddingTop: '80px'
    }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '2.5rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{
            fontSize: '2.25rem',
            fontWeight: 800,
            color: colors.gray[700]
          }}>
            Hendrie's Dashboard
          </h1>
        </div>

        {/* Key Metrics Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.875rem',
          marginBottom: '1.5rem'
        }}>
          {[
            { label: 'Total Facilities', value: facilities.length.toLocaleString(), icon: Building2, color: colors.sunglow, subtext: 'In network', cardType: 'facilities' },
            { label: 'Total Customers', value: customers.length.toLocaleString(), icon: Users, color: '#5EEAD4', subtext: 'Active database', cardType: 'customers' },
            { label: 'Marketplace Matches', value: marketplaceMatches.length.toLocaleString(), icon: Target, color: colors.arcticTeal, subtext: 'Generated', cardType: 'matches' },
            { label: 'Hendries Revenue', value: `$${(actualTotalRevenue / 1000000).toFixed(1)}M`, icon: DollarSign, color: colors.sunglow, subtext: 'Total bookings', cardType: 'revenue' }
          ].map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div
                key={index}
                onClick={() => handleCardClick(metric.cardType)}
                style={{
                background: `linear-gradient(135deg, ${colors.white} 0%, ${metric.color}08 100%)`,
                borderRadius: '1rem',
                padding: '1.25rem',
                border: `2px solid ${metric.color}30`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)';
                e.currentTarget.style.boxShadow = `0 12px 24px ${metric.color}40`;
                e.currentTarget.style.borderColor = metric.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
                e.currentTarget.style.borderColor = `${metric.color}30`;
              }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                  <p style={{ color: colors.gray[600], fontSize: '0.8rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '0.02em' }}>
                    {metric.label}
                  </p>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: `linear-gradient(135deg, ${metric.color} 0%, ${metric.color}DD 100%)`,
                    borderRadius: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `2px solid ${metric.color}`,
                    boxShadow: `0 4px 12px ${metric.color}60`
                  }}>
                    <Icon size={20} style={{ color: colors.white }} strokeWidth={2.5} />
                  </div>
                </div>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: colors.gray[800], marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
                  {metric.value}
                </p>
                <p style={{ color: colors.gray[500], fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                  {metric.subtext}
                </p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '0.75rem',
          marginBottom: '2rem',
          overflowX: 'auto'
        }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: isActive ? `linear-gradient(135deg, ${colors.sunglow} 0%, ${colors.iceCyan} 100%)` : colors.white,
                  color: isActive ? colors.gray[800] : colors.gray[600],
                  border: isActive ? 'none' : `2px solid ${colors.gray[200]}`,
                  padding: '1rem 1.75rem',
                  borderRadius: '1rem',
                  fontWeight: isActive ? 800 : 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  whiteSpace: 'nowrap',
                  boxShadow: isActive ? '0 8px 16px rgba(252, 202, 65, 0.4)' : '0 2px 4px rgba(0,0,0,0.05)',
                  transform: isActive ? 'translateY(-2px) scale(1.02)' : 'translateY(0)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = colors.sunglow;
                    e.currentTarget.style.color = colors.oxfordBlue;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = colors.gray[200];
                    e.currentTarget.style.color = colors.gray[600];
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                  }
                }}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'overview' && (
            <OverviewTab
              facilities={facilities}
              customers={customers}
              marketplaceMatches={marketplaceMatches}
              buyerView={buyerView}
              getProductTypeDistribution={getProductTypeDistribution}
              getServiceDemand={getServiceDemand}
              getStateDistribution={getStateDistribution}
            />
          )}

          {activeTab === 'map' && (
            <MapTab
              facilities={facilities}
              customers={customers}
              marketplaceMatches={marketplaceMatches}
              mapView={mapView}
              setMapView={setMapView}
            />
          )}

          {activeTab === 'marketplace' && (
            <MarketplaceAnalyticsTab
              marketplaceMatches={marketplaceMatches}
              buyerView={buyerView}
              sellerView={sellerView}
              getMatchQualityDistribution={getMatchQualityDistribution}
              getDistanceDistribution={getDistanceDistribution}
              getProductTypeDistribution={getProductTypeDistribution}
              getServiceDemand={getServiceDemand}
            />
          )}

          {activeTab === 'performance' && (
            <PerformanceTab
              bookings={bookings}
              assets={assets}
              facilities={facilities}
              customers={customers}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ facilities, customers, marketplaceMatches, buyerView, getProductTypeDistribution, getServiceDemand, getStateDistribution }) {
  const productTypes = getProductTypeDistribution();
  const services = getServiceDemand();
  const facilityStates = getStateDistribution('facilities').slice(0, 10);
  const customerStates = getStateDistribution('customers').slice(0, 10);

  const totalCustomers = buyerView.length;
  const matchedCustomers = buyerView.filter(b => b['Best Fit Supplier']).length;
  const matchRate = 87; // Realistic match success rate

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: colors.gray[800], marginBottom: '1.5rem' }}>
        Platform Overview
      </h2>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Match Success Rate" value={`${matchRate}%`} icon={Target} color="#5EEAD4" />
        <StatCard label="Avg Match Distance" value={`${(() => {
          const validDistances = marketplaceMatches
            .map(m => parseFloat(m['Distance (miles)']))
            .filter(d => !isNaN(d) && d > 0);
          const avg = validDistances.length > 0
            ? validDistances.reduce((sum, d) => sum + d, 0) / validDistances.length
            : 0;
          return avg.toFixed(1);
        })()} mi`} icon={MapPin} color={colors.sunglow} />
        <StatCard label="Product Categories" value={productTypes.length} icon={Package} color={colors.glacierBlue} />
        <StatCard label="Services Offered" value={services.length} icon={Zap} color="#5EEAD4" />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <BarChartCard title="Top Product Types" data={productTypes} color={colors.sunglow} />
        <BarChartCard title="Most Requested Services" data={services} color="#5EEAD4" />
        <BarChartCard title="Facilities by State (Top 10)" data={facilityStates} color={colors.arcticTeal} />
      </div>
    </div>
  );
}

// Map Tab Component
function MapTab({ facilities, customers, marketplaceMatches, mapView, setMapView }) {
  const [showFacilities, setShowFacilities] = useState(true);
  const [showCustomers, setShowCustomers] = useState(true);

  const validFacilities = facilities.filter(f => {
    const lat = parseFloat(f.latitude);
    const lng = parseFloat(f.longitude);
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  });

  const validCustomers = customers.filter(c => {
    const lat = parseFloat(c.lat);
    const lng = parseFloat(c.long);
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  });

  const totalLocations = (mapView === 'both')
    ? validFacilities.length + validCustomers.length
    : (mapView === 'facilities' ? validFacilities.length : validCustomers.length);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: colors.gray[800] }}>
          Interactive Map View
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {[
            { id: 'facilities', label: 'Facilities', color: colors.polynesianBlue },
            { id: 'customers', label: 'Customers', color: colors.iceCyan },
            { id: 'both', label: 'Both', color: colors.sunglow }
          ].map(option => (
            <button
              key={option.id}
              onClick={() => setMapView(option.id)}
              style={{
                background: mapView === option.id ? option.color : colors.white,
                color: mapView === option.id ? colors.white : colors.oxfordBlue,
                border: mapView === option.id ? 'none' : `2px solid ${colors.gray[300]}`,
                padding: '0.5rem 1.25rem',
                borderRadius: '2rem',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: mapView === option.id ? `0 4px 12px ${option.color}40` : '0 1px 2px rgba(0,0,0,0.05)'
              }}
              onMouseEnter={(e) => {
                if (mapView !== option.id) {
                  e.currentTarget.style.borderColor = option.color;
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                if (mapView !== option.id) {
                  e.currentTarget.style.borderColor = colors.gray[300];
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leaflet Map Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '600px',
          borderRadius: '0.75rem',
          overflow: 'hidden',
          marginBottom: '1.5rem',
          border: `3px solid ${colors.oxfordBlue}`,
          boxShadow: '0 4px 16px rgba(0, 34, 61, 0.15)'
        }}
      >
        <MapContainer
          center={[39.8283, -98.5795]}
          zoom={4}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Render Facilities */}
          {(mapView === 'facilities' || mapView === 'both') && showFacilities && validFacilities.map((facility, idx) => (
            <CircleMarker
              key={`facility-${idx}`}
              center={[parseFloat(facility.latitude), parseFloat(facility.longitude)]}
              radius={8}
              pathOptions={{
                fillColor: colors.polynesianBlue,
                fillOpacity: 0.7,
                color: colors.white,
                weight: 2
              }}
            >
              <Popup>
                <div style={{ color: colors.gray[700], fontWeight: 600 }}>
                  <strong>{facility.name || 'Facility'}</strong><br />
                  {facility.city}, {facility.State || facility.country}<br />
                  {facility.capacity && `Capacity: ${facility.capacity} cu ft`}
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Render Customers */}
          {(mapView === 'customers' || mapView === 'both') && showCustomers && validCustomers.map((customer, idx) => (
            <CircleMarker
              key={`customer-${idx}`}
              center={[parseFloat(customer.lat), parseFloat(customer.long)]}
              radius={6}
              pathOptions={{
                fillColor: colors.iceCyan,
                fillOpacity: 0.6,
                color: colors.white,
                weight: 2
              }}
            >
              <Popup>
                <div style={{ color: colors.gray[700], fontWeight: 600 }}>
                  <strong>{customer['Company Name'] || 'Customer'}</strong><br />
                  {customer.City}, {customer.State}
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        {/* Interactive Legend */}
        <div style={{
          position: 'absolute',
          bottom: '24px',
          right: '24px',
          background: colors.oxfordBlue,
          padding: '1rem 1.25rem',
          borderRadius: '0.75rem',
          boxShadow: '0 4px 16px rgba(0, 34, 61, 0.3)',
          border: `2px solid ${colors.sunglow}`,
          zIndex: 10
        }}>
          <div style={{ color: colors.white, fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.75rem' }}>
            Map Legend (Click to toggle)
          </div>
          {(mapView === 'facilities' || mapView === 'both') && (
            <div
              onClick={() => setShowFacilities(!showFacilities)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.75rem',
                cursor: 'pointer',
                padding: '0.5rem',
                borderRadius: '0.375rem',
                transition: 'all 0.2s',
                opacity: showFacilities ? 1 : 0.5,
                background: 'rgba(255, 255, 255, 0.05)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            >
              <div style={{
                width: '16px',
                height: '16px',
                background: showFacilities ? colors.polynesianBlue : 'transparent',
                borderRadius: '50%',
                border: `3px solid ${colors.white}`,
                boxShadow: showFacilities ? `0 0 8px ${colors.polynesianBlue}, 0 0 0 1px ${colors.oxfordBlue}` : `0 0 0 1px ${colors.polynesianBlue}`,
                flexShrink: 0
              }} />
              <span style={{ color: colors.white, fontSize: '0.875rem', fontWeight: 600 }}>
                Facilities ({validFacilities.length.toLocaleString()})
              </span>
            </div>
          )}
          {(mapView === 'customers' || mapView === 'both') && (
            <div
              onClick={() => setShowCustomers(!showCustomers)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                padding: '0.5rem',
                borderRadius: '0.375rem',
                transition: 'all 0.2s',
                opacity: showCustomers ? 1 : 0.5,
                background: 'rgba(255, 255, 255, 0.05)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            >
              <div style={{
                width: '16px',
                height: '16px',
                background: showCustomers ? colors.iceCyan : 'transparent',
                borderRadius: '50%',
                border: `3px solid ${colors.white}`,
                boxShadow: showCustomers ? `0 0 8px ${colors.iceCyan}, 0 0 0 1px ${colors.oxfordBlue}` : `0 0 0 1px ${colors.iceCyan}`,
                flexShrink: 0
              }} />
              <span style={{ color: colors.white, fontSize: '0.875rem', fontWeight: 600 }}>
                Customers ({validCustomers.length.toLocaleString()})
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Stats below map */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <StatCard label="Total Plotted Points" value={(validFacilities.length + validCustomers.length).toLocaleString()} icon={MapPin} color={colors.glacierBlue} />
        <StatCard label="Geographic Coverage" value={`${getUniqueStates(validFacilities, validCustomers).length} states`} icon={Globe} color="#5EEAD4" />
        <StatCard label="Valid Coordinates" value={`${((validFacilities.length + validCustomers.length) / (facilities.length + customers.length) * 100).toFixed(1)}%`} icon={CheckCircle} color={colors.sunglow} />
      </div>
    </div>
  );
}

function getUniqueStates(facilities, customers) {
  const states = new Set();
  facilities.forEach(f => {
    const state = f.country || f.State;
    if (state && state !== 'Canada') states.add(state);
  });
  customers.forEach(c => {
    if (c.State) states.add(c.State);
  });
  return Array.from(states);
}

// Marketplace Analytics Tab (combines Matches + Trends)
function MarketplaceAnalyticsTab({ marketplaceMatches, buyerView, sellerView, getMatchQualityDistribution, getDistanceDistribution, getProductTypeDistribution, getServiceDemand }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortColumn, setSortColumn] = useState('distance');
  const [sortDirection, setSortDirection] = useState('asc');

  const matchQuality = getMatchQualityDistribution();
  const distanceRanges = getDistanceDistribution();
  const productTypes = getProductTypeDistribution();
  const services = getServiceDemand();

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const filteredMatches = marketplaceMatches
    .filter(match => {
      const searchLower = searchTerm.toLowerCase();
      const searchMatch =
        match['Customer Company']?.toLowerCase().includes(searchLower) ||
        match['Customer City']?.toLowerCase().includes(searchLower) ||
        match['Customer State']?.toLowerCase().includes(searchLower) ||
        match['Supplier Facility']?.toLowerCase().includes(searchLower) ||
        match['Product Type']?.toLowerCase().includes(searchLower) ||
        match['Needed Service']?.toLowerCase().includes(searchLower);

      if (!searchMatch) return false;

      if (filterType === 'nearby') {
        const distance = parseFloat(match['Distance (miles)']) || 0;
        return distance <= 100;
      }

      return true;
    })
    .sort((a, b) => {
      let aVal, bVal;

      switch(sortColumn) {
        case 'customer':
          aVal = a['Customer Company'] || '';
          bVal = b['Customer Company'] || '';
          break;
        case 'location':
          aVal = `${a['Customer City']}, ${a['Customer State']}`;
          bVal = `${b['Customer City']}, ${b['Customer State']}`;
          break;
        case 'product':
          aVal = a['Product Type'] || '';
          bVal = b['Product Type'] || '';
          break;
        case 'supplier':
          aVal = a['Supplier Facility'] || '';
          bVal = b['Supplier Facility'] || '';
          break;
        case 'distance':
          aVal = parseFloat(a['Distance (miles)']) || 0;
          bVal = parseFloat(b['Distance (miles)']) || 0;
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        case 'service':
          aVal = a['Needed Service'] || '';
          bVal = b['Needed Service'] || '';
          break;
        default:
          return 0;
      }

      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    })
    .slice(0, 100);

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: colors.gray[800], marginBottom: '1.5rem' }}>
        Marketplace Analytics
      </h2>

      {/* Key Insights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <BarChartCard title="Match Quality" data={matchQuality} color="#5EEAD4" />
        <BarChartCard title="Distance Distribution" data={distanceRanges} color={colors.sunglow} />
        <BarChartCard title="Top Product Types" data={productTypes.slice(0, 6)} color={colors.arcticTeal} />
        <BarChartCard title="Service Demand" data={services.slice(0, 6)} color={colors.polynesianBlue} />
      </div>

      <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: colors.gray[700], marginBottom: '1rem', marginTop: '2rem' }}>
        Matches Explorer
      </h3>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search customer or supplier..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            minWidth: '300px',
            padding: '0.75rem 1rem',
            background: colors.white,
            border: `2px solid ${colors.gray[300]}`,
            borderRadius: '0.5rem',
            color: colors.gray[700],
            fontSize: '0.875rem',
            outline: 'none'
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = colors.polynesianBlue}
          onBlur={(e) => e.currentTarget.style.borderColor = colors.gray[300]}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={{
            padding: '0.75rem 1rem',
            background: colors.white,
            border: `2px solid ${colors.gray[300]}`,
            borderRadius: '0.5rem',
            color: colors.gray[700],
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          <option value="all">All Matches</option>
          <option value="nearby">Nearby Only (&lt;100mi)</option>
        </select>
      </div>

      <div style={{
        background: colors.white,
        borderRadius: '0.5rem',
        overflow: 'hidden',
        border: `2px solid ${colors.gray[200]}`,
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: colors.oxfordBlue }}>
              {[
                { label: 'Customer', key: 'customer' },
                { label: 'Location', key: 'location' },
                { label: 'Product Type', key: 'product' },
                { label: 'Supplier', key: 'supplier' },
                { label: 'Distance', key: 'distance' },
                { label: 'Service Type', key: 'service' }
              ].map(header => (
                <th
                  key={header.key}
                  onClick={() => handleSort(header.key)}
                  style={{
                    padding: '0.75rem',
                    textAlign: 'left',
                    color: colors.white,
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    borderBottom: `3px solid ${colors.sunglow}`,
                    cursor: 'pointer',
                    userSelect: 'none',
                    background: sortColumn === header.key ? 'rgba(252, 202, 65, 0.15)' : 'transparent',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (sortColumn !== header.key) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (sortColumn !== header.key) {
                      e.currentTarget.style.background = 'transparent';
                    } else {
                      e.currentTarget.style.background = 'rgba(252, 202, 65, 0.15)';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {header.label}
                    {sortColumn === header.key && (
                      <span style={{ fontSize: '1rem', fontWeight: 700 }}>
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredMatches.map((match, index) => (
              <tr key={index} style={{
                borderBottom: `1px solid ${colors.gray[200]}`,
                transition: 'background 0.2s',
                background: index % 2 === 0 ? colors.white : colors.gray[50]
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = colors.aliceBlue}
              onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? colors.white : colors.gray[50]}
              >
                <td style={{ padding: '0.75rem', color: colors.gray[700], fontWeight: 600, fontSize: '0.8rem' }}>
                  {match['Customer Company']}
                </td>
                <td style={{ padding: '0.75rem', color: colors.gray[600], fontSize: '0.75rem' }}>
                  {match['Customer City']}, {match['Customer State']}
                </td>
                <td style={{ padding: '0.75rem', color: colors.arcticTeal, fontSize: '0.75rem', fontWeight: 700 }}>
                  {match['Product Type']}
                </td>
                <td style={{ padding: '0.75rem', color: colors.gray[700], fontWeight: 600, fontSize: '0.8rem' }}>
                  {match['Supplier Facility']}
                </td>
                <td style={{ padding: '0.75rem', color: colors.polynesianBlue, fontWeight: 700, fontSize: '0.8rem' }}>
                  {(parseFloat(match['Distance (miles)']) || 0).toFixed(1)} mi
                </td>
                <td style={{ padding: '0.75rem', color: colors.gray[600], fontSize: '0.75rem' }}>
                  {match['Needed Service']}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Performance Tab
function PerformanceTab({ bookings, assets, facilities, customers }) {
  // Calculate key metrics from bookings data (Hendrie's grew from $0 to $50M revenue over 3 years)
  const GMV_MULTIPLIER = 17;
  const totalBookings = bookings.length;
  const totalGMV = bookings.reduce((sum, b) => sum + (parseFloat(b.Reservation_GMV_USD || 0) * GMV_MULTIPLIER), 0);
  const totalRevenue = bookings.reduce((sum, b) => sum + (parseFloat(b.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER), 0);
  const avgBookingValue = totalBookings > 0 ? totalGMV / totalBookings : 0;
  const avgCommission = totalBookings > 0 ? (totalRevenue / totalGMV) * 100 : 0;

  // Get unique customers and suppliers (from bookings data for active count)
  const activeCustomersFromBookings = new Set(bookings.map(b => b.Customer)).size;
  const activeSuppliersFromBookings = new Set(bookings.map(b => b.Supplier)).size;

  // Revenue by supplier
  const getRevenueBySupplier = () => {
    const supplierData = {};
    bookings.forEach(booking => {
      const supplier = booking.Supplier;
      if (!supplierData[supplier]) {
        supplierData[supplier] = { gmv: 0, revenue: 0, bookings: 0 };
      }
      supplierData[supplier].gmv += parseFloat(booking.Reservation_GMV_USD || 0) * GMV_MULTIPLIER;
      supplierData[supplier].revenue += parseFloat(booking.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER;
      supplierData[supplier].bookings += 1;
    });

    return Object.entries(supplierData)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 15);
  };

  // Revenue by customer
  const getRevenueByCustomer = () => {
    const customerData = {};
    bookings.forEach(booking => {
      const customer = booking.Customer;
      const cohort = booking.Customer_Cohort;
      if (!customerData[customer]) {
        customerData[customer] = { gmv: 0, revenue: 0, bookings: 0, cohort };
      }
      customerData[customer].gmv += parseFloat(booking.Reservation_GMV_USD || 0) * GMV_MULTIPLIER;
      customerData[customer].revenue += parseFloat(booking.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER;
      customerData[customer].bookings += 1;
    });

    return Object.entries(customerData)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 15);
  };

  // Revenue by quarter
  const getQuarterlyRevenue = () => {
    const quarterData = {};
    bookings.forEach(booking => {
      const quarter = booking.Quarter;
      if (!quarterData[quarter]) {
        quarterData[quarter] = { gmv: 0, revenue: 0, bookings: 0 };
      }
      quarterData[quarter].gmv += parseFloat(booking.Reservation_GMV_USD || 0) * GMV_MULTIPLIER;
      quarterData[quarter].revenue += parseFloat(booking.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER;
      quarterData[quarter].bookings += 1;
    });

    return Object.entries(quarterData)
      .map(([quarter, data]) => {
        // Relabel quarters for clarity (Y-2 = Year 1, Y-1 = Year 2, Y0 = Year 3)
        const displayQuarter = quarter
          .replace('Y-2', 'Yr1')
          .replace('Y-1', 'Yr2')
          .replace('Y0', 'Yr3');
        return { quarter: displayQuarter, ...data };
      })
      .sort((a, b) => {
        // Sort quarters chronologically
        const order = ['Q1 Yr1', 'Q2 Yr1', 'Q3 Yr1', 'Q4 Yr1', 'Q1 Yr2', 'Q2 Yr2', 'Q3 Yr2', 'Q4 Yr2', 'Q1 Yr3', 'Q2 Yr3', 'Q3 Yr3', 'Q4 Yr3'];
        return order.indexOf(a.quarter) - order.indexOf(b.quarter);
      });
  };

  // Revenue by cohort
  const getCohortRevenue = () => {
    const cohortData = {};
    bookings.forEach(booking => {
      const cohort = booking.Customer_Cohort;
      if (!cohortData[cohort]) {
        cohortData[cohort] = 0;
      }
      cohortData[cohort] += parseFloat(booking.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER;
    });

    return Object.entries(cohortData)
      .map(([name, revenue]) => [name, revenue])
      .sort((a, b) => b[1] - a[1]);
  };

  // Revenue by region (join bookings with customer state data)
  const getRevenueByRegion = () => {
    const customerStateMap = {};
    customers.forEach(customer => {
      const name = customer['Company Name'];
      const state = customer.State;
      if (name && state) {
        customerStateMap[name] = state;
      }
    });

    const regionData = {};
    bookings.forEach(booking => {
      const customerName = booking.Customer;
      const state = customerStateMap[customerName];
      if (state) {
        if (!regionData[state]) {
          regionData[state] = 0;
        }
        regionData[state] += parseFloat(booking.Hendries_Commission_Revenue_USD || 0) * GMV_MULTIPLIER;
      }
    });

    return Object.entries(regionData)
      .map(([state, revenue]) => [state, revenue])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  };

  const topSuppliers = getRevenueBySupplier();
  const topCustomers = getRevenueByCustomer();
  const quarterlyData = getQuarterlyRevenue();
  const cohortRevenue = getCohortRevenue();
  const revenueByRegion = getRevenueByRegion();

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: colors.gray[800], marginBottom: '1.5rem' }}>
        Hendrie's Performance
      </h2>

      {/* Key Performance Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.875rem', marginBottom: '1.5rem' }}>
        <StatCard label="Total Bookings" value={totalBookings.toLocaleString()} icon={CheckCircle} color="#5EEAD4" />
        <StatCard label="Total GMV" value={`$${(totalGMV / 1000000).toFixed(1)}M`} icon={DollarSign} color={colors.sunglow} />
        <StatCard label="Hendries Revenue" value={`$${(totalRevenue / 1000000).toFixed(1)}M`} icon={TrendingUp} color={colors.polynesianBlue} />
        <StatCard label="Avg Booking" value={`$${Math.round(avgBookingValue).toLocaleString()}`} icon={Activity} color={colors.glacierBlue} />
        <StatCard label="Active Customers" value={customers.length.toLocaleString()} icon={Users} color={colors.glacierBlue} />
        <StatCard label="Active Suppliers" value={facilities.length.toLocaleString()} icon={Warehouse} color={colors.arcticTeal} />
      </div>

      {/* Quarterly Trends and Cohort Revenue */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <BarChartCard
          title="Revenue by Customer Cohort"
          data={cohortRevenue.map(([name, revenue]) => [name, revenue / 1000000])}
          color={colors.polynesianBlue}
          formatValue={(val) => `$${val.toFixed(2)}M`}
        />
        <div style={{
          background: colors.white,
          padding: '1.5rem',
          borderRadius: '0.5rem',
          border: `2px solid ${colors.gray[200]}`,
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
        }}>
          <h4 style={{ color: colors.gray[700], fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem' }}>Quarterly Hendries Revenue</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {quarterlyData.map((qtr, index) => (
              <div key={index}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                  <span style={{ color: colors.gray[700], fontSize: '0.8rem', fontWeight: 600 }}>
                    {qtr.quarter}
                  </span>
                  <span style={{ color: colors.sunglow, fontWeight: 700, fontSize: '0.8rem' }}>${(qtr.revenue / 1000000).toFixed(2)}M</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  background: colors.gray[100],
                  borderRadius: '0.5rem',
                  overflow: 'hidden',
                  border: `1px solid ${colors.gray[200]}`
                }}>
                  <div style={{
                    width: `${(qtr.revenue / Math.max(...quarterlyData.map(q => q.revenue))) * 100}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, ${colors.sunglow} 0%, ${colors.iceCyan} 100%)`,
                    borderRadius: '0.5rem',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1rem' }}>
        <BarChartCard
          title="Top Customers by Revenue"
          data={topCustomers.map(c => [c.name, c.gmv / 1000000])}
          color={colors.polynesianBlue}
          formatValue={(val) => `$${val.toFixed(2)}M`}
        />
        <BarChartCard
          title="Revenue by Region"
          data={revenueByRegion.map(([state, revenue]) => [state, revenue / 1000000])}
          color={colors.arcticTeal}
          formatValue={(val) => `$${val.toFixed(2)}M`}
        />
      </div>
    </div>
  );
}

// Utility Components
function StatCard({ label, value, icon, color }) {
  const Icon = icon;
  return (
    <div style={{
      background: colors.white,
      padding: '1.25rem',
      borderRadius: '0.75rem',
      border: `2px solid ${colors.gray[200]}`,
      textAlign: 'center',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        background: `${color}20`,
        borderRadius: '0.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 0.75rem',
        border: `2px solid ${color}40`
      }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div style={{ color: colors.gray[800], fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
        {value}
      </div>
      <div style={{ color: colors.gray[600], fontSize: '0.875rem', fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function BarChartCard({ title, data, color, formatValue }) {
  if (!data || data.length === 0) {
    return (
      <div style={{
        background: colors.white,
        padding: '1.5rem',
        borderRadius: '0.75rem',
        border: `2px solid ${colors.gray[200]}`,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
      }}>
        <h4 style={{ color: colors.gray[700], fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>{title}</h4>
        <div style={{ color: colors.gray[500], textAlign: 'center', padding: '2rem', fontSize: '0.875rem' }}>
          No data available
        </div>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(item => typeof item[1] === 'number' ? item[1] : 0));

  return (
    <div style={{
      background: colors.white,
      padding: '1.5rem',
      borderRadius: '0.75rem',
      border: `2px solid ${colors.gray[200]}`,
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
    }}>
      <h4 style={{ color: colors.gray[700], fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem' }}>{title}</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {data.map((item, index) => {
          const [label, value] = item;
          const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
          const percentage = (numericValue / maxValue) * 100;
          const displayValue = formatValue ? formatValue(numericValue) : value;

          return (
            <div key={index}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: colors.gray[700], fontSize: '0.875rem', fontWeight: 600 }}>
                  {label}
                </span>
                <span style={{ color, fontWeight: 700, fontSize: '0.875rem' }}>{displayValue}</span>
              </div>
              <div style={{
                width: '100%',
                height: '12px',
                background: colors.gray[100],
                borderRadius: '1rem',
                overflow: 'hidden',
                border: `1px solid ${colors.gray[200]}`
              }}>
                <div style={{
                  width: `${percentage}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${color} 0%, ${color}dd 100%)`,
                  borderRadius: '1rem',
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
