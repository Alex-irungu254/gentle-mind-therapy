import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const Login = ({ navigate, returnTo }) => {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    const result = await login({ email, password });
    setLoading(false);
    if (result.success) {
      navigate(returnTo || 'dashboard');
      return;
    }
    setError(result.error || 'Unable to sign in.');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--page-bg)', paddingTop: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ maxWidth: 1000, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: 28, overflow: 'hidden', boxShadow: 'var(--shadow-strong)' }}>
        <div style={{ background: 'var(--section-dark)', color: 'white', padding: '4rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 38, margin: 0, lineHeight: 1.05 }}>Welcome Back</h2>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: 16, lineHeight: 1.8 }}>Access your dashboard, manage bookings, pay commitment fees, and continue your mental wellness journey.</p>
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 18 }}>
              <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#D4EAE3', marginBottom: 8 }}>Secure access</div>
              <div style={{ fontSize: 15 }}>Your account is protected by token-based authentication.</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 18 }}>
              <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#D4EAE3', marginBottom: 8 }}>Book with confidence</div>
              <div style={{ fontSize: 15 }}>Return to booking anytime after login.</div>
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', padding: '4rem 3rem', display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em', color: 'var(--sage)', marginBottom: 10 }}>Sign In</div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 30, margin: 0, color: 'var(--teal-dark)' }}>Enter your account details</h1>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 20 }}>
            <label style={{ display: 'grid', gap: 8, fontSize: 13, color: 'var(--text-mid)' }}>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ width: '100%', padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
            </label>
            <label style={{ display: 'grid', gap: 8, fontSize: 13, color: 'var(--text-mid)' }}>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ width: '100%', padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
            </label>
            {error && <div style={{ color: '#D46464', fontSize: 14 }}>{error}</div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="submit" disabled={loading} style={{ background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', border: 'none', borderRadius: 100, padding: '14px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer', minWidth: 180 }}>{loading ? 'Signing in…' : 'Sign In'}</button>
              <button type="button" onClick={() => navigate('register')} style={{ background: 'transparent', border: '1px solid rgba(27,77,74,0.18)', borderRadius: 100, padding: '14px 24px', color: 'var(--text-dark)', cursor: 'pointer' }}>Create one →</button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-light)' }}>
              <span>Forgot password?</span>
              <span>Need help?</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
