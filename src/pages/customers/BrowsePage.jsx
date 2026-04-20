import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Thermometer, Package, Filter,
  CheckCircle, Building2, Map, List,
  ArrowRight, Plus, X, Clock, Save, Bookmark, ChevronDown, Edit
} from 'lucide-react';
import { colors } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import WarehouseMap from '../../components/WarehouseMap';

const productCategories = {
  'Food - Frozen': {
    tempZones: ['Blast Freezer (-40°F)', 'Freezer (-20°F to 0°F)'],
    subCategories: ['Frozen Juices', 'Frozen Meat & Poultry', 'Ice Cream', 'Ice/Water', 'Other Frozen Food']
  },
  'Food - Refrigerated': {
    tempZones: ['Cooler (32°F to 40°F)'],
    subCategories: ['Fresh Produce', 'Dairy Products', 'Fresh Meat & Poultry', 'Beverages', 'Other Refrigerated Food']
  },
};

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

export default function BrowsePage() {
  const { addQuote, quotes } = useAuth();
  const navigate = useNavigate();

  const [warehouses, setWarehouses] = useState([]);
  const [filteredWarehouses, setFilteredWarehouses] = useState([]);
  const [searchForm, setSearchForm] = useState({
    productCategory: '',
    temperatureZone: '',
    capacityNeeded: '',
    duration: '',
    radius: '100'
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 12;

  // Load warehouses on mount
  useEffect(() => {
    fetch('/data/Cold_Storage_Facilities_20_Percent_List.csv')
      .then(response => response.text())
      .then(csvText => {
        const rows = csvText.split('\n').slice(1);
        const warehouseData = rows.map((row, index) => {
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

          return {
            vendor_id: index,
            vendor_name: cols[0] || '',
            city: cols[1] || '',
            state: cols[2] || '',
            zip: cols[3] || '',
            lat: parseFloat(cols[4]) || 0,
            lng: parseFloat(cols[5]) || 0,
            price: parseFloat(cols[6]) || null,
            temperatureZones: cols[7] || '',
            servicesOffered: cols[8] || '',
            certifications: cols[9] || '',
            capacity: cols[10] || ''
          };
        });

        setWarehouses(warehouseData.filter(w => w.vendor_name && w.city));
      })
      .catch(error => console.error('Error loading warehouse data:', error));
  }, []);

  const handleSearch = () => {
    if (!searchForm.productCategory || !searchForm.temperatureZone) {
      alert('Please select product category and temperature zone');
      return;
    }

    // Filter warehouses based on search criteria
    const filtered = warehouses.filter(warehouse => {
      const tempZones = warehouse.temperatureZones || '';
      const tempMatch = tempZones.toLowerCase().includes(searchForm.temperatureZone.toLowerCase());
      
      return tempMatch;
    });

    setFilteredWarehouses(filtered);
    setHasSearched(true);
    setCurrentPage(1);
  };

  const handleRequestQuote = (warehouse) => {
    if (addQuote) {
      addQuote({
        facilityName: warehouse.vendor_name,
        facilityId: warehouse.vendor_id,
        location: `${warehouse.city}, ${warehouse.state} ${warehouse.zip}`,
        productCategory: searchForm.productCategory,
        temperatureZone: searchForm.temperatureZone,
        capacityNeeded: searchForm.capacityNeeded,
        duration: searchForm.duration,
        estimatedPrice: warehouse.price,
        distance: 0,
        valueScore: 75
      });
      alert('Quote request submitted successfully!');
    }
  };

  // Pagination
  const paginationData = useMemo(() => {
    const startIndex = (currentPage - 1) * resultsPerPage;
    const endIndex = startIndex + resultsPerPage;
    const paginatedWarehouses = filteredWarehouses.slice(startIndex, endIndex);
    const totalPages = Math.ceil(filteredWarehouses.length / resultsPerPage);

    return { startIndex, endIndex, paginatedWarehouses, totalPages };
  }, [filteredWarehouses, currentPage, resultsPerPage]);

  const { paginatedWarehouses, totalPages } = paginationData;

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${colors.aliceBlue} 0%, ${colors.gray[50]} 50%, ${colors.white} 100%)`,
      paddingBottom: '4rem',
      paddingTop: '100px',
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
      
      {/* Main Content Container */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: 'bold',
            color: colors.oxfordBlue,
            marginBottom: '0.5rem'
          }}>
            Find Cold Storage
          </h1>
          <p style={{
            fontSize: '1.1rem',
            color: colors.gray[600]
          }}>
            Search and filter facilities that match your needs
          </p>
        </div>

        {/* Search Form Section */}
        <div style={{
          backgroundColor: colors.white,
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
          marginBottom: '2rem'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            color: colors.oxfordBlue,
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <Search size={24} color={colors.polynesianBlue} />
            Search Facilities
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {/* Product Category */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: colors.oxfordBlue
              }}>
                Product Category *
              </label>
              <select
                value={searchForm.productCategory}
                onChange={(e) => setSearchForm(prev => ({
                  ...prev,
                  productCategory: e.target.value
                }))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${colors.gray[300]}`,
                  borderRadius: '0.5rem',
                  fontSize: '0.95rem',
                  cursor: 'pointer'
                }}
              >
                <option value="">Select Category</option>
                <option value="Food - Frozen">Food - Frozen</option>
                <option value="Food - Refrigerated">Food - Refrigerated</option>
                <option value="Pharmaceuticals">Pharmaceuticals</option>
                <option value="Chemicals">Chemicals</option>
              </select>
            </div>

            {/* Temperature Zone */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: colors.oxfordBlue
              }}>
                Temperature Zone *
              </label>
              <select
                value={searchForm.temperatureZone}
                onChange={(e) => setSearchForm(prev => ({
                  ...prev,
                  temperatureZone: e.target.value
                }))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${colors.gray[300]}`,
                  borderRadius: '0.5rem',
                  fontSize: '0.95rem',
                  cursor: 'pointer'
                }}
              >
                <option value="">Select Zone</option>
                <option value="Blast Freezer">Blast Freezer (-40°F to -10°F)</option>
                <option value="Freezer">Freezer (0°F to -10°F)</option>
                <option value="Cooler">Cooler (32°F to 40°F)</option>
                <option value="Chilled">Chilled (40°F to 50°F)</option>
                <option value="Ambient">Ambient (60°F+)</option>
              </select>
            </div>

            {/* Capacity */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: colors.oxfordBlue
              }}>
                Capacity Needed
              </label>
              <input
                type="number"
                min="0"
                value={searchForm.capacityNeeded}
                onChange={(e) => setSearchForm(prev => ({
                  ...prev,
                  capacityNeeded: Math.max(0, parseInt(e.target.value) || 0).toString()
                }))}
                placeholder="Enter amount"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${colors.gray[300]}`,
                  borderRadius: '0.5rem',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            {/* Duration */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: colors.oxfordBlue
              }}>
                Duration (months)
              </label>
              <input
                type="number"
                min="0"
                value={searchForm.duration}
                onChange={(e) => setSearchForm(prev => ({
                  ...prev,
                  duration: Math.max(0, parseInt(e.target.value) || 0).toString()
                }))}
                placeholder="Enter months"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${colors.gray[300]}`,
                  borderRadius: '0.5rem',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            {/* Radius */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: colors.oxfordBlue
              }}>
                Search Radius (miles)
              </label>
              <input
                type="number"
                min="0"
                value={searchForm.radius}
                onChange={(e) => setSearchForm(prev => ({
                  ...prev,
                  radius: Math.max(0, parseFloat(e.target.value) || 0).toString()
                }))}
                placeholder="100"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${colors.gray[300]}`,
                  borderRadius: '0.5rem',
                  fontSize: '0.95rem'
                }}
              />
            </div>
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            style={{
              padding: '0.875rem 2rem',
              backgroundColor: colors.polynesianBlue,
              color: colors.white,
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = colors.oxfordBlue;
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = colors.polynesianBlue;
            }}
          >
            <Search size={20} />
            Search Facilities
          </button>
        </div>

        {/* Results Section */}
        {hasSearched ? (
          <div>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              color: colors.oxfordBlue,
              marginBottom: '1.5rem'
            }}>
              {filteredWarehouses.length} facilities found
            </h2>

            {filteredWarehouses.length > 0 ? (
              <>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.5rem',
                  marginBottom: '2rem'
                }}>
                  {paginatedWarehouses.map(warehouse => (
                    <div key={warehouse.vendor_id} style={{
                      backgroundColor: colors.white,
                      borderRadius: '12px',
                      padding: '1.5rem',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 16px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.07)';
                    }}>
                      <h3 style={{
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        color: colors.oxfordBlue,
                        marginBottom: '0.75rem'
                      }}>
                        {warehouse.vendor_name}
                      </h3>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: colors.gray[600],
                        marginBottom: '1rem'
                      }}>
                        <MapPin size={18} />
                        <span>{warehouse.city}, {warehouse.state} {warehouse.zip}</span>
                      </div>
                      {warehouse.price && (
                        <div style={{
                          backgroundColor: colors.aliceBlue,
                          padding: '0.75rem',
                          borderRadius: '0.5rem',
                          marginBottom: '1rem'
                        }}>
                          <div style={{
                            fontSize: '0.9rem',
                            color: colors.polynesianBlue,
                            fontWeight: '600'
                          }}>
                            Price: ${warehouse.price?.toFixed(2) || 'N/A'}/pallet
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => handleRequestQuote(warehouse)}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          backgroundColor: colors.sunglow,
                          color: colors.oxfordBlue,
                          border: 'none',
                          borderRadius: '0.5rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = colors.orange;
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = colors.sunglow;
                        }}
                      >
                        Request Quote
                      </button>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        style={{
                          padding: '0.5rem 0.75rem',
                          backgroundColor: currentPage === page ? colors.polynesianBlue : colors.white,
                          color: currentPage === page ? colors.white : colors.oxfordBlue,
                          border: `1px solid ${colors.gray[300]}`,
                          borderRadius: '0.375rem',
                          cursor: 'pointer'
                        }}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{
                backgroundColor: colors.white,
                borderRadius: '12px',
                padding: '3rem',
                textAlign: 'center',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  color: colors.gray[600],
                  marginBottom: '0.5rem'
                }}>
                  No facilities found
                </h2>
                <p style={{
                  color: colors.gray[500]
                }}>
                  Try adjusting your search criteria or expanding the search radius
                </p>
              </div>
            )}
          </div>
        ) : (
          <div style={{
            backgroundColor: colors.white,
            borderRadius: '12px',
            padding: '3rem',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)'
          }}>
            <Search size={48} color={colors.polynesianBlue} style={{ marginBottom: '1rem' }} />
            <h2 style={{
              fontSize: '1.5rem',
              color: colors.gray[600],
              marginBottom: '0.5rem'
            }}>
              Start your search
            </h2>
            <p style={{
              color: colors.gray[500]
            }}>
              Use the search form above to find cold storage facilities that match your needs
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

