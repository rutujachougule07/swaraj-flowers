import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { launchFloralConfetti } from '../utils/confetti';
import {
  CheckCircle2,
  Printer,
  ShoppingBag,
  Truck,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Flower2
} from 'lucide-react';

export const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const { orders, formatPrice } = useApp();

  const order = orders.find((o) => o.id === orderId) || orders[0];

  useEffect(() => {
    // Fire petal confetti on mount!
    launchFloralConfetti();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!order) {
    return (
      <div className="section" style={{ textAlign: 'center' }}>
        <div className="container">
          <h2>Order Not Found</h2>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Return to Boutique
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section" style={{ backgroundColor: 'var(--bg-main)', minHeight: '80vh' }}>
      <div className="container-narrow">
        {/* Success Header */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '3rem',
            background: '#FFFFFF',
            padding: '3rem 2rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'var(--accent-primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem auto',
              color: 'var(--accent-primary)'
            }}
          >
            <CheckCircle2 size={36} />
          </div>

          <span className="editorial-badge" style={{ marginBottom: '0.75rem' }}>
            <Sparkles size={13} /> Order Confirmed • #{order.id} {order.branchName ? `• ${order.branchName}` : ''}
          </span>

          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2rem, 4vw, 2.75rem)',
              color: 'var(--text-main)',
              margin: '0.5rem 0'
            }}
          >
            Merci Beaucoup for Entrusting Us
          </h1>

          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
            Your floral commission has been received at our atelier. Our master florists are selecting the morning's freshest blooms to begin hand-tying your arrangement.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={handlePrint} className="btn btn-secondary">
              <Printer size={16} /> Print Boutique Receipt
            </button>
            <Link to="/account" className="btn btn-primary">
              View Order in Portal <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Live Delivery Milestones */}
        <div
          style={{
            background: '#FFFFFF',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '2rem'
          }}
        >
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: '1.75rem' }}>
            Artisanal Preparation & Delivery Journey
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1rem',
              position: 'relative'
            }}
          >
            {[
              { title: 'Order Confirmed', time: 'Just now', active: true },
              { title: 'Stem Selection', time: 'In progress', active: true },
              { title: 'Florist Hand-Tying', time: 'Pending', active: false },
              { title: 'Cold-Chain Delivery', time: 'Scheduled', active: false }
            ].map((step, idx) => (
              <div key={idx} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: step.active ? 'var(--accent-primary)' : '#e5e0dc',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.75rem auto',
                    fontSize: '0.85rem',
                    fontWeight: 600
                  }}
                >
                  {idx + 1}
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: step.active ? 'var(--text-main)' : 'var(--text-light)' }}>
                  {step.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-gold)' }}>
                  {step.time}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invoice Summary Box */}
        <div
          style={{
            background: '#FFFFFF',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}>
                Invoice Details
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Date: {new Date(order.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-gold)', fontWeight: 600 }}>
                Payment Method
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                {order.paymentMethod}
              </div>
            </div>
          </div>

          {/* Delivery Recipient Info */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-gold)', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                Recipient & Address
              </span>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{order.shippingAddress.fullName}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{order.shippingAddress.addressLine}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Phone: {order.shippingAddress.phone}</div>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-gold)', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                Delivery Schedule
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                <Calendar size={15} color="var(--accent-primary)" />
                <strong>{order.deliverySchedule.date}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <Clock size={15} color="var(--accent-gold)" />
                {order.deliverySchedule.slot}
              </div>

              {order.cardMessage && (
                <div style={{ marginTop: '0.75rem', padding: '0.65rem', background: 'var(--bg-secondary-light)', borderRadius: '4px', fontSize: '0.78rem', fontStyle: 'italic' }}>
                  "{order.cardMessage}"
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div style={{ borderTop: '1px dashed var(--border-subtle)', paddingTop: '1.5rem', marginBottom: '1.5rem' }}>
            {order.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <img src={item.image} alt={item.name} style={{ width: '45px', height: '55px', objectFit: 'cover', borderRadius: '4px' }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty: {item.quantity}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#2e7d32' }}>
                <span>Privilege Discount</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <span>Hand Delivery</span>
              <span>{order.deliveryFee === 0 ? 'Complimentary' : formatPrice(order.deliveryFee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', marginTop: '0.4rem' }}>
              <span>Total Paid</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
