import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { enquiryTopicsForBranch } from '../data/catalogMenu';
import { normalizeBranchId, BRANCHES, BRANCH_LIST } from '../data/branches';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  HelpCircle,
  ChevronDown,
  ArrowLeft
} from 'lucide-react';

export const ContactPage = () => {
  const { showToast, selectedBranch, switchBranch, addInquiry, landingConfig } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const branchParam = searchParams.get('branch');

  const branchChoice = branchParam ? normalizeBranchId(branchParam) : selectedBranch;
  const topic = searchParams.get('topic');
  const enquiryTopics = enquiryTopicsForBranch(BRANCHES[branchChoice]);
  const requestedTopic = enquiryTopics.includes(topic) ? topic : '';
  useEffect(() => {
    if (!branchParam) return;
    switchBranch(branchChoice, { silent: true });
    const next = new URLSearchParams(searchParams);
    next.delete('branch');
    setSearchParams(next, { replace: true });
  }, [branchParam, branchChoice]);


  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    occasion: requestedTopic || 'General Inquiry',
    message: ''
  });
  const [openFaq, setOpenFaq] = useState(0);
  const [submittedRef, setSubmittedRef] = useState(null);

  useEffect(() => {
    setSubmittedRef(null);
    setForm(current => ({ ...current, occasion: requestedTopic || 'General Inquiry' }));
  }, [requestedTopic, branchChoice, topic]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const targetBranch = BRANCHES[branchChoice];
    const saved = addInquiry({
      branch: branchChoice,
      name: form.name,
      email: form.email,
      phone: form.phone,
      occasion: form.occasion,
      message: form.message,
      source: 'Contact Page'
    });
    setSubmittedRef(saved.id);
    showToast(`Thank you! Inquiry ${saved.id} sent to our ${targetBranch.label} concierge.`);
    setForm({ name: '', email: '', phone: '', occasion: 'General Inquiry', message: '' });
  };

  const defaultFaqs = [
    {
      q: 'How does your Same-Day Hand-Delivery work?',
      a: 'For same-day delivery, check your PIN on the product page and contact our ' + BRANCHES[branchChoice].label + ' before ' + BRANCHES[branchChoice].sameDayCutoff + '.'
    },
    {
      q: 'How do I care for my flowers upon arrival?',
      a: 'Trim 2-3 cm off the stems at a 45-degree angle under cold water, remove any foliage below the waterline, and place into fresh water mixed with our complimentary botanical nutrient packet. Change water every 2 days.'
    },
    {
      q: 'Can I request bespoke wedding or event floral arrangements?',
      a: 'Yes! Our master florists specialize in private galas, wedding floral architecture, and bespoke botanical styling. Please select "Wedding / Gala Floral Consultation" in the form or call our studio.'
    },
    {
      q: 'What is your 7-Day Bloom Vase Guarantee?',
      a: 'Because our blooms are sourced farm-direct and cut at bud stage, we guarantee at least 7 days of vase life. If your flowers wilt prematurely under proper care, we gladly arrange a complimentary replacement bouquet.'
    }
  ];

  const faqs = Array.isArray(landingConfig?.faqs) ? landingConfig.faqs : defaultFaqs;

  return (
    <div className="section studio-contact" style={{ backgroundColor: 'var(--bg-section)', minHeight: '80vh', padding: '4rem 0 6rem 0' }}>
      <div className="container">
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.45rem 1rem',
            borderRadius: '999px',
            border: '1px solid var(--border-color)',
            background: '#fff',
            color: 'var(--forest)',
            fontSize: '0.84rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: '1.25rem'
          }}
        >
          <ArrowLeft size={15} /> Back
        </button>
        {/* Header */}
        <div className="section-header">
          <span className="editorial-eyebrow">{BRANCHES[branchChoice].welcome}</span>
          <h1 className="section-title">Contact our {BRANCHES[branchChoice].label}</h1>
          <p className="section-subtitle">
            {BRANCHES[branchChoice].specialtyNote}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3.5rem', marginBottom: '5rem', alignItems: 'start' }}>
          {/* Contact Form */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '2.5rem', boxShadow: 'var(--shadow-subtle)' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 400, textTransform: 'uppercase', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
              Send a Botanical Inquiry
            </h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label className="form-group">Store<select name="branch" value={branchChoice} onChange={(e) => { const next = normalizeBranchId(e.target.value); switchBranch(next, { silent: true }); }}><option value="goa">Goa</option><option value="sangli">Sangli</option></select></label>
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Eleanor Vance"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="eleanor@domain.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Inquiry Nature</label>
                  <select
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                  >
                    <option>General Inquiry</option>
                    {enquiryTopics.map(item => <option key={item}>{item}</option>)}
                    {branchChoice === 'sangli' && (
                      <option>Wedding / Gala Consultation</option>
                    )}
                    <option>Bespoke Custom Bouquet</option>
                    <option>Delivery Tracking</option>
                    <option>Corporate Botanical Subscriptions</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Your Message or Sentiment</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell us about the desired flower types, color palette, or milestone..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}>
                <Send size={14} /> <span>TRANSMIT INQUIRY</span>
              </button>
              {submittedRef && (
                <div style={{ marginTop: '0.5rem', padding: '0.75rem 1rem', background: '#ecf0e7', border: '1px solid #cdd2c5', fontSize: '0.84rem', color: '#213e32', borderRadius: '4px' }}>
                  Inquiry <strong>{submittedRef}</strong> has been logged for our {BRANCHES[branchChoice].label} team. You can view it in the Admin Portal as well.
                </div>
              )}
            </form>
          </div>

          {/* Contact Details & Studio Hours */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '2rem', boxShadow: 'var(--shadow-subtle)' }}>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', textTransform: 'uppercase', marginBottom: '1.2rem', color: 'var(--text-primary)' }}>
                Our two stores
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.88rem', color: '#4A5643' }}>
                {BRANCH_LIST.map(branch => (
                  <div key={branch.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <MapPin size={18} style={{ color: 'var(--text-secondary)', marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <strong>{branch.contactName} · {branch.name} Store {branchChoice === branch.id ? '(Active)' : ''}</strong><br />
                      {branch.address}<br />
                      <a href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`} style={{ color: 'inherit', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Phone size={13} aria-hidden="true" />
                        {branch.phone}
                      </a><br />
                      <a href={`mailto:${branch.email}`} style={{ color: 'inherit', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Mail size={13} aria-hidden="true" />
                        {branch.email}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Atelier Note */}
            <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-color)', padding: '1.8rem' }}>
              <span className="editorial-eyebrow" style={{ marginBottom: '0.2rem' }}>Care & Longevity</span>
              <h5 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Freshness Guarantee
              </h5>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                All deliveries include our signature botanical hydration packet and tailored stem care instructions.
              </p>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div style={{ maxWidth: '840px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="editorial-eyebrow">Client Inquiries</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', textTransform: 'uppercase', fontWeight: 300 }}>
              FREQUENTLY ASKED QUESTIONS
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  overflow: 'hidden'
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '1.25rem 1.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.2rem',
                    textAlign: 'left',
                    color: 'var(--text-primary)',
                    cursor: 'pointer'
                  }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={16}
                    style={{
                      transform: openFaq === idx ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease'
                    }}
                  />
                </button>
                {openFaq === idx && (
                  <div style={{ padding: '0 1.75rem 1.5rem 1.75rem', fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
