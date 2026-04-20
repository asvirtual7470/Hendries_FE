import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Facebook, Instagram, Twitter } from 'lucide-react';
import { colors } from '../constants';

export default function Footer() {
  return (
    <footer style={{backgroundColor: colors.oxfordBlue, color: colors.white, padding: '2rem 1.5rem'}}>
      <div style={{maxWidth: '1280px', margin: '0 auto', textAlign: 'center'}}>
        <div style={{fontSize: '1.25rem', fontWeight: 900, marginBottom: '0.5rem'}}>Hendrie's, Inc.</div>
        <p style={{color: '#9ca3af', marginBottom: '1rem', fontSize: '0.875rem'}}>Your neighborhood cold storage solutions partner since 1885</p>

        {/* Social Media Icons */}
        <div style={{display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1rem'}}>
          <a
            href="https://www.linkedin.com/company/107801726"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: colors.white,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              textDecoration: 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#0077b5';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Linkedin size={20} />
          </a>

          <a
            href="https://www.facebook.com/profile.php?id=61581470369030"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: colors.white,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              textDecoration: 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1877f2';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Facebook size={20} />
          </a>

          <a
            href="https://x.com/HendriesInc"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: colors.white,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              textDecoration: 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#000000';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Twitter size={20} />
          </a>

          <a
            href="https://www.instagram.com/hendriescoldstorage/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: colors.white,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              textDecoration: 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e4405f';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Instagram size={20} />
          </a>
        </div>

        <div style={{display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '0.75rem', flexWrap: 'wrap'}}>
          <Link to="/contact" style={{color: '#9ca3af', textDecoration: 'none', transition: 'color 0.2s', fontSize: '0.875rem'}}>Contact Us</Link>
          <Link to="/terms" style={{color: '#9ca3af', textDecoration: 'none', transition: 'color 0.2s', fontSize: '0.875rem'}}>Terms of Service</Link>
          <Link to="/privacy" style={{color: '#9ca3af', textDecoration: 'none', transition: 'color 0.2s', fontSize: '0.875rem'}}>Privacy Policy</Link>
        </div>
        <p style={{color: '#6b7280', fontSize: '0.75rem', margin: 0}}>&copy; 2025 Hendrie's, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}
