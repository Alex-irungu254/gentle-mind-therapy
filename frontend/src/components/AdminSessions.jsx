import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, Clock, User, Phone, Mail, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { bookingAPI } from '../api';

const AdminSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [allocatedTime, setAllocatedTime] = useState('');
  const [notice, setNotice] = useState(null);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      // Get all pending bookings (queue)
      const res = await bookingAPI.getQueue();
      setSessions(res.data || []);
    } catch (err) {
      console.error('Failed to load sessions:', err);
      setNotice({ type: 'error', msg: 'Failed to load sessions' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  const handleAllocate = async (sessionId) => {
    if (!allocatedTime) {
      setNotice({ type: 'error', msg: 'Please select a time' });
      return;
    }

    setAllocating(true);
    setNotice(null);
    try {
      // Convert local datetime to ISO format with timezone
      const date = new Date(allocatedTime);
      const isoTime = date.toISOString();

      const res = await bookingAPI.allocateTime(sessionId, isoTime);
      
      setNotice({
        type: 'success',
        msg: `Session allocated! Ticket #${res.data.ticket_number} scheduled, user notified.`,
      });
      
      setAllocatedTime('');
      setSelectedSessionId(null);
      
      // Reload sessions
      setTimeout(loadSessions, 1000);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Allocation failed';
      setNotice({ type: 'error', msg: errorMsg });
    } finally {
      setAllocating(false);
    }
  };

  const bgColor = 'var(--card-bg)';
  const primaryColor = 'var(--teal-dark)';
  const pendingColor = 'var(--amber)';
  const successColor = '#4CAF50';

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader size={48} color={primaryColor} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-mid)' }}>Loading sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto', paddingTop: 120 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, color: primaryColor, marginBottom: 8 }}>
          Admin: Session Allocation
        </h1>
        <p style={{ color: 'var(--text-mid)', fontSize: 15 }}>
          Allocate therapy sessions to clients in the queue. They will receive confirmation emails with Zoom links.
        </p>
      </div>

      {/* Notice */}
      {notice && (
        <div style={{
          display: 'flex', gap: 12, padding: '14px 16px',
          background: notice.type === 'success' ? 'rgba(76, 175, 80, 0.08)' : 'rgba(212, 100, 100, 0.08)',
          border: `1px solid ${notice.type === 'success' ? 'rgba(76, 175, 80, 0.25)' : 'rgba(212, 100, 100, 0.25)'}`,
          borderRadius: 10, marginBottom: 20,
        }}>
          {notice.type === 'success' ? (
            <CheckCircle size={18} color={successColor} />
          ) : (
            <AlertCircle size={18} color="#D46464" />
          )}
          <p style={{ margin: 0, color: notice.type === 'success' ? successColor : '#D46464', fontSize: 14 }}>
            {notice.msg}
          </p>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
        <div style={{ background: bgColor, borderRadius: 16, padding: '1.5rem' }}>
          <div style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>
            Pending Sessions
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, color: pendingColor }}>
            {sessions.length}
          </div>
        </div>
        <div style={{ background: bgColor, borderRadius: 16, padding: '1.5rem' }}>
          <div style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 600 }}>
            Allocated Today
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, color: successColor }}>
            0
          </div>
        </div>
      </div>

      {/* Sessions List */}
      {sessions.length === 0 ? (
        <div style={{
          background: bgColor, borderRadius: 16, padding: '2rem',
          textAlign: 'center', color: 'var(--text-mid)',
        }}>
          <CheckCircle size={48} color={successColor} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
          <p style={{ fontSize: 16, marginBottom: 0 }}>No pending sessions 🎉</p>
          <p style={{ fontSize: 14, color: 'var(--text-light)' }}>All clients have been allocated sessions.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {sessions.map(session => (
            <div key={session.id} style={{
              background: bgColor, borderRadius: 16, padding: '1.5rem',
              border: selectedSessionId === session.id ? `2px solid ${primaryColor}` : '1px solid rgba(27,77,74,0.12)',
              transition: 'all 0.2s',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {/* Left: User Info */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%',
                      background: `linear-gradient(135deg, ${primaryColor}, var(--teal-mid))`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: 16,
                    }}>
                      {session.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: primaryColor }}>
                        {session.full_name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-light)' }}>
                        Ticket #{session.ticket_number} • Queue #{session.queue_position}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-mid)' }}>
                      <Mail size={16} />
                      <span>{session.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-mid)' }}>
                      <Phone size={16} />
                      <span>{session.phone_number}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Concern & Status */}
                <div>
                  {session.concern && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-light)', marginBottom: 4, textTransform: 'uppercase' }}>
                        Concern
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-mid)', lineHeight: 1.5 }}>
                        {session.concern}
                      </div>
                    </div>
                  )}
                  <div style={{
                    display: 'inline-block', background: `rgba(212,149,106,0.12)`,
                    color: pendingColor, padding: '6px 12px', borderRadius: 100,
                    fontSize: 12, fontWeight: 600,
                  }}>
                    ⏳ {session.status}
                  </div>
                </div>
              </div>

              {/* Time Allocation Form */}
              {selectedSessionId === session.id && (
                <div style={{
                  background: 'var(--page-bg)', borderRadius: 12, padding: '1.5rem',
                  marginTop: 12, borderTop: `2px solid ${primaryColor}`,
                }}>
                  <label style={{
                    display: 'block', fontSize: 12, fontWeight: 600,
                    color: 'var(--text-mid)', marginBottom: 8, textTransform: 'uppercase',
                  }}>
                    Allocate Session Time
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <input
                      type="datetime-local"
                      value={allocatedTime}
                      onChange={(e) => setAllocatedTime(e.target.value)}
                      style={{
                        padding: '12px 16px', border: '2px solid rgba(27,77,74,0.18)',
                        borderRadius: 8, fontSize: 14, outline: 'none',
                        fontFamily: 'Inter, sans-serif',
                      }}
                      onFocus={(e) => e.target.style.borderColor = primaryColor}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(27,77,74,0.18)'}
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => handleAllocate(session.id)}
                        disabled={allocating}
                        style={{
                          flex: 1, background: `linear-gradient(135deg, var(--amber), #C67D4F)`,
                          color: 'white', border: 'none', borderRadius: 100, fontWeight: 700,
                          cursor: 'pointer', padding: '12px', transition: 'all 0.2s',
                          opacity: allocating ? 0.7 : 1,
                        }}
                      >
                        {allocating ? 'Allocating...' : 'Confirm'}
                      </button>
                      <button
                        onClick={() => setSelectedSessionId(null)}
                        disabled={allocating}
                        style={{
                          flex: 1, background: 'transparent', color: primaryColor,
                          border: `2px solid ${primaryColor}`, borderRadius: 100, fontWeight: 700,
                          cursor: 'pointer', padding: '12px', transition: 'all 0.2s',
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-light)', margin: '12px 0 0' }}>
                    💡 Client will receive confirmation email with Zoom link & calendar invite
                  </p>
                </div>
              )}

              {/* Allocate Button */}
              {selectedSessionId !== session.id && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => {
                      setSelectedSessionId(session.id);
                      setAllocatedTime('');
                    }}
                    style={{
                      background: `linear-gradient(135deg, var(--amber), #C67D4F)`,
                      color: 'white', border: 'none', borderRadius: 100, fontWeight: 700,
                      padding: '10px 16px', cursor: 'pointer', fontSize: 14,
                      transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    <Calendar size={16} />
                    Allocate Session
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default AdminSessions;
