import React, { useState, useEffect, useRef } from 'react';
import { Send, Radio, MessageCircle, ExternalLink, Video } from 'lucide-react';
import { liveAPI, chatAPI } from '../api';

const LiveSession = () => {
  const [live, setLive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState('');
  const [senderName, setSenderName] = useState(localStorage.getItem('gmt_name') || '');
  const [nameSet, setNameSet] = useState(!!localStorage.getItem('gmt_name'));
  const [loading, setLoading] = useState(true);
  const sessionId = useRef(`session_${Date.now()}`);
  const chatEndRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    fetchLive();
    return () => clearInterval(pollRef.current);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchLive = async () => {
    setLoading(true);
    try {
      const res = await liveAPI.getActive();
      setLive(res.data);
      fetchMessages();
      pollRef.current = setInterval(fetchMessages, 3000);
    } catch {
      setLive(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await chatAPI.getMessages(sessionId.current);
      setMessages(res.data.results || res.data);
    } catch {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim() || !nameSet) return;
    const optimistic = {
      id: Date.now(), sender_name: senderName, message: msgText,
      is_admin: false, created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    setMsgText('');
    try {
      await chatAPI.sendMessage({
        session_id: sessionId.current, sender_name: senderName,
        message: msgText, is_admin: false,
      });
    } catch {}
  };

  const setName = (e) => {
    e.preventDefault();
    if (!senderName.trim()) return;
    localStorage.setItem('gmt_name', senderName);
    setNameSet(true);
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', paddingTop: 72, background: 'var(--page-bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%',
          border: '3px solid var(--sage)', borderTopColor: 'transparent',
          animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-mid)' }}>Checking for live sessions…</p>
      </div>
    </div>
  );

  const isZoom = live?.stream_url?.includes('zoom.us') || live?.platform === 'zoom';
  const isTikTok = live?.platform === 'tiktok' || live?.stream_url?.includes('tiktok');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--page-bg)', paddingTop: 90 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
            background: live?.is_active ? 'rgba(27,77,74,0.08)' : 'rgba(138,138,170,0.08)',
            border: `1px solid ${live?.is_active ? 'var(--sage)' : 'rgba(138,138,170,0.3)'}`,
            borderRadius: 100, padding: '6px 18px', marginBottom: 16 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%',
              background: live?.is_active ? 'var(--sage)' : '#C0C0D0',
              animation: live?.is_active ? 'pulse 1.5s infinite' : 'none' }} />
            <span style={{ fontSize: 13, fontWeight: 600,
              color: live?.is_active ? 'var(--teal-dark)' : '#6A6A8A' }}>
              {live?.is_active ? 'LIVE NOW' : 'No Active Session'}
            </span>
          </div>
          <h1 style={{ fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--teal-dark)', marginBottom: 12 }}>
            {live?.is_active ? live.title : 'Live Sessions & Community Chat'}
          </h1>
          {live?.description && (
            <p style={{ color: 'var(--text-mid)', maxWidth: 500, margin: '0 auto' }}>
              {live.description}
            </p>
          )}
        </div>

        <div style={{ display: 'grid',
          gridTemplateColumns: live?.is_active ? '2fr 1fr' : '1fr', gap: 24 }}>

          {/* Stream / Zoom area */}
          {live?.is_active && (
            <div>
              <div style={{ background: '#1A1A2E', borderRadius: 20, overflow: 'hidden',
                aspectRatio: '16/9', display: 'flex', alignItems: 'center',
                justifyContent: 'center', position: 'relative' }}>

                {isZoom ? (
                  /* ── Zoom meeting card ── */
                  <div style={{ textAlign: 'center', color: 'white', padding: '2rem' }}>
                    <div style={{ width: 80, height: 80, borderRadius: '50%',
                      background: '#2D8CFF', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', margin: '0 auto 20px' }}>
                      <Video size={40} color="white" />
                    </div>
                    <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 22,
                      marginBottom: 8, color: 'white' }}>Zoom Session Active</h3>
                    <p style={{ opacity: 0.7, marginBottom: 24, fontSize: 14 }}>
                      Click below to join the live therapy session
                    </p>
                    <a href={live.stream_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
                        background: '#2D8CFF', color: 'white', padding: '14px 28px',
                        borderRadius: 100, fontWeight: 600, fontSize: 15,
                        textDecoration: 'none', transition: 'all 0.2s' }}>
                      Join Zoom Meeting <ExternalLink size={16} />
                    </a>
                    <p style={{ fontSize: 11, opacity: 0.5, marginTop: 16 }}>
                      You'll be placed in a waiting room until the host admits you.
                    </p>
                  </div>
                ) : isTikTok ? (
                  /* ── TikTok card ── */
                  <div style={{ textAlign: 'center', color: 'white' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🎵</div>
                    <p style={{ fontSize: 18, marginBottom: 12 }}>TikTok Live in Progress</p>
                    <a href={live.stream_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
                        background: 'white', color: '#1A1A2E', padding: '12px 24px',
                        borderRadius: 100, fontWeight: 600, fontSize: 14,
                        textDecoration: 'none' }}>
                      Watch on TikTok <ExternalLink size={16} />
                    </a>
                  </div>
                ) : live.stream_url ? (
                  /* ── Embedded stream ── */
                  <iframe src={live.stream_url}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                    allow="camera; microphone; fullscreen" title="Live Stream" />
                ) : (
                  /* ── Generic live placeholder ── */
                  <div style={{ textAlign: 'center', color: 'white' }}>
                    <Radio size={48} style={{ marginBottom: 12, color: 'var(--sage)' }} />
                    <p style={{ fontSize: 16 }}>Live session in progress</p>
                    <p style={{ fontSize: 13, opacity: 0.5, marginTop: 8 }}>Interact via chat →</p>
                  </div>
                )}

                {/* LIVE badge */}
                <div style={{ position: 'absolute', top: 16, left: 16,
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)',
                  padding: '6px 14px', borderRadius: 100 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%',
                    background: '#E84545', animation: 'pulse 1s infinite' }} />
                  <span style={{ color: 'white', fontSize: 12, fontWeight: 600 }}>LIVE</span>
                </div>
              </div>
            </div>
          )}

          {/* Chat panel */}
          <div style={{ background: 'var(--card-bg)', borderRadius: 20, overflow: 'hidden',
            boxShadow: 'var(--shadow-soft)', display: 'flex', flexDirection: 'column',
            height: live?.is_active ? 520 : 600 }}>

            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(27,77,74,0.10)',
              display: 'flex', alignItems: 'center', gap: 10 }}>
              <MessageCircle size={18} color="var(--sage)" />
              <span style={{ fontWeight: 600, color: 'var(--teal-dark)', fontSize: 15 }}>
                Community Chat
              </span>
              <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-light)' }}>
                {messages.length} messages
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-light)' }}>
                  <MessageCircle size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
                  <p style={{ fontSize: 14 }}>Be the first to say hello! 👋</p>
                </div>
              )}
              {messages.map(msg => (
                <div key={msg.id} style={{ marginBottom: 12, display: 'flex',
                  flexDirection: 'column', alignItems: msg.is_admin ? 'flex-start' : 'flex-end' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-light)', marginBottom: 4 }}>
                    {msg.sender_name}
                  </div>
                  <div style={{
                    maxWidth: '80%', padding: '10px 14px',
                    borderRadius: msg.is_admin ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
                    background: msg.is_admin
                      ? 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))'
                      : 'rgba(123,175,158,0.18)',
                    color: msg.is_admin ? 'white' : 'var(--text-dark)', fontSize: 14,
                  }}>
                    {msg.is_admin && (
                      <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 4,
                        opacity: 0.8, letterSpacing: '0.1em' }}>THERAPIST</div>
                    )}
                    {msg.message}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(27,77,74,0.10)' }}>
              {!nameSet ? (
                <form onSubmit={setName} style={{ display: 'flex', gap: 8 }}>
                  <input value={senderName} onChange={e => setSenderName(e.target.value)}
                    placeholder="Enter your name to chat…"
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 100,
                      border: '2px solid rgba(27,77,74,0.2)', outline: 'none',
                      fontSize: 14, fontFamily: 'Inter, sans-serif',
                      background: 'var(--page-bg)' }} />
                  <button type="submit" style={{ background: 'var(--teal-dark)', color: 'white',
                    padding: '10px 20px', borderRadius: 100, fontWeight: 600, fontSize: 13,
                    border: 'none' }}>Join</button>
                </form>
              ) : (
                <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8 }}>
                  <input value={msgText} onChange={e => setMsgText(e.target.value)}
                    placeholder="Type a message…"
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 100,
                      border: '2px solid rgba(27,77,74,0.15)', outline: 'none',
                      fontSize: 14, fontFamily: 'Inter, sans-serif',
                      background: 'var(--page-bg)' }}
                    onFocus={e => e.target.style.borderColor = 'var(--sage)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(27,77,74,0.15)'} />
                  <button type="submit" style={{ background: 'linear-gradient(135deg, var(--sage), var(--teal-dark))',
                    color: 'white', width: 44, height: 44, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, border: 'none' }}>
                    <Send size={16} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* No live session panel */}
        {!live?.is_active && (
          <div style={{ marginTop: 40, background: 'var(--section-dark)',
            borderRadius: 20, padding: '3rem', textAlign: 'center', color: 'white' }}>
            <Radio size={48} style={{ marginBottom: 16, opacity: 0.6 }} />
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 12 }}>
              No live session right now
            </h3>
            <p style={{ opacity: 0.8, marginBottom: 24, maxWidth: 500, margin: '0 auto 24px' }}>
              Follow us on social media to get notified when the next session begins.
              In the meantime, explore our resources or book a one-on-one session.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              {['TikTok 🎵', 'Instagram 📷', 'YouTube ▶️'].map(s => (
                <a key={s} href="#"
                  style={{ background: 'rgba(255,255,255,0.12)', color: 'white',
                    padding: '10px 20px', borderRadius: 100, fontSize: 14, fontWeight: 500,
                    border: '1px solid rgba(255,255,255,0.2)', textDecoration: 'none',
                    transition: 'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}>
                  {s}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
};

export default LiveSession;
