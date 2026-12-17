import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight, User, Mail, Lock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalMode,
    setAuthModalMode,
    login,
    register,
    loginWithGoogle,
    user,
    logout
  } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (authModalMode === 'register' && !name.trim())) {
      setError('Please provide all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        authModalMode === 'login'
          ? await login(email, password)
          : await register(name, email, password);

      if (!result?.ok) {
        setError(result?.error || 'Authentication failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-modal-backdrop" onClick={closeAuthModal}>
      <div className="auth-modal-card" style={{ maxWidth: '500px', width: '92vw', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem 2rem', borderRadius: '14px' }} onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={closeAuthModal} aria-label="Close modal">
          <X size={18} />
        </button>

        {user ? (
          <div className="auth-modal-logged-in">
            <span className="editorial-pill">Account Profile</span>
            <h3 className="auth-modal-title">Welcome, {user.name}</h3>
            <p className="auth-modal-sub">{user.email}</p>
            <div className="auth-profile-tier">
              <Sparkles size={14} /> {user.tier || 'Botanical Patron'}
            </div>
            <div className="auth-modal-actions">
              <Link to="/account" className="btn btn-primary" onClick={closeAuthModal}>
                Go To My Account <ArrowRight size={14} />
              </Link>
              <button className="btn btn-outline" onClick={logout}>
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="auth-modal-header">
              <span className="editorial-pill">
                {authModalMode === 'login' ? 'Client Access' : 'Private Membership'}
              </span>
              <h3 className="auth-modal-title">
                {authModalMode === 'login' ? "Sign In to Swaraj Florist" : "Create Your Account"}
              </h3>
              <p className="auth-modal-sub">
                {authModalMode === 'login'
                  ? 'Access your saved bouquets, seasonal orders, and curated wishlists.'
                  : 'Join Swaraj Florist circle for complimentary care guides and member previews.'}
              </p>
            </div>

            {error && <div className="auth-modal-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-modal-form">
              {authModalMode === 'register' && (
                <div className="auth-field">
                  <label>Full Name</label>
                  <div className="auth-input-wrapper">
                    <User size={16} />
                    <input
                      type="text"
                      placeholder="e.g. Eleanor Vance"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label>Email Address</label>
                <div className="auth-input-wrapper">
                  <Mail size={16} />
                  <input
                    type="email"
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label>Password</label>
                <div className="auth-input-wrapper">
                  <Lock size={16} />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={submitting}>
                {submitting
                  ? authModalMode === 'login'
                    ? 'Signing In...'
                    : 'Creating Account...'
                  : authModalMode === 'login'
                    ? 'Sign In'
                    : 'Join Swaraj Florist'}{' '}
                <ArrowRight size={14} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.9rem 0', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                <span style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
                <span>OR</span>
                <span style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  setError('');
                  setSubmitting(true);
                  const res = await loginWithGoogle();
                  setSubmitting(false);
                  if (res?.ok) {
                    closeAuthModal();
                  } else if (res?.error) {
                    setError(res.error);
                  }
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  padding: '0.72rem 1rem',
                  borderRadius: '999px',
                  border: '1px solid var(--border-color)',
                  background: '#ffffff',
                  color: '#222222',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  marginBottom: '0.9rem'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                Continue with Google
              </button>

              <div className="auth-toggle-mode">
                {authModalMode === 'login' ? (
                  <span>
                    New to Swaraj Florist?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setAuthModalMode('register');
                      }}
                    >
                      Register here
                    </button>
                  </span>
                ) : (
                  <span>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setAuthModalMode('login');
                      }}
                    >
                      Sign In
                    </button>
                  </span>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
