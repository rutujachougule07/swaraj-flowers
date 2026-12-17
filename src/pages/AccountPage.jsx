import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  Clock,
  Printer,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  LogOut,
  ArrowRight
} from 'lucide-react';

export const AccountPage = () => {
  const { orders, formatPrice, wishlist, user, logout, openAuthModal } = useApp();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'addresses' | 'concierge'
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const autoOpenedLogin = useRef(false);
  const returnToCheckout = location.state?.from === '/checkout';

  useEffect(() => {
    if (user && returnToCheckout) {
      navigate('/checkout', { replace: true });
    } else if (!user && returnToCheckout && !autoOpenedLogin.current) {
      autoOpenedLogin.current = true;
      openAuthModal('login');
    }
  }, [user, returnToCheckout, navigate, openAuthModal]);

  if (!user) {
    return (
      <div className="section" style={{ backgroundColor: 'var(--bg-section)', minHeight: '80vh', padding: '5rem 0' }}>
        <div className="container-narrow" style={{ textAlign: 'center', backgroundColor: 'var(--bg-card)', padding: '4rem 2rem', border: '1px solid var(--border-color)' }}>
          <span className="editorial-eyebrow">Client Portal</span>
          <h1 className="section-title" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
            SIGN IN TO SWARAJ FLORIST
          </h1>
          <p className="section-subtitle" style={{ maxWidth: '480px', margin: '0 auto 2.5rem auto' }}>
            Please authenticate to view your commissioned orders, saved addresses, and curated floral wishlist.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => openAuthModal('login')}>
              <span>SIGN IN</span> <ArrowRight size={14} />
            </button>
            <button className="btn btn-outline" onClick={() => openAuthModal('register')}>
              <span>CREATE ACCOUNT</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section" style={{ backgroundColor: 'var(--bg-section)', minHeight: '80vh', padding: '4rem 0 6rem 0' }}>
      <div className="container">
        <button
          type="button"
          onClick={() => window.history.back()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '999px', padding: '0.4rem 0.95rem', fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-primary)', cursor: 'pointer', marginBottom: '1.25rem' }}
        >
          ← Back
        </button>
        {/* Profile Header */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            padding: '2.5rem',
            boxShadow: 'var(--shadow-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '3rem',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <User size={28} />
            </div>
            <div>
              <span className="editorial-eyebrow" style={{ marginBottom: '0.2rem' }}>
                {user.tier || 'Botanical Patron'}
              </span>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 400, margin: 0, textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                {user.name}
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {user.email}{user.phone ? ` • ${user.phone}` : ''}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {orders.length}
              </div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-muted)' }}>
                Orders Placed
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {wishlist.length}
              </div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-muted)' }}>
                Saved Stems
              </div>
            </div>
            <button
              onClick={logout}
              className="btn btn-outline"
              style={{ padding: '0.5rem 1.15rem', fontSize: '0.72rem' }}
              title="Sign Out"
            >
              <LogOut size={13} /> SIGN OUT
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          <button
            type="button"
            className={`collection-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            My Orders ({orders.length})
          </button>
        </div>

        {/* TAB 1: Orders */}
        {activeTab === 'orders' && (
          <div>
            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                <ShoppingBag size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>No commissions yet</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Explore our hand-tied bloom curations or customize a bespoke bouquet.</p>
                <Link to="/shop" className="btn btn-primary">
                  Explore The Collection
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.15rem', alignItems: 'start' }}>
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '14px',
                      padding: '1.25rem',
                      boxShadow: 'var(--shadow-subtle)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                          Commission Ref: <strong style={{ color: 'var(--text-primary)' }}>{ord.id}</strong>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Placed on {new Date(ord.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{
                          padding: '0.35rem 0.85rem',
                          background: ord.status === 'Delivered' ? 'var(--bg-secondary)' : '#E8F5E9',
                          color: 'var(--text-secondary)',
                          fontSize: '0.75rem',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          borderRadius: 'var(--radius-pill)'
                        }}>
                          {ord.status}
                        </span>
                        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {formatPrice(Math.max(0, ord.items.reduce((s, it) => s + it.price * it.quantity, 0) - (ord.discount || 0)))}
                        </div>
                      </div>
                    </div>

                    {/* Items */}
                    <div style={{ padding: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {ord.items.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                          <img
                            src={item.image || item.images?.[0] || '/images/flowers/mixed-flowers/orchid-phalaenopsis-1.jpg'}
                            alt={item.name}
                            style={{ width: '60px', height: '65px', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                          />
                          <div style={{ flex: 1 }}>
                            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', margin: 0, textTransform: 'none' }}>
                              {item.name}
                            </h4>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Quantity: {item.quantity} • {formatPrice(item.price)} each
                            </div>
                            {item.optionsSummary && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                {item.optionsSummary}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer Details */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingTop: '1.25rem', borderTop: '1px dashed var(--border-color)' }}>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        {ord.shippingAddress?.addressLine && (
                          <div>
                            Delivery Address: <strong style={{ color: 'var(--text-primary)' }}>{ord.shippingAddress.addressLine}</strong>
                          </div>
                        )}
                        {ord.shippingAddress?.phone && (
                          <div>
                            Phone: <strong style={{ color: 'var(--text-primary)' }}>{ord.shippingAddress.phone}</strong>
                          </div>
                        )}
                        <div>
                          Delivery Date &amp; Slot: <strong>{ord.deliverySchedule?.date ? `${ord.deliverySchedule.date} • ` : ''}{ord.deliverySchedule?.slot || 'Express Hand Delivery'}</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderForInvoice(ord)}
                        className="btn btn-outline"
                        style={{ padding: '0.45rem 1rem', fontSize: '0.75rem' }}
                      >
                        <Printer size={13} /> View Atelier Receipt
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Delivery Addresses */}
        {activeTab === 'addresses' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className="editorial-eyebrow" style={{ margin: 0 }}>Primary Residence</span>
                <span style={{ fontSize: '0.72rem', background: 'var(--bg-secondary)', padding: '0.2rem 0.6rem', textTransform: 'uppercase' }}>Default</span>
              </div>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', margin: '0 0 0.5rem 0', textTransform: 'none' }}>{user.name}</h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                Silver Oak Residence, Apt 4B<br />
                MG Road, Bengaluru, Karnataka - 560001<br />
                Phone: {user.phone || '+91 98765 43210'}
              </p>
            </div>
          </div>
        )}

        {/* Atelier Receipt Modal */}
        {selectedOrderForInvoice && (
          <div className="auth-modal-backdrop" onClick={() => setSelectedOrderForInvoice(null)}>
            <div className="auth-modal-card" style={{ maxWidth: '660px', width: '95vw', maxHeight: '92vh', overflowY: 'auto', padding: '1.6rem 1.8rem', borderRadius: '16px', border: '1px solid #e2e6dc', background: '#fdfdfb', boxShadow: '0 24px 60px rgba(24, 42, 32, 0.22)', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              {/* Top-right subtle botanical leaf */}
              <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, opacity: 0.28, pointerEvents: 'none' }}>
                <path d="M80 0C55 5 35 25 30 50C52 48 72 30 80 0Z" fill="#7c9473" />
                <path d="M72 22C58 28 48 42 46 58C62 54 72 40 72 22Z" fill="#9eb394" />
              </svg>

              {/* Invoice Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid #cfd6c9', paddingBottom: '1rem', marginBottom: '1.15rem', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  {/* Botanical Flower SVG */}
                  <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                    <path d="M24 38V22" stroke="#213e32" strokeWidth="1.6" strokeLinecap="round" />
                    <path d="M24 32C18 32 13 28 13 23C18 23 22 27 24 32Z" fill="#d8e2cf" stroke="#213e32" strokeWidth="1.2" />
                    <path d="M24 32C30 32 35 28 35 23C30 23 26 27 24 32Z" fill="#d8e2cf" stroke="#213e32" strokeWidth="1.2" />
                    <path d="M24 22C20 17 20 10 24 6C28 10 28 17 24 22Z" fill="#f7e2dc" stroke="#c98a82" strokeWidth="1.2" />
                    <path d="M24 22C17 20 12 15 13 10C18 11 22 15 24 22Z" fill="#f7e2dc" stroke="#c98a82" strokeWidth="1.2" />
                    <path d="M24 22C31 20 36 15 35 10C30 11 26 15 24 22Z" fill="#f7e2dc" stroke="#c98a82" strokeWidth="1.2" />
                  </svg>
                  <div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', color: '#1d3327', fontWeight: 700, lineHeight: 1.15 }}>
                      Swaraj Florist &apos;N&apos; Flower Decorators
                    </div>
                    <div style={{ fontSize: '0.73rem', color: '#5c665d', marginTop: '3px' }}>
                      Goa &amp; Sangli Studios · Handcrafted Botanicals
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', paddingLeft: '1rem', borderLeft: '1px solid #d5dcd0' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#213e32', color: '#fff', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', padding: '6px 12px', borderRadius: '8px', textTransform: 'uppercase' }}>
                    TAX INVOICE / RECEIPT
                  </span>
                  <div style={{ fontSize: '0.8rem', color: '#2b332d', fontWeight: 600, marginTop: '6px' }}>
                    #{selectedOrderForInvoice.id}
                  </div>
                </div>
              </div>

              {/* Two Separate Rounded Info Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.85rem', marginBottom: '1.15rem' }}>
                <div style={{ background: '#f4f6f0', border: '1px solid #e2e7dc', borderRadius: '12px', padding: '0.8rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#dfe6d8', color: '#213e32', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}>👤</span>
                    <div>
                      <span style={{ color: '#6b746a', display: 'block', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Billed To</span>
                      <strong style={{ color: '#111', fontSize: '0.86rem' }}>{selectedOrderForInvoice.shippingAddress?.fullName || user.name}</strong>
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid #e2e7dc', paddingTop: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#dfe6d8', color: '#213e32', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', flexShrink: 0 }}>💳</span>
                    <div>
                      <span style={{ color: '#6b746a', display: 'block', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Payment Method</span>
                      <strong style={{ color: '#111', fontSize: '0.84rem', fontWeight: 600 }}>{(selectedOrderForInvoice.paymentMethod || 'Online Payment').replace(/razorpay\s*\(?online\)?/i, 'Online Payment').replace(/razorpay/i, 'Online')}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ background: '#f4f6f0', border: '1px solid #e2e7dc', borderRadius: '12px', padding: '0.8rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#dfe6d8', color: '#213e32', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', flexShrink: 0 }}>📅</span>
                    <div>
                      <span style={{ color: '#6b746a', display: 'block', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Invoice Date</span>
                      <strong style={{ color: '#111', fontSize: '0.86rem' }}>{new Date(selectedOrderForInvoice.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid #e2e7dc', paddingTop: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#dfe6d8', color: '#213e32', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}>✓</span>
                    <div>
                      <span style={{ color: '#6b746a', display: 'block', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Payment Status</span>
                      <strong style={{ color: '#166534', fontSize: '0.86rem' }}>{selectedOrderForInvoice.paymentStatus || selectedOrderForInvoice.status || 'Confirmed'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dark Forest Green Table */}
              <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid #dde2d7', marginBottom: '0.9rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                  <thead>
                    <tr style={{ background: '#213e32', color: '#ffffff', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      <th style={{ padding: '0.65rem 0.75rem', textAlign: 'left', width: '36px' }}>#</th>
                      <th style={{ padding: '0.65rem 0.75rem', textAlign: 'left' }}>Item Description</th>
                      <th style={{ padding: '0.65rem 0.75rem', textAlign: 'center', width: '56px' }}>Qty</th>
                      <th style={{ padding: '0.65rem 0.75rem', textAlign: 'right', width: '90px' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrderForInvoice.items.map((it, idx) => (
                      <tr key={idx} style={{ background: '#ffffff', borderBottom: idx < selectedOrderForInvoice.items.length - 1 ? '1px solid #edf0e8' : 'none' }}>
                        <td style={{ padding: '0.75rem', color: '#555' }}>{idx + 1}</td>
                        <td style={{ padding: '0.75rem', color: '#111', fontWeight: 500 }}>{it.name}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'center', color: '#222' }}>{it.quantity}</td>
                        <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 700, color: '#111' }}>{formatPrice(it.price * it.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Right-Aligned Summary Pills */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#e9ede4', color: '#2b352d', padding: '0.5rem 0.9rem', borderRadius: '8px', fontSize: '0.84rem', fontWeight: 500 }}>
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrderForInvoice.items.reduce((s, it) => s + it.price * it.quantity, 0))}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#213e32', color: '#ffffff', padding: '0.6rem 0.9rem', borderRadius: '8px', fontSize: '1.02rem', fontWeight: 700 }}>
                    <span>Total Paid</span>
                    <span>{formatPrice(Math.max(0, selectedOrderForInvoice.items.reduce((s, it) => s + it.price * it.quantity, 0) - (selectedOrderForInvoice.discount || 0)))}</span>
                  </div>
                </div>
              </div>

              {/* Thank You Divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.78rem', color: '#4d594f', fontStyle: 'italic', marginBottom: '1rem' }}>
                <span style={{ flex: 1, height: '1px', background: '#d7ddd1' }} />
                <span>Thank you for choosing Swaraj Florist &apos;N&apos; Flower Decorators 💚</span>
                <span style={{ flex: 1, height: '1px', background: '#d7ddd1' }} />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    const ord = selectedOrderForInvoice;
                    const win = window.open('', '_blank', 'width=800,height=900');
                    if (!win) return;
                    const receiptTotal = Math.max(0, ord.items.reduce((s, it) => s + it.price * it.quantity, 0) - (ord.discount || 0));
                    const receiptPayment = (ord.paymentMethod || 'Online Payment').replace(/razorpay\s*\(?online\)?/i, 'Online Payment').replace(/razorpay/i, 'Online');
                    const rows = ord.items.map((it) => `<tr><td style="padding:10px 8px;border-bottom:1px solid #eee;">${it.name}</td><td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:center;">${it.quantity}</td><td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;">${formatPrice(it.price * it.quantity)}</td></tr>`).join('');
                    win.document.write(`<!doctype html><html><head><title>Receipt - ${ord.id}</title></head><body style="font-family:Georgia,serif;padding:40px;color:#1f2937;max-width:700px;margin:0 auto;"><div style="text-align:center;border-bottom:2px solid #213e32;padding-bottom:16px;margin-bottom:24px;"><h1 style="margin:0;color:#213e32;font-size:26px;">Swaraj Florist 'N' Flower Decorators</h1><p style="margin:6px 0 0;font-size:12px;letter-spacing:2px;color:#6b7280;text-transform:uppercase;">Official Receipt &bull; ${ord.id}</p></div><p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;"><strong>Client:</strong> ${ord.shippingAddress?.fullName || user.name}<br/><strong>Date:</strong> ${new Date(ord.date).toLocaleDateString('en-IN')}<br/><strong>Payment:</strong> ${receiptPayment} (${ord.paymentStatus || ord.status || 'Confirmed'})<br/>${ord.shippingAddress?.address ? `<strong>Address:</strong> ${ord.shippingAddress.address}` : ''}</p><table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;margin:20px 0;"><thead><tr style="background:#f4f7f5;text-align:left;"><th style="padding:10px 8px;">Item</th><th style="padding:10px 8px;text-align:center;">Qty</th><th style="padding:10px 8px;text-align:right;">Amount</th></tr></thead><tbody>${rows}</tbody></table><div style="text-align:right;font-family:Arial,sans-serif;font-size:18px;font-weight:bold;color:#213e32;margin-top:16px;">Total Paid: ${formatPrice(receiptTotal)}</div><script>window.onload=function(){window.print();}</script></body></html>`);
                    win.document.close();
                  }}
                >
                  Download / Print Receipt
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                  onClick={() => setSelectedOrderForInvoice(null)}
                >
                  Close Receipt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
