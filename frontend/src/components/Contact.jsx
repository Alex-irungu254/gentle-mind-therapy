import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // In production, send via API
    setTimeout(() => setSent(true), 500);
  };

  const inputStyle = {
    width: '100%', padding: '13px 16px',
    border: '2px solid rgba(27,77,74,0.2)',
    borderRadius: 12, fontSize: 15, fontFamily: 'Inter, sans-serif',
    background: 'var(--page-bg)', color: '#1A1A2E', outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <div style={{ paddingTop: 90 }}>
      <div style={{ background: 'linear-gradient(160deg, #1A1A1E, var(--teal-dark))', padding: '60px 2rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'white', marginBottom: 12 }}>Get In Touch</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, fontSize: 16 }}>
            We'd love to hear from you. Whether you have questions, want to learn more about our services, or are ready to begin your journey — reach out.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 60, alignItems: 'start' }}>

          {/* Contact Info */}
          <div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 26, color: '#1A1A1E', marginBottom: 32 }}>Contact Information</h2>
            {[
              { icon: MapPin, label: 'Location', value: 'Westlands, Nairobi, Kenya\nKilimani Road, Suite 4B' },
              { icon: Phone, label: 'Phone', value: '+254 720 812 266'},
              { icon: Mail, label: 'Email', value: 'gentlemindtherapycentre@gmail.com' },
              { icon: Clock, label: 'Hours', value: 'Mon–Fri: 8am – 7pm\nSat: 9am – 4pm' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, rgba(37,99,235,0.2), rgba(26,26,30,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <item.icon size={20} color="#1A1A1E" />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#D4956A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ color: '#4A4A6A', lineHeight: 1.6, fontSize: 14, whiteSpace: 'pre-line' }}>{item.value}</div>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 40 }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#1A1A1E', marginBottom: 16 }}>Follow Us</h3>
              <div style={{ display: 'flex', gap: 12 }}>
                {[{ name: 'TikTok', icon: '🎵' }, { name: 'Instagram', icon: '📷' }, { name: 'Facebook', icon: '📘' }, { name: 'YouTube', icon: '▶️' }, { name: 'Twitter', icon: '🐦' }].map(s => (
                  <a key={s.name} href="#" title={s.name} style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--page-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, textDecoration: 'none', transition: 'all 0.2s', border: '1px solid rgba(37,99,235,0.2)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#1A1A1E'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#F8F6F2'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div style={{ background: 'white', borderRadius: 24, padding: '2.5rem', boxShadow: '0 8px 40px rgba(26,26,30,0.1)' }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>💚</div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, color: '#1A1A1E', marginBottom: 8 }}>Message Sent!</h3>
                <p style={{ color: '#4A4A6A', marginBottom: 24 }}>Thank you for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }} style={{ background: '#1A1A1E', color: 'white', padding: '12px 28px', borderRadius: 100, fontWeight: 600 }}>Send Another</button>
              </div>
            ) : (
              <>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: '#1A1A1E', marginBottom: 24 }}>Send us a Message</h2>
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A6A', marginBottom: 6 }}>Your Name</label>
                      <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Full name" style={inputStyle} onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'} onBlur={e => e.target.style.borderColor = 'rgba(37,99,235,0.2)'} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A6A', marginBottom: 6 }}>Email Address</label>
                      <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="your@email.com" style={inputStyle} onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'} onBlur={e => e.target.style.borderColor = 'rgba(37,99,235,0.2)'} />
                    </div>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A6A', marginBottom: 6 }}>Subject</label>
                    <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="What is this about?" style={inputStyle} onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'} onBlur={e => e.target.style.borderColor = 'rgba(37,99,235,0.2)'} />
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A6A', marginBottom: 6 }}>Message</label>
                    <textarea rows={5} value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="Tell us how we can help you..." style={{ ...inputStyle, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'} onBlur={e => e.target.style.borderColor = 'rgba(37,99,235,0.2)'} />
                  </div>
                  <button type="submit" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%', background: 'linear-gradient(135deg, #D4956A, #C67D4F)', color: '#1A1A1E', padding: '15px', borderRadius: 100, fontWeight: 700, fontSize: 15, boxShadow: '0 6px 20px rgba(212,149,106,0.3)' }}>
                    Send Message <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
