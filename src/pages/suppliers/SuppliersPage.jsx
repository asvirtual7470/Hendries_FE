import React, { useState } from 'react';
import { Warehouse, Zap, Shield, TrendingUp, Package } from 'lucide-react';
import { colors } from '../../constants';
const accessKey = import.meta.env.VITE_WEB3FORMS_API_KEY

export default function SuppliersPage() {
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [supplierInfo, setSupplierInfo] = useState({
    facilityName: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    facilityType: '',
    totalCapacity: '',
    temperature: '',
    certifications: '',
    services: '',
    additionalInfo: ''
  });

  const handleSupplierRegistration = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({access_key:accessKey,to_email: "vendors@hendries.co",botcheck: "",
        facilityName: supplierInfo.facilityName,
        email: supplierInfo.email, formType: 'Supplier Registration',
          message: `
                    FacilityName: ${supplierInfo.facilityName}
                    ContactName: ${supplierInfo.contactName}
                    Email: ${supplierInfo.email}
                    Phone: ${supplierInfo.phone}
                    Address: ${supplierInfo.address}
                    City: ${supplierInfo.city}
                    State: ${supplierInfo.state}
                    Zip: ${supplierInfo.zip}
                    FacilityType: ${supplierInfo.facilityType}
                    TotalCapacity: ${supplierInfo.totalCapacity}
                    Temperature: ${supplierInfo.temperature}
                    Certifications: ${supplierInfo.certifications}
                    Services: ${supplierInfo.services}

                    Additional Info:
                    ${supplierInfo.additionalInfo}`
         })
      });
      if (response.ok) {
        alert('Thank you! Our team will review your facility and contact you within 24 hours.');
        setSupplierInfo({ facilityName: '', contactName: '', email: '', phone: '', address: '', city: '', state: '', zip: '', facilityType: '', totalCapacity: '', temperature: '', certifications: '', services: '', additionalInfo: '' });
        setShowSupplierForm(false);
      } else {
        alert('There was an issue. Please try again.');
      }
    } catch (error) {
      alert('There was an issue. Please try again.');
    }
  };

  return (
    <div style={{paddingTop: '80px'}}>
      {/* Supplier Benefits Section */}
      <section style={{padding: '5rem 1.5rem', backgroundColor: colors.aliceBlue}}>
        <div style={{maxWidth: '1280px', margin: '0 auto'}}>
          <div style={{textAlign: 'center', marginBottom: '4rem'}}>
            <div style={{display: 'inline-block', marginBottom: '1rem'}}>
              <span style={{backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.5rem 1rem', borderRadius: '9999px'}}>
                For Cold Storage Suppliers
              </span>
            </div>
            <h2 style={{fontSize: '2.5rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Cold Storage Supplier Solutions</h2>
            <p style={{fontSize: '1.25rem', color: '#6b7280', maxWidth: '48rem', margin: '0 auto 1.5rem'}}>Hendrie's connects perishable goods clientele with cold storage suppliers through intuitive and scalable technology, while leveraging demand demographic insights to bolster global supply infrastructure.</p>
            <p style={{fontSize: '1.125rem', color: colors.polynesianBlue, fontWeight: 700, maxWidth: '48rem', margin: '0 auto'}}>A modern AI and Blockchain assisted solution for cold storage suppliers.</p>
          </div>

          {/* Main Benefits Grid */}
          <div className="supplier-benefits-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '4rem'}}>
            {[
              {
                icon: Warehouse,
                title: 'Automated Marketing',
                animationClass: 'icon-float'
              },
              {
                icon: Zap,
                title: 'Instant Bookings',
                animationClass: 'icon-pulse'
              },
              {
                icon: Shield,
                title: 'Secure Operations',
                animationClass: 'icon-float delay-200'
              },
              {
                icon: TrendingUp,
                title: 'Data-Driven Growth',
                animationClass: 'icon-pulse delay-200'
              }
            ].map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div key={idx} className="hover-lift" style={{position: 'relative', background: `linear-gradient(135deg, ${colors.white} 0%, ${colors.aliceBlue} 100%)`, borderRadius: '1.25rem', padding: '2rem 1.5rem', boxShadow: '0 10px 30px -5px rgba(255, 129, 10, 0.15)', border: `2px solid ${colors.orange}40`, overflow: 'hidden', textAlign: 'center'}}>
                  <div style={{position: 'absolute', top: '-30px', right: '-30px', width: '120px', height: '120px', background: `radial-gradient(circle, ${colors.orange}15 0%, transparent 70%)`, borderRadius: '50%'}}></div>
                  <div style={{position: 'relative', zIndex: 1}}>
                    <div className={`icon-container ${item.animationClass}`} style={{width: '4rem', height: '4rem', background: `linear-gradient(135deg, ${colors.orange} 0%, ${colors.orangeDark} 100%)`, borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: `0 8px 16px -4px ${colors.orange}40`}}>
                      <IconComponent size={28} style={{color: colors.white}} />
                    </div>
                    <h3 style={{fontSize: '1.25rem', fontWeight: 900, color: colors.oxfordBlue, letterSpacing: '-0.02em'}}>{item.title}</h3>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Platform Features */}
          <div style={{marginBottom: '4rem'}}>
            <div style={{textAlign: 'center', marginBottom: '3rem'}}>
              <h3 style={{fontSize: '2rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Everything You Need to Succeed</h3>
              <p style={{fontSize: '1.125rem', color: '#6b7280', maxWidth: '48rem', margin: '0 auto'}}>
                Our platform gives you complete control with powerful tools designed for modern cold storage operations.
              </p>
            </div>
            <div className="features-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem'}}>
              {[
                { title: 'Services Management', description: 'Showcase your full range of cold storage services and capabilities' },
                { title: 'Dynamic Pricing', description: 'Set flexible rates that maximize revenue and fill capacity' },
                { title: 'Live Capacity Tracking', description: 'Real-time inventory management keeps you fully optimized' },
                { title: 'Certifications Display', description: 'Highlight your USDA, FDA, and industry certifications' },
                { title: 'Industry Targeting', description: 'Connect with the right customers in your target markets' },
                { title: 'Payment Integration', description: 'Automated billing and secure payment processing' }
              ].map((feature, idx) => (
                <div key={idx} className="hover-lift" style={{background: colors.white, borderRadius: '1rem', padding: '2rem', boxShadow: '0 4px 15px -2px rgba(0, 0, 0, 0.1)', border: `2px solid ${colors.aliceBlue}`}}>
                  <div className="icon-container icon-pulse" style={{width: '3.5rem', height: '3.5rem', background: `linear-gradient(135deg, ${colors.orange} 0%, ${colors.orangeDark} 100%)`, borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', boxShadow: `0 4px 12px -2px ${colors.orange}40`}}>
                    <Package size={24} style={{color: colors.white}} />
                  </div>
                  <h4 style={{fontSize: '1.25rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '0.75rem'}}>{feature.title}</h4>
                  <p style={{fontSize: '0.9375rem', color: '#6b7280', lineHeight: 1.6}}>{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Who We Connect Section */}
          <div style={{marginBottom: '4rem', position: 'relative', background: `linear-gradient(135deg, ${colors.white} 0%, ${colors.aliceBlue} 100%)`, borderRadius: '1.5rem', padding: '3rem', boxShadow: '0 10px 30px -5px rgba(255, 129, 10, 0.2)', border: `2px solid ${colors.orange}40`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', top: '-60px', right: '-60px', width: '200px', height: '200px', background: `radial-gradient(circle, ${colors.orange}15 0%, transparent 70%)`, borderRadius: '50%'}}></div>
            <div style={{position: 'relative', zIndex: 1}}>
              <div style={{textAlign: 'center', marginBottom: '3rem'}}>
                <div style={{display: 'inline-block', background: `linear-gradient(135deg, ${colors.orange} 0%, ${colors.orangeDark} 100%)`, color: colors.white, fontSize: '0.75rem', fontWeight: 900, letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.5rem 1rem', borderRadius: '9999px', marginBottom: '1rem', boxShadow: `0 4px 12px -2px ${colors.orange}40`}}>
                  Who We Connect
                </div>
                <h3 style={{fontSize: '2rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Your Complete Network</h3>
                <p style={{fontSize: '1.125rem', color: '#6b7280', maxWidth: '48rem', margin: '0 auto'}}>
                  Reach a diverse ecosystem of cold storage clients across industries
                </p>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem'}}>
                {[
                  'Public cold storage facilities, large and small',
                  'Portable cold storage container companies',
                  'Temperature controlled trucking rentals',
                  'On-Demand Emergency Power Suppliers',
                  'Shipping Logistical Brokers',
                  'Hospitals & Universities',
                  'Supermarkets, Chains, Restaurants, Hotels',
                  'Frozen Food & Juice Manufacturers',
                  'Crafts, Chemicals, Botanicals, Textiles Producers',
                  'Federal Agencies, Emergency Services, Military',
                  'Pharmaceutical & Cryogenic Companies',
                  'Import/Export, Freight Forwarding, Distributors',
                  'Food Banks, Charities'
                ].map((item, idx) => (
                  <div key={idx} className="hover-lift" style={{display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '1rem', backgroundColor: colors.white, borderRadius: '0.75rem', boxShadow: '0 2px 8px -2px rgba(0, 0, 0, 0.1)', border: `1px solid ${colors.aliceBlue}`}}>
                    <div style={{width: '1.5rem', height: '1.5rem', backgroundColor: colors.orange, borderRadius: '0.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.125rem', boxShadow: `0 2px 6px -1px ${colors.orange}60`}}>
                      <span style={{fontSize: '0.75rem', color: colors.white, fontWeight: 900}}>✓</span>
                    </div>
                    <span style={{fontSize: '0.9375rem', color: colors.oxfordBlue, lineHeight: 1.5, fontWeight: 600}}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTA for Suppliers */}
          <div style={{textAlign: 'center', marginTop: '4rem', padding: '3rem', backgroundColor: colors.white, borderRadius: '1rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}}>
            <h3 style={{fontSize: '2rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Ready to Fill Your Capacity?</h3>
            <p style={{fontSize: '1.125rem', color: '#6b7280', marginBottom: '2rem', maxWidth: '42rem', margin: '0 auto 2rem'}}>Join thousands of cold storage suppliers who are modernizing their operations and reaching more customers.</p>
            <button className="hover-scale hover-glow" onClick={() => setShowSupplierForm(true)} style={{padding: '1rem 2.5rem', backgroundColor: colors.orange, color: colors.white, fontWeight: 700, fontSize: '1.125rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', boxShadow: '0 10px 20px -5px rgba(255, 129, 10, 0.3)'}}>
              List Your Facility Today
            </button>
            <p style={{fontSize: '0.875rem', color: '#9ca3af', marginTop: '1rem'}}>No setup fees • No monthly costs • Get started in minutes</p>
          </div>
        </div>
      </section>

      {/* Supplier Registration Form Modal */}
      {showSupplierForm && (
        <div style={{position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1.5rem'}} onClick={() => setShowSupplierForm(false)}>
          <div style={{backgroundColor: colors.white, borderRadius: '1rem', padding: '2.5rem', maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto'}} onClick={(e) => e.stopPropagation()}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
              <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue}}>Register Your Facility</h3>
              <button onClick={() => setShowSupplierForm(false)} style={{background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: '#6b7280'}}>×</button>
            </div>
            <form onSubmit={handleSupplierRegistration}>
              <div className="form-grid-2" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
                <input required type="text" placeholder="Facility Name *" value={supplierInfo.facilityName} onChange={(e) => setSupplierInfo({...supplierInfo, facilityName: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
                <input required type="text" placeholder="Contact Name *" value={supplierInfo.contactName} onChange={(e) => setSupplierInfo({...supplierInfo, contactName: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
              </div>
              <div className="form-grid-2" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
                <input required type="email" placeholder="Email *" value={supplierInfo.email} onChange={(e) => setSupplierInfo({...supplierInfo, email: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
                <input required type="tel" placeholder="Phone *" value={supplierInfo.phone} onChange={(e) => setSupplierInfo({...supplierInfo, phone: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
              </div>
              <input required type="text" placeholder="Street Address *" value={supplierInfo.address} onChange={(e) => setSupplierInfo({...supplierInfo, address: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem', marginBottom: '1rem', width: '100%'}} />
              <div className="form-grid-address" style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
                <input required type="text" placeholder="City *" value={supplierInfo.city} onChange={(e) => setSupplierInfo({...supplierInfo, city: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
                <input required type="text" placeholder="State *" value={supplierInfo.state} onChange={(e) => setSupplierInfo({...supplierInfo, state: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
                <input required type="text" placeholder="ZIP *" value={supplierInfo.zip} onChange={(e) => setSupplierInfo({...supplierInfo, zip: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
              </div>
              <div className="form-grid-3" style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
                <select required value={supplierInfo.facilityType} onChange={(e) => setSupplierInfo({...supplierInfo, facilityType: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}}>
                  <option value="">Facility Type *</option>
                  <option value="warehouse">Cold Storage Warehouse</option>
                  <option value="portable">Portable Solutions</option>
                  <option value="backup-power">Backup Power</option>
                </select>
                <input required type="text" placeholder="Total Capacity *" value={supplierInfo.totalCapacity} onChange={(e) => setSupplierInfo({...supplierInfo, totalCapacity: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}} />
                <select required value={supplierInfo.temperature} onChange={(e) => setSupplierInfo({...supplierInfo, temperature: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem'}}>
                  <option value="">Temperature *</option>
                  <option value="freezer">Freezer (-20°F to 0°F)</option>
                  <option value="refrigerated">Refrigerated (32°F to 45°F)</option>
                  <option value="blast-freezer">Blast Freezer</option>
                </select>
              </div>
              <input type="text" placeholder="Certifications (e.g., USDA, FDA)" value={supplierInfo.certifications} onChange={(e) => setSupplierInfo({...supplierInfo, certifications: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem', marginBottom: '1rem', width: '100%'}} />
              <input type="text" placeholder="Services Offered (e.g., Trucking, Repackaging)" value={supplierInfo.services} onChange={(e) => setSupplierInfo({...supplierInfo, services: e.target.value})} style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem', marginBottom: '1rem', width: '100%'}} />
              <textarea placeholder="Additional Information (optional)" value={supplierInfo.additionalInfo} onChange={(e) => setSupplierInfo({...supplierInfo, additionalInfo: e.target.value})} rows="3" style={{padding: '0.75rem', border: '2px solid #e5e7eb', borderRadius: '0.5rem', fontSize: '1rem', width: '100%', marginBottom: '1.5rem', fontFamily: "'Lato', sans-serif"}} />
              <button type="submit" className="hover-scale" style={{width: '100%', padding: '1rem', backgroundColor: colors.orange, color: colors.white, fontWeight: 700, fontSize: '1.125rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer'}}>
                Submit Registration
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

