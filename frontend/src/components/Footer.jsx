import React from 'react';
import { Brain, Heart } from 'lucide-react';

const Footer = ({ setCurrentPage }) => {
  const year = new Date().getFullYear();

  const links = {
    'Services': ['Individual Therapy', 'Couples Counseling', 'Anxiety Support', 'Grief Support', 'Group Sessions', 'Online Therapy'],
    'Products': ['eBooks', 'Live Sessions', 'Resources', 'Wellness Tips'],
    'Company': ['About Us', 'Our Approach', 'Testimonials', 'Blog', 'Careers'],
    'Support': ['Contact Us', 'Book a Session', 'FAQ', 'Crisis Line', 'Privacy Policy'],
  };

  const linkPages = {
    'eBooks': 'ebooks',
    'Live Sessions': 'live',
    'Resources': 'resources',
    'Contact Us': 'contact',
    'Book a Session': 'booking',
    'About Us': 'about',
  };

  const socials = [
    { name: 'TikTok', icon: '🎵', url: '#' },
    { name: 'Instagram', icon: '📷', url: '#' },
    { name: 'Facebook', icon: '📘', url: '#' },
    { name: 'YouTube', icon: '▶️', url: '#' },
    { name: 'Twitter/X', icon: '🐦', url: '#' },
  ];

  return (
    <footer style={{ background: '#0F0F1E', color: 'white', paddingTop: 64 }}>
      {/* CTA Banner */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 2rem 64px' }}>
        <div style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.2), rgba(212,149,106,0.15))', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 24, padding: '3rem', textAlign: 'center', marginBottom: 64, boxShadow: '0 8px 32px rgba(37,99,235,0.15)' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', marginBottom: 12, lineHeight: 1.3 }}>
            Ready to begin your <em style={{ color: '#D4956A' }}>healing journey?</em>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px', lineHeight: 1.7 }}>
            Taking the first step is the hardest part. We're here to walk alongside you every step of the way.
          </p>
          <button onClick={() => setCurrentPage('booking')} style={{ background: '#D4956A', color: '#1A1A1E', padding: '14px 36px', borderRadius: 100, fontWeight: 700, fontSize: 15, boxShadow: '0 8px 24px rgba(212,149,106,0.3)', transition: 'transform 0.2s' }}
            onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.target.style.transform = 'translateY(0)'}>
            Book a Session Today
          </button>
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 40, marginBottom: 48 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Brain size={20} color="white" />
              </div>
              <div>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 17, fontWeight: 700 }}>Gentle Mind Therapy</div>
                <div style={{ fontSize: 10, letterSpacing: '0.15em', color: '#7BAF9E', textTransform: 'uppercase' }}>Nairobi, Kenya</div>
              </div>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 1.8, marginBottom: 24 }}>
              Professional mental health support rooted in compassion, dignity, and evidence-based care. Your mind matters.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {socials.map(s => (
                <a key={s.name} href={s.url} title={s.name} style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, transition: 'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <h4 style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D4956A', marginBottom: 20 }}>{section}</h4>
              <ul style={{ listStyle: 'none' }}>
                {items.map(item => (
                  <li key={item} style={{ marginBottom: 12 }}>
                    {linkPages[item] ? (
                      <button onClick={() => setCurrentPage(linkPages[item])}
                        style={{ background: 'none', border: 'none', padding: 0, color: 'rgba(255,255,255,0.6)', fontSize: 14, cursor: 'pointer', transition: 'color 0.2s', fontFamily: 'Inter, sans-serif' }}
                        onMouseEnter={e => e.target.style.color = 'white'}
                        onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.6)'}>{item}</button>
                    ) : (
                      <a href="#" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, transition: 'color 0.2s' }}
                        onMouseEnter={e => e.target.style.color = 'white'}
                        onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.6)'}>{item}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Crisis */}
        <div style={{ background: 'rgba(212,149,106,0.15)', border: '1px solid rgba(212,149,106,0.3)', borderRadius: 12, padding: '16px 24px', marginBottom: 40, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 24 }}>🆘</span>
          <div>
            <div style={{ fontWeight: 600, color: '#D4956A', fontSize: 14, marginBottom: 2 }}>Mental Health Crisis Line (Kenya)</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>If you're in crisis, call Befrienders Kenya: <strong style={{ color: 'white' }}>0722 178 177</strong> · Available 24/7</div>
          </div>
        </div>

        {/* Bottom */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            © {year} Gentle Mind Therapy. Made with <Heart size={14} fill="#D4956A" color="#D4956A" /> in Nairobi. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
              <a key={l} href="#" style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.8)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.4)'}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
