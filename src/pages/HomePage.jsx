import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { colors } from '../constants';

export default function HomePage() {
  return (
    <>
      {/* Hero with Video */}
      <section style={{position: 'relative', paddingTop: '6.4rem', paddingBottom: '5rem', padding: '6.4rem 1.5rem 5rem', overflow: 'hidden', minHeight: '100vh', display: 'flex', alignItems: 'center'}}>
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          <video autoPlay loop muted playsInline style={{position: 'absolute', top: '50%', left: '50%', minWidth: '100%', minHeight: '100%', width: 'auto', height: 'auto', transform: 'translate(-50%, -50%)', objectFit: 'cover'}}>
            <source src="/ice.mp4" type="video/mp4" />
          </video>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(0, 34, 61, 0.9) 0%, rgba(17, 71, 134, 0.9) 50%, rgba(0, 47, 86, 0.9) 100%)'}}></div>
        </div>

        <div style={{position: 'absolute', inset: 0, opacity: 0.1, pointerEvents: 'none'}}>
          <div className="animate-float" style={{position: 'absolute', top: '20%', left: '10%', width: '18rem', height: '18rem', backgroundColor: colors.sunglow, borderRadius: '9999px', filter: 'blur(60px)'}}></div>
          <div className="animate-float delay-200" style={{position: 'absolute', bottom: '20%', right: '10%', width: '24rem', height: '24rem', backgroundColor: colors.mintGreen, borderRadius: '9999px', filter: 'blur(60px)'}}></div>
        </div>

        <div style={{position: 'relative', maxWidth: '900px', margin: '0 auto', width: '100%', textAlign: 'center'}}>
          <div style={{color: colors.white}}>
            <div className="animate-fade-in-down" style={{display: 'inline-block', marginBottom: '1.5rem', opacity: 0}}>
              <span style={{backgroundColor: 'rgba(252, 202, 65, 0.2)', color: colors.sunglow, fontSize: '0.875rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.5rem 1rem', borderRadius: '9999px'}}>
                Your Neighborhood Cold Storage Solutions Partner Since 1885
              </span>
            </div>

            <h1 className="animate-fade-in-up delay-100 hero-title" style={{fontSize: '3.75rem', fontWeight: 900, lineHeight: 1.2, marginBottom: '2rem', opacity: 0}}>
              Search & Book <span style={{color: colors.sunglow}}>Cold Storage</span> in Minutes, Not Days
            </h1>

            <p className="animate-fade-in-up delay-200 hero-subtitle" style={{fontSize: '1.25rem', color: '#d1d5db', lineHeight: 1.6, marginBottom: '2.5rem', opacity: 0, maxWidth: '700px', margin: '0 auto 2.5rem'}}>
              Lightning-fast booking connecting you with local cold storage facilities. Emergency access when you need it most. Automated reservations and payments transform fulfillment from days to hours.
            </p>

            <div className="animate-fade-in-up delay-300" style={{display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '3rem', opacity: 0, justifyContent: 'center'}}>
              <Link to="/customers" style={{textDecoration: 'none'}}>
                <button className="hover-scale hover-glow" style={{padding: '1rem 2rem', backgroundColor: colors.sunglow, color: colors.oxfordBlue, fontWeight: 700, fontSize: '1.125rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
                  Find Storage Now
                  <ChevronRight style={{marginLeft: '0.5rem'}} size={20} />
                </button>
              </Link>
              <Link to="/suppliers" style={{textDecoration: 'none'}}>
                <button className="hover-scale" style={{padding: '1rem 2rem', backgroundColor: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', color: colors.white, fontWeight: 700, fontSize: '1.125rem', borderRadius: '0.5rem', border: '1px solid rgba(255, 255, 255, 0.3)', cursor: 'pointer'}}>
                  List Your Space
                </button>
              </Link>
            </div>

            <div className="animate-fade-in-up delay-400 stats-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', paddingTop: '1rem', opacity: 0}}>
              <div style={{textAlign: 'center'}}>
                <div className="animate-pulse" style={{fontSize: '1.875rem', fontWeight: 900, color: colors.sunglow}}>
                  <span>99.999%</span>
                </div>
                <div style={{fontSize: '0.875rem', color: '#d1d5db'}}>Uptime Using AWS</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div className="animate-pulse delay-100" style={{fontSize: '1.875rem', fontWeight: 900, color: colors.sunglow}}>140+</div>
                <div style={{fontSize: '0.875rem', color: '#d1d5db'}}>Years in Cold Storage</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div className="animate-pulse delay-200" style={{fontSize: '1.875rem', fontWeight: 900, color: colors.sunglow}}>24/7</div>
                <div style={{fontSize: '0.875rem', color: '#d1d5db'}}>Emergency Access</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
