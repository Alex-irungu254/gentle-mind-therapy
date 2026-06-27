import React, { useState, useEffect, useRef, useContext } from 'react';
import { CheckCircle, Clock, Phone, Mail, User, FileText, AlertCircle, Video, RefreshCw, CreditCard, X } from 'lucide-react';
import { bookingAPI, paymentsAPI } from '../api';
import { AuthContext } from '../context/AuthContext';

const GREEN = 'var(--teal-dark)';
const GREEN_MID = 'var(--teal-mid)';
const AMBER = 'var(--amber)';
const PAGE_BG = 'var(--page-bg)';
const CARD_BG = 'var(--card-bg)';

// ── Ticket / success screen ────────────────────────────────────────────────
const TicketScreen = ({ ticket: initial, onReset }) => {
  const [ticket, setTicket] = useState(initial);
  const [polling, setPolling] = useState(false);
  const pollRef = useRef(null);

  // Poll every 30s to catch status changes (Zoom link appearing, etc.)
  useEffect(() => {
    if (!initial?.id) return;
    const poll = async () => {
      try {
        const res = await bookingAPI.statusCheck(initial.id);
        setTicket(res.data);
        if (res.data.status === 'allocated' && res.data.zoom_join_url) {
          clearInterval(pollRef.current); // Got zoom link; stop polling
        }
      } catch {}
    };
    pollRef.current = setInterval(poll, 30000);
    return () => clearInterval(pollRef.current);
  }, [initial?.id]);

  const handleRefresh = async () => {
    setPolling(true);
    try {
      const res = await bookingAPI.statusCheck(initial.id);
      setTicket(res.data);
    } catch {}
    setPolling(false);
  };

  const statusColor = {
    pending: AMBER,
    allocated: 'var(--sage-dark)',
    completed: '#4CAF50',
    cancelled: '#E57373',
  }[ticket.status] || AMBER;

  const statusLabel = {
    pending: '⏳ Awaiting Allocation',
    allocated: '✅ Session Confirmed',
    completed: '🎉 Completed',
    cancelled: '❌ Cancelled',
  }[ticket.status] || ticket.status;

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '2rem', paddingTop: 120, background: PAGE_BG }}>
      <div style={{ background: CARD_BG, borderRadius: 24, padding: '3rem',
        maxWidth: 540, width: '100%', textAlign: 'center',
        boxShadow: 'var(--shadow-strong)', animation: 'fadeInUp 0.5s ease' }}>

        {/* Icon */}
        <div style={{ width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px' }}>
          <CheckCircle size={40} color="white" />
        </div>

        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28,
          color: 'var(--teal-dark)', marginBottom: 8 }}>Booking Confirmed!</h2>
        <p style={{ color: 'var(--text-mid)', marginBottom: 28 }}>
          A confirmation email has been sent to <strong>{ticket.email}</strong>.
        </p>

        {/* Ticket number */}
        <div style={{ background: 'linear-gradient(135deg, var(--sage-xlight), var(--card-bg-alt))',
          borderRadius: 16, padding: '1.5rem', marginBottom: 20,
          border: '1px solid rgba(27,77,74,0.12)' }}>
          <div style={{ fontSize: 12, color: GREEN, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 4 }}>
            Ticket Number
          </div>
          <div style={{ fontSize: 48, fontFamily: 'Playfair Display, serif',
            fontWeight: 700, color: 'var(--teal-dark)', lineHeight: 1 }}>
            #{ticket.ticket_number}
          </div>
        </div>

        {/* Details */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          {[
            { label: 'Name', value: ticket.full_name },
            { label: 'Queue', value: `#${ticket.queue_position}` },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: PAGE_BG, borderRadius: 12,
              padding: '12px 16px', textAlign: 'left' }}>
              <div style={{ fontSize: 11, color: 'var(--text-light)', marginBottom: 3,
                textTransform: 'uppercase', fontWeight: 600 }}>{label}</div>
              <div style={{ fontWeight: 600, color: 'var(--teal-dark)', fontSize: 15 }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Status badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 8, background: `${statusColor}15`, border: `1px solid ${statusColor}40`,
          borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%',
            background: statusColor, animation: ticket.status === 'pending' ? 'pulse 2s infinite' : 'none' }} />
          <span style={{ fontWeight: 600, color: statusColor, fontSize: 14 }}>{statusLabel}</span>
          <button onClick={handleRefresh} title="Refresh status"
            style={{ marginLeft: 'auto', background: 'none', border: 'none',
              cursor: 'pointer', color: statusColor, padding: 4 }}>
            <RefreshCw size={14} style={{ animation: polling ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        </div>

        {/* Zoom link — shown once admin allocates with Zoom */}
        {ticket.zoom_join_url && (
          <div style={{ background: 'linear-gradient(135deg, #EBF3FF, #E3F0FF)',
            border: '1px solid rgba(37,99,235,0.2)', borderRadius: 16,
            padding: '1.5rem', marginBottom: 20, textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Video size={18} color="#2563EB" />
              <span style={{ fontWeight: 700, color: '#1A3A7A', fontSize: 14 }}>
                Your Zoom Meeting is Ready
              </span>
            </div>
            {ticket.allocated_time && (
              <p style={{ color: '#3D5A99', fontSize: 13, marginBottom: 12 }}>
                📅 {new Date(ticket.allocated_time).toLocaleString('en-KE', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                  hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi'
                })} (EAT)
              </p>
            )}
            <div style={{ fontSize: 12, color: '#5A7AAA', marginBottom: 12 }}>
              Meeting ID: <strong>{ticket.zoom_meeting_id}</strong>
              {ticket.zoom_password && <span> · Password: <strong>{ticket.zoom_password}</strong></span>}
            </div>
            <a href={ticket.zoom_join_url} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
                background: '#2563EB', color: 'white', padding: '12px 24px',
                borderRadius: 100, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
              <Video size={16} /> Join Zoom Meeting
            </a>
            <p style={{ fontSize: 11, color: '#8A8AAA', marginTop: 10 }}>
              Link becomes active at your scheduled time. Join 5 min early.
            </p>
          </div>
        )}

        {/* Pending hint */}
        {ticket.status === 'pending' && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10,
            background: 'rgba(212,149,106,0.08)', border: '1px solid rgba(212,149,106,0.25)',
            borderRadius: 12, padding: '12px 16px', marginBottom: 24 }}>
            <Clock size={16} color={AMBER} style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: 13, color: 'var(--text-mid)', textAlign: 'left' }}>
              We use a <strong>first-come, first-served</strong> queue. Once your session
              is allocated you'll receive an email with your Zoom link and calendar invite.
            </p>
          </div>
        )}

        <button onClick={onReset} style={{ width: '100%',
          background: 'linear-gradient(135deg, var(--amber), #C67D4F)',
          color: 'white', padding: '14px', borderRadius: 100,
          fontWeight: 600, fontSize: 15, border: 'none',
          boxShadow: '0 6px 20px rgba(212,149,106,0.35)',
          transition: 'all 0.2s' }}>
          Book Another Session
        </button>
      </div>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
};

// ── Payment Modal ──────────────────────────────────────────────────────────
const PaymentModal = ({ form, paymentId, paymentLoading, onConfirm, onCancel }) => {
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const handleConfirmPayment = async () => {
    setConfirmLoading(true);
    setPaymentError('');
    try {
      const res = await paymentsAPI.confirm({
        payment_id: paymentId,
        status: 'success',
        reference: `REF-${Date.now()}`,
      });
      onConfirm(res.data.ticket);
    } catch (err) {
      setPaymentError(err.response?.data?.detail || 'Payment confirmation failed.');
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', zIndex: 1001, padding: '2rem',
    }}>
      <div style={{
        background: 'var(--card-bg)', borderRadius: 24, padding: '2.5rem',
        maxWidth: 520, width: '100%', boxShadow: 'var(--shadow-strong)',
        animation: 'fadeInUp 0.3s ease',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24,
            color: 'var(--teal-dark)', margin: 0 }}>Commitment Fee</h2>
          <button onClick={onCancel} style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 4,
          }}>
            <X size={24} color="var(--text-mid)" />
          </button>
        </div>

        <div style={{
          background: 'rgba(27,77,74,0.08)', borderRadius: 16, padding: '1.5rem',
          marginBottom: 24,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ color: 'var(--text-mid)', fontSize: 14 }}>Session booking fee</span>
            <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--teal-dark)' }}>KSH 500</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-light)' }}>
            💡 This commitment fee secures your place in our queue. Full cost details will be shared after your session.
          </div>
        </div>

        {paymentError && (
          <div style={{
            display: 'flex', gap: 10, background: 'rgba(212,100,100,0.08)',
            border: '1px solid rgba(212,100,100,0.25)', borderRadius: 10,
            padding: '12px 16px', marginBottom: 20,
          }}>
            <AlertCircle size={18} color="#D46464" />
            <p style={{ color: '#D46464', fontSize: 14, margin: 0 }}>{paymentError}</p>
          </div>
        )}

        <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
          <div style={{
            background: 'var(--page-bg)', borderRadius: 12, padding: '12px 16px',
            display: 'flex', gap: 12, alignItems: 'center',
          }}>
            <User size={16} color="var(--sage-dark)" />
            <div style={{ fontSize: 14, color: 'var(--text-mid)' }}>{form.full_name}</div>
          </div>
          <div style={{
            background: 'var(--page-bg)', borderRadius: 12, padding: '12px 16px',
            display: 'flex', gap: 12, alignItems: 'center',
          }}>
            <Mail size={16} color="var(--sage-dark)" />
            <div style={{ fontSize: 14, color: 'var(--text-mid)' }}>{form.email}</div>
          </div>
        </div>

        <button onClick={handleConfirmPayment} disabled={confirmLoading || paymentLoading} style={{
          width: '100%', background: 'linear-gradient(135deg, var(--amber), #C67D4F)',
          color: 'white', padding: '16px', borderRadius: 100, fontSize: 16, fontWeight: 700,
          border: 'none', boxShadow: '0 8px 24px rgba(212,149,106,0.4)',
          transition: 'all 0.3s ease', opacity: confirmLoading || paymentLoading ? 0.7 : 1,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        }}>
          <CreditCard size={18} />
          {confirmLoading || paymentLoading ? 'Processing...' : '💳 Confirm Payment'}
        </button>
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-light)', marginTop: 16 }}>
          🔒 All payments processed securely
        </p>
      </div>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
};

// ── Main booking form ──────────────────────────────────────────────────────
const BookingForm = ({ navigate }) => {
  const { user } = useContext(AuthContext);
  const [form, setForm] = useState({ full_name: '', email: '', phone_number: '', concern: '' });
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentId, setPaymentId] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    if (!user && !ticket) {
      navigate('login', { returnTo: 'booking' });
    }
  }, [user, ticket, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.phone_number) {
      setError('Please fill in all required fields.'); return;
    }
    setLoading(true); setError('');
    try {
      const res = await paymentsAPI.initiate({
        full_name: form.full_name,
        email: form.email,
        phone_number: form.phone_number,
        concern: form.concern,
        amount: 500,
      });
      setPaymentId(res.data.payment_id);
      setShowPaymentModal(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to initiate payment.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentConfirm = (bookingTicket) => {
    setTicket(bookingTicket);
    setShowPaymentModal(false);
    setPaymentId(null);
  };

  const handlePaymentCancel = () => {
    setShowPaymentModal(false);
    setPaymentId(null);
  };

  if (ticket) return <TicketScreen ticket={ticket} onReset={() => { setTicket(null); setForm({ full_name: '', email: '', phone_number: '', concern: '' }); }} />;

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--page-bg)', paddingTop: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, color: 'var(--teal-dark)', marginBottom: 12 }}>Sign In to Book</h2>
          <p style={{ color: 'var(--text-mid)', marginBottom: 28, lineHeight: 1.6 }}>To book a session with us, please create an account or sign in with your existing credentials.</p>
          <button onClick={() => navigate('login', { returnTo: 'booking' })} style={{
            background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white',
            border: 'none', borderRadius: 100, padding: '14px 28px', fontWeight: 700, cursor: 'pointer', marginRight: 12,
          }}>Sign In</button>
          <button onClick={() => navigate('register')} style={{
            background: 'transparent', color: 'var(--teal-dark)', border: '1px solid var(--teal-dark)',
            borderRadius: 100, padding: '14px 28px', fontWeight: 700, cursor: 'pointer',
          }}>Create Account</button>
        </div>
      </div>
    );
  }

  const inputStyle = {
    width: '100%', padding: '14px 16px 14px 48px',
    border: '2px solid rgba(27,77,74,0.18)',
    borderRadius: 12, fontSize: 15, fontFamily: 'Inter, sans-serif',
    background: PAGE_BG, color: 'var(--text-dark)', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
  };

  return (
    <div style={{ minHeight: '100vh', background: PAGE_BG, paddingTop: 100, paddingBottom: 60 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'start' }}>

          {/* Left info */}
          <div style={{ paddingTop: 40 }}>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.15em',
              color: AMBER, textTransform: 'uppercase', marginBottom: 16 }}>
              Schedule Your Session
            </div>
            <h1 style={{ fontFamily: 'Playfair Display, serif',
              fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--teal-dark)',
              marginBottom: 20, lineHeight: 1.2 }}>
              Take the first step<br /><em>toward healing</em>
            </h1>
            <p style={{ color: 'var(--text-mid)', lineHeight: 1.8, marginBottom: 40, fontSize: 16 }}>
              Fill in your details and we'll create your booking ticket. You'll receive a
              confirmation email right away, then a Zoom link once your session is confirmed.
            </p>

            {[
              { icon: '🎫', title: 'Instant Ticket', desc: 'Get your unique ticket number immediately' },
              { icon: '📧', title: 'Email Confirmation', desc: 'Booking confirmation sent right away' },
              { icon: '📅', title: 'Google Calendar', desc: 'Session added to your calendar automatically' },
              { icon: '🎥', title: 'Zoom Meeting', desc: 'Get a personal Zoom link once confirmed' },
              { icon: '⏰', title: 'FIFO Queue', desc: 'Fair first-come, first-served scheduling' },
            ].map(item => (
              <div key={item.title} style={{ display: 'flex', gap: 16, marginBottom: 18 }}>
                <div style={{ fontSize: 22, width: 46, height: 46, background: CARD_BG,
                  borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, boxShadow: 'var(--shadow-soft)' }}>{item.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--teal-dark)', marginBottom: 2 }}>{item.title}</div>
                  <div style={{ color: 'var(--text-light)', fontSize: 13 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Right form */}
          <div style={{ background: CARD_BG, borderRadius: 24, padding: '2.5rem',
            boxShadow: 'var(--shadow-strong)' }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24,
              color: 'var(--teal-dark)', marginBottom: 6 }}>Book Your Session</h2>
            <p style={{ color: 'var(--text-light)', fontSize: 14, marginBottom: 28 }}>
              All fields marked * are required
            </p>

            {error && (
              <div style={{ display: 'flex', gap: 10,
                background: 'rgba(212,100,100,0.08)', border: '1px solid rgba(212,100,100,0.25)',
                borderRadius: 10, padding: '12px 16px', marginBottom: 20 }}>
                <AlertCircle size={18} color="#D46464" />
                <p style={{ color: '#D46464', fontSize: 14 }}>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {[
                { key: 'full_name',    label: 'Full Name *',       Icon: User,  placeholder: 'Enter your full name',    type: 'text' },
                { key: 'email',        label: 'Email Address *',   Icon: Mail,  placeholder: 'your@email.com',           type: 'email' },
                { key: 'phone_number', label: 'Phone Number *',    Icon: Phone, placeholder: '+254 7XX XXX XXX',         type: 'tel' },
              ].map(field => (
                <div key={field.key} style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600,
                    color: 'var(--text-mid)', marginBottom: 8, textTransform: 'uppercase',
                    letterSpacing: '0.06em' }}>{field.label}</label>
                  <div style={{ position: 'relative' }}>
                    <field.Icon size={18} color="var(--sage-dark)"
                      style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                    <input type={field.type} placeholder={field.placeholder}
                      value={form[field.key]}
                      onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                      style={inputStyle}
                      onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(27,77,74,0.18)'} />
                  </div>
                </div>
              ))}

              <div style={{ marginBottom: 28 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600,
                  color: 'var(--text-mid)', marginBottom: 8, textTransform: 'uppercase',
                  letterSpacing: '0.06em' }}>What would you like to discuss?</label>
                <div style={{ position: 'relative' }}>
                  <FileText size={18} color="var(--sage-dark)"
                    style={{ position: 'absolute', left: 14, top: 16 }} />
                  <textarea placeholder="Briefly describe what's on your mind (optional)..."
                    value={form.concern}
                    onChange={e => setForm({ ...form, concern: e.target.value })}
                    rows={4} style={{ ...inputStyle, paddingTop: 14, resize: 'vertical' }}
                    onFocus={e => e.target.style.borderColor = 'var(--teal-dark)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(27,77,74,0.18)'} />
                </div>
              </div>

              <button type="submit" disabled={loading} style={{
                width: '100%',
                background: 'linear-gradient(135deg, var(--amber), #C67D4F)',
                color: 'white', padding: '16px', borderRadius: 100,
                fontSize: 16, fontWeight: 700, border: 'none',
                boxShadow: loading ? 'none' : '0 8px 24px rgba(212,149,106,0.4)',
                transition: 'all 0.3s ease', opacity: loading ? 0.7 : 1,
              }}>
                {loading ? 'Creating your ticket…' : '✨ Confirm Booking'}
              </button>
              <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-light)', marginTop: 16 }}>
                🔒 Your information is safe and confidential
              </p>
            </form>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:768px){.booking-grid{grid-template-columns:1fr !important;}}`}</style>

      {showPaymentModal && (
        <PaymentModal
          form={form}
          paymentId={paymentId}
          paymentLoading={paymentLoading}
          onConfirm={handlePaymentConfirm}
          onCancel={handlePaymentCancel}
        />
      )}
    </div>
  );
};

export default BookingForm;
