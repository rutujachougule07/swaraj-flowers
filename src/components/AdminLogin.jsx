import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AdminLogin() {
  const { adminLogin } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await adminLogin(email, password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Invalid credentials.');
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <img src="/images/swaraj-logo.png" alt="Swaraj Florist 'N' Flower Decorators" />
          <div className="admin-login-pill">
            <ShieldCheck size={13} /> Studio Admin Portal
          </div>
          <h1>Atelier Sign In</h1>
          <p>Manage inquiries, orders, flowers &amp; your live landing page.</p>
        </div>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="admin-login-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="admin-field">
            <label htmlFor="admin-email">Admin Email or Username</label>
            <div className="admin-input-box">
              <Mail size={16} className="admin-input-icon" aria-hidden="true" />
              <input
                id="admin-email"
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@swarajflower.com"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password">Password</label>
            <div className="admin-input-box">
              <Lock size={16} className="admin-input-icon" aria-hidden="true" />
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio password"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowPass(!showPass)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="admin-submit-btn" disabled={loading}>
            <Lock size={15} /> {loading ? 'Signing in...' : 'Enter Admin Panel'}
          </button>
        </form>
      </div>
    </div>
  );
}
