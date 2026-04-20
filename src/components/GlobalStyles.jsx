import React from 'react';

export default function GlobalStyles() {
  return (
    <style>{`
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: 'Lato', sans-serif;
      }

      body {
        background: #F9FAFB;
      }

      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes fadeInDown {
        from { opacity: 0; transform: translateY(-30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slideInRight {
        from { opacity: 0; transform: translateX(50px); }
        to { opacity: 1; transform: translateX(0); }
      }
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-20px); }
      }
      @keyframes scaleIn {
        from { opacity: 0; transform: scale(0.9); }
        to { opacity: 1; transform: scale(1); }
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
      @keyframes iconFloat {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-10px) rotate(5deg); }
      }
      @keyframes iconPulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(252, 202, 65, 0.4); }
        50% { transform: scale(1.05); box-shadow: 0 0 20px 10px rgba(252, 202, 65, 0); }
      }
      @keyframes iconSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes slideInLeft {
        from { opacity: 0; transform: translateX(-50px); }
        to { opacity: 1; transform: translateX(0); }
      }
      @keyframes slideInRight {
        from { opacity: 0; transform: translateX(50px); }
        to { opacity: 1; transform: translateX(0); }
      }
      .animate-slide-in-left { animation: slideInLeft 0.8s ease-out forwards; }
      .animate-slide-in-right { animation: slideInRight 0.8s ease-out forwards; }
      .icon-container {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;
      }
      .icon-container::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: translate(-50%, -50%);
        transition: width 0.6s, height 0.6s;
      }
      .icon-container:hover::before {
        width: 100%;
        height: 100%;
      }
      .icon-container:hover {
        transform: translateY(-5px) scale(1.1);
        box-shadow: 0 15px 30px -5px rgba(0, 0, 0, 0.3);
      }
      .icon-float { animation: iconFloat 3s ease-in-out infinite; }
      .icon-pulse { animation: iconPulse 2s ease-in-out infinite; }
      @keyframes shimmer {
        0% { background-position: -1000px 0; }
        100% { background-position: 1000px 0; }
      }

      .animate-fade-in-up { animation: fadeInUp 0.8s ease-out forwards; }
      .animate-fade-in-down { animation: fadeInDown 0.8s ease-out forwards; }
      .animate-slide-in-right { animation: slideInRight 0.8s ease-out forwards; }
      .animate-float { animation: float 3s ease-in-out infinite; }
      .animate-scale-in { animation: scaleIn 0.5s ease-out forwards; }
      .animate-pulse { animation: pulse 2s ease-in-out infinite; }

      .delay-0 { animation-delay: 0s; }
      .delay-1 { animation-delay: 0.1s; }
      .delay-2 { animation-delay: 0.2s; }
      .delay-100 { animation-delay: 0.1s; }
      .delay-200 { animation-delay: 0.2s; }
      .delay-300 { animation-delay: 0.3s; }
      .delay-400 { animation-delay: 0.4s; }

      .hover-lift { transition: transform 0.3s ease, box-shadow 0.3s ease; }
      .hover-lift:hover { transform: translateY(-10px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15); }
      .hover-scale { transition: transform 0.2s ease, box-shadow 0.2s ease; }
      .hover-scale:hover { transform: scale(1.05); box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.2); }
      .hover-glow:hover { box-shadow: 0 0 20px rgba(252, 202, 65, 0.5); }

      input:focus, select:focus, textarea:focus {
        outline: none;
        border-color: #FCCA41;
        box-shadow: 0 0 0 3px rgba(252, 202, 65, 0.2);
      }
      .shimmer {
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        background-size: 1000px 100%;
        animation: shimmer 2s infinite;
      }

      @keyframes spin {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }
      .spinner {
        width: 16px; height: 16px;
        border: 2.5px solid rgba(255,255,255,0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
        flex-shrink: 0;
      }

      /* Sleek thin scrollbar */
      .sleek-scroll::-webkit-scrollbar { width: 4px; height: 4px; }
      .sleek-scroll::-webkit-scrollbar-track { background: transparent; }
      .sleek-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
      .sleek-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      .sleek-scroll { scrollbar-width: thin; scrollbar-color: #cbd5e1 transparent; }
      @media (max-width: 768px) {
        .desktop-only { display: none !important; }
        .mobile-menu { display: block; }
        .hero-grid { grid-template-columns: 1fr !important; }
        .features-grid { grid-template-columns: 1fr !important; }
        .footer-grid { grid-template-columns: 1fr !important; }
        .supplier-benefits-grid { grid-template-columns: 1fr !important; }
        .dashboard-features-grid { grid-template-columns: repeat(2, 1fr) !important; }
        .listing-types-grid { grid-template-columns: 1fr !important; }
        .form-grid-2 { grid-template-columns: 1fr !important; }
        .form-grid-3 { grid-template-columns: 1fr !important; }
        .form-grid-address { grid-template-columns: 1fr !important; }
        .hero-title { font-size: 2rem !important; }
        .hero-subtitle { font-size: 1rem !important; }
        section { padding: 3rem 1rem !important; }
        h2 { font-size: 1.75rem !important; }
        h3 { font-size: 1.5rem !important; }
        .hero-grid > div { padding: 1.5rem !important; }
      }
      @media (min-width: 769px) {
        .mobile-only { display: none !important; }
        .mobile-menu { display: none; }
      }
      @media (max-width: 640px) {
        .stats-grid { grid-template-columns: 1fr !important; gap: 1rem !important; }
        .dashboard-features-grid { grid-template-columns: 1fr !important; }
        h1 { font-size: 1.75rem !important; }
        h2 { font-size: 1.5rem !important; }
        h3 { font-size: 1.25rem !important; }
      }

      @media (max-width: 640px) {
        h1 { font-size: 1.5rem !important; }
        h2 { font-size: 1.25rem !important; }
        h3 { font-size: 1.1rem !important; }
        p { font-size: 0.95rem !important; }
      }
    `}</style>
  );
}
