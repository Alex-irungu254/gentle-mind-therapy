import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Star } from 'lucide-react';

const Hero = ({ setCurrentPage }) => {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3 + 1,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.4 + 0.1,
    }));

    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(123, 175, 158, ${p.opacity})`;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  const words = ['Heal.', 'Breathe.', 'Grow.'];
  const [wordIdx, setWordIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setWordIdx(i => (i + 1) % words.length), 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{
      minHeight: '100vh', position: 'relative', overflow: 'hidden',
      background: 'linear-gradient(160deg, #1A1A1E 0%, #2D2D35 40%, #1B4D4A 70%, #4F8B7A 100%)',
      display: 'flex', alignItems: 'center',
    }}>
      {/* Particle canvas */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.6 }} />

      {/* Breathing circles */}
      {[1, 2, 3].map(i => (
        <div key={i} style={{
          position: 'absolute', right: '8%', top: '50%',
          transform: 'translate(50%, -50%)',
          width: 300 + i * 100, height: 300 + i * 100,
          borderRadius: '50%',
          border: `1px solid rgba(255,255,255,${0.15 - i * 0.03})`,
          animation: `breathe ${3 + i * 0.8}s ease-in-out infinite`,
          animationDelay: `${i * 0.4}s`,
        }} />
      ))}

      {/* Glowing orb */}
      <div style={{
        position: 'absolute', right: '12%', top: '50%',
        transform: 'translate(50%, -50%)',
        width: 280, height: 280, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(212,149,106,0.35) 0%, rgba(155,139,180,0.2) 50%, transparent 70%)',
        filter: 'blur(2px)',
        animation: 'breathe 4s ease-in-out infinite',
      }} />

      {/* Inner orb symbol */}
      <div style={{
        position: 'absolute', right: '12%', top: '50%',
        transform: 'translate(50%, -50%)',
        width: 120, height: 120, borderRadius: '50%',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.05))',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 48,
        animation: 'float 5s ease-in-out infinite',
      }}>
        🌿
      </div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 2rem', paddingTop: 100 }}>
        <div style={{ maxWidth: 620 }}>
          {/* Eyebrow */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 100, padding: '6px 16px', marginBottom: 32,
            animation: mounted ? 'fadeInUp 0.6s ease forwards' : 'none',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#D4956A', animation: 'pulse 2s infinite' }} />
            <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: 500, letterSpacing: '0.05em' }}>
              Professional Mental Health Support
            </span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(3rem, 7vw, 5.5rem)',
            color: 'white', lineHeight: 1.05,
            marginBottom: 16,
            animation: mounted ? 'fadeInUp 0.7s 0.1s ease both' : 'none',
          }}>
            Your mind<br />
            deserves to<br />
            <span style={{
              color: '#D4956A',
              display: 'inline-block',
              animation: 'fadeInUp 0.5s ease both',
              key: wordIdx,
            }}>
              {words[wordIdx]}
            </span>
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.8)', fontSize: 18, lineHeight: 1.8,
            maxWidth: 500, marginBottom: 40,
            animation: mounted ? 'fadeInUp 0.7s 0.2s ease both' : 'none',
          }}>
            At Gentle Mind Therapy, we create a safe, nurturing space where healing begins. 
            Whether you're navigating anxiety, grief, or simply need someone to talk to — we're here.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 56,
            animation: mounted ? 'fadeInUp 0.7s 0.3s ease both' : 'none' }}>
            <button onClick={() => setCurrentPage('booking')} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: '#D4956A', color: '#1A1A1E',
              padding: '16px 32px', borderRadius: 100,
              fontSize: 16, fontWeight: 700,
              boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Book a Session <ArrowRight size={18} />
            </button>
            <button onClick={() => setCurrentPage('live')} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(37,99,235,0.15)', color: 'white',
              padding: '16px 32px', borderRadius: 100,
              fontSize: 16, fontWeight: 600,
              border: '1px solid rgba(37,99,235,0.4)',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.25)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,99,235,0.15)'}
            >
              <Play size={18} /> Join Live Session
            </button>
          </div>

          {/* Social proof */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
            animation: mounted ? 'fadeInUp 0.7s 0.4s ease both' : 'none',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: -6 }}>
              {['👩🏽', '👨🏻', '👩🏿', '👨🏾'].map((e, i) => (
                <div key={i} style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: `hsl(${i * 40 + 150}, 40%, 70%)`,
                  border: '2px solid rgba(255,255,255,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, marginLeft: i > 0 ? -10 : 0,
                }}>{e}</div>
              ))}
            </div>
            <div>
              <div style={{ display: 'flex', gap: 2, marginBottom: 2 }}>
                {[1,2,3,4,5].map(s => <Star key={s} size={14} fill="#D4956A" color="#D4956A" />)}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
                Trusted by <strong style={{ color: 'white' }}>500+</strong> clients in Nairobi
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave divider */}
      <div style={{ position: 'absolute', bottom: -2, left: 0, right: 0 }}>
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 80 }}>
          <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,80 L0,80 Z" fill="#F8F6F2" />
        </svg>
      </div>
    </section>
  );
};

export default Hero;
