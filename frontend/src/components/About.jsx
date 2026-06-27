import React from 'react';
import { Award, Heart, Users, Clock } from 'lucide-react';

const About = () => {
  const stats = [
    { icon: Users, value: '500+', label: 'Clients Helped' },
    { icon: Clock, value: '8+', label: 'Years Experience' },
    { icon: Award, value: '15+', label: 'Certifications' },
    { icon: Heart, value: '98%', label: 'Client Satisfaction' },
  ];

  return (
    <div style={{ paddingTop: 90 }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(160deg, #1B4D4A, #4F8B7A)', padding: '80px 2rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', color: '#A8CBBF', textTransform: 'uppercase', marginBottom: 16 }}>Our Story</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: 'white', marginBottom: 20, lineHeight: 1.2 }}>
            Founded on the belief that <em style={{ color: '#D4956A' }}>everyone deserves</em> to feel whole
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 17, lineHeight: 1.8 }}>
            Gentle Mind Therapy was born from a deep conviction: that mental health care should be accessible, 
            compassionate, and deeply human. We're based in Nairobi, serving clients across Kenya and beyond.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background: 'var(--card-bg)', padding: '60px 2rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 32 }}>
          {stats.map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, rgba(123,175,158,0.15), rgba(27,77,74,0.15))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <stat.icon size={26} color="#1B4D4A" />
              </div>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 36, fontWeight: 700, color: '#1B4D4A', marginBottom: 4 }}>{stat.value}</div>
              <div style={{ color: '#8A8AAA', fontSize: 14 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Therapist */}
      <div style={{ padding: '80px 2rem', background: 'var(--page-bg)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          <div>
            <div style={{ width: '100%', aspectRatio: '4/5', background: 'linear-gradient(160deg, #7BAF9E, #1B4D4A)', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>
              🧘🏽‍♀️
            </div>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', color: '#7BAF9E', textTransform: 'uppercase', marginBottom: 12 }}>Meet Your Therapist</div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', color: '#1B4D4A', marginBottom: 16 }}>
              Dr. Amina Wanjiku
            </h2>
            <p style={{ color: '#4A4A6A', lineHeight: 1.8, marginBottom: 20 }}>
              With over 8 years of experience in clinical psychology, Dr. Amina specializes in anxiety, 
              trauma, grief, and relationship therapy. Her approach combines evidence-based therapies 
              like CBT with African-centered healing practices.
            </p>
            <p style={{ color: '#4A4A6A', lineHeight: 1.8, marginBottom: 28 }}>
              Trained at the University of Nairobi and certified by the Kenya Psychological Association, 
              Dr. Amina creates a warm, non-judgmental space where clients feel truly seen and heard.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['CBT Certified', 'Trauma-Informed', 'Mindfulness-Based', 'KPA Member', 'Online Therapy'].map(tag => (
                <span key={tag} style={{ background: 'rgba(123,175,158,0.15)', color: '#1B4D4A', padding: '6px 14px', borderRadius: 100, fontSize: 13, fontWeight: 500 }}>{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div style={{ padding: '80px 2rem', background: 'var(--card-bg)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#1B4D4A', marginBottom: 12 }}>Our Values</h2>
            <p style={{ color: '#4A4A6A', maxWidth: 480, margin: '0 auto' }}>Everything we do flows from these core commitments to you.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 24 }}>
            {[
              { emoji: '🌱', title: 'Growth', desc: 'We believe every person has the capacity to heal, grow, and thrive.' },
              { emoji: '🤝', title: 'Trust', desc: 'Confidentiality and transparency are the foundation of our relationship.' },
              { emoji: '🌍', title: 'Inclusion', desc: 'Mental health support for every background, culture, and identity.' },
              { emoji: '💡', title: 'Evidence-Based', desc: 'Our methods are rooted in proven therapeutic frameworks.' },
            ].map(v => (
              <div key={v.title} style={{ background: 'var(--page-bg)', borderRadius: 16, padding: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{v.emoji}</div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#1B4D4A', marginBottom: 8 }}>{v.title}</h3>
                <p style={{ color: '#4A4A6A', fontSize: 14, lineHeight: 1.6 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
