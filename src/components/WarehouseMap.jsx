import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { MapPin } from 'lucide-react';
import { colors } from '../constants';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Get value tier color for markers
const getMarkerColor = (valueScore, isSelected) => {
  if (isSelected) return colors.sunglow;

  const score = valueScore?.score || 0;
  if (score >= 85) return colors.sunglow; // Exceptional Value
  if (score >= 70) return '#00C9A7'; // Great Deal (mint green)
  if (score >= 55) return colors.polynesianBlue; // Good Value
  return colors.prussianBlue; // Default
};

// Custom marker icon with Hendrie's colors
const createCustomIcon = (isSelected, valueScore) => {
  const markerColor = getMarkerColor(valueScore, isSelected);

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: 32px;
        height: 32px;
        background: ${markerColor};
        border: 3px solid ${colors.white};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background: ${colors.white};
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

function MapUpdater({ warehouses }) {
  const map = useMap();

  React.useEffect(() => {
    if (warehouses.length > 0) {
      const bounds = warehouses.map(w => [w.lat, w.lng]);
      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
      }
    }
  }, [warehouses, map]);

  return null;
}

export default function WarehouseMap({ warehouses, selectedWarehouse, onWarehouseClick }) {
  const defaultCenter = [39.8283, -98.5795]; // Center of USA
  const defaultZoom = 4;

  return (
    <div style={{
      height: '600px',
      borderRadius: '0.75rem',
      overflow: 'hidden',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: `2px solid ${colors.gray[200]}`,
      position: 'relative'
    }}>
      {/* Value Score Legend */}
      <div style={{
        position: 'absolute',
        top: '1rem',
        right: '1rem',
        zIndex: 1000,
        background: colors.white,
        padding: '1rem',
        borderRadius: '0.5rem',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        border: `2px solid ${colors.gray[200]}`
      }}>
        <div style={{
          fontSize: '0.75rem',
          fontWeight: 700,
          color: colors.oxfordBlue,
          marginBottom: '0.5rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          Value Score
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { icon: '⭐', label: 'Exceptional (85+)', color: colors.sunglow },
            { icon: '💎', label: 'Great Deal (70+)', color: '#00C9A7' },
            { icon: '👍', label: 'Good Value (55+)', color: colors.polynesianBlue }
          ].map((tier, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '16px',
                height: '16px',
                background: tier.color,
                borderRadius: '50%',
                border: `2px solid ${colors.white}`,
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                flexShrink: 0
              }} />
              <span style={{
                fontSize: '0.75rem',
                color: colors.gray[700],
                whiteSpace: 'nowrap'
              }}>
                {tier.icon} {tier.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater warehouses={warehouses} />

        {warehouses.map((warehouse) => {
          // Get value tier for this warehouse
          const score = warehouse.valueScore?.score || 0;
          let valueTier = null;
          if (score >= 85) {
            valueTier = { label: 'Exceptional Value', icon: '⭐', color: colors.sunglow };
          } else if (score >= 70) {
            valueTier = { label: 'Great Deal', icon: '💎', color: '#00C9A7' };
          } else if (score >= 55) {
            valueTier = { label: 'Good Value', icon: '👍', color: colors.polynesianBlue };
          }

          return (
            <Marker
              key={warehouse.vendor_id}
              position={[warehouse.lat, warehouse.lng]}
              icon={createCustomIcon(selectedWarehouse?.vendor_id === warehouse.vendor_id, warehouse.valueScore)}
              eventHandlers={{
                click: () => onWarehouseClick && onWarehouseClick(warehouse)
              }}
            >
              <Popup>
                <div style={{ minWidth: '240px' }}>
                  <h3 style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: colors.oxfordBlue,
                    marginBottom: '0.5rem'
                  }}>
                    {warehouse.vendor_name}
                  </h3>

                  {/* Value Score Badge */}
                  {valueTier && (
                    <div style={{
                      background: valueTier.color,
                      color: colors.white,
                      padding: '0.375rem 0.75rem',
                      borderRadius: '0.375rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                      marginBottom: '0.75rem'
                    }}>
                      <span>{valueTier.icon}</span>
                      {valueTier.label} • {score}/100
                    </div>
                  )}

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: colors.gray[600],
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem'
                  }}>
                    <MapPin size={14} />
                    {warehouse.city}, {warehouse.state} {warehouse.zip}
                    {warehouse.valueScore?.distance && (
                      <span style={{
                        marginLeft: '0.25rem',
                        color: colors.polynesianBlue,
                        fontWeight: 600
                      }}>
                        • {Math.round(warehouse.valueScore.distance)} mi
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  {warehouse.valueScore?.price && (
                    <div style={{
                      marginBottom: '0.75rem',
                      paddingBottom: '0.75rem',
                      borderBottom: `1px solid ${colors.gray[200]}`
                    }}>
                      <div style={{
                        fontSize: '1.25rem',
                        fontWeight: 900,
                        color: colors.polynesianBlue
                      }}>
                        ${warehouse.valueScore.price.toFixed(2)}
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 400,
                          color: colors.gray[600]
                        }}>
                          /pallet/mo
                        </span>
                      </div>
                    </div>
                  )}

                  {warehouse.category_capabilities && (
                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{
                        fontSize: '0.75rem',
                        color: colors.gray[500],
                        marginBottom: '0.25rem',
                        fontWeight: 600
                      }}>
                        Capabilities:
                      </div>
                      <div style={{
                        fontSize: '0.75rem',
                        color: colors.gray[600]
                      }}>
                        {warehouse.category_capabilities.slice(0, 2).join(', ')}
                        {warehouse.category_capabilities.length > 2 && ` +${warehouse.category_capabilities.length - 2} more`}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => onWarehouseClick && onWarehouseClick(warehouse)}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      background: valueTier ? colors.sunglow : colors.polynesianBlue,
                      color: valueTier ? colors.oxfordBlue : colors.white,
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.875rem'
                    }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
