import React, { useEffect, useState } from 'react';
import { Brain, Heart, Wind, Feather, Users, Monitor, ArrowRight } from 'lucide-react';
import { servicesAPI } from '../api';

const iconMap = { brain: Brain, heart: Heart, wind: Wind, feather: Feather, users: Users, monitor: Monitor };

const Services = ({ setCurrentPage }) => {
  const [services, setServices] = useState([]);

  useEffect(() => {
    servicesAPI.getAll()
      .then(r => setServices(r.data.results || r.data))
      .catch(() => {
        setServices([
          { id:1, title:'Individual Therapy',   description:'One-on-one sessions tailored to your unique needs and goals.', icon:'brain',   price:'KSH 3,500', duration:'60 min' },
          { id:2, title:'Couples Counseling',   description:'Strengthen your relationship through guided communication.', icon:'heart',   price:'KSH 5,000', duration:'90 min' },
          { id:3, title:'Anxiety Support',      description:'Evidence-based CBT and mindfulness techniques for calm.', icon:'wind',    price:'KSH 3,500', duration:'60 min' },
          { id:4, title:'Grief Support',        description:'Compassionate support through bereavement and loss.', icon:'feather', price:'KSH 3,000', duration:'60 min' },
          { id:5, title:'Group Sessions',       description:'Healing in community within a safe, guided environment.', icon:'users',   price:'KSH 1,500', duration:'90 min' },
          { id:6, title:'Online Therapy',       description:'Professional support from anywhere — secure and confidential.', icon:'monitor', price:'KSH 3,000', duration:'60 min' },
        ]);
      });
  }, []);

  return (
    <section style={{ padding: '100px 2rem', background: 'var(--page-bg)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em',
            color: 'var(--sage-dark)', textTransform: 'uppercase', marginBottom: 12 }}>
            What We Offer
          </div>
          <h2 style={{ fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--teal-dark)',
            marginBottom: 16, lineHeight: 1.2 }}>
            Services built around <em style={{ color: 'var(--amber)' }}>you</em>
          </h2>
          <p style={{ color: 'var(--text-mid)', maxWidth: 520, margin: '0 auto',
            lineHeight: 1.8, fontSize: 16 }}>
            Every person's journey is different. Our range of therapeutic services ensures
            you receive exactly the support you need.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {services.map((s, i) => {
            const Icon = iconMap[s.icon] || Brain;
            return (
              <div key={s.id} style={{
                background: 'var(--card-bg)',
                borderRadius: 20, padding: '2rem',
                border: '1px solid rgba(27,77,74,0.10)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-soft)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-medium)';
                e.currentTarget.style.borderColor = 'rgba(79,139,122,0.4)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
                e.currentTarget.style.borderColor = 'rgba(27,77,74,0.10)';
              }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: 'linear-gradient(135deg, rgba(123,175,158,0.18), rgba(27,77,74,0.12))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <Icon size={26} color="var(--teal-dark)" />
                </div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 20,
                  color: 'var(--teal-dark)', marginBottom: 10 }}>{s.title}</h3>
                <p style={{ color: 'var(--text-mid)', fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>{s.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--amber)', fontSize: 18 }}>{s.price}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{s.duration} session</div>
                  </div>
                  <button onClick={() => setCurrentPage && setCurrentPage('booking')} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))',
                    color: 'white', padding: '10px 18px', borderRadius: 100,
                    fontSize: 13, fontWeight: 600, border: 'none',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >
                    Book <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
