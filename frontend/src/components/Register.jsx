import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const Register = ({ navigate }) => {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!username || !email || !fullName || !phoneNumber || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, full_name: fullName, phone_number: phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || Object.values(data)[0] || 'Registration failed.');
        return;
      }
      await login({ email, password });
      navigate('dashboard');
    } catch (err) {
      setError('Unable to register at this time.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--page-bg)', paddingTop: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ maxWidth: 1000, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: 28, overflow: 'hidden', boxShadow: 'var(--shadow-strong)' }}>
        <div style={{ background: 'var(--section-dark)', color: 'white', padding: '4rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 38, margin: 0, lineHeight: 1.05 }}>Create your account</h2>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: 16, lineHeight: 1.8 }}>Join Gentle Mind Therapy and begin tracking sessions, payments, and self-care tools from one place.</p>
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 18 }}>
              <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#D4EAE3', marginBottom: 8 }}>Commitment fee</div>
              <div style={{ fontSize: 15 }}>Only KSH 500 secures your booking request.</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 18 }}>
              <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em', color: '#D4EAE3', marginBottom: 8 }}>Welcome email</div>
              <div style={{ fontSize: 15 }}>You will receive onboarding guidance right away.</div>
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', padding: '4rem 3rem', display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.16em', color: 'var(--sage)', marginBottom: 10 }}>Register</div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 30, margin: 0, color: 'var(--teal-dark)' }}>Start your journey</h1>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 18 }}>
            {[
              { label: 'Full Name', value: fullName, setter: setFullName, type: 'text' },
              { label: 'Email', value: email, setter: setEmail, type: 'email' },
              { label: 'Username', value: username, setter: setUsername, type: 'text' },
              { label: 'Phone Number', value: phoneNumber, setter: setPhoneNumber, type: 'tel' },
              { label: 'Password', value: password, setter: setPassword, type: 'password' },
              { label: 'Confirm Password', value: confirmPassword, setter: setConfirmPassword, type: 'password' },
            ].map((field) => (
              <label key={field.label} style={{ display: 'grid', gap: 8, fontSize: 13, color: 'var(--text-mid)' }}>
                {field.label}
                <input type={field.type} value={field.value} onChange={(e) => field.setter(e.target.value)} placeholder={field.label} style={{ width: '100%', padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, outline: 'none', fontFamily: 'Inter, sans-serif' }} />
              </label>
            ))}
            {error && <div style={{ color: '#D46464', fontSize: 14 }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', border: 'none', borderRadius: 100, padding: '14px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>{loading ? 'Creating account…' : 'Create Account'}</button>
            <div style={{ fontSize: 13, color: 'var(--text-light)' }}>
              Already have an account? <button type="button" onClick={() => navigate('login')} style={{ background: 'none', border: 'none', color: 'var(--teal-dark)', fontWeight: 700, cursor: 'pointer', padding: 0 }}>Sign in →</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
