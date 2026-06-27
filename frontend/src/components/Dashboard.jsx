import React, { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { bookingAPI, paymentsAPI, ebooksAPI } from '../api';

const badgeStyles = (color) => ({
  background: color === 'pending' ? 'rgba(212,149,106,0.15)' : color === 'allocated' ? 'rgba(77,133,110,0.16)' : color === 'cancelled' ? 'rgba(229,115,115,0.16)' : 'rgba(79,139,122,0.16)',
  color: color === 'pending' ? '#D4956A' : color === 'allocated' ? 'var(--sage-dark)' : color === 'cancelled' ? '#E57373' : 'var(--teal-dark)',
  borderRadius: 999, padding: '8px 14px', fontSize: 12, fontWeight: 700,
});

const Dashboard = ({ navigate }) => {
  const { user, logout, updateProfile, changePassword } = useContext(AuthContext);
  const [dashView, setDashView] = useState('overview');
  const [sessions, setSessions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [ebooks, setEbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [profileForm, setProfileForm] = useState({ full_name: '', email: '', phone_number: '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [activeFinancesTab, setActiveFinancesTab] = useState('summary');
  const [activeSessionsTab, setActiveSessionsTab] = useState('upcoming');
  const [periodFilter, setPeriodFilter] = useState('month');
  const [assessmentModal, setAssessmentModal] = useState(null);
  const [assessmentState, setAssessmentState] = useState({ questionIndex: 0, answers: [], showResult: false, score: 0, severity: '', interpretation: '' });
  const [assessmentList] = useState([
    { key: 'anxiety', title: 'Anxiety Assessment', description: 'A quick GAD-7 screening to understand your anxiety level.', count: 7, scale: 3 },
    { key: 'depression', title: 'Depression Screening', description: 'A PHQ-9 style tool to gauge mood and wellbeing.', count: 9, scale: 3 },
    { key: 'stress', title: 'Stress Assessment', description: 'A stress inventory to help you reflect on current pressure.', count: 10, scale: 4 },
  ]);

  useEffect(() => {
    if (!user) {
      navigate('login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [bookingsRes, paymentsRes, ebooksRes] = await Promise.all([
          bookingAPI.getAll(),
          paymentsAPI.getAll(),
          ebooksAPI.getAll(),
        ]);
        setSessions(bookingsRes.data);
        setPayments(paymentsRes.data);
        setEbooks(ebooksRes.data);
        setProfileForm({ full_name: user.full_name, email: user.email, phone_number: user.phone_number });
      } catch (err) {
        setError('Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  const stats = useMemo(() => {
    const confirmed = sessions.filter((s) => ['allocated', 'completed'].includes(s.status)).length;
    const pending = sessions.filter((s) => s.status === 'pending').length;
    const cancelled = sessions.filter((s) => s.status === 'cancelled').length;
    const upcoming = sessions.filter((s) => s.status === 'allocated' && new Date(s.allocated_time) > new Date()).length;
    return { confirmed, pending, cancelled, upcoming };
  }, [sessions]);

  const upcomingSessions = useMemo(() => sessions
    .filter((s) => s.status === 'allocated' && new Date(s.allocated_time) > new Date())
    .sort((a, b) => new Date(a.allocated_time) - new Date(b.allocated_time))
    .slice(0, 3), [sessions]);

  const recentActivity = useMemo(() => {
    return sessions.slice(-5).reverse().map((ticket) => ({
      id: ticket.id,
      label: ticket.status === 'allocated' ? 'Session allocated' : ticket.status === 'pending' ? 'Booking created' : ticket.status === 'cancelled' ? 'Booking cancelled' : 'Session updated',
      date: ticket.created_at,
      icon: ticket.status === 'allocated' ? '📅' : ticket.status === 'pending' ? '🕒' : '❌',
    }));
  }, [sessions]);

  const financeSummary = useMemo(() => {
    const paidPayments = payments.filter((p) => p.status === 'paid');
    const totalPaid = paidPayments.reduce((sum, p) => sum + p.amount, 0);
    const months = Math.max(1, Math.ceil((new Date() - new Date(paidPayments[paidPayments.length - 1]?.created_at || new Date())) / (1000 * 3600 * 24 * 30)));
    return { totalPaid, sessionsPaid: paidPayments.length, averageMonthly: Math.round(totalPaid / months) };
  }, [payments]);

  const monthlySpend = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, idx) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      const label = date.toLocaleString('en-KE', { month: 'short' });
      const amount = payments.filter((p) => new Date(p.created_at).getMonth() === date.getMonth() && new Date(p.created_at).getFullYear() === date.getFullYear() && p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
      return { label, amount };
    });
    const max = Math.max(1, ...months.map((m) => m.amount));
    return { months, max };
  }, [payments]);

  const formatTime = (value) => {
    if (!value) return 'TBD';
    return new Date(value).toLocaleString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Africa/Nairobi' });
  };

  const handleProfileSave = async () => {
    const result = await updateProfile(profileForm);
    if (result.success) {
      setProfileMessage('Profile updated successfully.');
      setTimeout(() => setProfileMessage(''), 3000);
    } else {
      setProfileMessage(result.error || 'Unable to save profile.');
      setTimeout(() => setProfileMessage(''), 3000);
    }
  };

  const handlePasswordSave = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordMessage('New passwords do not match.');
      return;
    }
    if (passwordForm.new_password.length < 8) {
      setPasswordMessage('New password must be at least 8 characters.');
      return;
    }
    const result = await changePassword(passwordForm);
    if (result.success) {
      setPasswordMessage('Password updated successfully.');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } else {
      setPasswordMessage(result.error || 'Unable to update password.');
    }
    setTimeout(() => setPasswordMessage(''), 3000);
  };

  const openReceipt = (payment) => {
    const html = `<!DOCTYPE html><html><head><title>Receipt</title><style>body{font-family:Inter,sans-serif;padding:40px;background:#F4FAF8;color:#1A2E2B;} .card{max-width:600px;margin:auto;background:white;padding:32px;border-radius:24px;box-shadow:0 16px 60px rgba(27,77,74,0.15);} .badge{display:inline-flex;padding:10px 16px;border-radius:999px;background:var(--sage);color:white;font-size:13px;font-weight:700;} table{width:100%;border-collapse:collapse;margin-top:20px;}td{padding:12px 0;border-bottom:1px solid #F0F3F1;}td:first-child{color:#7BAF9E;width:40%;} .title{font-size:24px;font-weight:700;margin-bottom:8px;color:var(--teal-dark);} .footer{margin-top:28px;font-size:13px;color:#6A8E89;}</style></head><body><div class='card'><div class='title'>Receipt</div><div class='badge'>PAID</div><p style='margin:18px 0 4px;'>Commitment Fee — Contact session</p><table><tr><td>Receipt #</td><td>RCT-${String(payment.id).padStart(6,'0')}</td></tr><tr><td>Date</td><td>${new Date(payment.created_at).toLocaleDateString('en-KE')}</td></tr><tr><td>Client</td><td>${payment.full_name}</td></tr><tr><td>Amount</td><td>KSH ${payment.amount.toFixed(2)}</td></tr></table><p class='footer'>Gentle Mind Therapy · Nairobi, Kenya</p></div></body></html>`;
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };

  const handleAssessmentStart = (assessment) => {
    setAssessmentModal(assessment);
    setAssessmentState({ questionIndex: 0, answers: Array(assessment.count).fill(0), showResult: false, score: 0, severity: '', interpretation: '' });
  };

  const handleAnswer = (value) => {
    const answers = [...assessmentState.answers];
    answers[assessmentState.questionIndex] = Number(value);
    setAssessmentState((prev) => ({ ...prev, answers }));
  };

  const handleNextQuestion = () => {
    setAssessmentState((prev) => {
      const nextIndex = prev.questionIndex + 1;
      if (nextIndex >= assessmentModal.count) return prev;
      return { ...prev, questionIndex: nextIndex };
    });
  };

  const handlePrevQuestion = () => {
    setAssessmentState((prev) => ({ ...prev, questionIndex: Math.max(0, prev.questionIndex - 1) }));
  };

  const handleAssessmentSubmit = () => {
    const total = assessmentState.answers.reduce((sum, value) => sum + value, 0);
    const severity = total <= 4 ? 'Minimal' : total <= 9 ? 'Mild' : total <= 14 ? 'Moderate' : 'Severe';
    const interpretation = severity === 'Minimal' ? 'Your responses indicate low distress.' : severity === 'Mild' ? 'There are some areas to watch closely.' : severity === 'Moderate' ? 'Consider speaking with a professional soon.' : 'We recommend booking a session for support.';
    setAssessmentState((prev) => ({ ...prev, showResult: true, score: total, severity, interpretation }));
  };

  const assessmentQuestion = () => `How often in the last two weeks have you been bothered by this symptom? (${assessmentModal?.questionIndex + 1}/${assessmentModal?.count})`;

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--page-bg)', paddingTop: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 90, height: 90, borderRadius: '50%', border: '12px solid rgba(27,77,74,0.15)', borderTopColor: 'var(--teal-dark)', animation: 'spin 1s linear infinite' }} />
        <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--page-bg)', paddingTop: 100, paddingBottom: 80 }}>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 2rem' }}>
        <div style={{ display: 'flex', gap: 24, marginBottom: 30, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 320px', background: 'var(--card-bg)', borderRadius: 24, padding: '2rem', boxShadow: 'var(--shadow-soft)' }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 28, fontWeight: 700 }}>{user.full_name?.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--teal-dark)' }}>{user.full_name}</div>
                <div style={{ color: 'var(--text-mid)', fontSize: 14 }}>{user.email}</div>
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'grid', gap: 8 }}>
              <button onClick={() => setDashView('overview')} style={{ border: 'none', background: dashView === 'overview' ? 'var(--sage)' : 'transparent', color: dashView === 'overview' ? 'white' : 'var(--text-dark)', borderRadius: 16, padding: '12px 16px', textAlign: 'left', width: '100%', cursor: 'pointer' }}>Overview</button>
              <button onClick={() => setDashView('sessions')} style={{ border: 'none', background: dashView === 'sessions' ? 'var(--sage)' : 'transparent', color: dashView === 'sessions' ? 'white' : 'var(--text-dark)', borderRadius: 16, padding: '12px 16px', textAlign: 'left', width: '100%', cursor: 'pointer' }}>My Sessions</button>
              <button onClick={() => setDashView('finances')} style={{ border: 'none', background: dashView === 'finances' ? 'var(--sage)' : 'transparent', color: dashView === 'finances' ? 'white' : 'var(--text-dark)', borderRadius: 16, padding: '12px 16px', textAlign: 'left', width: '100%', cursor: 'pointer' }}>Finances</button>
              <button onClick={() => setDashView('self-assessment')} style={{ border: 'none', background: dashView === 'self-assessment' ? 'var(--sage)' : 'transparent', color: dashView === 'self-assessment' ? 'white' : 'var(--text-dark)', borderRadius: 16, padding: '12px 16px', textAlign: 'left', width: '100%', cursor: 'pointer' }}>Self-Assessment</button>
              <button onClick={() => setDashView('profile')} style={{ border: 'none', background: dashView === 'profile' ? 'var(--sage)' : 'transparent', color: dashView === 'profile' ? 'white' : 'var(--text-dark)', borderRadius: 16, padding: '12px 16px', textAlign: 'left', width: '100%', cursor: 'pointer' }}>Profile</button>
            </div>
            <button onClick={logout} style={{ marginTop: 28, width: '100%', background: 'linear-gradient(135deg, #D4956A, #C67D4F)', color: 'white', border: 'none', borderRadius: 100, padding: '14px 18px', fontWeight: 700, cursor: 'pointer' }}>Logout</button>
          </div>

          <div style={{ flex: '2 1 640px', minHeight: 640, background: 'var(--page-bg)', borderRadius: 24, padding: '2rem', boxShadow: 'var(--shadow-soft)' }}>
            {dashView === 'overview' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 18, marginBottom: 24 }}>
                  {[
                    { label: 'Confirmed Sessions', value: stats.confirmed },
                    { label: 'Pending Sessions', value: stats.pending },
                    { label: 'Cancelled', value: stats.cancelled },
                    { label: 'Upcoming', value: stats.upcoming },
                  ].map((stat) => (
                    <div key={stat.label} style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.14em', color: 'var(--sage)' }}>{stat.label}</div>
                      <div style={{ marginTop: 16, fontSize: 34, fontWeight: 800, color: 'var(--teal-dark)' }}>{stat.value}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)', marginBottom: 16 }}>Upcoming Sessions</div>
                    {upcomingSessions.length === 0 ? <p style={{ color: 'var(--text-light)' }}>No upcoming sessions yet.</p> : upcomingSessions.map((ticket) => (
                      <div key={ticket.id} style={{ padding: '16px 0', borderBottom: '1px solid rgba(27,77,74,0.08)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--teal-dark)' }}>#{ticket.ticket_number}</div>
                            <div style={{ color: 'var(--text-light)', fontSize: 13 }}>{formatTime(ticket.allocated_time)}</div>
                          </div>
                          <span style={badgeStyles(ticket.status)}>{ticket.status.toUpperCase()}</span>
                        </div>
                        {ticket.zoom_join_url && (
                          <a href={ticket.zoom_join_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 12, padding: '10px 14px', borderRadius: 14, background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', textDecoration: 'none', fontWeight: 700 }}>Join Zoom</a>
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)', marginBottom: 16 }}>Recent Activity</div>
                    {recentActivity.length === 0 ? <p style={{ color: 'var(--text-light)' }}>No recent activity available.</p> : (
                      <div style={{ display: 'grid', gap: 18 }}>
                        {recentActivity.map((item) => (
                          <div key={item.id} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 16 }}>{item.icon}</div>
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--teal-dark)' }}>{item.label}</div>
                              <div style={{ color: 'var(--text-light)', fontSize: 13 }}>{new Date(item.date).toLocaleDateString('en-KE', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ marginTop: 24, background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)' }}>Financial Summary</div>
                    <div style={{ fontSize: 13, color: 'var(--text-light)' }}>Based on paid commitment fees</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
                    {[
                      { label: 'Total Paid', value: `KSH ${financeSummary.totalPaid.toFixed(2)}` },
                      { label: 'Sessions Paid', value: `${financeSummary.sessionsPaid}` },
                      { label: 'Average / Month', value: `KSH ${financeSummary.averageMonthly}` },
                    ].map((card) => (
                      <div key={card.label} style={{ background: 'var(--sage)', color: 'white', borderRadius: 24, padding: '1.75rem' }}>
                        <div style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.8 }}>{card.label}</div>
                        <div style={{ marginTop: 14, fontSize: 28, fontWeight: 800 }}>{card.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {dashView === 'sessions' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)' }}>My Sessions</div>
                    <div style={{ color: 'var(--text-light)', fontSize: 13 }}>Review your booking history and upcoming appointments.</div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, background: 'var(--card-bg)', borderRadius: 999, padding: '8px' }}>
                    {['upcoming', 'past', 'cancelled'].map((tab) => (
                      <button key={tab} onClick={() => setActiveSessionsTab(tab)} style={{ border: 'none', background: activeSessionsTab === tab ? 'var(--sage)' : 'transparent', color: activeSessionsTab === tab ? 'white' : 'var(--text-dark)', borderRadius: 999, padding: '10px 18px', cursor: 'pointer' }}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
                    ))}
                  </div>
                </div>
                <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                    <span style={{ color: 'var(--text-light)', fontSize: 13 }}>Filter by period:</span>
                    <div style={{ display: 'flex', gap: 10 }}>
                      {['week', 'month', 'year'].map((period) => (
                        <button key={period} onClick={() => setPeriodFilter(period)} style={{ border: 'none', background: periodFilter === period ? 'var(--sage)' : 'transparent', color: periodFilter === period ? 'white' : 'var(--text-dark)', borderRadius: 999, padding: '10px 16px', cursor: 'pointer' }}>{period === 'week' ? 'This Week' : period === 'month' ? 'This Month' : 'This Year'}</button>
                      ))}
                    </div>
                  </div>
                  {sessions.filter((ticket) => {
                    const created = new Date(ticket.created_at);
                    const now = new Date();
                    if (periodFilter === 'week') {
                      const weekAgo = new Date();
                      weekAgo.setDate(now.getDate() - 7);
                      return created >= weekAgo;
                    }
                    if (periodFilter === 'month') {
                      return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                    }
                    return created.getFullYear() === now.getFullYear();
                  }).filter((ticket) => {
                    if (activeSessionsTab === 'upcoming') return ticket.status === 'allocated' && new Date(ticket.allocated_time) > new Date();
                    if (activeSessionsTab === 'past') return ['completed'].includes(ticket.status);
                    if (activeSessionsTab === 'cancelled') return ticket.status === 'cancelled';
                    return true;
                  }).map((ticket) => (
                    <div key={ticket.id} style={{ borderBottom: '1px solid rgba(27,77,74,0.08)', padding: '18px 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--teal-dark)' }}>#{ticket.ticket_number}</div>
                          <div style={{ color: 'var(--text-light)', fontSize: 13 }}>{ticket.concern?.slice(0, 80) || 'No concern entered.'}</div>
                        </div>
                        <span style={badgeStyles(ticket.status)}>{ticket.status.toUpperCase()}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginTop: 14 }}>
                        <div style={{ color: 'var(--text-light)', fontSize: 13 }}>{formatTime(ticket.allocated_time)}</div>
                        {ticket.zoom_join_url && <a href={ticket.zoom_join_url} target="_blank" rel="noreferrer" style={{ color: 'var(--sage-dark)', fontWeight: 700, textDecoration: 'none' }}>Join Zoom</a>}
                        {ticket.status === 'pending' && <div style={{ background: 'rgba(212,149,106,0.12)', color: '#D4956A', borderRadius: 999, padding: '8px 12px', fontSize: 13 }}>Queue #{ticket.queue_position}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {dashView === 'finances' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)' }}>Finances</div>
                    <div style={{ color: 'var(--text-light)', fontSize: 13 }}>View commitment fee payments and receipts.</div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, background: 'var(--card-bg)', borderRadius: 999, padding: '8px' }}>
                    {['summary', 'statements', 'receipts'].map((tab) => (
                      <button key={tab} onClick={() => setActiveFinancesTab(tab)} style={{ border: 'none', background: activeFinancesTab === tab ? 'var(--sage)' : 'transparent', color: activeFinancesTab === tab ? 'white' : 'var(--text-dark)', borderRadius: 999, padding: '10px 18px', cursor: 'pointer' }}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
                    ))}
                  </div>
                </div>
                {activeFinancesTab === 'statements' && (
                  <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--teal-dark)' }}>Statements</div>
                        <div style={{ color: 'var(--text-light)', fontSize: 13 }}>Your payment history in one statement.</div>
                      </div>
                      <button onClick={() => window.print()} style={{ border: 'none', background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', borderRadius: 100, padding: '12px 22px', cursor: 'pointer', fontWeight: 700 }}>Download Statement</button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
                        <thead>
                          <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(27,77,74,0.14)' }}>
                            <th style={{ padding: '12px 0', color: 'var(--text-light)', fontSize: 13 }}>Date</th>
                            <th style={{ padding: '12px 0', color: 'var(--text-light)', fontSize: 13 }}>Description</th>
                            <th style={{ padding: '12px 0', color: 'var(--text-light)', fontSize: 13 }}>Amount (KES)</th>
                            <th style={{ padding: '12px 0', color: 'var(--text-light)', fontSize: 13 }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((payment) => (
                            <tr key={payment.id} style={{ borderBottom: '1px solid rgba(27,77,74,0.08)' }}>
                              <td style={{ padding: '14px 0', color: 'var(--text-dark)', fontSize: 14 }}>{new Date(payment.created_at).toLocaleDateString('en-KE')}</td>
                              <td style={{ padding: '14px 0', color: 'var(--text-dark)', fontSize: 14 }}>Commitment fee for booking</td>
                              <td style={{ padding: '14px 0', color: 'var(--teal-dark)', fontSize: 14 }}>KSH {payment.amount.toFixed(2)}</td>
                              <td style={{ padding: '14px 0', color: payment.status === 'paid' ? '#1B7A48' : payment.status === 'pending' ? '#D4956A' : '#D46464', fontWeight: 700 }}>{payment.status.toUpperCase()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {activeFinancesTab === 'receipts' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 20 }}>
                    {payments.filter((p) => p.status === 'paid').map((payment) => (
                      <div key={payment.id} style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--teal-dark)' }}>Receipt #{String(payment.id).padStart(6, '0')}</div>
                        <div style={{ margin: '10px 0', color: 'var(--text-light)' }}>Commitment Fee — Session #{payment.ticket?.ticket_number || 'TBD'}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: 22, fontWeight: 800 }}>KSH {payment.amount.toFixed(2)}</div>
                            <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{new Date(payment.created_at).toLocaleDateString('en-KE')}</div>
                          </div>
                          <span style={{ background: 'var(--sage)', color: 'white', borderRadius: 999, padding: '8px 12px', fontSize: 13 }}>PAID</span>
                        </div>
                        <button onClick={() => openReceipt(payment)} style={{ marginTop: 18, border: 'none', background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', borderRadius: 100, padding: '12px 20px', fontWeight: 700, cursor: 'pointer' }}>Download Receipt</button>
                      </div>
                    ))}
                  </div>
                )}
                {activeFinancesTab === 'summary' && (
                  <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 18, marginBottom: 24 }}>
                      {[
                        { label: 'Total Paid', value: `KSH ${financeSummary.totalPaid.toFixed(2)}` },
                        { label: 'Sessions Booked', value: `${financeSummary.sessionsPaid}` },
                        { label: 'Average / Month', value: `KSH ${financeSummary.averageMonthly}` },
                      ].map((card) => (
                        <div key={card.label} style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.5rem', border: '1px solid rgba(27,77,74,0.08)' }}>
                          <div style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-light)' }}>{card.label}</div>
                          <div style={{ marginTop: 14, fontSize: 28, fontWeight: 700, color: 'var(--teal-dark)' }}>{card.value}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--teal-dark)' }}>Monthly Spend (last 6 months)</div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, minHeight: 200, padding: '20px 0' }}>
                        {monthlySpend.months.map((month) => (
                          <div key={month.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ width: '100%', background: 'rgba(123,175,158,0.12)', borderRadius: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', minHeight: 100 }}>
                              <div style={{ width: '100%', maxWidth: 48, borderRadius: 24, background: 'linear-gradient(135deg, var(--sage-dark), var(--teal-mid))', height: `${Math.round((month.amount / monthlySpend.max) * 100)}%`, minHeight: 10 }} />
                            </div>
                            <div style={{ marginTop: 12, color: 'var(--text-light)', fontSize: 13 }}>{month.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {dashView === 'self-assessment' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                  <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--teal-dark)' }}>Mental Health Self-Assessment</h2>
                    <p style={{ color: 'var(--text-light)', fontSize: 14 }}>Explore questionnaires designed to help you understand your mental wellbeing.</p>
                  </div>
                  <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)', marginBottom: 12 }}>eBooks</h3>
                    <div style={{ display: 'grid', gap: 16 }}>
                      {ebooks.filter((book) => book.is_published).slice(0, 3).map((book) => (
                        <div key={book.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center', padding: '14px', borderRadius: 18, background: 'var(--page-bg)' }}>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--teal-dark)' }}>{book.title}</div>
                            <div style={{ color: 'var(--text-light)', fontSize: 13 }}>{book.author}</div>
                          </div>
                          <button onClick={() => navigate('ebooks')} style={{ border: 'none', background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', borderRadius: 999, padding: '10px 16px', cursor: 'pointer', fontWeight: 700 }}>View</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 20 }}>
                  {assessmentList.map((assessment) => (
                    <div key={assessment.key} style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)', marginBottom: 12 }}>{assessment.title}</div>
                      <div style={{ color: 'var(--text-light)', fontSize: 14, marginBottom: 16 }}>{assessment.description}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-mid)', marginBottom: 18 }}>{assessment.count} questions · Scale 0–{assessment.scale}</div>
                      <button onClick={() => handleAssessmentStart(assessment)} style={{ border: 'none', background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))', color: 'white', borderRadius: 100, padding: '12px 18px', cursor: 'pointer', fontWeight: 700 }}>Start Assessment</button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {dashView === 'profile' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)', marginBottom: 16 }}>Profile</div>
                  <div style={{ display: 'grid', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 30, fontWeight: 700 }}>{user.full_name?.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
                      <div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--teal-dark)' }}>{user.full_name}</div>
                        <div style={{ color: 'var(--text-light)', fontSize: 14 }}>{user.email}</div>
                        <div style={{ color: 'var(--text-light)', fontSize: 13 }}>Member since {new Date().toLocaleDateString('en-KE')}</div>
                      </div>
                    </div>
                    <div style={{ color: 'var(--text-mid)', fontSize: 14 }}>Phone: {user.phone_number}</div>
                  </div>
                </div>
                <div style={{ background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)' }}>Account Settings</div>
                      <div style={{ color: 'var(--text-light)', fontSize: 13 }}>Update your details or change your password.</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gap: 16 }}>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: 13, color: 'var(--text-mid)' }}>Full Name</label>
                      <input value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} style={{ padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, fontFamily: 'Inter, sans-serif' }} />
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: 13, color: 'var(--text-mid)' }}>Email</label>
                      <input value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} style={{ padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, fontFamily: 'Inter, sans-serif' }} />
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: 13, color: 'var(--text-mid)' }}>Phone Number</label>
                      <input value={profileForm.phone_number} onChange={(e) => setProfileForm({ ...profileForm, phone_number: e.target.value })} style={{ padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, fontFamily: 'Inter, sans-serif' }} />
                    </div>
                    <button onClick={handleProfileSave} style={{ border: 'none', background: 'linear-gradient(135deg, var(--teal-dark), var(--teal-mid))', color: 'white', borderRadius: 100, padding: '14px 18px', fontWeight: 700, cursor: 'pointer' }}>Save Changes</button>
                    {profileMessage && <div style={{ color: '#4A7A5E', fontSize: 14 }}>{profileMessage}</div>}
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1', background: 'var(--card-bg)', borderRadius: 24, padding: '1.75rem', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal-dark)', marginBottom: 16 }}>Change Password</div>
                  <div style={{ display: 'grid', gap: 16, maxWidth: 520 }}>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: 13, color: 'var(--text-mid)' }}>Current Password</label>
                      <input type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} style={{ padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, fontFamily: 'Inter, sans-serif' }} />
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: 13, color: 'var(--text-mid)' }}>New Password</label>
                      <input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} style={{ padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, fontFamily: 'Inter, sans-serif' }} />
                    </div>
                    <div style={{ display: 'grid', gap: 10 }}>
                      <label style={{ fontSize: 13, color: 'var(--text-mid)' }}>Confirm New Password</label>
                      <input type="password" value={passwordForm.confirm_password} onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })} style={{ padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(27,77,74,0.18)', fontSize: 15, fontFamily: 'Inter, sans-serif' }} />
                    </div>
                    <button onClick={handlePasswordSave} style={{ border: 'none', background: 'linear-gradient(135deg, var(--amber), #C67D4F)', color: 'white', borderRadius: 100, padding: '14px 18px', fontWeight: 700, cursor: 'pointer' }}>Update Password</button>
                    {passwordMessage && <div style={{ color: passwordMessage.includes('successfully') ? '#4A7A5E' : '#D46464', fontSize: 14 }}>{passwordMessage}</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
