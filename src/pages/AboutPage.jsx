import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Globe, TrendingUp } from 'lucide-react';
import { colors } from '../constants';

export default function AboutPage() {
  const timelineRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('timeline-item-visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -100px 0px' }
    );

    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  return (
    <div style={{paddingTop: '80px'}}>
      <style>{`
        @keyframes elegantFadeIn {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes imageReveal {
          from {
            opacity: 0;
            transform: scale(0.95);
            filter: blur(4px);
          }
          to {
            opacity: 1;
            transform: scale(1);
            filter: blur(0);
          }
        }

        @keyframes lineGrow {
          from {
            height: 0;
          }
          to {
            height: 100%;
          }
        }

        @keyframes iconFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes iconPulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 10px 25px -5px rgba(251, 191, 36, 0.4);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 15px 35px -5px rgba(251, 191, 36, 0.6);
          }
        }

        @keyframes iconRotate {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes iconBounce {
          0%, 100% {
            transform: translateY(0) scale(1);
          }
          25% {
            transform: translateY(-8px) scale(1.05);
          }
          50% {
            transform: translateY(0) scale(1);
          }
          75% {
            transform: translateY(-4px) scale(1.02);
          }
        }

        @keyframes yearBadgeSlide {
          0% {
            opacity: 0;
            transform: translateX(-15px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .timeline-item {
          opacity: 0;
          transform: translateY(30px);
        }

        .timeline-item-visible {
          animation: elegantFadeIn 1s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .timeline-item-visible .timeline-image {
          animation: imageReveal 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both;
        }

        .timeline-item-visible .year-badge {
          animation: yearBadgeSlide 0.7s cubic-bezier(0.4, 0, 0.2, 1) 0.15s both;
        }

        .icon-float {
          animation: iconFloat 3s ease-in-out infinite;
        }

        .icon-pulse {
          animation: iconPulse 2s ease-in-out infinite;
        }

        .icon-bounce {
          animation: iconBounce 2.5s ease-in-out infinite;
        }

        .icon-rotate-hover {
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .icon-rotate-hover:hover {
          transform: rotate(360deg);
        }

        .timeline-image {
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .timeline-image::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%);
          opacity: 0;
          transition: opacity 0.6s ease;
          border-radius: inherit;
        }

        .timeline-image:hover {
          transform: translateY(-8px);
          box-shadow: 0 30px 60px -15px rgba(0, 0, 0, 0.3);
        }

        .timeline-image:hover::after {
          opacity: 1;
        }

        .year-badge {
          position: relative;
          overflow: hidden;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .year-badge::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.15);
          transform: translate(-50%, -50%);
          transition: width 0.8s ease, height 0.8s ease;
        }

        .year-badge:hover {
          transform: scale(1.03);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .year-badge:hover::before {
          width: 300px;
          height: 300px;
        }

        .story-text {
          opacity: 0.9;
          transition: opacity 0.3s ease;
        }

        .story-text:hover {
          opacity: 1;
        }

        .decorative-line {
          height: 2px;
          background: linear-gradient(90deg, transparent 0%, #fbbf24 50%, transparent 100%);
          margin: 3rem 0;
          opacity: 0.3;
        }

        @media (max-width: 768px) {
          .timeline-image:hover {
            transform: translateY(-4px);
          }
        }
      `}</style>

      {/* About Section */}
      <section style={{padding: '5rem 1.5rem', backgroundColor: colors.oxfordBlue}}>
        <div style={{maxWidth: '900px', margin: '0 auto', textAlign: 'center'}}>
          <div style={{display: 'inline-block', marginBottom: '1.5rem'}}>
            <span style={{backgroundColor: colors.sunglow, color: colors.oxfordBlue, fontSize: '0.875rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.5rem 1rem', borderRadius: '9999px'}}>
              Since 1885
            </span>
          </div>
          <h2 style={{fontSize: '2.5rem', fontWeight: 900, color: colors.white, marginBottom: '1.5rem'}}>140 Years. One Mission.</h2>
          <p style={{fontSize: '1.25rem', color: '#d1d5db', lineHeight: 1.8, marginBottom: '2rem'}}>
            What started with "Pop" Hendries serving Boston is now a cutting-edge platform connecting thousands of businesses nationwide. We're not reinventing cold storage—we're bringing it into the future with real-time visibility, instant booking, and AI-powered emergency access.
          </p>
          <div style={{display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2.5rem'}}>
            <Link to="/customers" style={{textDecoration: 'none'}}>
              <button className="hover-scale hover-glow" style={{padding: '1rem 2.5rem', backgroundColor: colors.sunglow, color: colors.oxfordBlue, fontWeight: 700, fontSize: '1.125rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer'}}>
                Find Storage
              </button>
            </Link>
            <Link to="/suppliers" style={{textDecoration: 'none'}}>
              <button className="hover-scale" style={{padding: '1rem 2.5rem', backgroundColor: 'rgba(255, 255, 255, 0.1)', color: colors.white, fontWeight: 700, fontSize: '1.125rem', borderRadius: '0.5rem', border: '1px solid rgba(255, 255, 255, 0.3)', cursor: 'pointer'}}>
                List Your Facility
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Historical Timeline */}
      <section style={{padding: '5rem 1.5rem', backgroundColor: '#f9fafb'}}>
        <div style={{maxWidth: '1100px', margin: '0 auto'}} ref={timelineRef}>
          <div style={{textAlign: 'center', marginBottom: '5rem'}}>
            <h2 style={{fontSize: '2.5rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Two Family Legacies Built on Frozen Goods - and Big Dreams</h2>
            <p style={{fontSize: '1.25rem', color: '#6b7280', maxWidth: '48rem', margin: '0 auto'}}>
              Little did an ice cream shoppe owner, and a milk wagon family, know that their paths would cross to form something sincerely amazing. Hendrie's has always been about family, hard work, and keeping communities moving!
            </p>
            <p style={{fontSize: '1rem', color: colors.orange, fontWeight: 700, marginTop: '1rem'}}>Over 140 years of cold experience!</p>
          </div>

          {/* Timeline Items with Inline Images */}
          <div style={{position: 'relative'}}>
            {/* 1885 */}
            <div className="timeline-item" style={{marginBottom: '4rem', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap'}}>
              <div style={{flex: '1', minWidth: '300px'}}>
                <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1885</div>
                <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>A Store with a Dream</h3>
                <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>"Pop" Hendries began as a Boston area catering company 140 years ago, transforming into an ice cream manufacturing and frozen storage business with the iconic ice cream parlor frontage we're all familiar with at the turn of the century.</p>
              </div>
              <img src="/history/storefront.jpeg" alt="Hendries Ice Cream Storefront" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '320px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
            </div>

            {/* 1894 */}
            <div className="timeline-item" style={{marginBottom: '4rem', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap', flexDirection: 'row-reverse'}}>
              <div style={{flex: '1', minWidth: '300px'}}>
                <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1894</div>
                <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Humble Beginnings in Boston</h3>
                <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>Around the same time Allan Richard White was born in Boston to Irish immigrants, part of a large family with deep roots in hard work and self-reliance. With a single cow in the backyard, it was the start of the family's growing dairy journey.</p>
              </div>
              <img src="/history/man-with-cows.png" alt="Man with dairy cows" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '300px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
            </div>

            {/* 1908-1913 */}
            <div className="timeline-item" style={{marginBottom: '4rem'}}>
              <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1908–1913</div>
              <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>White Bros. Milk Company Is Born</h3>
              <div style={{display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap'}}>
                <div style={{flex: '1', minWidth: '300px'}}>
                  <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem', marginBottom: '1.5rem'}}>Brothers Allan and Edwin White launched a small milk delivery business, working full-time by 1913, delivering fresh dairy with horse-drawn wagons and a signature baby-faced logo (Donald White, Sr).</p>
                  <img src="/history/white-bros-logo.jpeg" alt="White Bros Logo" className="inline-image" style={{width: '120px', height: 'auto', borderRadius: '50%', boxShadow: '0 10px 20px rgba(0,0,0,0.1)', marginRight: '1rem', float: 'left'}} />
                  <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>The company grew across Massachusetts, Vermont, and New Hampshire. White Brother's Milk was one of the first to pasteurize milk and market ice cream with high-quality branding and packaging.</p>
                </div>
                <img src="/history/hendries-postcard.jpeg" alt="Hendries vintage postcard" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '320px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
              </div>
            </div>

            {/* 1920s-1940s */}
            <div className="timeline-item" style={{marginBottom: '4rem', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap', flexDirection: 'row-reverse'}}>
              <div style={{flex: '1', minWidth: '300px'}}>
                <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1920s–1940s</div>
                <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Two Families Unite</h3>
                <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>During prohibition, ice cream was deemed as a sensible alternative to alcohol. Municipalities encouraged creameries to transition to ice cream for the sake of better communities. With Pop known for his wholesome ice cream parlors, and White Brother's Milk with their distribution lines, the two families came together to create the Hendrie's ice cream name we knew and loved growing up!</p>
              </div>
              <img src="/history/man-in-store.png" alt="Man in ice cream store" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '300px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
            </div>

            {/* 1947-1960s */}
            <div className="timeline-item" style={{marginBottom: '4rem', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap'}}>
              <div style={{flex: '1', minWidth: '300px'}}>
                <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1947–1960s</div>
                <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Second Generation Takes the Reins</h3>
                <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>Allan White, Jr. and his two brothers, Donald and Robert, step in to modernize Hendrie's and acquire several local ice cream manufacturers and warehouses. Focus shifted toward combining frozen food and ice cream distribution—an innovative model for its time.</p>
              </div>
              <img src="/history/product-boxes.jpeg" alt="Hendries product boxes" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '240px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
            </div>

            {/* 1960-1990s */}
            <div className="timeline-item" style={{marginBottom: '4rem', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap', flexDirection: 'row-reverse'}}>
              <div style={{flex: '1', minWidth: '300px'}}>
                <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.orange, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1960–1990's</div>
                <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>A New England Legacy is Made</h3>
                <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem', marginBottom: '1.5rem'}}>Hendrie's became a household name throughout New England and beyond, recognized for its choice to use natural ingredients over the newly designed artificial ones. Its wholesome values kept the company on its path to not only produce fine novelty ice creams but also empower the communities it supported.</p>
                <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>In 1978, Hendrie's led the way for the famous Boston Scooper Bowl supporting the Dana Farber Cancer Institute and Jimmy Fund. Today, the event is the largest all-you-can-eat ice cream event in the United States and has raised millions for cancer research.</p>
              </div>
              <img src="/history/scooper-bowl-structure.jpeg" alt="Boston Scooper Bowl" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '280px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
            </div>

            {/* 1990s-2024 - Hibernation */}
            <div className="timeline-item" style={{marginBottom: '4rem', padding: '2.5rem', backgroundColor: 'rgba(255, 255, 255, 0.7)', borderRadius: '1.5rem', border: `3px dashed ${colors.orange}`}}>
              <div style={{display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap'}}>
                <div style={{flex: '1', minWidth: '300px'}}>
                  <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.oxfordBlue, color: colors.white, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>1990's–2024</div>
                  <h3 style={{fontSize: '1.75rem', fontWeight: 900, color: colors.oxfordBlue, marginBottom: '1rem'}}>Hendrie's Hibernation…</h3>
                  <p style={{color: '#6b7280', lineHeight: 1.8, fontSize: '1.05rem'}}>By the early 1990s, the White brothers had dedicated their lives to establishing Hendrie's as a beloved New England institution. They decided to pass the torch to fellow Scooper Bowl founder, H.P. Hood, who acquired the name and ice cream production operations. Hood committed to preserving the company's legacy—both its manufacturing standards and its role in the local community. However, the Hendrie's story didn't end there…</p>
                </div>
                <img src="/history/fudgsicle.jpeg" alt="Fudgsicle product" className="timeline-image inline-image" style={{flex: '0 0 auto', width: '200px', height: 'auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)'}} />
              </div>
            </div>

            {/* 2025 */}
            <div className="timeline-item" style={{marginBottom: '2rem', padding: '3rem', background: `linear-gradient(135deg, ${colors.polynesianBlue} 0%, ${colors.oxfordBlue} 100%)`, borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'}}>
              <div style={{display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap'}}>
                <img src="/history/hendries-logo.png" alt="Hendries modern logo" className="timeline-image inline-image" style={{width: '200px', height: 'auto', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'}} />
                <div style={{flex: '1', minWidth: '300px'}}>
                  <div className="year-badge" style={{display: 'inline-block', backgroundColor: colors.sunglow, color: colors.oxfordBlue, fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '9999px', marginBottom: '1rem'}}>2025</div>
                  <h3 style={{fontSize: '2rem', fontWeight: 900, color: colors.white, marginBottom: '1rem'}}>Hendrie's Today!</h3>
                  <p style={{color: '#e5e7eb', lineHeight: 1.8, fontSize: '1.05rem', marginBottom: '1rem'}}>After attempting to bring the Boston Scooper Bowl to the South Shore—complete with weather woes and mountains of melting ice cream—Adam White had an epiphany. The youngest of the White family generation saw opportunity in crisis: if finding cold storage was this hard, others must be struggling too.</p>
                  <p style={{color: '#e5e7eb', lineHeight: 1.8, fontSize: '1.05rem'}}>That soggy fundraiser sparked the revival of Hendrie's, reimagined for a new era. The ice cream factories may be gone, but the family's commitment to the frozen goods community endures. Now armed with centralized inventory tracking and tech-forward solutions, Hendrie's solves modern cold storage challenges with the same reliability businesses have trusted for generations.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology with Family Touch */}
      <section style={{padding: '5rem 1.5rem 6rem', backgroundColor: colors.oxfordBlue, position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, opacity: 0.05}}>
          <div style={{position: 'absolute', top: '10%', right: '5%', width: '20rem', height: '20rem', backgroundColor: colors.sunglow, borderRadius: '9999px', filter: 'blur(80px)'}}></div>
          <div style={{position: 'absolute', bottom: '20%', left: '10%', width: '15rem', height: '15rem', backgroundColor: colors.orange, borderRadius: '9999px', filter: 'blur(80px)'}}></div>
        </div>
        <div style={{maxWidth: '1100px', margin: '0 auto', position: 'relative'}}>
          <div style={{textAlign: 'center', marginBottom: '5rem'}}>
            <div style={{display: 'inline-block', padding: '0.5rem 1.5rem', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '9999px', marginBottom: '1.5rem', border: '1px solid rgba(255, 255, 255, 0.2)'}}>
              <span style={{color: colors.sunglow, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase'}}>Built on Trust, Powered by Innovation</span>
            </div>
            <h2 style={{fontSize: 'clamp(2rem, 5vw, 2.75rem)', fontWeight: 900, color: colors.white, marginBottom: '1.5rem', lineHeight: 1.2, letterSpacing: '-0.02em'}}>Your Cold Storage Family,<br/>Now with Modern Solutions</h2>
            <p style={{fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', color: '#d1d5db', maxWidth: '48rem', margin: '0 auto', lineHeight: 1.7, fontWeight: 300}}>
              Just like the White family delivered milk door-to-door with care, we deliver cold storage solutions with the same personal touch—only now, we use cutting-edge technology to serve thousands of businesses nationwide.
            </p>
          </div>

          <div className="tech-cards-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem'}}>
            <style>{`
              @media (max-width: 1024px) {
                .tech-cards-grid {
                  grid-template-columns: repeat(2, 1fr) !important;
                }
              }
              @media (max-width: 640px) {
                .tech-cards-grid {
                  grid-template-columns: 1fr !important;
                }
              }
            `}</style>
            {[
              {
                icon: Shield,
                title: 'Trustworthy & Secure',
                desc: 'Like a handshake between generations, our Tier I cloud security and ZERO-TRUST model protects your business with the same reliability our family built its reputation on.',
                heritage: 'Our Promise Since 1885',
                animationClass: 'icon-pulse'
              },
              {
                icon: Zap,
                title: 'Always There When You Need Us',
                desc: 'Remember when Pop Hendries was there for the community? Our AI identifies emergency cold storage solutions 24/7, preventing spoilage just like we\'ve prevented it for 140 years.',
                heritage: 'Family-Style Service',
                animationClass: 'icon-bounce'
              },
              {
                icon: Globe,
                title: 'Growing With You',
                desc: 'From one milk cow to thousands of facilities—our scalable infrastructure grows with your needs while maintaining that personal, family-owned attention to detail.',
                heritage: 'Built to Last',
                animationClass: 'icon-rotate-hover'
              },
              {
                icon: TrendingUp,
                title: 'Seamlessly Connected',
                desc: 'Just as we connected ice cream parlors to dairy farms, we now connect your operations through AWS, QuickBooks, and WMS integrations—plus optional trucking for complete cold chain solutions.',
                heritage: 'Community First',
                animationClass: 'icon-float'
              }
            ].map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div key={idx} className="hover-lift timeline-item" style={{backgroundColor: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(10px)', borderRadius: '1rem', padding: '1.75rem 1.5rem', border: '1px solid rgba(255, 255, 255, 0.15)', position: 'relative', overflow: 'hidden', minHeight: '320px', display: 'flex', flexDirection: 'column'}}>
                  <div style={{position: 'absolute', top: 0, right: 0, padding: '0.35rem 0.7rem', backgroundColor: colors.orange, borderBottomLeftRadius: '0.75rem', fontSize: '0.6rem', fontWeight: 700, color: colors.white, letterSpacing: '0.05em', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
                    {item.heritage}
                  </div>
                  <div className={`icon-container ${item.animationClass}`} style={{width: '3.5rem', height: '3.5rem', background: `linear-gradient(135deg, ${colors.sunglow} 0%, ${colors.orange} 100%)`, borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', marginTop: '1.5rem', boxShadow: `0 10px 25px -5px ${colors.sunglow}40`}}>
                    <IconComponent size={26} style={{color: colors.oxfordBlue}} />
                  </div>
                  <h3 style={{fontSize: '1.125rem', fontWeight: 900, color: colors.white, marginBottom: '0.875rem', lineHeight: 1.3}}>{item.title}</h3>
                  <p style={{color: '#d1d5db', lineHeight: 1.65, fontSize: '0.875rem', fontWeight: 300, flex: 1}}>{item.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Closing Message */}
          <div style={{marginTop: '5rem', textAlign: 'center', padding: '3rem 2rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '1.5rem', border: `2px solid ${colors.sunglow}30`}}>
            <p style={{fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)', color: colors.white, lineHeight: 1.8, fontWeight: 400, fontStyle: 'italic', maxWidth: '700px', margin: '0 auto'}}>
              "We're not just a tech platform—we're your cold storage family. Whether you're storing a pallet or managing a fleet, you'll always find a safe, welcoming home with Hendrie's."
            </p>
            <div style={{marginTop: '1.5rem', height: '3px', width: '100px', background: `linear-gradient(90deg, ${colors.orange} 0%, ${colors.sunglow} 100%)`, margin: '2rem auto 0'}}></div>
          </div>
        </div>
      </section>
    </div>
  );
}
