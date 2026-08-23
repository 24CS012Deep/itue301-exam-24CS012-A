import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Dumbbell, Lock, Mail, AlertCircle, ArrowRight, Eye, EyeOff, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Alex',   email: 'alex@fitzone.com',    tier: 'premium',  role: 'Member'  },
  { label: 'Sarah',  email: 'sarah@fitzone.com',   tier: 'platinum', role: 'Member'  },
  { label: 'Jordan', email: 'jordan@fitzone.com',  tier: 'basic',    role: 'Member'  },
  { label: 'Admin',  email: 'admin@fitzone.com',   tier: 'platinum', role: 'Admin',  icon: ShieldCheck },
  { label: 'Marcus', email: 'trainer@fitzone.com', tier: 'premium',  role: 'Trainer', icon: Dumbbell },
];

export const LoginPage = () => {
  const [email, setEmail]               = useState('alex@fitzone.com');
  const [password, setPassword]         = useState('password123');
  const [showPwd, setShowPwd]           = useState(false);
  const [activeDemo, setActiveDemo]     = useState('alex@fitzone.com');
  const [error, setError]               = useState(null);
  const [loading, setLoading]           = useState(false);

  const { login }   = useAuth();
  const navigate    = useNavigate();
  const location    = useLocation();
  const from        = location.state?.from?.pathname || '/classes';

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Try a demo account below.');
    } finally {
      setLoading(false);
    }
  };

  const pickDemo = (acc) => {
    setEmail(acc.email);
    setPassword('password123');
    setActiveDemo(acc.email);
    setError(null);
  };

  return (
    <div style={{ maxWidth: 960, margin: '2rem auto' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '2.5rem',
        alignItems: 'start',
      }}>

        {/* ── Left: copy + demo picker ── */}
        <div>
          {/* Headline */}
          <div className="mb-6">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40,
                background: 'var(--orange)',
                borderRadius: 'var(--r-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Dumbbell size={20} color="#fff" strokeWidth={2.5} />
              </div>
              <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.03em' }}>FitZone Pro</span>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 10 }}>
              Gym class booking,<br />done properly.
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.65, maxWidth: 380 }}>
              No more WhatsApp chaos. Members reserve trainer-led sessions, trainers see their schedule, and admins control the roster — all in one place.
            </p>
          </div>

          {/* Feature list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: '1.75rem' }}>
            {[
              { icon: Zap,   text: 'Instant conflict detection — zero double-bookings' },
              { icon: ShieldCheck, text: 'Role-based access: Member · Trainer · Admin' },
              { icon: Dumbbell,   text: 'Filter trainers by HIIT, Yoga, Boxing and more' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 28, height: 28,
                  background: 'var(--bg-3)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--r-sm)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={13} color="var(--orange)" />
                </div>
                <span style={{ fontSize: 13.5, color: 'var(--text-2)' }}>{text}</span>
              </div>
            ))}
          </div>

          {/* Demo account picker */}
          <div className="card" style={{ padding: '16px 18px' }}>
            <p style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 10 }}>
              Quick demo accounts
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {DEMO_ACCOUNTS.map((acc) => {
                const active = activeDemo === acc.email;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => pickDemo(acc)}
                    id={`demo-btn-${acc.label.toLowerCase()}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 12px',
                      background: active ? 'var(--orange-dim)' : 'transparent',
                      border: `1px solid ${active ? 'var(--orange-ring)' : 'transparent'}`,
                      borderRadius: 'var(--r-sm)',
                      cursor: 'pointer',
                      transition: 'all var(--t-fast)',
                      width: '100%',
                    }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: active ? 'var(--orange)' : 'var(--bg-3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'background var(--t-fast)',
                      }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: active ? '#fff' : 'var(--text-3)' }}>
                          {acc.label[0]}
                        </span>
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>{acc.label}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{acc.role}</div>
                      </div>
                    </div>
                    <span className={`badge badge-${acc.tier}`}>{acc.tier}</span>
                  </button>
                );
              })}
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--text-4)', marginTop: 10 }}>
              All accounts use password: <code style={{ color: 'var(--text-3)' }}>password123</code>
            </p>
          </div>
        </div>

        {/* ── Right: sign-in card ── */}
        <div>
          <div className="card" style={{ padding: '28px 28px 32px' }}>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>Sign in to your account</h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-2)' }}>
                Access your training schedule and bookings.
              </p>
            </div>

            {error && (
              <div className="alert alert-error" id="login-error-alert">
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="field">
                <label className="label" htmlFor="login-email">Email address</label>
                <div className="input-icon-wrap">
                  <Mail size={15} className="input-icon" />
                  <input
                    id="login-email"
                    type="email"
                    className="input"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@fitzone.com"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="login-password">Password</label>
                <div className="input-icon-wrap">
                  <Lock size={15} className="input-icon" />
                  <input
                    id="login-password"
                    type={showPwd ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 40 }}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="input-btn"
                    onClick={() => setShowPwd(v => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-full"
                disabled={loading}
                id="login-submit-button"
                style={{ marginTop: 4 }}
              >
                {loading ? (
                  <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in…</>
                ) : (
                  <>Continue <ArrowRight size={16} /></>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
