import React, { useState, useEffect, useContext } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import logo from '../assets/Icons/log2.jpeg';
import facebookIcon from '../assets/Icons/facebicon.jpeg';
import instagramIcon from "../assets/Icons/instagram.jpeg";
import tiktokIcon from "../assets/Icons/tiktok.png";
import youtubeIcon from "../assets/Icons/youtube.png";

const Navbar = ({ currentPage, setCurrentPage }) => {
  const { user, logout } = useContext(AuthContext);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const handler = () => {
      setSocialOpen(false);
      setDropdownOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const handleSocialToggle = (e) => {
    e.stopPropagation();
    setSocialOpen((prev) => !prev);
    setDropdownOpen(false);
  };

  const handleDropdownToggle = (e) => {
    e.stopPropagation();
    setDropdownOpen((prev) => !prev);
    setSocialOpen(false);
  };

  // Remaining standalone primary links on Desktop
  const primaryLinks = [
    { label: 'Home', page: 'home' },
    { label: 'Services', page: 'services' },
    { label: 'Live Sessions', page: 'live' },
  ];

  // Grouped links inside the "Explore" dropdown container (Contact added here)
  const groupedLinks = [
    { label: 'Resources', page: 'resources' },
    { label: 'eBooks', page: 'ebooks' },
    { label: 'About Us', page: 'about' },
    { label: 'Contact', page: 'contact' },
  ];

  const allMobileLinks = [
    { label: 'Home', page: 'home' },
    { label: 'Services', page: 'services' },
    { label: 'Resources', page: 'resources' },
    { label: 'eBooks', page: 'ebooks' },
    { label: 'Live Sessions', page: 'live' },
    { label: 'About Us', page: 'about' },
    { label: 'Contact', page: 'contact' },
  ];

  const socials = [
    { label: "TikTok", icon: tiktokIcon, url: "#" },
    { label: "Instagram", icon: instagramIcon, url: "#" },
    { label: "Facebook", icon: facebookIcon, url: "#" },
    { label: "YouTube", icon: youtubeIcon, url: "#" },
    {label: "LinkedIn", icon: "https://cdn-icons-png.flaticon.com/512/174/174857.png", url: "#"},
    {label: "x (formerly Twitter)", icon: "https://cdn-icons-png.flaticon.com/512/733/733579.png", url: "#"},
    {label: "whatsapp", icon: "https://cdn-icons-png.flaticon.com/512/733/733585.png", url: "https://whatsapp.com/channel/0029Vb7uh7wDDmFV6JkHo131"},
  ];

  const isGroupActive = groupedLinks.some(link => link.page === currentPage);

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: '#1A1A1E',
      margin: scrolled ? '0' : '20px 0',
      backdropFilter: 'blur(16px)',
      boxShadow: '0 2px 20px rgba(0,0,0,0.2)',
      transition: 'all 0.4s ease',
      padding: '0 2rem',
    }} onClick={() => setUserMenuOpen(false)}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
        
        {/* Logo */}
        <div onClick={() => setCurrentPage('home')} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', height: '100%' }}>
          <div style={{
            width: '5rem', height: '100%', borderRadius: '50%',
            background: 'linear-gradient(135deg, #7BAF9E, #4F8B7A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(123,175,158,0.4)',
           }}>
            <img src={logo} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', background: 'transparent'}} className="logo" alt="Company Logo" />
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.1 }}>Gentle Mind</div>
            <div style={{ fontSize: 10, letterSpacing: '0.15em', color: '#D4956A', textTransform: 'uppercase', fontWeight: 600 }}>Therapy Center</div>
          </div>
        </div>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, position: 'relative' }} className="desktop-nav">
          {primaryLinks.map(link => (
            <button key={link.page} onClick={() => setCurrentPage(link.page)} style={{
              background: currentPage === link.page ? 'rgba(123,175,158,0.2)' : 'transparent',
              color: currentPage === link.page ? '#7BAF9E' : 'rgba(255,255,255,0.7)',
              padding: '8px 14px', borderRadius: 100,
              fontSize: 13, fontWeight: currentPage === link.page ? 600 : 400,
              transition: 'all 0.2s ease', border: 'none', cursor: 'pointer',
            }}
            onMouseEnter={e => { if (currentPage !== link.page) e.target.style.color = '#FFFFFF'; }}
            onMouseLeave={e => { if (currentPage !== link.page) e.target.style.color = 'rgba(255,255,255,0.7)'; }}
            >
              {link.label}
            </button>
          ))}

          {/* Grouped Links Dropdown */}
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <button onClick={handleDropdownToggle} style={{
              background: isGroupActive ? 'rgba(123,175,158,0.2)' : 'transparent',
              color: isGroupActive ? '#7BAF9E' : 'rgba(255,255,255,0.7)',
              padding: '8px 14px', borderRadius: 100,
              fontSize: 13, fontWeight: isGroupActive ? 600 : 400,
              transition: 'all 0.2s ease', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4
            }}>
              Explore <ChevronDown size={14} style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {dropdownOpen && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, marginTop: 8,
                background: '#252529', borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)', minWidth: 160,
                animation: 'slideDown 0.2s ease', zIndex: 1001,
                padding: '6px'
              }}>
                {groupedLinks.map((link) => (
                  <button key={link.page} onClick={() => setCurrentPage(link.page)}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left', padding: '10px 16px',
                      color: currentPage === link.page ? '#7BAF9E' : 'rgba(255,255,255,0.7)',
                      background: currentPage === link.page ? 'rgba(123,175,158,0.1)' : 'transparent',
                      border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 13, transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#FFFFFF'; }}
                    onMouseLeave={e => { 
                      e.currentTarget.style.background = currentPage === link.page ? 'rgba(123,175,158,0.1)' : 'transparent'; 
                      e.currentTarget.style.color = currentPage === link.page ? '#7BAF9E' : 'rgba(255,255,255,0.7)'; 
                    }}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Social + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <button onClick={handleSocialToggle} style={{
              background: 'rgba(255,255,255,0.08)',
              color: 'white', padding: '10px 14px', borderRadius: 100,
              border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer',
              fontSize: 14, fontWeight: 500, transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', gap: 6,
              }}>
                Follow Us
            </button>

            {socialOpen && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 8,
                background: '#252529', borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)', minWidth: 180,
                animation: 'slideDown 0.2s ease', zIndex: 1001,
              }}>
                {socials.map((s, idx) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                      color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: 'all 0.2s',
                      borderBottom: idx < socials.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(123,175,158,0.15)'; e.currentTarget.style.color = '#D4956A'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
                  >
                    <img src={s.icon} alt={s.label} width={20} height={20} style={{ objectFit: 'contain' }} />
                    <span style={{ fontSize: 14 }}>{s.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Book a Session button updated to Teal theme */}
          <button onClick={() => setCurrentPage('booking')} style={{
            background: 'linear-gradient(135deg, #7BAF9E, #4F8B7A)',
            color: '#FFFFFF', padding: '10px 20px', borderRadius: 100,
            fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(123,175,158,0.3)',
            transition: 'transform 0.2s, box-shadow 0.2s, background 0.2s',
          }}
          onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 20px rgba(123,175,158,0.45)'; }}
          onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 14px rgba(123,175,158,0.3)'; }}
          >
            Book a Session
          </button>

          {user ? (
            <div style={{ position: 'relative' }}>
              <button onClick={(e) => { e.stopPropagation(); setUserMenuOpen((open) => !open); }} style={{
                border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.08)', color: 'white', borderRadius: 100,
                padding: '10px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
              }}>
                {user.full_name?.split(' ')[0] || user.username}
                <span style={{ fontSize: 10, transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}>▼</span>
              </button>
              {userMenuOpen && (
                <div style={{ position: 'absolute', top: '110%', right: 0, background: '#252529', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.35)', minWidth: 180, padding: 12, zIndex: 1001 }}>
                  <button onClick={() => { setCurrentPage('dashboard'); setUserMenuOpen(false); }} style={{ width: '100%', border: 'none', background: 'transparent', color: 'white', padding: '12px 12px', textAlign: 'left', borderRadius: 12, cursor: 'pointer' }}>Dashboard</button>
                   {user.is_staff && (
                     <button onClick={() => { setCurrentPage('admin-sessions'); setUserMenuOpen(false); }} style={{ width: '100%', border: 'none', background: 'transparent', color: '#D4956A', padding: '12px 12px', textAlign: 'left', borderRadius: 12, cursor: 'pointer', marginTop: 4 }}>⚙️ Allocate Sessions</button>
                   )}
                  <button onClick={() => { logout(); setCurrentPage('home'); setUserMenuOpen(false); }} style={{ width: '100%', border: 'none', background: 'transparent', color: 'white', padding: '12px 12px', textAlign: 'left', borderRadius: 12, cursor: 'pointer' }}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button onClick={() => setCurrentPage('login')} style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 100, padding: '10px 20px', cursor: 'pointer' }}>Sign In</button>
              <button onClick={() => setCurrentPage('register')} style={{ background: 'linear-gradient(135deg, #D4956A, #C67D4F)', color: '#1A1A1E', border: 'none', borderRadius: 100, padding: '10px 20px', cursor: 'pointer' }}>Get Started</button>
            </div>
          )}

          <button onClick={() => setMobileOpen(!mobileOpen)} style={{ display: 'none', background: 'none', border: 'none', padding: 8, cursor: 'pointer' }} className="mobile-menu-btn">
            {mobileOpen ? <X size={24} color="white" /> : <Menu size={24} color="white" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div style={{
          background: '#252529', backdropFilter: 'blur(20px)',
          padding: '1rem 2rem 2rem', borderTop: '1px solid rgba(123,175,158,0.2)',
          animation: 'slideIn 0.3s ease',
        }}>
          {allMobileLinks.map(link => (
            <button key={link.page} onClick={() => { setCurrentPage(link.page); setMobileOpen(false); }} style={{
              display: 'block', width: '100%', textAlign: 'left',
              padding: '14px 0', background: 'none', border: 'none', cursor: 'pointer',
              color: currentPage === link.page ? '#7BAF9E' : 'rgba(255,255,255,0.7)',
              fontWeight: currentPage === link.page ? 600 : 400,
              fontSize: 16, borderBottom: '1px solid rgba(123,175,158,0.1)',
            }}>
              {link.label}
            </button>
          ))}
          <button onClick={() => { setCurrentPage('booking'); setMobileOpen(false); }} style={{
            marginTop: 16, width: '100%', background: 'linear-gradient(135deg, #7BAF9E, #4F8B7A)',
            color: '#FFFFFF', padding: '14px', borderRadius: 12, fontWeight: 600, fontSize: 16,
            border: 'none', cursor: 'pointer',
          }}>
            Book a Session
          </button>
        </div>
      )}

      <style>{`
        @keyframes slideDown { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideIn { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;