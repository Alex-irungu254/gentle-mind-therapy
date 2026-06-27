import React from 'react';
import Hero from './Hero';
import Services from './Services';
import Resources from './Resources';

const testimonials = [
  { name: 'Sarah M.', role: 'Individual Client', text: 'Gentle Mind Therapy changed my life. After months of struggling with anxiety, I finally have tools to manage it. Dr. Amina is incredibly patient and understanding.', rating: 5 },
  { name: 'James K.', role: 'Couples Session', text: 'My wife and I were on the verge of separation. The couples counseling gave us a new language to communicate with. We are grateful every day.', rating: 5 },
  { name: 'Aisha N.', role: 'Grief Support', text: 'Losing my mother was devastating. The grief support sessions gave me permission to feel what I felt without judgment. Healing has been possible.', rating: 5 },
];

const HomePage = ({ setCurrentPage }) => (
  <div>
    <Hero setCurrentPage={setCurrentPage} />

    {/* Services preview */}
    <Services setCurrentPage={setCurrentPage} />

    {/* Testimonials */}
    <section style={{ padding: '100px 2rem', background: 'var(--section-dark)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', color: '#D4956A', textTransform: 'uppercase', marginBottom: 12 }}>Testimonials</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'white', lineHeight: 1.2 }}>
            Voices of <em style={{ color: '#D4956A' }}>healing</em>
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {testimonials.map((t, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)', borderRadius: 20, padding: '2rem', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 8px 32px rgba(26,26,30,0.15)' }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>{"⭐".repeat(t.rating)}</div>
              <p style={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.8, marginBottom: 20, fontStyle: 'italic', fontSize: 15 }}>"{t.text}"</p>
              <div>
                <div style={{ color: 'white', fontWeight: 600 }}>{t.name}</div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Resources preview */}
    <Resources />

    {/* My Products — eBooks */}
    <section style={{ padding: '80px 2rem', background: 'var(--warm-white)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', color: 'var(--sage-dark)', textTransform: 'uppercase', marginBottom: 12 }}>My Products</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', color: 'var(--text-dark)', lineHeight: 1.2, marginBottom: 16 }}>
            Self-Help <em style={{ color: 'var(--amber)' }}>eBooks</em>
          </h2>
          <p style={{ color: 'var(--text-mid)', maxWidth: 520, margin: '0 auto', lineHeight: 1.7, fontSize: 15 }}>
            Professionally written guides on mental health, mindfulness, and personal growth — available for instant download.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24, marginBottom: 40 }}>
          {[
            { emoji: '📚', title: 'Managing Anxiety', author: 'Dr. Amina Hassan', price: 499 },
            { emoji: '🧘', title: 'The Art of Mindfulness', author: 'James Kariuki', price: 399 },
            { emoji: '💚', title: 'Healing from Grief', author: 'Sarah Kipchoge', price: 549 },
            { emoji: '🌟', title: 'Relationship Boundaries', author: 'Dr. Amina Hassan', price: 449 },
          ].map((book, i) => (
            <div key={i} style={{
              background: 'var(--card-bg)', borderRadius: 20, overflow: 'hidden',
              boxShadow: 'var(--shadow-soft)', transition: 'all 0.3s ease', cursor: 'pointer',
            }}
              onClick={() => setCurrentPage('ebooks')}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = 'var(--shadow-medium)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-soft)'; }}
            >
              <div style={{
                height: 140, background: 'linear-gradient(135deg, var(--sage-light), var(--teal-light))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64,
              }}>{book.emoji}</div>
              <div style={{ padding: '1.25rem' }}>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 16, color: 'var(--text-dark)', marginBottom: 4, lineHeight: 1.3 }}>{book.title}</h3>
                <div style={{ color: 'var(--amber)', fontSize: 12, marginBottom: 12 }}>By {book.author}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, fontWeight: 700, color: 'var(--teal)' }}>
                    KES {book.price.toLocaleString()}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--sage-dark)', fontWeight: 600 }}>View →</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={() => setCurrentPage('ebooks')}
            style={{
              background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
              color: 'white', padding: '14px 36px', borderRadius: 100,
              fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer',
              boxShadow: '0 6px 24px rgba(123,175,158,0.35)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Browse All eBooks →
          </button>
        </div>
      </div>
    </section>

    {/* Wellness tips strip */}
    <section style={{ padding: '80px 2rem', background: 'var(--card-bg)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#1A1A1E', marginBottom: 16 }}>
          Daily wellness anchors
        </h2>
        <p style={{ color: '#4A4A6A', marginBottom: 48, maxWidth: 480, margin: '0 auto 48px' }}>Simple practices that can shift your mental landscape, one breath at a time.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 }}>
          {[
            { emoji: '🌬️', title: '4-7-8 Breathing', desc: 'Inhale 4s, hold 7s, exhale 8s. Activates calm.' },
            { emoji: '🌅', title: 'Morning Intention', desc: 'Name one thing you are grateful for when you wake.' },
            { emoji: '🚶🏽', title: 'Grounding Walk', desc: 'Notice 5 things you see, 4 you hear, 3 you touch.' },
            { emoji: '📓', title: 'Journaling', desc: '10 minutes of free writing can clear mental clutter.' },
            { emoji: '🤝', title: 'Connection', desc: 'Reach out to one person who matters to you today.' },
          ].map(tip => (
            <div key={tip.title} style={{ background: 'linear-gradient(135deg, var(--card-bg-alt), var(--sage-xlight))', borderRadius: 16, padding: '20px', border: '1px solid rgba(37,99,235,0.15)' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{tip.emoji}</div>
              <h4 style={{ fontFamily: 'Playfair Display, serif', fontSize: 15, color: '#1A1A1E', marginBottom: 6 }}>{tip.title}</h4>
              <p style={{ color: '#4A4A6A', fontSize: 13, lineHeight: 1.6 }}>{tip.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default HomePage;
