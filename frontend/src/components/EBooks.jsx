import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, Download, ShoppingCart, Star, X, Loader, AlertCircle } from 'lucide-react';
import { ebooksAPI } from '../api';

/* ── helpers ─────────────────────────────────────────────────────────────── */
const Stars = ({ rating }) => {
  const full = Math.round(Number(rating) || 5);
  return (
    <span style={{ color: '#F59E0B', fontSize: 13, letterSpacing: 1 }}>
      {'★'.repeat(Math.min(full, 5))}{'☆'.repeat(Math.max(0, 5 - full))}
    </span>
  );
};

const fallbackBooks = [
  { id: 'f1', title: 'Managing Anxiety', author: 'Dr. Amina Hassan', price: '499.00',
    description: 'Evidence-based techniques to manage anxiety in daily life.', pages: 256, rating: '4.8', review_count: 124, has_file: false, cover_image_url: null },
  { id: 'f2', title: 'The Art of Mindfulness', author: 'James Kariuki', price: '399.00',
    description: 'A beginner-friendly introduction to mindfulness meditation.', pages: 180, rating: '4.9', review_count: 89, has_file: false, cover_image_url: null },
  { id: 'f3', title: 'Healing from Grief', author: 'Sarah Kipchoge', price: '549.00',
    description: 'A compassionate guide to processing loss and rebuilding joy.', pages: 312, rating: '4.7', review_count: 56, has_file: false, cover_image_url: null },
  { id: 'f4', title: 'Relationship Boundaries', author: 'Dr. Amina Hassan', price: '449.00',
    description: 'Set healthy boundaries and improve your relationships.', pages: 220, rating: '4.6', review_count: 102, has_file: false, cover_image_url: null },
];

const coverEmojis = ['📚', '🧘', '💚', '🌟', '📖', '✨', '🎯', '💙'];

/* ── Purchase Modal ──────────────────────────────────────────────────────── */
const PurchaseModal = ({ book, onClose }) => {
  const [form, setForm] = useState({ buyer_name: '', buyer_email: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleBuy = async () => {
    if (!form.buyer_name.trim() || !form.buyer_email.trim()) {
      setError('Please fill in your name and email.'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.buyer_email)) {
      setError('Please enter a valid email address.'); return;
    }
    setLoading(true); setError('');
    try {
      await ebooksAPI.purchase({ ebook: book.id, ...form });
      setDone(true);
    } catch {
      setError('Purchase could not be completed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(26,26,30,0.7)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--warm-white)', borderRadius: 24,
        padding: '2.5rem', width: '100%', maxWidth: 440,
        boxShadow: 'var(--shadow-strong)', position: 'relative',
        animation: 'fadeInUp 0.3s ease',
      }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16,
          background: '#F8F6F2', border: 'none', borderRadius: '50%',
          width: 36, height: 36, cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}><X size={18} color="var(--text-mid)" /></button>

        {done ? (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'var(--teal)', marginBottom: 12 }}>
              Purchase Received!
            </h3>
            <p style={{ color: 'var(--text-mid)', lineHeight: 1.7 }}>
              Thank you! Once your payment is confirmed, you'll receive a download link at <strong>{form.buyer_email}</strong>.
            </p>
            <p style={{ color: 'var(--text-light)', fontSize: 13, marginTop: 12 }}>
              Payment integration coming soon — contact us to complete your purchase.
            </p>
            <button onClick={onClose} style={{
              marginTop: 24, background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
              color: 'white', padding: '12px 32px', borderRadius: 100,
              fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer',
            }}>Close</button>
          </div>
        ) : (
          <>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'var(--teal)', marginBottom: 6 }}>
              Purchase eBook
            </h3>
            <p style={{ color: 'var(--text-mid)', marginBottom: 24, fontSize: 14 }}>
              {book.title} — <strong>KES {Number(book.price).toLocaleString()}</strong>
            </p>

            {error && (
              <div style={{ background: '#FFF0F0', border: '1px solid #F6A8A8', borderRadius: 10,
                padding: '10px 14px', marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
                <AlertCircle size={16} color="#D46464" />
                <span style={{ fontSize: 13, color: '#D46464' }}>{error}</span>
              </div>
            )}

            {[
              { key: 'buyer_name', label: 'Full Name', type: 'text', placeholder: 'Your full name' },
              { key: 'buyer_email', label: 'Email Address', type: 'email', placeholder: 'your@email.com' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600,
                  color: 'var(--text-mid)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {f.label}
                </label>
                <input
                  type={f.type}
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  maxLength={200}
                  style={{
                    width: '100%', padding: '12px 16px',
                    border: '2px solid rgba(123,175,158,0.3)', borderRadius: 12,
                    fontSize: 15, outline: 'none', background: 'white',
                    transition: 'border-color 0.2s', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--sage)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(123,175,158,0.3)'}
                />
              </div>
            ))}

            <div style={{ background: 'rgba(212,149,106,0.08)', border: '1px solid rgba(212,149,106,0.25)',
              borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
              <p style={{ color: 'var(--text-mid)', fontSize: 13, margin: 0 }}>
                📖 After payment confirmation you'll receive an instant download link by email.
                Payment gateway will be integrated shortly.
              </p>
            </div>

            <button
              onClick={handleBuy}
              disabled={loading}
              style={{
                width: '100%', background: loading
                  ? 'rgba(123,175,158,0.5)'
                  : 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
                color: 'white', padding: '14px', borderRadius: 12,
                fontWeight: 600, fontSize: 16, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                transition: 'all 0.2s',
              }}
            >
              {loading ? <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <ShoppingCart size={18} />}
              {loading ? 'Processing…' : `Buy for KES ${Number(book.price).toLocaleString()}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

/* ── Book Detail View ────────────────────────────────────────────────────── */
const BookDetail = ({ book, idx, onBack, onBuy }) => (
  <div style={{ paddingTop: 100, paddingBottom: 60, background: 'var(--page-bg)', minHeight: '100vh' }}>
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 2rem' }}>
      <button onClick={onBack} style={{
        background: 'none', border: 'none', color: 'var(--teal)', fontSize: 15,
        fontWeight: 600, cursor: 'pointer', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 6,
      }}>← Back to Library</button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'start' }}>
        {/* Cover */}
        <div>
          <div style={{
            background: book.cover_image_url ? 'transparent' : 'linear-gradient(135deg, var(--sage-light), var(--teal-light))',
            borderRadius: 24, overflow: 'hidden',
            minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-medium)', marginBottom: 16,
          }}>
            {book.cover_image_url
              ? <img src={book.cover_image_url} alt={book.title} style={{ width: '100%', borderRadius: 24 }} />
              : <span style={{ fontSize: 120 }}>{coverEmojis[idx % coverEmojis.length]}</span>
            }
          </div>
          <p style={{ color: 'var(--text-light)', fontSize: 13, textAlign: 'center' }}>
            {book.pages} pages
          </p>
        </div>

        {/* Details */}
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem,4vw,2.8rem)', color: 'var(--text-dark)', marginBottom: 8 }}>
            {book.title}
          </h1>
          <div style={{ color: 'var(--amber)', fontSize: 14, marginBottom: 16 }}>By {book.author}</div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <Stars rating={book.rating} />
            <span style={{ color: 'var(--text-light)', fontSize: 13 }}>
              {book.rating} · {book.review_count} reviews
            </span>
          </div>

          <p style={{ color: 'var(--text-mid)', fontSize: 16, lineHeight: 1.8, marginBottom: 32 }}>
            {book.description || 'A comprehensive guide to personal growth and wellbeing.'}
          </p>

          <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem', marginBottom: 24, boxShadow: 'var(--shadow-soft)' }}>
            <div style={{ fontSize: 32, fontFamily: 'Playfair Display, serif', fontWeight: 700, color: 'var(--teal)', marginBottom: 16 }}>
              KES {Number(book.price).toLocaleString()}
            </div>
            <button
              onClick={() => onBuy(book)}
              style={{
                width: '100%', background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
                color: 'white', padding: '16px', borderRadius: 12, fontWeight: 600, fontSize: 16,
                border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: 10, transition: 'all 0.2s',
                boxShadow: '0 6px 20px rgba(123,175,158,0.4)',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <ShoppingCart size={20} /> Purchase & Download
            </button>
          </div>

          <div style={{ background: 'rgba(212,149,106,0.08)', border: '1px solid rgba(212,149,106,0.25)',
            borderRadius: 12, padding: '1rem' }}>
            <p style={{ color: 'var(--text-mid)', fontSize: 14, margin: 0 }}>
              📖 After purchase you'll receive an instant download link to your email.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ── Main EBooks Component ───────────────────────────────────────────────── */
const EBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState(null);
  const [purchaseBook, setPurchaseBook] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ebooksAPI.getAll();
      const data = res.data?.results || res.data;
      setBooks(Array.isArray(data) && data.length ? data : fallbackBooks);
    } catch {
      setBooks(fallbackBooks);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (selectedBook) {
    const idx = books.findIndex(b => b.id === selectedBook.id);
    return (
      <>
        <BookDetail book={selectedBook} idx={idx >= 0 ? idx : 0} onBack={() => setSelectedBook(null)} onBuy={setPurchaseBook} />
        {purchaseBook && <PurchaseModal book={purchaseBook} onClose={() => setPurchaseBook(null)} />}
      </>
    );
  }

  return (
    <div style={{ paddingTop: 100, paddingBottom: 60, background: 'var(--page-bg)', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 2rem' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', color: 'var(--sage-dark)', textTransform: 'uppercase', marginBottom: 12 }}>
            Digital Library
          </div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem,4vw,3rem)', color: 'var(--text-dark)', marginBottom: 16 }}>
            Self-Help <em style={{ color: 'var(--amber)' }}>eBooks</em>
          </h1>
          <p style={{ color: 'var(--text-mid)', maxWidth: 580, margin: '0 auto', lineHeight: 1.8, fontSize: 16 }}>
            Access our collection of professionally written eBooks on mental health, wellness, and personal growth.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-light)' }}>
            <Loader size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <p>Loading library…</p>
          </div>
        )}

        {/* Grid */}
        {!loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 28 }}>
            {books.map((book, idx) => (
              <div
                key={book.id}
                style={{
                  background: 'white', borderRadius: 20, overflow: 'hidden',
                  boxShadow: 'var(--shadow-soft)', transition: 'all 0.3s ease',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = 'var(--shadow-medium)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-soft)'; }}
              >
                {/* Cover */}
                <div style={{
                  height: 200, background: 'linear-gradient(135deg, var(--sage-light), var(--teal-light))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
                }}>
                  {book.cover_image_url
                    ? <img src={book.cover_image_url} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ fontSize: 80 }}>{coverEmojis[idx % coverEmojis.length]}</span>
                  }
                </div>

                {/* Info */}
                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 18, color: 'var(--text-dark)', marginBottom: 4, lineHeight: 1.3, minHeight: 50 }}>
                    {book.title}
                  </h3>
                  <div style={{ color: 'var(--amber)', fontSize: 13, marginBottom: 10 }}>By {book.author}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                    <Stars rating={book.rating} />
                    <span style={{ color: 'var(--text-light)', fontSize: 12 }}>({book.review_count})</span>
                  </div>

                  {book.description && (
                    <p style={{ color: 'var(--text-mid)', fontSize: 13, lineHeight: 1.5, marginBottom: 16, flex: 1 }}>
                      {book.description.length > 90 ? book.description.slice(0, 90) + '…' : book.description}
                    </p>
                  )}

                  <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 22, fontWeight: 700, color: 'var(--teal)', marginBottom: 16 }}>
                    KES {Number(book.price).toLocaleString()}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => setPurchaseBook(book)}
                      style={{
                        flex: 1, background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
                        color: 'white', padding: '11px', borderRadius: 10,
                        fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                    >
                      <ShoppingCart size={14} /> Buy
                    </button>
                    <button
                      onClick={() => setSelectedBook(book)}
                      style={{
                        flex: 1, background: 'rgba(123,175,158,0.1)', color: 'var(--sage-dark)',
                        padding: '11px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                        border: '1px solid rgba(123,175,158,0.3)', cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(123,175,158,0.2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(123,175,158,0.1)'}
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {purchaseBook && <PurchaseModal book={purchaseBook} onClose={() => setPurchaseBook(null)} />}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeInUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
};

export default EBooks;
