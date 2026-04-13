
// code version 2


// src/pages/index.jsx
// ─────────────────────────────────────────────────────────────────────────────
// LearnWithDD Portal — Production-Ready with Enrollment + UPI Payment Flow
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';

// ─────────────────────────────────────────────────────────────────────────────
// ⚙️  CONFIG — update these before going live
// ─────────────────────────────────────────────────────────────────────────────

const CONFIG = {
  upiId: 'learnwithdd@upi',               // ← your UPI ID
  merchantName: 'LearnWithDD Training',    // ← shown in payment apps
  supportEmail: 'support@learnwithdd.in',
  whatsappGroup: 'https://chat.whatsapp.com/your-group-link',
};

// ─────────────────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────────────────

const BATCHES = [
  {
    id: 'selenium',
    icon: '☕',
    tag: 'Automation',
    tagColor: '#1557b0',
    tagBg: '#e8f0fe',
    title: 'Selenium Java',
    subtitle: 'Automation Testing Bootcamp',
    desc: 'Master end-to-end automation with Selenium WebDriver + Java. Build POM frameworks, integrate TestNG, and deploy CI/CD pipelines on real LearnWithDD apps.',
    highlights: ['WebDriver + Java Basics', 'TestNG & Assertions', 'Page Object Model', 'Maven + Jenkins CI/CD', 'GitHub Actions', 'Real Project on LearnWithDD'],
    duration: '8 Weeks',
    mode: 'Live + Recorded',
    totalSeats: 20,
    filledSeats: 14,
    startDate: 'May 5, 2025',
    schedule: 'Mon · Wed · Fri — 8:00 PM IST',
    price: 4999,
    originalPrice: 7999,
    level: 'Beginner → Advanced',
    accentColor: '#1a73e8',
    accentBg: '#e8f0fe',
    lmsUrl: 'https://your-lms.com/selenium-java',
    instructor: 'Amit Sharma',
    instructorRole: 'SDET @ MNC · 8 yrs experience',
    certificate: true,
    placement: true,
  },
  {
    id: 'api',
    icon: '🔌',
    tag: 'API Testing',
    tagColor: '#00695c',
    tagBg: '#e0f2f1',
    title: 'API Testing',
    subtitle: 'REST API Testing Masterclass',
    desc: 'Deep-dive into REST API testing with Postman, RestAssured, and Newman. Master schema validation, auth flows, and CI integration on live APIs.',
    highlights: ['Postman Collections', 'RestAssured + Java', 'JSON Schema Validation', 'OAuth 2.0 & JWT', 'Newman + CI Pipeline', 'Mock Servers'],
    duration: '6 Weeks',
    mode: 'Live + Recorded',
    totalSeats: 20,
    filledSeats: 11,
    startDate: 'May 12, 2025',
    schedule: 'Tue · Thu · Sat — 8:00 PM IST',
    price: 3999,
    originalPrice: 6499,
    level: 'Beginner → Intermediate',
    accentColor: '#00796b',
    accentBg: '#e0f2f1',
    lmsUrl: 'https://your-lms.com/api-testing',
    instructor: 'Priya Nair',
    instructorRole: 'API QA Lead @ Fintech · 6 yrs experience',
    certificate: true,
    placement: true,
  },
];

const DOMAINS = [
  { id: 'banking',    title: 'Banking',         subtitle: 'Core banking system',    desc: 'Accounts, transactions, fund transfers, loans, and branch operations.',  icon: '🏦', tag: 'BFSI',       path: '/banking/login',    roles: ['Admin','Customer'],          pages: 10, bugs: 6, color: '#1557b0', bg: '#e8f0fe' },
  { id: 'insurance',  title: 'Insurance',        subtitle: 'Policy management',      desc: 'Policy lifecycle, premium calculations, claims, and renewals.',           icon: '🛡️', tag: 'Insurance',  path: '/insurance/login',  roles: ['Agent'],                      pages: 7,  bugs: 5, color: '#00695c', bg: '#e0f2f1' },
  { id: 'telecom',    title: 'Telecom',          subtitle: 'Subscriber management',  desc: 'Plans, usage tracking, billing cycles, and subscriber lifecycle.',        icon: '📡', tag: 'Telecom',    path: '/telecom/login',    roles: ['Admin','Agent'],             pages: 7,  bugs: 5, color: '#e65100', bg: '#fff3e0' },
  { id: 'healthcare', title: 'Healthcare',       subtitle: 'Hospital system',        desc: 'Patients, appointments, prescriptions, and hospital billing.',            icon: '🏥', tag: 'Healthcare', path: '/healthcare/login', roles: ['Admin','Doctor','Patient'],  pages: 10, bugs: 6, color: '#7b1fa2', bg: '#f3e5f5' },
  { id: 'ecommerce',  title: 'E-Commerce',       subtitle: 'Retail platform',        desc: 'Product catalog, cart, checkout, orders, and returns.',                  icon: '🛒', tag: 'Retail',     path: '/ecommerce/login',  roles: ['Admin','Customer'],          pages: 12, bugs: 8, color: '#3949ab', bg: '#e8eaf6' },
  { id: 'payment',    title: 'Payment Gateway',  subtitle: 'Payment processing',     desc: 'Transactions, refunds, settlements, and fraud detection.',               icon: '💳', tag: 'Fintech',    path: '/payment/login',    roles: ['Admin','Merchant'],          pages: 10, bugs: 5, color: '#00695c', bg: '#e0f2f1' },
];

const ALL_TAGS     = ['All', 'BFSI', 'Insurance', 'Telecom', 'Healthcare', 'Retail', 'Fintech'];
const PORTAL_STATS = [{ value: '6', label: 'Domains' }, { value: '56', label: 'Pages' }, { value: '60+', label: 'APIs' }, { value: '35+', label: 'Bugs' }];

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const inr   = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const pctOff = (p, o) => Math.round((1 - p / o) * 100);

function buildUpiDeepLink(batch) {
  const note = encodeURIComponent(`LearnWithDD ${batch.title} Batch`);
  return `upi://pay?pa=${CONFIG.upiId}&pn=${encodeURIComponent(CONFIG.merchantName)}&am=${batch.price}&cu=INR&tn=${note}`;
}

function buildQrImageUrl(batch) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=12&data=${encodeURIComponent(buildUpiDeepLink(batch))}`;
}

function makeTxnId() {
  return 'QAB' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED TOKENS  (declared before use)
// ─────────────────────────────────────────────────────────────────────────────

const FF   = "'Google Sans', Roboto, sans-serif";
const FFRB = 'Roboto, sans-serif';

const primaryBtn = (color) => ({
  border: 'none', background: color, color: '#fff',
  fontFamily: FF, fontWeight: 600, fontSize: 14,
  padding: '11px 24px', borderRadius: 8, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 8,
  transition: 'opacity .15s', lineHeight: 1,
});

// ─────────────────────────────────────────────────────────────────────────────
// STEP INDICATOR
// ─────────────────────────────────────────────────────────────────────────────

function StepBar({ step, accent }) {
  const steps = ['Details', 'Payment', 'Confirmed'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
      {steps.map((s, i) => {
        const done   = i < step - 1;
        const active = i === step - 1;
        return (
          <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 12, fontWeight: 700, fontFamily: FF,
                background: (done || active) ? accent : '#f1f3f4',
                color: (done || active) ? '#fff' : '#80868b', transition: 'all .25s',
              }}>
                {done ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 13, fontFamily: FF, fontWeight: active ? 600 : 400, color: active ? '#202124' : done ? accent : '#80868b' }}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, background: done ? accent : '#f1f3f4', margin: '0 10px', transition: 'background .25s' }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FIELD WRAPPER
// ─────────────────────────────────────────────────────────────────────────────

function Field({ id, label, required, optional, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label htmlFor={id} style={{ fontSize: 13, fontWeight: 500, color: '#202124', fontFamily: FF }}>
        {label}
        {required && <span style={{ color: '#d93025', marginLeft: 2 }}>*</span>}
        {optional && <span style={{ color: '#80868b', fontWeight: 400, marginLeft: 4, fontSize: 11 }}>(optional)</span>}
      </label>
      {children}
      {error && <span style={{ fontSize: 12, color: '#d93025', display: 'flex', alignItems: 'center', gap: 3 }}>⚠ {error}</span>}
    </div>
  );
}

const inputBase = (hasErr) => ({
  height: 42, border: `1px solid ${hasErr ? '#d93025' : '#dadce0'}`,
  borderRadius: 8, padding: '0 12px', fontSize: 14, fontFamily: FFRB,
  color: '#202124', outline: 'none', width: '100%',
  background: hasErr ? '#fce8e6' : '#fff', transition: 'border-color .15s',
});

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1 — REGISTRATION FORM
// ─────────────────────────────────────────────────────────────────────────────

const VALIDATORS = {
  name:       (v) => !v.trim() ? 'Full name is required'             : v.trim().length < 3 ? 'Enter your full name' : null,
  email:      (v) => !v.trim() ? 'Email is required'                 : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email' : null,
  phone:      (v) => !v.trim() ? 'Mobile number is required'         : !/^\d{10}$/.test(v.replace(/[\s\-]/g,'')) ? 'Enter a valid 10-digit number' : null,
  experience: (v) => !v        ? 'Please select your experience level' : null,
  city:       (v) => !v.trim() ? 'City is required'                  : null,
};

const REQUIRED_FIELDS = ['name', 'email', 'phone', 'experience', 'city'];

function Step1Form({ batch, form, setForm, onNext }) {
  const [errors,  setErrors]  = useState({});
  const [touched, setTouched] = useState({});

  const blur  = (f) => () => { setTouched(t => ({ ...t, [f]: true })); setErrors(e => ({ ...e, [f]: VALIDATORS[f]?.(form[f]) })); };
  const change = (f) => (e) => {
    const v = e.target.value;
    setForm(prev => ({ ...prev, [f]: v }));
    if (touched[f]) setErrors(er => ({ ...er, [f]: VALIDATORS[f]?.(v) }));
  };

  const submit = () => {
    const newTouched = {}, newErrors = {};
    REQUIRED_FIELDS.forEach(f => { newTouched[f] = true; newErrors[f] = VALIDATORS[f]?.(form[f]); });
    setTouched(newTouched); setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;
    onNext();
  };

  const seatsLeft = batch.totalSeats - batch.filledSeats;
  const pct       = Math.round((batch.filledSeats / batch.totalSeats) * 100);
  const urgent    = seatsLeft <= 6;

  return (
    <>
      {/* Seats bar */}
      <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', marginBottom: 20, border: '1px solid #e8eaed' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: '#5f6368' }}>Batch capacity</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: urgent ? '#d93025' : '#188038' }}>
            {urgent ? `🔥 Only ${seatsLeft} seats left!` : `${seatsLeft} of ${batch.totalSeats} available`}
          </span>
        </div>
        <div style={{ height: 6, background: '#e8eaed', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: urgent ? '#d93025' : batch.accentColor, borderRadius: 99 }} />
        </div>
      </div>

      {/* Form grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 16px', marginBottom: 20 }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <Field id="name" label="Full Name" required error={touched.name && errors.name}>
            <input id="name" style={inputBase(touched.name && errors.name)} placeholder="Rahul Sharma" value={form.name} onChange={change('name')} onBlur={blur('name')} />
          </Field>
        </div>
        <Field id="email" label="Email Address" required error={touched.email && errors.email}>
          <input id="email" type="email" style={inputBase(touched.email && errors.email)} placeholder="rahul@email.com" value={form.email} onChange={change('email')} onBlur={blur('email')} />
        </Field>
        <Field id="phone" label="Mobile Number" required error={touched.phone && errors.phone}>
          <input id="phone" style={inputBase(touched.phone && errors.phone)} placeholder="9876543210" value={form.phone} onChange={change('phone')} onBlur={blur('phone')} maxLength={10} />
        </Field>
        <Field id="experience" label="Experience Level" required error={touched.experience && errors.experience}>
          <select id="experience" style={{ ...inputBase(touched.experience && errors.experience), cursor: 'pointer' }} value={form.experience} onChange={change('experience')} onBlur={blur('experience')}>
            <option value="">Select level…</option>
            <option value="fresher">Fresher (0 years)</option>
            <option value="0-1">0–1 year</option>
            <option value="1-2">1–2 years</option>
            <option value="2-4">2–4 years</option>
            <option value="4+">4+ years</option>
          </select>
        </Field>
        <Field id="city" label="City" required error={touched.city && errors.city}>
          <input id="city" style={inputBase(touched.city && errors.city)} placeholder="Pune, Mumbai…" value={form.city} onChange={change('city')} onBlur={blur('city')} />
        </Field>
        <div style={{ gridColumn: '1 / -1' }}>
          <Field id="linkedin" label="LinkedIn Profile" optional>
            <input id="linkedin" style={inputBase(false)} placeholder="linkedin.com/in/yourprofile" value={form.linkedin} onChange={change('linkedin')} />
          </Field>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <Field id="goal" label="Your learning goal" optional>
            <textarea id="goal" style={{ ...inputBase(false), height: 68, resize: 'none', padding: '10px 12px' }} placeholder="e.g. I want to crack QA interviews at product companies…" value={form.goal} onChange={change('goal')} />
          </Field>
        </div>
      </div>

      {/* Price + CTA */}
      <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, border: '1px solid #e8eaed' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: FF, fontSize: 24, fontWeight: 700, color: '#202124' }}>{inr(batch.price)}</span>
          <span style={{ fontSize: 14, color: '#80868b', textDecoration: 'line-through' }}>{inr(batch.originalPrice)}</span>
          <span style={{ fontSize: 12, background: '#e6f4ea', color: '#188038', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{pctOff(batch.price, batch.originalPrice)}% off</span>
        </div>
        <button onClick={submit} style={primaryBtn(batch.accentColor)}>Continue to Payment →</button>
      </div>
      <p style={{ fontSize: 12, color: '#80868b', textAlign: 'center', marginTop: 10 }}>
        🔒 Secure registration · No spam · Confirmation on WhatsApp and email after payment
      </p>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2 — PAYMENT
// ─────────────────────────────────────────────────────────────────────────────

const PAYMENT_SECS = 10 * 60;

function Step2Payment({ batch, form, txnId, onSuccess }) {
  const [utr,      setUtr]      = useState('');
  const [utrError, setUtrError] = useState('');
  const [copied,   setCopied]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [timeLeft, setTimeLeft] = useState(PAYMENT_SECS);
  const [qrFail,   setQrFail]   = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTimeLeft(t => (t <= 1 ? (clearInterval(timerRef.current), 0) : t - 1)), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const mins    = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs    = String(timeLeft % 60).padStart(2, '0');
  const expired = timeLeft === 0;
  const urgent  = timeLeft < 120 && !expired;

  const copyUpi = async () => {
    try { await navigator.clipboard.writeText(CONFIG.upiId); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch (_) {}
  };

  const confirm = async () => {
    if (!utr.trim())            { setUtrError('Enter your UPI transaction / UTR number'); return; }
    if (utr.trim().length < 8)  { setUtrError('Enter a valid UTR (at least 8 characters)'); return; }
    setUtrError(''); setLoading(true);
    // ── POST to your API in production: ───────────────────────────────────────
    // await fetch('/api/confirm-payment', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ txnId, utr, batchId: batch.id, name: form.name, email: form.email, phone: form.phone }),
    // });
    // ─────────────────────────────────────────────────────────────────────────
    await new Promise(r => setTimeout(r, 1800));
    setLoading(false);
    onSuccess(utr);
  };

  return (
    <>
      {/* Timer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: expired ? '#fce8e6' : urgent ? '#fffbf0' : '#f8f9fa', border: `1px solid ${expired ? '#f5c6c6' : urgent ? '#fde68a' : '#e8eaed'}`, borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
        <span style={{ fontSize: 13, color: expired ? '#d93025' : urgent ? '#b45309' : '#5f6368', fontWeight: 500 }}>
          {expired ? '⏰ Session expired — please close and try again' : '⏱ Complete payment before time runs out'}
        </span>
        <span style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: expired ? '#d93025' : urgent ? '#d93025' : '#202124' }}>
          {mins}:{secs}
        </span>
      </div>

      {/* QR + Details grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>

        {/* QR */}
        <div style={{ background: '#f8f9fa', borderRadius: 12, padding: 16, textAlign: 'center', border: '1px solid #dadce0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Scan &amp; Pay</div>
          {qrFail ? (
            <div style={{ width: 180, height: 180, background: '#fff', borderRadius: 10, border: '1px solid #dadce0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <span style={{ fontSize: 30 }}>📱</span>
              <span style={{ fontSize: 12, color: '#5f6368', textAlign: 'center', lineHeight: 1.4 }}>Use the UPI ID on the right to pay</span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={buildQrImageUrl(batch)} alt="UPI Payment QR Code" width={180} height={180} onError={() => setQrFail(true)} style={{ display: 'block', borderRadius: 8, border: '1px solid #dadce0' }} />
          )}
          <div style={{ fontSize: 11, color: '#80868b' }}>PhonePe · GPay · Paytm · BHIM</div>
          <a href={buildUpiDeepLink(batch)} style={{ fontSize: 12, color: batch.accentColor, fontWeight: 600, textDecoration: 'none', background: batch.accentBg, padding: '6px 14px', borderRadius: 6, display: 'inline-block' }}>
            Open UPI App →
          </a>
        </div>

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* UPI ID */}
          <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', border: '1px solid #dadce0' }}>
            <div style={{ fontSize: 11, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 5 }}>UPI ID</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontFamily: 'monospace', fontSize: 14, fontWeight: 700, color: '#202124' }}>{CONFIG.upiId}</span>
              <button onClick={copyUpi} style={{ border: `1px solid ${copied ? '#a8d5b5' : '#dadce0'}`, background: copied ? '#e6f4ea' : '#fff', borderRadius: 6, padding: '4px 10px', fontSize: 12, fontWeight: 600, color: copied ? '#188038' : batch.accentColor, cursor: 'pointer', flexShrink: 0 }}>
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Amount */}
          <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', border: '1px solid #dadce0' }}>
            <div style={{ fontSize: 11, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Amount to Pay</div>
            <div style={{ fontFamily: FF, fontSize: 24, fontWeight: 700, color: '#202124', lineHeight: 1 }}>{inr(batch.price)}</div>
            <div style={{ fontSize: 11, color: '#80868b', marginTop: 3 }}>One-time · Incl. all taxes</div>
          </div>

          {/* Order ID */}
          <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', border: '1px solid #dadce0' }}>
            <div style={{ fontSize: 11, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Order Reference</div>
            <div style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 600, color: '#202124', wordBreak: 'break-all' }}>{txnId}</div>
          </div>

          {/* Warning */}
          <div style={{ background: '#fffbf0', borderRadius: 10, padding: '10px 12px', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: 11, color: '#b45309', fontWeight: 600, marginBottom: 3 }}>⚠ Important</div>
            <div style={{ fontSize: 11, color: '#92400e', lineHeight: 1.5 }}>Pay exactly {inr(batch.price)}. Screenshot your payment confirmation for records.</div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 16px', marginBottom: 16, border: '1px solid #e8eaed' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Enrollment Summary</div>
        {[['Name', form.name], ['Email', form.email], ['Course', `${batch.title} · ${batch.startDate}`], ['Amount', inr(batch.price)]].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderBottom: '1px solid #e8eaed' }}>
            <span style={{ color: '#5f6368' }}>{k}</span>
            <span style={{ fontWeight: 500, color: '#202124', textAlign: 'right', maxWidth: '60%' }}>{v}</span>
          </div>
        ))}
      </div>

      {/* UTR input */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#202124', fontFamily: FF, display: 'block', marginBottom: 6 }}>
          UPI Transaction / UTR Number <span style={{ color: '#d93025' }}>*</span>
        </label>
        <input
          style={{ width: '100%', height: 44, border: `1px solid ${utrError ? '#d93025' : '#dadce0'}`, borderRadius: 8, padding: '0 14px', fontSize: 15, fontFamily: 'monospace', color: '#202124', outline: 'none', background: utrError ? '#fce8e6' : '#fff', letterSpacing: 1 }}
          placeholder="e.g. 512345678901 or T2504XXXXXXXX"
          value={utr}
          onChange={e => { setUtr(e.target.value); setUtrError(''); }}
          disabled={expired}
        />
        {utrError && <span style={{ fontSize: 12, color: '#d93025', marginTop: 4, display: 'block' }}>⚠ {utrError}</span>}
        <p style={{ fontSize: 12, color: '#80868b', marginTop: 5, lineHeight: 1.5 }}>Find the UTR/transaction ID in your UPI app under payment history.</p>
      </div>

      <button
        onClick={confirm}
        disabled={loading || expired}
        style={{ ...primaryBtn(expired ? '#dadce0' : batch.accentColor), width: '100%', justifyContent: 'center', fontSize: 15, padding: '14px 0', opacity: loading ? 0.8 : 1, cursor: (loading || expired) ? 'not-allowed' : 'pointer', color: expired ? '#80868b' : '#fff' }}
      >
        {loading ? <><Spinner /> Verifying payment…</> : expired ? 'Session expired — please close and restart' : '✓ I Have Paid — Confirm Enrollment'}
      </button>

      <p style={{ fontSize: 12, color: '#80868b', textAlign: 'center', marginTop: 8 }}>
        Issue with payment? Email <a href={`mailto:${CONFIG.supportEmail}`} style={{ color: '#1a73e8', textDecoration: 'none' }}>{CONFIG.supportEmail}</a>
      </p>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 3 — SUCCESS + AUTO-REDIRECT
// ─────────────────────────────────────────────────────────────────────────────

function Step3Success({ batch, form, utr, txnId }) {
  const [countdown, setCountdown] = useState(8);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(timerRef.current); window.location.href = batch.lmsUrl; return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [batch.lmsUrl]);

  const progress = Math.round(((8 - countdown) / 8) * 100);

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 80, height: 80, background: '#e6f4ea', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 36 }}>✅</div>

      <h2 style={{ fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124', marginBottom: 8 }}>You&apos;re Enrolled! 🎉</h2>
      <p style={{ fontSize: 14, color: '#5f6368', lineHeight: 1.65, maxWidth: 420, margin: '0 auto 24px' }}>
        Welcome, <strong>{form.name.split(' ')[0]}</strong>! Your seat in <strong>{batch.title}</strong> is confirmed.
        Check your email and WhatsApp for onboarding details.
      </p>

      {/* Confirmation details */}
      <div style={{ background: '#f8f9fa', borderRadius: 12, padding: '16px 20px', marginBottom: 20, textAlign: 'left', border: '1px solid #e8eaed' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Enrollment Confirmation</div>
        {[['Name', form.name], ['Email', form.email], ['Phone', form.phone], ['Course', batch.title], ['Starts', batch.startDate], ['Schedule', batch.schedule], ['Order ID', txnId], ['UTR / Ref', utr]].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: '1px solid #e8eaed', gap: 8 }}>
            <span style={{ color: '#5f6368', flexShrink: 0, minWidth: 90 }}>{k}</span>
            <span style={{ fontWeight: 500, color: '#202124', textAlign: 'right', wordBreak: 'break-all' }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Next steps */}
      <div style={{ background: '#e8f0fe', borderRadius: 10, padding: '14px 16px', marginBottom: 24, textAlign: 'left', border: '1px solid #c5d8fb' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#1557b0', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.4px' }}>📋 What happens next</div>
        {[`Confirmation email sent to ${form.email}`, 'WhatsApp group invite shared within 2 hours', 'LMS access granted 24 hrs before batch start', `Orientation session on ${batch.startDate}`].map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6, fontSize: 13, color: '#1557b0' }}>
            <span style={{ fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span><span>{s}</span>
          </div>
        ))}
      </div>

      {/* Auto-redirect bar */}
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: '#5f6368', marginBottom: 10 }}>
          Redirecting to LMS portal in <strong style={{ color: batch.accentColor }}>{countdown}s</strong>…
        </p>
        <div style={{ height: 4, background: '#f1f3f4', borderRadius: 99, overflow: 'hidden', maxWidth: 220, margin: '0 auto' }}>
          <div style={{ height: '100%', background: batch.accentColor, borderRadius: 99, width: `${progress}%`, transition: 'width 1s linear' }} />
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href={batch.lmsUrl} target="_blank" rel="noopener noreferrer" style={{ ...primaryBtn(batch.accentColor), padding: '12px 28px', textDecoration: 'none' }}>
          Go to LMS Portal →
        </a>
        <a href={CONFIG.whatsappGroup} target="_blank" rel="noopener noreferrer" style={{ ...primaryBtn('#25d366'), padding: '12px 20px', textDecoration: 'none' }}>
          Join WhatsApp Group
        </a>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENROLL MODAL (orchestrator)
// ─────────────────────────────────────────────────────────────────────────────

function EnrollModal({ batch, onClose }) {
  const [step,  setStep]  = useState(1);
  const [utr,   setUtr]   = useState('');
  const [txnId]           = useState(makeTxnId);
  const [form,  setForm]  = useState({ name: '', email: '', phone: '', experience: '', city: '', linkedin: '', goal: '' });

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape' && step < 3) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [step, onClose]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(32,33,36,.65)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(3px)' }}
      onClick={e => { if (e.target === e.currentTarget && step < 3) onClose(); }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 600, maxHeight: '94vh', overflowY: 'auto', boxShadow: '0 24px 56px rgba(0,0,0,.22)', padding: '24px 28px' }} role="dialog" aria-modal="true">

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f3f4' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: batch.accentBg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{batch.icon}</div>
            <div>
              <div style={{ fontFamily: FF, fontSize: 17, fontWeight: 700, color: '#202124', lineHeight: 1.2 }}>{batch.title}</div>
              <div style={{ fontSize: 12, color: batch.accentColor, fontWeight: 500, marginTop: 2 }}>{batch.startDate} · {batch.schedule}</div>
            </div>
          </div>
          {step < 3 && (
            <button onClick={onClose} aria-label="Close modal" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5f6368', padding: 6, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>

        <StepBar step={step} accent={batch.accentColor} />

        {step === 1 && <Step1Form batch={batch} form={form} setForm={setForm} onNext={() => setStep(2)} />}
        {step === 2 && <Step2Payment batch={batch} form={form} txnId={txnId} onSuccess={(u) => { setUtr(u); setStep(3); }} />}
        {step === 3 && <Step3Success batch={batch} form={form} utr={utr} txnId={txnId} />}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BATCH CARD
// ─────────────────────────────────────────────────────────────────────────────

function BatchCard({ batch, onEnroll }) {
  const seatsLeft = batch.totalSeats - batch.filledSeats;
  const pct       = Math.round((batch.filledSeats / batch.totalSeats) * 100);
  const urgent    = seatsLeft <= 6;

  return (
    <div style={{ background: '#fff', border: '1px solid #dadce0', borderTop: `3px solid ${batch.accentColor}`, borderRadius: 14, padding: 24, display: 'flex', flexDirection: 'column' }}>
      {/* Top */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ width: 52, height: 52, background: batch.accentBg, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{batch.icon}</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
          <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: batch.tagBg, color: batch.tagColor, fontFamily: FF }}>{batch.tag}</span>
          {urgent && <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: '#fce8e6', color: '#d93025', fontFamily: FF }}>🔥 {seatsLeft} seats left</span>}
        </div>
      </div>

      <div style={{ fontFamily: FF, fontSize: 20, fontWeight: 700, color: '#202124', marginBottom: 2 }}>{batch.title}</div>
      <div style={{ fontSize: 13, fontWeight: 500, color: batch.accentColor, marginBottom: 10 }}>{batch.subtitle}</div>
      <p style={{ fontSize: 13, color: '#5f6368', lineHeight: 1.55, marginBottom: 16 }}>{batch.desc}</p>

      {/* Highlights */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 12px', marginBottom: 16 }}>
        {batch.highlights.map(h => (
          <span key={h} style={{ fontSize: 12, color: '#202124', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 500 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={batch.accentColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            {h}
          </span>
        ))}
      </div>

      {/* Metadata */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>
        {[['Start Date', batch.startDate], ['Duration', batch.duration], ['Mode', batch.mode], ['Level', batch.level]].map(([k, v]) => (
          <div key={k}><div style={{ fontSize: 11, color: '#80868b', fontWeight: 500 }}>{k}</div><div style={{ fontSize: 13, color: '#202124', fontWeight: 600 }}>{v}</div></div>
        ))}
      </div>

      {/* Instructor */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, padding: '10px 12px', background: '#f8f9fa', borderRadius: 10, border: '1px solid #e8eaed' }}>
        <div style={{ width: 36, height: 36, background: batch.accentBg, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: batch.accentColor, fontFamily: FF, fontSize: 13, flexShrink: 0 }}>
          {batch.instructor.split(' ').map(w => w[0]).join('')}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#202124', fontFamily: FF }}>{batch.instructor}</div>
          <div style={{ fontSize: 12, color: '#5f6368' }}>{batch.instructorRole}</div>
        </div>
      </div>

      {/* Seats bar */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 12, color: '#5f6368' }}>Batch seats</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: urgent ? '#d93025' : '#188038' }}>
            {urgent ? `🔥 Only ${seatsLeft} left!` : `${seatsLeft} of ${batch.totalSeats} available`}
          </span>
        </div>
        <div style={{ height: 6, background: '#f1f3f4', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: urgent ? '#d93025' : batch.accentColor, borderRadius: 99 }} />
        </div>
      </div>

      {/* Perks */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {batch.certificate && <span style={{ fontSize: 11, background: batch.accentBg, color: batch.accentColor, padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>🏆 Certificate</span>}
        {batch.placement   && <span style={{ fontSize: 11, background: '#e6f4ea', color: '#188038', padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>💼 Placement Support</span>}
        <span style={{ fontSize: 11, background: '#fffbf0', color: '#b45309', padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>📹 Lifetime Recordings</span>
      </div>

      {/* Price + CTA */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTop: '1px solid #f1f3f4', paddingTop: 14, flexWrap: 'wrap', marginTop: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124' }}>{inr(batch.price)}</span>
          <span style={{ fontSize: 13, color: '#80868b', textDecoration: 'line-through' }}>{inr(batch.originalPrice)}</span>
          <span style={{ fontSize: 11, background: '#e6f4ea', color: '#188038', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{pctOff(batch.price, batch.originalPrice)}% off</span>
        </div>
        <button onClick={() => onEnroll(batch)} style={primaryBtn(batch.accentColor)}>Enroll Now →</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DOMAIN CARD
// ─────────────────────────────────────────────────────────────────────────────

function DomainCard({ domain }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link href={domain.path} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ background: '#fff', border: `1px solid ${hovered ? 'transparent' : '#dadce0'}`, borderRadius: 14, padding: 22, display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'all .2s ease', boxShadow: hovered ? '0 4px 16px rgba(60,64,67,.14)' : 'none', transform: hovered ? 'translateY(-3px)' : 'none', height: '100%' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div style={{ width: 50, height: 50, background: domain.bg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{domain.icon}</div>
          <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, background: domain.bg, color: domain.color, fontFamily: FF }}>{domain.tag}</span>
        </div>
        <div style={{ fontFamily: FF, fontSize: 17, fontWeight: 700, color: '#202124', marginBottom: 2 }}>{domain.title}</div>
        <div style={{ fontSize: 12, fontWeight: 500, color: domain.color, marginBottom: 8 }}>{domain.subtitle}</div>
        <p style={{ fontSize: 13, color: '#5f6368', lineHeight: 1.55, flex: 1, marginBottom: 12 }}>{domain.desc}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {domain.roles.map(r => <span key={r} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 20, border: '1px solid #dadce0', color: '#5f6368', fontFamily: FF }}>{r}</span>)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #f1f3f4', fontSize: 12 }}>
          <span style={{ color: '#5f6368' }}>📄 {domain.pages} pages</span>
          <span style={{ color: '#e37400', fontWeight: 600 }}>🐛 {domain.bugs} bugs</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 13px', borderRadius: 8, background: domain.bg, fontFamily: FF, fontWeight: 600, fontSize: 13, color: domain.color }}>
          Start Testing
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      </div>
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SPINNER
// ─────────────────────────────────────────────────────────────────────────────

function Spinner() {
  return <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.35)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'learnwithdd-spin .7s linear infinite' }} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────────────────────────

export default function Portal() {
  const [activeTag,   setActiveTag]   = useState('All');
  const [search,      setSearch]      = useState('');
  const [enrollBatch, setEnrollBatch] = useState(null);

  const filtered = DOMAINS.filter(d => {
    const tagOk  = activeTag === 'All' || d.tag === activeTag;
    const q      = search.toLowerCase();
    const textOk = !q || d.title.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q) || d.tag.toLowerCase().includes(q);
    return tagOk && textOk;
  });

  const handleEnroll = useCallback((batch) => setEnrollBatch(batch), []);
  const closeModal   = useCallback(() => setEnrollBatch(null), []);

  return (
    <>
      <Head>
        <title>LearnWithDD — QA Training Portal</title>
        <meta name="description" content="Practice QA on real-world apps. Enroll in live Selenium Java and API Testing batches." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Roboto:wght@400;500&display=swap" rel="stylesheet" />
        <style>{`
          *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
          body{font-family:Roboto,sans-serif;background:#f8f9fa;color:#202124;-webkit-font-smoothing:antialiased}
          @keyframes learnwithdd-spin{to{transform:rotate(360deg)}}
          @keyframes learnwithdd-fadeup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
          .learnwithdd-fadeup{animation:learnwithdd-fadeup .4s ease both}
          input:focus,select:focus,textarea:focus{border-color:#1a73e8!important;box-shadow:0 0 0 3px rgba(26,115,232,.15)!important}
          @media(max-width:768px){
            .hide-mobile{display:none!important}
            .batch-grid{grid-template-columns:1fr!important}
            .domain-grid{grid-template-columns:1fr!important}
            .hero-pad{padding:36px 16px 32px!important}
            .main-pad{padding:28px 16px 56px!important}
            .modal-pad{padding:18px 16px!important}
            .pay-grid{grid-template-columns:1fr!important}
            .form-grid{grid-template-columns:1fr!important}
            .section-row{flex-direction:column!important;align-items:flex-start!important}
            .success-btns{flex-direction:column!important;align-items:stretch!important}
          }
          @media(max-width:480px){
            .hero-title{font-size:24px!important}
            .stat-bar{flex-wrap:wrap!important}
            .stat-bar>div{flex:1 1 50%!important;border-right:none!important;border-bottom:1px solid #dadce0!important}
          }
        `}</style>
      </Head>

      <div style={{ fontFamily: FFRB, background: '#f8f9fa', minHeight: '100vh', color: '#202124' }}>

        {/* ── NAV ───────────────────────────────────────────────────────────── */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 100, height: 64, background: '#fff', borderBottom: '1px solid #dadce0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ width: 36, height: 36, background: '#1a73e8', color: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 700, fontSize: 14 }}>QA</div>
            <div>
              <div style={{ fontFamily: FF, fontWeight: 700, fontSize: 16, lineHeight: 1 }}>LearnWithDD</div>
              <div style={{ fontSize: 11, color: '#80868b', marginTop: 1 }}>QA Training Portal</div>
            </div>
          </div>

          <div className="hide-mobile" style={{ flex: 1, maxWidth: 480, margin: '0 auto', position: 'relative' }}>
            <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#80868b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input style={{ width: '100%', height: 40, border: '1px solid #dadce0', borderRadius: 24, padding: '0 16px 0 40px', fontSize: 14, outline: 'none', background: '#f8f9fa', fontFamily: FFRB }} placeholder="Search domains, features…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <span className="hide-mobile" style={{ fontSize: 12, border: '1px solid #dadce0', padding: '4px 10px', borderRadius: 20, background: '#f8f9fa', color: '#5f6368' }}>v1.0.0</span>
            <span style={{ fontSize: 12, background: '#e6f4ea', color: '#188038', padding: '4px 10px', borderRadius: 20, fontWeight: 500 }}>● Live</span>
            <div style={{ width: 36, height: 36, background: '#e8f0fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#1a73e8', cursor: 'pointer', fontFamily: FF }}>QA</div>
          </div>
        </nav>

        {/* ── HERO ──────────────────────────────────────────────────────────── */}
        <section className="hero-pad" style={{ background: '#fff', borderBottom: '1px solid #dadce0', padding: '56px 24px 48px', textAlign: 'center' }}>
          <span style={{ display: 'inline-block', fontSize: 12, color: '#1a73e8', background: '#e8f0fe', padding: '4px 12px', borderRadius: 20, marginBottom: 20, fontFamily: FF, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.3px' }}>🧪 QA Training Environment</span>
          <h1 className="hero-title" style={{ fontFamily: FF, fontSize: 'clamp(26px,4vw,42px)', fontWeight: 700, lineHeight: 1.2, marginBottom: 12, letterSpacing: '-0.5px' }}>
            Practice Real-World <span style={{ color: '#1a73e8' }}>QA Testing</span>
          </h1>
          <p style={{ fontSize: 16, color: '#5f6368', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.6 }}>
            Full-stack apps with real workflows, live APIs, and intentional bugs across 6 enterprise domains.
          </p>
          <div className="stat-bar" style={{ display: 'inline-flex', background: '#fff', border: '1px solid #dadce0', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(60,64,67,.10)' }}>
            {PORTAL_STATS.map((s, i) => (
              <div key={s.label} style={{ padding: '14px 28px', textAlign: 'center', borderRight: i < PORTAL_STATS.length - 1 ? '1px solid #dadce0' : 'none' }}>
                <div style={{ fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#80868b', marginTop: 4, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── MAIN ──────────────────────────────────────────────────────────── */}
        <main className="main-pad" style={{ maxWidth: 1200, margin: '0 auto', padding: '48px 24px 64px' }}>

          {/* Batches */}
          <section style={{ marginBottom: 60 }}>
            <div className="section-row" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 14, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontFamily: FF, fontSize: 18, fontWeight: 700, color: '#202124', marginBottom: 4 }}>Live Training Batches</div>
                <div style={{ fontSize: 13, color: '#5f6368' }}>Instructor-led, hands-on practice on real LearnWithDD applications</div>
              </div>
              <span style={{ fontSize: 12, background: '#fef3e2', color: '#e37400', padding: '6px 14px', borderRadius: 20, fontFamily: FF, fontWeight: 600, flexShrink: 0 }}>🔥 Enrolling Now</span>
            </div>
            <div className="batch-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(460px,1fr))', gap: 20 }}>
              {BATCHES.map((b, i) => (
                <div key={b.id} className="learnwithdd-fadeup" style={{ animationDelay: `${i * 0.08}s` }}>
                  <BatchCard batch={b} onEnroll={handleEnroll} />
                </div>
              ))}
            </div>
          </section>

          {/* Domains */}
          <section>
            <div className="section-row" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 14, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontFamily: FF, fontSize: 18, fontWeight: 700, color: '#202124', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
                  Practice Domains <span style={{ fontSize: 13, color: '#80868b', fontWeight: 400 }}>{filtered.length} environments</span>
                </div>
                <div style={{ fontSize: 13, color: '#5f6368' }}>Choose a domain and start testing real enterprise applications</div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ALL_TAGS.map(t => (
                  <button key={t} onClick={() => setActiveTag(t)} style={{ fontSize: 13, fontFamily: FF, padding: '6px 14px', borderRadius: 20, border: `1px solid ${activeTag === t ? '#1a73e8' : '#dadce0'}`, background: activeTag === t ? '#e8f0fe' : '#fff', color: activeTag === t ? '#1a73e8' : '#5f6368', cursor: 'pointer', fontWeight: activeTag === t ? 600 : 400, transition: 'all .15s' }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '64px 0' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>No domains found</div>
                <div style={{ color: '#5f6368', fontSize: 13 }}>Try a different search term or tag filter</div>
              </div>
            ) : (
              <div className="domain-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 20 }}>
                {filtered.map((d, i) => (
                  <div key={d.id} className="learnwithdd-fadeup" style={{ animationDelay: `${i * 0.05 + 0.05}s`, display: 'flex', flexDirection: 'column' }}>
                    <DomainCard domain={d} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        {/* ── FOOTER ────────────────────────────────────────────────────────── */}
        <footer style={{ background: '#fff', borderTop: '1px solid #dadce0', padding: '20px 24px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 28, height: 28, background: '#1a73e8', color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 700, fontSize: 11 }}>QA</div>
              <div>
                <div style={{ fontFamily: FF, fontWeight: 700, fontSize: 14 }}>LearnWithDD</div>
                <div style={{ fontSize: 12, color: '#80868b' }}>All data is simulated · Safe testing environment</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {['Documentation', 'Bug Reports', 'Support', 'Privacy'].map(l => (
                <a key={l} href="#" style={{ fontSize: 12, color: '#80868b', textDecoration: 'none' }}>{l}</a>
              ))}
            </div>
          </div>
        </footer>
      </div>

      {enrollBatch && <EnrollModal batch={enrollBatch} onClose={closeModal} />}
    </>
  );
}




// code version 1
// import { useState, useCallback, useEffect } from 'react';
// import Head from 'next/head';
// import Link from 'next/link';

// // ─────────────────────────────────────────────────────────────
// // DATA
// // ─────────────────────────────────────────────────────────────

// const DOMAINS = [
//   {
//     id: 'banking', title: 'Banking', subtitle: 'Core banking system',
//     desc: 'Accounts, transactions, fund transfers, loans, and branch operations.',
//     icon: '🏦', tag: 'BFSI', path: '/banking/login',
//     roles: ['Admin', 'Customer'], pages: 10, bugs: 6,
//     color: '#1557b0', bg: '#e8f0fe',
//   },
//   {
//     id: 'insurance', title: 'Insurance', subtitle: 'Policy management',
//     desc: 'Policy lifecycle, premium calculations, claims, and renewals.',
//     icon: '🛡️', tag: 'Insurance', path: '/insurance/login',
//     roles: ['Agent'], pages: 7, bugs: 5,
//     color: '#00695c', bg: '#e0f2f1',
//   },
//   {
//     id: 'telecom', title: 'Telecom', subtitle: 'Subscriber management',
//     desc: 'Plans, usage tracking, billing cycles, and subscriber lifecycle.',
//     icon: '📡', tag: 'Telecom', path: '/telecom/login',
//     roles: ['Admin', 'Agent'], pages: 7, bugs: 5,
//     color: '#e65100', bg: '#fff3e0',
//   },
//   {
//     id: 'healthcare', title: 'Healthcare', subtitle: 'Hospital system',
//     desc: 'Patients, appointments, prescriptions, and hospital billing.',
//     icon: '🏥', tag: 'Healthcare', path: '/healthcare/login',
//     roles: ['Admin', 'Doctor', 'Patient'], pages: 10, bugs: 6,
//     color: '#7b1fa2', bg: '#f3e5f5',
//   },
//   {
//     id: 'ecommerce', title: 'E-Commerce', subtitle: 'Retail platform',
//     desc: 'Product catalog, cart, checkout, orders, and returns.',
//     icon: '🛒', tag: 'Retail', path: '/ecommerce/login',
//     roles: ['Admin', 'Customer'], pages: 12, bugs: 8,
//     color: '#3949ab', bg: '#e8eaf6',
//   },
//   {
//     id: 'payment', title: 'Payment Gateway', subtitle: 'Payment processing',
//     desc: 'Transactions, refunds, settlements, and fraud detection.',
//     icon: '💳', tag: 'Fintech', path: '/payment/login',
//     roles: ['Admin', 'Merchant'], pages: 10, bugs: 5,
//     color: '#00695c', bg: '#e0f2f1',
//   },
// ];

// const TAGS = ['All', 'BFSI', 'Insurance', 'Telecom', 'Healthcare', 'Retail', 'Fintech'];

// const BATCHES = [
//   {
//     id: 'selenium',
//     icon: '☕',
//     tag: 'Automation',
//     tagColor: '#1557b0',
//     tagBg: '#e8f0fe',
//     title: 'Selenium Java',
//     subtitle: 'Automation Testing Bootcamp',
//     desc: 'Master end-to-end automation using Selenium WebDriver with Java. Build Page Object Model frameworks, integrate with TestNG, and run CI/CD pipelines.',
//     highlights: ['WebDriver + Java Basics', 'TestNG & Assertions', 'Page Object Model', 'Maven + Jenkins CI/CD', 'GitHub Actions', 'Real Project Practice'],
//     duration: '8 Weeks',
//     mode: 'Live + Recorded',
//     seats: 20,
//     filled: 14,
//     startDate: 'May 5, 2025',
//     price: '₹4,999',
//     originalPrice: '₹7,999',
//     level: 'Beginner → Advanced',
//     accentColor: '#1a73e8',
//     accentBg: '#e8f0fe',
//     lmsUrl: 'https://your-lms.com/selenium-java',
//   },
//   {
//     id: 'api',
//     icon: '🔌',
//     tag: 'API Testing',
//     tagColor: '#00695c',
//     tagBg: '#e0f2f1',
//     title: 'API Testing',
//     subtitle: 'REST API Testing Masterclass',
//     desc: 'Deep-dive into REST API testing with Postman, RestAssured, and Newman. Learn schema validation, auth flows, chaining, and CI integration.',
//     highlights: ['Postman Collections', 'RestAssured + Java', 'JSON Schema Validation', 'OAuth 2.0 & JWT', 'Newman + CI', 'Mock Servers'],
//     duration: '6 Weeks',
//     mode: 'Live + Recorded',
//     seats: 20,
//     filled: 11,
//     startDate: 'May 12, 2025',
//     price: '₹3,999',
//     originalPrice: '₹6,499',
//     level: 'Beginner → Intermediate',
//     accentColor: '#00796b',
//     accentBg: '#e0f2f1',
//     lmsUrl: 'https://your-lms.com/api-testing',
//   },
// ];

// const STATS = [
//   { value: '6', label: 'Domains' },
//   { value: '56', label: 'Pages' },
//   { value: '60+', label: 'APIs' },
//   { value: '35+', label: 'Bugs' },
// ];

// // ─────────────────────────────────────────────────────────────
// // ENROLL MODAL
// // ─────────────────────────────────────────────────────────────

// function EnrollModal({ batch, onClose }) {
//   const [step, setStep] = useState(1); // 1 = form, 2 = success
//   const [loading, setLoading] = useState(false);
//   const [form, setForm] = useState({
//     name: '', email: '', phone: '', experience: '', linkedin: '', goal: '',
//   });
//   const [errors, setErrors] = useState({});

//   // Close on Escape
//   useEffect(() => {
//     const handler = (e) => { if (e.key === 'Escape') onClose(); };
//     document.addEventListener('keydown', handler);
//     document.body.style.overflow = 'hidden';
//     return () => {
//       document.removeEventListener('keydown', handler);
//       document.body.style.overflow = '';
//     };
//   }, [onClose]);

//   const validate = () => {
//     const errs = {};
//     if (!form.name.trim()) errs.name = 'Full name is required';
//     if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
//       errs.email = 'Valid email is required';
//     if (!form.phone.trim() || !/^\d{10}$/.test(form.phone.replace(/\s/g, '')))
//       errs.phone = 'Valid 10-digit mobile number required';
//     if (!form.experience) errs.experience = 'Please select your experience level';
//     return errs;
//   };

//   const handleSubmit = async () => {
//     const errs = validate();
//     if (Object.keys(errs).length) { setErrors(errs); return; }
//     setLoading(true);
//     // Simulate API call / form submission
//     await new Promise(r => setTimeout(r, 1500));
//     setLoading(false);
//     setStep(2);
//   };

//   const handleRedirect = () => {
//     window.open(batch.lmsUrl, '_blank');
//     onClose();
//   };

//   const set = (field) => (e) => {
//     setForm(f => ({ ...f, [field]: e.target.value }));
//     if (errors[field]) setErrors(er => ({ ...er, [field]: undefined }));
//   };

//   const seatsLeft = batch.seats - batch.filled;
//   const pct = Math.round((batch.filled / batch.seats) * 100);

//   return (
//     <div style={ms.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
//       <div style={ms.modal}>

//         {/* Header */}
//         <div style={ms.modalHead}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//             <div style={{ ...ms.modalIcon, background: batch.accentBg, fontSize: 22 }}>{batch.icon}</div>
//             <div>
//               <div style={ms.modalTitle}>{batch.title}</div>
//               <div style={{ ...ms.modalSub, color: batch.accentColor }}>{batch.subtitle}</div>
//             </div>
//           </div>
//           <button onClick={onClose} style={ms.closeBtn} aria-label="Close">
//             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//               <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
//             </svg>
//           </button>
//         </div>

//         {/* Batch meta strip */}
//         <div style={ms.metaStrip}>
//           {[
//             { icon: '📅', label: batch.startDate },
//             { icon: '⏱', label: batch.duration },
//             { icon: '💻', label: batch.mode },
//             { icon: '📊', label: batch.level },
//           ].map(m => (
//             <span key={m.label} style={ms.metaChip}>
//               {m.icon} {m.label}
//             </span>
//           ))}
//         </div>

//         {step === 1 ? (
//           <>
//             {/* Seats bar */}
//             <div style={ms.seatsWrap}>
//               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
//                 <span style={ms.seatsLabel}>Seats available</span>
//                 <span style={{ ...ms.seatsLabel, color: seatsLeft <= 5 ? '#d93025' : '#188038', fontWeight: 600 }}>
//                   {seatsLeft} of {batch.seats} left
//                 </span>
//               </div>
//               <div style={ms.barBg}>
//                 <div style={{ ...ms.barFill, width: `${pct}%`, background: seatsLeft <= 5 ? '#d93025' : batch.accentColor }} />
//               </div>
//             </div>

//             {/* Form */}
//             <div style={ms.formGrid}>
//               <div style={ms.field}>
//                 <label style={ms.label}>Full Name <span style={ms.req}>*</span></label>
//                 <input
//                   style={{ ...ms.input, ...(errors.name ? ms.inputErr : {}) }}
//                   placeholder="Rahul Sharma"
//                   value={form.name}
//                   onChange={set('name')}
//                 />
//                 {errors.name && <span style={ms.err}>{errors.name}</span>}
//               </div>

//               <div style={ms.field}>
//                 <label style={ms.label}>Email Address <span style={ms.req}>*</span></label>
//                 <input
//                   style={{ ...ms.input, ...(errors.email ? ms.inputErr : {}) }}
//                   placeholder="rahul@email.com"
//                   type="email"
//                   value={form.email}
//                   onChange={set('email')}
//                 />
//                 {errors.email && <span style={ms.err}>{errors.email}</span>}
//               </div>

//               <div style={ms.field}>
//                 <label style={ms.label}>Mobile Number <span style={ms.req}>*</span></label>
//                 <input
//                   style={{ ...ms.input, ...(errors.phone ? ms.inputErr : {}) }}
//                   placeholder="9876543210"
//                   value={form.phone}
//                   onChange={set('phone')}
//                   maxLength={10}
//                 />
//                 {errors.phone && <span style={ms.err}>{errors.phone}</span>}
//               </div>

//               <div style={ms.field}>
//                 <label style={ms.label}>Experience Level <span style={ms.req}>*</span></label>
//                 <select
//                   style={{ ...ms.input, ...(errors.experience ? ms.inputErr : {}) }}
//                   value={form.experience}
//                   onChange={set('experience')}
//                 >
//                   <option value="">Select level…</option>
//                   <option value="fresher">Fresher (0 years)</option>
//                   <option value="0-1">0–1 year</option>
//                   <option value="1-2">1–2 years</option>
//                   <option value="2-4">2–4 years</option>
//                   <option value="4+">4+ years</option>
//                 </select>
//                 {errors.experience && <span style={ms.err}>{errors.experience}</span>}
//               </div>

//               <div style={{ ...ms.field, gridColumn: '1 / -1' }}>
//                 <label style={ms.label}>LinkedIn Profile <span style={ms.optional}>(optional)</span></label>
//                 <input
//                   style={ms.input}
//                   placeholder="linkedin.com/in/rahulsharma"
//                   value={form.linkedin}
//                   onChange={set('linkedin')}
//                 />
//               </div>

//               <div style={{ ...ms.field, gridColumn: '1 / -1' }}>
//                 <label style={ms.label}>Your learning goal <span style={ms.optional}>(optional)</span></label>
//                 <textarea
//                   style={{ ...ms.input, height: 72, resize: 'none' }}
//                   placeholder="e.g. I want to crack QA interviews at top product companies…"
//                   value={form.goal}
//                   onChange={set('goal')}
//                 />
//               </div>
//             </div>

//             <div style={ms.priceRow}>
//               <div>
//                 <span style={ms.price}>{batch.price}</span>
//                 <span style={ms.priceOld}>{batch.originalPrice}</span>
//                 <span style={ms.discount}>
//                   {Math.round((1 - parseInt(batch.price.replace(/\D/g,'')) / parseInt(batch.originalPrice.replace(/\D/g,''))) * 100)}% off
//                 </span>
//               </div>
//               <button
//                 onClick={handleSubmit}
//                 disabled={loading}
//                 style={{ ...ms.submitBtn, background: batch.accentColor, opacity: loading ? 0.75 : 1, cursor: loading ? 'wait' : 'pointer' }}
//               >
//                 {loading ? (
//                   <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                     <span style={ms.spinner} />
//                     Registering…
//                   </span>
//                 ) : 'Enroll Now →'}
//               </button>
//             </div>

//             <p style={ms.note}>
//               🔒 Your data is safe. No spam. You'll receive batch details on WhatsApp & email.
//             </p>
//           </>
//         ) : (
//           /* ── SUCCESS STATE ─────────────────────────────── */
//           <div style={ms.success}>
//             <div style={ms.successIcon}>✅</div>
//             <div style={ms.successTitle}>Registration Confirmed!</div>
//             <p style={ms.successDesc}>
//               Hi <strong>{form.name.split(' ')[0]}</strong>! You're enrolled in <strong>{batch.title}</strong>.
//               Batch starts on <strong>{batch.startDate}</strong>. Check your email for details.
//             </p>
//             <div style={ms.successMeta}>
//               <div style={ms.successMetaItem}><span style={ms.metaKey}>Email</span><span>{form.email}</span></div>
//               <div style={ms.successMetaItem}><span style={ms.metaKey}>Phone</span><span>{form.phone}</span></div>
//               <div style={ms.successMetaItem}><span style={ms.metaKey}>Batch</span><span>{batch.title} — {batch.startDate}</span></div>
//             </div>
//             <button
//               onClick={handleRedirect}
//               style={{ ...ms.submitBtn, background: batch.accentColor, width: '100%', justifyContent: 'center', marginTop: 20 }}
//             >
//               Access LMS Portal →
//             </button>
//             <button onClick={onClose} style={ms.secondaryBtn}>Close</button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // ─────────────────────────────────────────────────────────────
// // BATCH CARD
// // ─────────────────────────────────────────────────────────────

// function BatchCard({ batch, onEnroll }) {
//   const seatsLeft = batch.seats - batch.filled;
//   const pct = Math.round((batch.filled / batch.seats) * 100);
//   const urgent = seatsLeft <= 6;

//   return (
//     <div style={{ ...bc.card, borderTop: `3px solid ${batch.accentColor}` }}>
//       <div style={bc.head}>
//         <div style={{ ...bc.icon, background: batch.accentBg }}>{batch.icon}</div>
//         <div style={{ ...bc.tag, background: batch.tagBg, color: batch.tagColor }}>{batch.tag}</div>
//       </div>

//       <div style={bc.title}>{batch.title}</div>
//       <div style={{ ...bc.sub, color: batch.accentColor }}>{batch.subtitle}</div>
//       <p style={bc.desc}>{batch.desc}</p>

//       <div style={bc.highlights}>
//         {batch.highlights.map(h => (
//           <span key={h} style={bc.hl}>
//             <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={batch.accentColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
//               <polyline points="20 6 9 17 4 12" />
//             </svg>
//             {h}
//           </span>
//         ))}
//       </div>

//       <div style={bc.metaGrid}>
//         {[
//           { k: 'Start Date', v: batch.startDate },
//           { k: 'Duration', v: batch.duration },
//           { k: 'Mode', v: batch.mode },
//           { k: 'Level', v: batch.level },
//         ].map(m => (
//           <div key={m.k} style={bc.metaItem}>
//             <span style={bc.metaKey}>{m.k}</span>
//             <span style={bc.metaVal}>{m.v}</span>
//           </div>
//         ))}
//       </div>

//       <div style={bc.seatsRow}>
//         <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
//           <span style={bc.seatsLbl}>Batch seats</span>
//           <span style={{ ...bc.seatsLbl, color: urgent ? '#d93025' : '#188038', fontWeight: 600 }}>
//             {urgent && '🔥 '}Only {seatsLeft} left!
//           </span>
//         </div>
//         <div style={bc.barBg}>
//           <div style={{ ...bc.barFill, width: `${pct}%`, background: urgent ? '#d93025' : batch.accentColor }} />
//         </div>
//       </div>

//       <div style={bc.priceRow}>
//         <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
//           <span style={bc.price}>{batch.price}</span>
//           <span style={bc.priceOld}>{batch.originalPrice}</span>
//         </div>
//         <button
//           onClick={() => onEnroll(batch)}
//           style={{ ...bc.enrollBtn, background: batch.accentColor }}
//         >
//           Enroll Now →
//         </button>
//       </div>
//     </div>
//   );
// }

// // ─────────────────────────────────────────────────────────────
// // DOMAIN CARD
// // ─────────────────────────────────────────────────────────────

// function DomainCard({ domain }) {
//   const [hovered, setHovered] = useState(false);
//   return (
//     <Link href={domain.path} style={{ textDecoration: 'none' }}>
//       <div
//         onMouseEnter={() => setHovered(true)}
//         onMouseLeave={() => setHovered(false)}
//         style={{
//           ...dc.card,
//           boxShadow: hovered ? '0 4px 16px rgba(60,64,67,.14)' : 'none',
//           borderColor: hovered ? 'transparent' : '#dadce0',
//           transform: hovered ? 'translateY(-3px)' : 'none',
//         }}
//       >
//         <div style={dc.top}>
//           <div style={{ ...dc.icon, background: domain.bg }}>{domain.icon}</div>
//           <span style={{ ...dc.tag, background: domain.bg, color: domain.color }}>{domain.tag}</span>
//         </div>
//         <div style={dc.title}>{domain.title}</div>
//         <div style={{ ...dc.sub, color: domain.color }}>{domain.subtitle}</div>
//         <p style={dc.desc}>{domain.desc}</p>
//         <div style={dc.roles}>
//           {domain.roles.map(r => <span key={r} style={dc.role}>{r}</span>)}
//         </div>
//         <div style={dc.meta}>
//           <span style={dc.metaItem}>📄 {domain.pages} pages</span>
//           <span style={{ ...dc.metaItem, color: '#e37400', fontWeight: 600 }}>🐛 {domain.bugs} bugs</span>
//         </div>
//         <div style={{ ...dc.cta, background: domain.bg, color: domain.color }}>
//           Start Testing
//           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//             <path d="M5 12h14M12 5l7 7-7 7" />
//           </svg>
//         </div>
//       </div>
//     </Link>
//   );
// }

// // ─────────────────────────────────────────────────────────────
// // MAIN PAGE
// // ─────────────────────────────────────────────────────────────

// export default function Portal() {
//   const [activeTag, setActiveTag] = useState('All');
//   const [search, setSearch] = useState('');
//   const [enrollBatch, setEnrollBatch] = useState(null);

//   const filtered = DOMAINS.filter(d => {
//     const tagOk = activeTag === 'All' || d.tag === activeTag;
//     const q = search.toLowerCase();
//     const textOk = !q || d.title.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q) || d.tag.toLowerCase().includes(q);
//     return tagOk && textOk;
//   });

//   const handleEnroll = useCallback((batch) => setEnrollBatch(batch), []);
//   const closeModal = useCallback(() => setEnrollBatch(null), []);

//   return (
//     <>
//       <Head>
//         <title>LearnWithDD — QA Training Portal</title>
//         <meta name="description" content="Practice QA on real-world apps. Enroll in live batches." />
//         <link rel="preconnect" href="https://fonts.googleapis.com" />
//         <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Roboto:wght@400;500&display=swap" rel="stylesheet" />
//       </Head>

//       <div style={gs.page}>

//         {/* ── NAV ─────────────────────────────────────── */}
//         <nav style={gs.nav}>
//           <div style={gs.logoWrap}>
//             <div style={gs.logoBox}>QA</div>
//             <div>
//               <div style={gs.logoName}>LearnWithDD</div>
//               <div style={gs.logoSub}>QA Training Portal</div>
//             </div>
//           </div>

//           <div style={gs.searchWrap}>
//             <svg style={gs.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#80868b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//               <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
//             </svg>
//             <input
//               style={gs.searchInput}
//               placeholder="Search domains, features…"
//               value={search}
//               onChange={e => setSearch(e.target.value)}
//             />
//           </div>

//           <div style={gs.navRight}>
//             <span style={gs.verBadge}>v1.0.0</span>
//             <span style={gs.liveBadge}>● Live</span>
//             <div style={gs.avatar}>QA</div>
//           </div>
//         </nav>

//         {/* ── HERO ────────────────────────────────────── */}
//         <section style={gs.hero}>
//           <span style={gs.eyebrow}>🧪 QA Training Environment</span>
//           <h1 style={gs.heroTitle}>
//             Practice Real-World <span style={{ color: '#1a73e8' }}>QA Testing</span>
//           </h1>
//           <p style={gs.heroDesc}>
//             Full-stack applications with real workflows, live APIs, and intentional bugs across 6 enterprise domains.
//           </p>
//           <div style={gs.statsBar}>
//             {STATS.map((s, i) => (
//               <div key={s.label} style={{ ...gs.statItem, borderRight: i < STATS.length - 1 ? '1px solid #dadce0' : 'none' }}>
//                 <div style={gs.statVal}>{s.value}</div>
//                 <div style={gs.statLbl}>{s.label}</div>
//               </div>
//             ))}
//           </div>
//         </section>

//         <main style={gs.main}>

//           {/* ── LIVE BATCHES ──────────────────────────── */}
//           <section style={{ marginBottom: 56 }}>
//             <div style={gs.sectionHeadRow}>
//               <div>
//                 <div style={gs.sectionTitle}>Live Training Batches</div>
//                 <div style={gs.sectionDesc}>Instructor-led, hands-on practice on LearnWithDD applications</div>
//               </div>
//               <span style={gs.newBadge}>🔥 Enrolling Now</span>
//             </div>

//             <div style={gs.batchGrid}>
//               {BATCHES.map(b => (
//                 <BatchCard key={b.id} batch={b} onEnroll={handleEnroll} />
//               ))}
//             </div>
//           </section>

//           {/* ── PRACTICE DOMAINS ──────────────────────── */}
//           <section>
//             <div style={gs.sectionHeadRow}>
//               <div>
//                 <div style={gs.sectionTitle}>
//                   Practice Domains
//                   <span style={gs.domainCount}>{filtered.length} environments</span>
//                 </div>
//                 <div style={gs.sectionDesc}>Choose a domain and start testing real applications</div>
//               </div>
//               <div style={gs.chips}>
//                 {TAGS.map(t => (
//                   <button
//                     key={t}
//                     onClick={() => setActiveTag(t)}
//                     style={{ ...gs.chip, ...(activeTag === t ? gs.chipActive : {}) }}
//                   >
//                     {t}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {filtered.length === 0 ? (
//               <div style={gs.empty}>
//                 <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
//                 <div style={{ fontWeight: 600, marginBottom: 4 }}>No domains found</div>
//                 <div style={{ color: '#5f6368', fontSize: 13 }}>Try a different search or tag</div>
//               </div>
//             ) : (
//               <div style={gs.domainGrid}>
//                 {filtered.map(d => <DomainCard key={d.id} domain={d} />)}
//               </div>
//             )}
//           </section>

//         </main>

//         {/* ── FOOTER ──────────────────────────────────── */}
//         <footer style={gs.footer}>
//           <div style={gs.footerInner}>
//             <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
//               <div style={gs.footerIcon}>QA</div>
//               <div>
//                 <div style={{ fontWeight: 700, fontSize: 14, fontFamily: 'Google Sans, sans-serif' }}>LearnWithDD</div>
//                 <div style={{ fontSize: 12, color: '#80868b' }}>All data is simulated · Safe testing environment</div>
//               </div>
//             </div>
//             <div style={gs.footerLinks}>
//               {['Documentation', 'Bug Reports', 'Support', 'Privacy'].map(l => (
//                 <a key={l} href="#" style={gs.footerLink}>{l}</a>
//               ))}
//             </div>
//           </div>
//         </footer>

//       </div>

//       {/* ── ENROLL MODAL ────────────────────────────── */}
//       {enrollBatch && <EnrollModal batch={enrollBatch} onClose={closeModal} />}
//     </>
//   );
// }

// // ─────────────────────────────────────────────────────────────
// // STYLES
// // ─────────────────────────────────────────────────────────────

// const FF = "'Google Sans', Roboto, sans-serif";
// const FF_BODY = "Roboto, sans-serif";

// const gs = {
//   page: { fontFamily: FF_BODY, background: '#f8f9fa', minHeight: '100vh', color: '#202124' },

//   // nav
//   nav: { position: 'sticky', top: 0, zIndex: 100, height: 64, background: '#fff', borderBottom: '1px solid #dadce0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', gap: 16 },
//   logoWrap: { display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 },
//   logoBox: { width: 36, height: 36, background: '#1a73e8', color: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 700, fontSize: 14 },
//   logoName: { fontFamily: FF, fontWeight: 700, fontSize: 16, lineHeight: 1 },
//   logoSub: { fontSize: 11, color: '#80868b', marginTop: 1 },
//   searchWrap: { flex: 1, maxWidth: 480, margin: '0 auto', position: 'relative' },
//   searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' },
//   searchInput: { width: '100%', height: 40, border: '1px solid #dadce0', borderRadius: 24, padding: '0 16px 0 40px', fontSize: 14, fontFamily: FF_BODY, outline: 'none', background: '#f8f9fa' },
//   navRight: { display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 },
//   verBadge: { fontSize: 12, border: '1px solid #dadce0', padding: '4px 10px', borderRadius: 20, background: '#f8f9fa', color: '#5f6368' },
//   liveBadge: { fontSize: 12, background: '#e6f4ea', color: '#188038', padding: '4px 10px', borderRadius: 20, fontWeight: 500 },
//   avatar: { width: 36, height: 36, background: '#e8f0fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, color: '#1a73e8', cursor: 'pointer', fontFamily: FF },

//   // hero
//   hero: { background: '#fff', borderBottom: '1px solid #dadce0', padding: '56px 24px 48px', textAlign: 'center' },
//   eyebrow: { display: 'inline-block', fontSize: 12, color: '#1a73e8', background: '#e8f0fe', padding: '4px 12px', borderRadius: 20, marginBottom: 20, fontFamily: FF, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.3px' },
//   heroTitle: { fontFamily: FF, fontSize: 'clamp(26px, 4vw, 42px)', fontWeight: 700, lineHeight: 1.2, marginBottom: 12, letterSpacing: '-0.5px' },
//   heroDesc: { fontSize: 16, color: '#5f6368', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.6 },
//   statsBar: { display: 'inline-flex', background: '#fff', border: '1px solid #dadce0', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(60,64,67,.10)' },
//   statItem: { padding: '14px 28px', textAlign: 'center' },
//   statVal: { fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124', lineHeight: 1 },
//   statLbl: { fontSize: 12, color: '#80868b', marginTop: 4, fontWeight: 500 },

//   // main
//   main: { maxWidth: 1200, margin: '0 auto', padding: '48px 24px 64px' },
//   sectionHeadRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 16, flexWrap: 'wrap' },
//   sectionTitle: { fontFamily: FF, fontSize: 18, fontWeight: 700, color: '#202124', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 },
//   sectionDesc: { fontSize: 13, color: '#5f6368' },
//   newBadge: { fontSize: 12, background: '#fef3e2', color: '#e37400', padding: '6px 14px', borderRadius: 20, fontFamily: FF, fontWeight: 600, flexShrink: 0, alignSelf: 'flex-start' },
//   domainCount: { fontSize: 13, color: '#80868b', fontWeight: 400 },
//   batchGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))', gap: 20 },
//   chips: { display: 'flex', gap: 8, flexWrap: 'wrap' },
//   chip: { fontSize: 13, fontFamily: FF, padding: '6px 14px', borderRadius: 20, border: '1px solid #dadce0', background: '#fff', color: '#5f6368', cursor: 'pointer', transition: 'all 0.15s' },
//   chipActive: { background: '#e8f0fe', borderColor: '#1a73e8', color: '#1a73e8', fontWeight: 600 },
//   domainGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
//   empty: { textAlign: 'center', padding: '64px 0', color: '#202124' },

//   // footer
//   footer: { background: '#fff', borderTop: '1px solid #dadce0', padding: '24px' },
//   footerInner: { maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
//   footerIcon: { width: 28, height: 28, background: '#1a73e8', color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 700, fontSize: 11 },
//   footerLinks: { display: 'flex', gap: 20, flexWrap: 'wrap' },
//   footerLink: { fontSize: 12, color: '#80868b', textDecoration: 'none' },
// };

// // Batch card styles
// const bc = {
//   card: { background: '#fff', border: '1px solid #dadce0', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', gap: 0, transition: 'box-shadow 0.2s' },
//   head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
//   icon: { width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 },
//   tag: { fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, fontFamily: FF },
//   title: { fontFamily: FF, fontSize: 20, fontWeight: 700, color: '#202124', marginBottom: 2 },
//   sub: { fontSize: 13, fontWeight: 500, marginBottom: 10 },
//   desc: { fontSize: 13, color: '#5f6368', lineHeight: 1.55, marginBottom: 16 },
//   highlights: { display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginBottom: 16 },
//   hl: { fontSize: 12, color: '#202124', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 500 },
//   metaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 0', background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', marginBottom: 16 },
//   metaItem: { display: 'flex', flexDirection: 'column', gap: 1 },
//   metaKey: { fontSize: 11, color: '#80868b', fontWeight: 500 },
//   metaVal: { fontSize: 13, color: '#202124', fontWeight: 600 },
//   seatsRow: { marginBottom: 16 },
//   seatsLbl: { fontSize: 12, color: '#5f6368' },
//   barBg: { height: 6, background: '#f1f3f4', borderRadius: 99, overflow: 'hidden' },
//   barFill: { height: '100%', borderRadius: 99, transition: 'width 0.4s ease' },
//   priceRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
//   price: { fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124' },
//   priceOld: { fontSize: 14, color: '#80868b', textDecoration: 'line-through', marginLeft: 8 },
//   enrollBtn: { padding: '10px 22px', borderRadius: 8, border: 'none', color: '#fff', fontFamily: FF, fontWeight: 600, fontSize: 14, cursor: 'pointer', transition: 'opacity 0.15s' },
// };

// // Domain card styles
// const dc = {
//   card: { background: '#fff', border: '1px solid #dadce0', borderRadius: 14, padding: 22, display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'all 0.2s ease', height: '100%' },
//   top: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
//   icon: { width: 50, height: 50, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 },
//   tag: { fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, fontFamily: FF },
//   title: { fontFamily: FF, fontSize: 17, fontWeight: 700, color: '#202124', marginBottom: 2 },
//   sub: { fontSize: 12, fontWeight: 500, marginBottom: 8 },
//   desc: { fontSize: 13, color: '#5f6368', lineHeight: 1.55, flex: 1, marginBottom: 12 },
//   roles: { display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 },
//   role: { fontSize: 11, padding: '3px 8px', borderRadius: 20, border: '1px solid #dadce0', color: '#5f6368', fontFamily: FF, fontWeight: 500 },
//   meta: { display: 'flex', justifyContent: 'space-between', marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #f1f3f4' },
//   metaItem: { fontSize: 12, color: '#5f6368' },
//   cta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 8, fontFamily: FF, fontWeight: 600, fontSize: 13 },
// };

// // Modal styles
// const ms = {
//   overlay: { position: 'fixed', inset: 0, background: 'rgba(32,33,36,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(2px)' },
//   modal: { background: '#fff', borderRadius: 16, width: '100%', maxWidth: 580, maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 24px 48px rgba(0,0,0,0.2)', padding: 28 },
//   modalHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
//   modalIcon: { width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
//   modalTitle: { fontFamily: FF, fontSize: 18, fontWeight: 700, color: '#202124', lineHeight: 1.2 },
//   modalSub: { fontSize: 12, fontWeight: 500, marginTop: 2 },
//   closeBtn: { border: 'none', background: 'none', cursor: 'pointer', color: '#5f6368', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
//   metaStrip: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #f1f3f4' },
//   metaChip: { fontSize: 12, padding: '4px 10px', background: '#f8f9fa', borderRadius: 20, color: '#5f6368', fontWeight: 500 },
//   seatsWrap: { marginBottom: 20 },
//   seatsLabel: { fontSize: 12, color: '#5f6368' },
//   barBg: { height: 6, background: '#f1f3f4', borderRadius: 99, overflow: 'hidden' },
//   barFill: { height: '100%', borderRadius: 99 },
//   formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 14px', marginBottom: 20 },
//   field: { display: 'flex', flexDirection: 'column', gap: 5 },
//   label: { fontSize: 13, fontWeight: 500, color: '#202124', fontFamily: FF },
//   req: { color: '#d93025' },
//   optional: { fontSize: 11, color: '#80868b', fontWeight: 400, marginLeft: 4 },
//   input: { height: 40, border: '1px solid #dadce0', borderRadius: 8, padding: '0 12px', fontSize: 14, fontFamily: FF_BODY, color: '#202124', outline: 'none', background: '#fff', width: '100%' },
//   inputErr: { borderColor: '#d93025', background: '#fce8e6' },
//   err: { fontSize: 11, color: '#d93025', fontWeight: 500 },
//   priceRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 12, flexWrap: 'wrap' },
//   price: { fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124' },
//   priceOld: { fontSize: 13, color: '#80868b', textDecoration: 'line-through', marginLeft: 8 },
//   discount: { fontSize: 12, background: '#e6f4ea', color: '#188038', padding: '2px 8px', borderRadius: 20, marginLeft: 8, fontWeight: 600 },
//   submitBtn: { padding: '12px 24px', borderRadius: 8, border: 'none', color: '#fff', fontFamily: FF, fontWeight: 600, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'opacity 0.15s' },
//   note: { fontSize: 12, color: '#80868b', textAlign: 'center', marginTop: 6 },
//   spinner: { width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' },
//   success: { textAlign: 'center', padding: '16px 0' },
//   successIcon: { fontSize: 48, marginBottom: 14 },
//   successTitle: { fontFamily: FF, fontSize: 20, fontWeight: 700, color: '#202124', marginBottom: 8 },
//   successDesc: { fontSize: 14, color: '#5f6368', lineHeight: 1.6, marginBottom: 20 },
//   successMeta: { background: '#f8f9fa', borderRadius: 10, padding: '14px 16px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8 },
//   successMetaItem: { display: 'flex', justifyContent: 'space-between', fontSize: 13 },
//   metaKey: { color: '#80868b', fontWeight: 500 },
//   secondaryBtn: { marginTop: 10, background: 'none', border: '1px solid #dadce0', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer', color: '#5f6368', fontFamily: FF, width: '100%' },
// };



// code 3

// index.jsx


// "use client";

// import { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import {
//   CheckCircle2, ChevronRight, Star, Users, Briefcase, Clock,
//   Calendar, Globe, Database, Terminal, Server, Shield,
//   Award, Target, MessageCircle, HelpCircle, Code, BookOpen
// } from "lucide-react";
// import { SiPostman, SiSelenium } from "react-icons/si";

// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
// import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { useToast } from "@/hooks/use-toast";

// // ─────────────────────────────────────────────────────────
// // CONFIG
// // ─────────────────────────────────────────────────────────

// const CONFIG = {
//   upiId: "learnwithdd@upi",
//   merchantName: "LearnWithDD Training",
//   supportEmail: "support@learnwithdd.in",
//   whatsappGroup: "https://chat.whatsapp.com/learnwithdd-community",
// };

// // ─────────────────────────────────────────────────────────
// // HELPERS
// // ─────────────────────────────────────────────────────────

// const FadeIn = ({ children, delay = 0, className = "" }) => (
//   <motion.div
//     initial={{ opacity: 0, y: 20 }}
//     whileInView={{ opacity: 1, y: 0 }}
//     viewport={{ once: true, margin: "-100px" }}
//     transition={{ duration: 0.5, delay }}
//     className={className}
//   >
//     {children}
//   </motion.div>
// );

// // ─────────────────────────────────────────────────────────
// // ENROLLMENT MODAL
// // ─────────────────────────────────────────────────────────

// const EnrollmentModal = ({ course, price, trigger, isRecording = false }) => {
//   const [step, setStep] = useState(1);
//   const [timeLeft, setTimeLeft] = useState(600);
//   const { toast } = useToast();

//   useEffect(() => {
//     if (step === 2 && timeLeft > 0) {
//       const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [step, timeLeft]);

//   const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

//   const handleNext = (e) => { e.preventDefault(); setStep(2); };
//   const handleConfirm = (e) => {
//     e.preventDefault();
//     toast({ title: "Payment Submitted", description: "We are verifying your transaction. You will receive an email shortly." });
//     setStep(3);
//   };

//   const qrData = encodeURIComponent(`upi://pay?pa=${CONFIG.upiId}&pn=${encodeURIComponent(CONFIG.merchantName)}&am=${price.replace("₹", "")}&cu=INR`);

//   return (
//     <Dialog onOpenChange={(open) => !open && setTimeout(() => setStep(1), 300)}>
//       <DialogTrigger asChild>{trigger}</DialogTrigger>
//       <DialogContent className="sm:max-w-[500px]">
//         <DialogHeader>
//           <DialogTitle>Enroll in {course}</DialogTitle>
//           <DialogDescription>
//             {step === 1 && "Fill in your details to reserve your seat."}
//             {step === 2 && "Complete payment to confirm enrollment."}
//             {step === 3 && "Enrollment successful!"}
//           </DialogDescription>
//         </DialogHeader>

//         {step === 1 && (
//           <form onSubmit={handleNext} className="space-y-4 py-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="name">Full Name</Label>
//                 <Input id="name" required placeholder="John Doe" />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="phone">WhatsApp Number</Label>
//                 <Input id="phone" required placeholder="+91 9876543210" />
//               </div>
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="email">Email Address</Label>
//               <Input id="email" type="email" required placeholder="john@example.com" />
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="experience">Experience Level</Label>
//                 <Select required>
//                   <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="fresher">Fresher (0 yrs)</SelectItem>
//                     <SelectItem value="1-3">1–3 Years</SelectItem>
//                     <SelectItem value="3-5">3–5 Years</SelectItem>
//                     <SelectItem value="5+">5+ Years</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="city">City</Label>
//                 <Input id="city" required placeholder="Bangalore" />
//               </div>
//             </div>
//             <DialogFooter className="pt-4">
//               <Button type="submit" className="w-full">Continue to Payment</Button>
//             </DialogFooter>
//           </form>
//         )}

//         {step === 2 && (
//           <form onSubmit={handleConfirm} className="space-y-6 py-4">
//             <div className="bg-muted p-4 rounded-lg flex justify-between items-center">
//               <div>
//                 <p className="text-sm font-medium">Total Amount</p>
//                 <p className="text-2xl font-bold text-primary">{price}</p>
//               </div>
//               <div className="text-right">
//                 <p className="text-sm text-muted-foreground">Time Remaining</p>
//                 <p className="text-lg font-mono text-destructive">{formatTime(timeLeft)}</p>
//               </div>
//             </div>
//             <div className="flex flex-col items-center justify-center space-y-4">
//               <img
//                 src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=12&data=${qrData}`}
//                 alt="UPI QR Code"
//                 className="rounded-xl border shadow-sm w-48 h-48"
//               />
//               <div className="text-center">
//                 <p className="text-sm font-medium">Scan with any UPI app</p>
//                 <p className="text-xs text-muted-foreground mt-1">UPI ID: {CONFIG.upiId}</p>
//                 <p className="text-xs text-muted-foreground">Merchant: {CONFIG.merchantName}</p>
//               </div>
//             </div>
//             <div className="space-y-2 border-t pt-4">
//               <Label htmlFor="utr">Enter UTR / Transaction ID (12 digits)</Label>
//               <Input id="utr" required placeholder="e.g. 312345678901" pattern="[0-9]{12}" />
//             </div>
//             <DialogFooter>
//               <Button type="submit" className="w-full">Confirm Payment</Button>
//             </DialogFooter>
//           </form>
//         )}

//         {step === 3 && (
//           <div className="py-8 text-center space-y-6">
//             <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
//               <CheckCircle2 className="w-8 h-8" />
//             </div>
//             <div>
//               <h3 className="text-xl font-bold mb-2">Welcome to LearnWithDD!</h3>
//               <p className="text-muted-foreground">
//                 Your payment is received. We&apos;ve sent the {isRecording ? "access links" : "batch details"} to your email.
//               </p>
//             </div>
//             <div className="bg-muted p-4 rounded-lg">
//               <p className="text-sm font-medium mb-3">Next Step: Join the community</p>
//               <Button asChild variant="secondary" className="w-full">
//                 <a href={CONFIG.whatsappGroup} target="_blank" rel="noreferrer">Join WhatsApp Group</a>
//               </Button>
//             </div>
//           </div>
//         )}
//       </DialogContent>
//     </Dialog>
//   );
// };

// // ─────────────────────────────────────────────────────────
// // MAIN PAGE
// // ─────────────────────────────────────────────────────────

// export default function Home() {
//   return (
//     <div className="min-h-screen flex flex-col font-sans text-foreground">

//       {/* ── NAVBAR ── */}
//       <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
//         <div className="container mx-auto px-4 h-16 flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
//               <Terminal className="w-5 h-5 text-white" />
//             </div>
//             <span className="font-bold text-xl tracking-tight text-primary">LearnWithDD</span>
//           </div>
//           <nav className="hidden md:flex gap-6">
//             {[
//               ["#batches", "Live Batches"],
//               ["#recordings", "Recordings"],
//               ["#why-us", "Why Us"],
//               ["#curriculum", "Curriculum"],
//               ["#reviews", "Reviews"],
//             ].map(([href, label]) => (
//               <a key={href} href={href} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">{label}</a>
//             ))}
//           </nav>
//           <div className="flex items-center gap-4">
//             <a href={`mailto:${CONFIG.supportEmail}`} className="text-sm font-medium text-muted-foreground hover:text-primary hidden lg:block transition-colors">
//               {CONFIG.supportEmail}
//             </a>
//             <Button asChild size="sm" className="font-semibold shadow-md">
//               <a href="#batches">Enroll Now</a>
//             </Button>
//           </div>
//         </div>
//       </header>

//       <main className="flex-1">

//         {/* ── HERO ── */}
//         <section className="relative pt-20 pb-24 lg:pt-32 lg:pb-32 overflow-hidden bg-slate-50">
//           <div
//             className="absolute inset-0"
//             style={{ backgroundImage: "radial-gradient(hsl(235 66% 30% / 0.08) 1px, transparent 1px)", backgroundSize: "32px 32px" }}
//           />
//           <div className="container mx-auto px-4 relative z-10">
//             <div className="max-w-4xl mx-auto text-center space-y-8">
//               <motion.div
//                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
//                 className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100/80 text-primary border border-blue-200 text-sm font-bold shadow-sm"
//               >
//                 <span className="relative flex h-2.5 w-2.5">
//                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
//                   <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
//                 </span>
//                 Next batches start May 5th
//               </motion.div>

//               <motion.h1
//                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
//                 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]"
//               >
//                 Crack top QA roles with{" "}
//                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-teal-600">real practice</span>,{" "}
//                 not just theory.
//               </motion.h1>

//               <motion.p
//                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
//                 className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium"
//               >
//                 We train freshers and professionals to master manual and automation testing. Learn from industry leads,
//                 practice on 6 real domains, and land your next big career move.
//               </motion.p>

//               <motion.div
//                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
//                 className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
//               >
//                 <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 shadow-xl" asChild>
//                   <a href="#batches">View Live Batches <ChevronRight className="ml-2 w-5 h-5" /></a>
//                 </Button>
//                 <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 bg-white border-2" asChild>
//                   <a href="#recordings">Explore Recordings</a>
//                 </Button>
//               </motion.div>
//             </div>
//           </div>
//         </section>

//         {/* ── TRUST BAR ── */}
//         <section className="border-y bg-white py-8 relative z-20 -mt-10 mx-4 md:mx-auto max-w-5xl rounded-2xl shadow-lg">
//           <div className="container mx-auto px-4">
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-slate-100">
//               {[
//                 { icon: <Users className="w-6 h-6 text-primary" />, value: "500+", label: "Students Trained" },
//                 { icon: <Briefcase className="w-6 h-6 text-primary" />, value: "95%", label: "Placement Rate" },
//                 { icon: <Star className="w-6 h-6 text-amber-500 fill-amber-500" />, value: "4.8/5", label: "Google Rating" },
//                 { icon: <Award className="w-6 h-6 text-primary" />, value: "6+", label: "Years in Training" },
//               ].map((stat, i) => (
//                 <FadeIn key={i} delay={0.1 * (i + 1)} className="space-y-2">
//                   <div className="flex justify-center mb-2">{stat.icon}</div>
//                   <h4 className="text-3xl font-bold text-slate-900">{stat.value}</h4>
//                   <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
//                 </FadeIn>
//               ))}
//             </div>
//           </div>
//         </section>

//         {/* ── LIVE BATCHES ── */}
//         <section id="batches" className="py-24 bg-slate-50/50">
//           <div className="container mx-auto px-4">
//             <FadeIn className="text-center max-w-2xl mx-auto mb-16">
//               <Badge variant="secondary" className="mb-4 bg-blue-100 text-primary hover:bg-blue-100">Intensive Coaching</Badge>
//               <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">Current Live Batches</h2>
//               <p className="text-lg text-slate-600">Intensive, interactive, and placement-focused. Small batch sizes for personal attention.</p>
//             </FadeIn>

//             <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
//               {/* Batch 1 — Selenium */}
//               <FadeIn delay={0.1}>
//                 <Card className="border-2 hover:border-primary/50 transition-all duration-300 shadow-xl hover:shadow-2xl relative overflow-hidden bg-white group">
//                   <div className="absolute top-4 right-4 z-10">
//                     <Badge variant="destructive" className="font-bold shadow-sm animate-pulse">Filling Fast</Badge>
//                   </div>
//                   <CardHeader className="bg-slate-50 pb-6 border-b group-hover:bg-blue-50/50 transition-colors">
//                     <div className="flex items-center gap-2 mb-3">
//                       <SiSelenium className="w-7 h-7 text-[#43B02A]" />
//                       <Terminal className="w-7 h-7 text-[#ED8B00]" />
//                     </div>
//                     <CardTitle className="text-2xl text-slate-900">Selenium Java Automation Bootcamp</CardTitle>
//                     <CardDescription className="text-base mt-2 flex items-center gap-2 font-medium text-primary">
//                       <Calendar className="w-4 h-4" /> Starts May 5, 2025
//                     </CardDescription>
//                   </CardHeader>
//                   <CardContent className="pt-6 space-y-6">
//                     <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border">
//                       <div>
//                         <p className="text-sm text-slate-500 line-through font-medium">₹7,999</p>
//                         <p className="text-4xl font-bold text-slate-900">₹4,999</p>
//                       </div>
//                       <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100 px-3 py-1 text-sm">37% OFF</Badge>
//                     </div>
//                     <div className="space-y-2">
//                       <div className="flex justify-between text-sm font-bold text-slate-700">
//                         <span>Seats Filled</span>
//                         <span className="text-destructive">14/20</span>
//                       </div>
//                       <Progress value={70} className="h-2" />
//                     </div>
//                     <ul className="space-y-3 text-sm text-slate-700 font-medium">
//                       <li className="flex items-start gap-3"><Clock className="w-5 h-5 text-primary shrink-0" /> 8 Weeks · Mon/Wed/Fri 8PM IST</li>
//                       <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" /> WebDriver + Java, TestNG, POM</li>
//                       <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" /> Maven + Jenkins, GitHub Actions</li>
//                       <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" /> Real Projects · Live + Recorded access</li>
//                     </ul>
//                     <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border">
//                       <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
//                         <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">AS</AvatarFallback>
//                       </Avatar>
//                       <div>
//                         <p className="text-base font-bold text-slate-900">Amit Sharma</p>
//                         <p className="text-sm text-slate-500 font-medium">SDET @ MNC · 8 Yrs Exp</p>
//                       </div>
//                     </div>
//                   </CardContent>
//                   <CardFooter className="pb-6">
//                     <EnrollmentModal
//                       course="Selenium Java Bootcamp"
//                       price="₹4,999"
//                       trigger={<Button className="w-full text-lg h-14 font-bold shadow-md">Enroll in Live Batch</Button>}
//                     />
//                   </CardFooter>
//                 </Card>
//               </FadeIn>

//               {/* Batch 2 — API */}
//               <FadeIn delay={0.2}>
//                 <Card className="border-2 hover:border-teal-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl relative overflow-hidden bg-white group">
//                   <CardHeader className="bg-slate-50 pb-6 border-b group-hover:bg-teal-50/30 transition-colors">
//                     <div className="flex items-center gap-2 mb-3">
//                       <SiPostman className="w-7 h-7 text-[#FF6C37]" />
//                       <Globe className="w-7 h-7 text-slate-700" />
//                     </div>
//                     <CardTitle className="text-2xl text-slate-900">API Testing Masterclass</CardTitle>
//                     <CardDescription className="text-base mt-2 flex items-center gap-2 font-medium text-teal-700">
//                       <Calendar className="w-4 h-4" /> Starts May 12, 2025
//                     </CardDescription>
//                   </CardHeader>
//                   <CardContent className="pt-6 space-y-6">
//                     <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border">
//                       <div>
//                         <p className="text-sm text-slate-500 line-through font-medium">₹6,499</p>
//                         <p className="text-4xl font-bold text-slate-900">₹3,999</p>
//                       </div>
//                       <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100 px-3 py-1 text-sm">38% OFF</Badge>
//                     </div>
//                     <div className="space-y-2">
//                       <div className="flex justify-between text-sm font-bold text-slate-700">
//                         <span>Seats Filled</span>
//                         <span className="text-teal-600">11/20</span>
//                       </div>
//                       <Progress value={55} className="h-2" />
//                     </div>
//                     <ul className="space-y-3 text-sm text-slate-700 font-medium">
//                       <li className="flex items-start gap-3"><Clock className="w-5 h-5 text-teal-600 shrink-0" /> 6 Weeks · Tue/Thu/Sat 8PM IST</li>
//                       <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" /> Postman, RestAssured + Java</li>
//                       <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" /> JSON Schema, OAuth/JWT</li>
//                       <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" /> Newman + CI, Mock Servers</li>
//                     </ul>
//                     <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border">
//                       <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
//                         <AvatarFallback className="bg-teal-100 text-teal-700 font-bold text-lg">PN</AvatarFallback>
//                       </Avatar>
//                       <div>
//                         <p className="text-base font-bold text-slate-900">Priya Nair</p>
//                         <p className="text-sm text-slate-500 font-medium">API QA Lead @ Fintech · 6 Yrs Exp</p>
//                       </div>
//                     </div>
//                   </CardContent>
//                   <CardFooter className="pb-6">
//                     <EnrollmentModal
//                       course="API Testing Masterclass"
//                       price="₹3,999"
//                       trigger={<Button className="w-full text-lg h-14 font-bold shadow-md bg-teal-600 hover:bg-teal-700 text-white">Enroll in Live Batch</Button>}
//                     />
//                   </CardFooter>
//                 </Card>
//               </FadeIn>
//             </div>
//           </div>
//         </section>

//         {/* ── PRACTICE DOMAINS ── */}
//         <section id="domains" className="py-24 bg-slate-900 text-white relative overflow-hidden">
//           <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-slate-900 to-slate-900" />
//           <div className="container mx-auto px-4 relative z-10">
//             <div className="grid lg:grid-cols-2 gap-16 items-center">
//               <FadeIn className="space-y-6">
//                 <Badge className="bg-teal-500/20 text-teal-300 hover:bg-teal-500/20 border-teal-500/50 px-3 py-1">Real Practice Environment</Badge>
//                 <h2 className="text-4xl md:text-5xl font-bold leading-tight">
//                   Stop testing dummy sites.<br />
//                   <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-400">Test the real deal.</span>
//                 </h2>
//                 <p className="text-lg text-slate-300 leading-relaxed">
//                   The exclusive LearnWithDD portal gives you access to 6 fully functional industry domains. Find real bugs,
//                   automate complex scenarios, and build a portfolio that actually impresses interviewers.
//                 </p>
//                 <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-800">
//                   {[["6","Industry Domains"],["60+","Complex APIs"],["56+","Web Pages"],["35+","Seeded Bugs"]].map(([val, label]) => (
//                     <div key={label}>
//                       <p className="text-5xl font-bold text-white mb-2">{val}</p>
//                       <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">{label}</p>
//                     </div>
//                   ))}
//                 </div>
//               </FadeIn>

//               <FadeIn delay={0.2} className="grid grid-cols-2 gap-4">
//                 {[
//                   { name: "Banking (BFSI)", desc: "Accounts, Transfers, Loans", icon: <Database className="w-8 h-8 mb-4 text-blue-400" /> },
//                   { name: "Insurance", desc: "Policies, Claims, Quotes", icon: <Shield className="w-8 h-8 mb-4 text-teal-400" /> },
//                   { name: "Telecom", desc: "Billing, Plans, Support", icon: <Globe className="w-8 h-8 mb-4 text-purple-400" /> },
//                   { name: "Healthcare", desc: "Patients, Appointments", icon: <Target className="w-8 h-8 mb-4 text-rose-400" /> },
//                   { name: "E-Commerce", desc: "Cart, Checkout, Inventory", icon: <BookOpen className="w-8 h-8 mb-4 text-amber-400" /> },
//                   { name: "Payment Gateway", desc: "Transactions, Webhooks", icon: <Server className="w-8 h-8 mb-4 text-green-400" /> },
//                 ].map((d, i) => (
//                   <div key={i} className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-2xl hover:bg-slate-800 transition-all hover:-translate-y-1 group">
//                     <div className="transform group-hover:scale-110 transition-transform origin-left">{d.icon}</div>
//                     <h3 className="font-bold text-lg text-white mb-1">{d.name}</h3>
//                     <p className="text-xs text-slate-400">{d.desc}</p>
//                   </div>
//                 ))}
//               </FadeIn>
//             </div>
//           </div>
//         </section>

//         {/* ── WHY QALAB ── */}
//         <section id="why-us" className="py-24 bg-white">
//           <div className="container mx-auto px-4">
//             <FadeIn className="text-center max-w-2xl mx-auto mb-16">
//               <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">Why Choose LearnWithDD?</h2>
//               <p className="text-lg text-slate-600">We&apos;re not a generic coding bootcamp. We are specifically focused on building elite QA Engineers.</p>
//             </FadeIn>
//             <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
//               {[
//                 { title: "Real Project Practice", desc: "Work on 6 custom-built industry domains with deliberate bugs and real-world complexity.", icon: <Code className="w-6 h-6 text-primary" /> },
//                 { title: "Live Doubt Clearing", desc: "Stuck on an error? Share your screen in live sessions and get it fixed immediately.", icon: <MessageCircle className="w-6 h-6 text-primary" /> },
//                 { title: "Placement Assistance", desc: "Resume reviews, mock interviews, and referrals to our network of hiring managers.", icon: <Briefcase className="w-6 h-6 text-primary" /> },
//                 { title: "Certificate of Completion", desc: "Earn an industry-recognized certificate that proves your hands-on QA expertise.", icon: <Award className="w-6 h-6 text-primary" /> },
//                 { title: "Small Batch Size", desc: "We limit batches to 20 students. We know your name and track your progress.", icon: <Users className="w-6 h-6 text-primary" /> },
//                 { title: "Industry Experts", desc: "Learn from QA Leads and SDETs who actually work at top tech companies.", icon: <Star className="w-6 h-6 text-primary" /> },
//               ].map((f, i) => (
//                 <FadeIn key={i} delay={0.1 * i}>
//                   <Card className="h-full border-slate-100 shadow-sm hover:shadow-md transition-shadow bg-slate-50/50">
//                     <CardContent className="pt-6">
//                       <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">{f.icon}</div>
//                       <h3 className="text-xl font-bold mb-3 text-slate-900">{f.title}</h3>
//                       <p className="text-slate-600 leading-relaxed">{f.desc}</p>
//                     </CardContent>
//                   </Card>
//                 </FadeIn>
//               ))}
//             </div>
//           </div>
//         </section>

//         {/* ── CURRICULUM ── */}
//         <section id="curriculum" className="py-24 bg-slate-50">
//           <div className="container mx-auto px-4 max-w-4xl">
//             <FadeIn className="text-center mb-12">
//               <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">What You&apos;ll Learn</h2>
//               <p className="text-lg text-slate-600">Comprehensive, up-to-date syllabus designed to match current industry demands.</p>
//             </FadeIn>
//             <FadeIn delay={0.2}>
//               <Tabs defaultValue="selenium" className="w-full">
//                 <TabsList className="grid w-full grid-cols-2 mb-8 h-14 bg-slate-200/50 p-1">
//                   <TabsTrigger value="selenium" className="text-base font-bold">Selenium + Java</TabsTrigger>
//                   <TabsTrigger value="api" className="text-base font-bold">API Testing</TabsTrigger>
//                 </TabsList>

//                 <TabsContent value="selenium">
//                   <Card className="border-slate-200 shadow-md">
//                     <CardContent className="p-0">
//                       <Accordion type="single" collapsible className="w-full">
//                         {[
//                           { trigger: "Weeks 1–2: Core Java for Automation", items: ["JVM Architecture, Data Types, Variables", "Control Statements, Loops, Arrays", "OOPs: Inheritance, Polymorphism, Encapsulation", "Collections Framework & Exception Handling"] },
//                           { trigger: "Weeks 3–4: Selenium WebDriver Deep Dive", items: ["WebDriver Architecture & Setup", "Locators (XPath, CSS Selectors, ID, Name)", "Dropdowns, Alerts, Frames, Windows", "Waits: Implicit, Explicit, Fluent", "Action Class: Mouse & Keyboard Interactions"] },
//                           { trigger: "Weeks 5–6: TestNG & Page Object Model", items: ["TestNG Annotations & Assertions", "DataProviders & Parameterization", "Page Object Model (POM) Design Pattern", "Page Factory Concept"] },
//                           { trigger: "Weeks 7–8: Framework Building & CI/CD", items: ["Hybrid Framework from Scratch", "Apache POI for Excel Data", "Extent Reports", "Maven + GitHub Integration", "Jenkins & GitHub Actions CI/CD"] },
//                         ].map((item, i, arr) => (
//                           <AccordionItem key={i} value={`sel-${i}`} className={i < arr.length - 1 ? "border-b-slate-100 px-6" : "border-none px-6"}>
//                             <AccordionTrigger className="text-lg font-bold hover:no-underline py-6">{item.trigger}</AccordionTrigger>
//                             <AccordionContent className="text-slate-600 text-base pb-6">
//                               <ul className="space-y-2 list-disc pl-5">{item.items.map(li => <li key={li}>{li}</li>)}</ul>
//                             </AccordionContent>
//                           </AccordionItem>
//                         ))}
//                       </Accordion>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>

//                 <TabsContent value="api">
//                   <Card className="border-slate-200 shadow-md">
//                     <CardContent className="p-0">
//                       <Accordion type="single" collapsible className="w-full">
//                         {[
//                           { trigger: "Week 1: API Fundamentals & Manual Testing", items: ["Client-Server Architecture & HTTP Protocol", "REST vs SOAP APIs", "HTTP Methods: GET, POST, PUT, DELETE, PATCH", "Status Codes & Headers", "Introduction to Postman UI & Workspaces"] },
//                           { trigger: "Week 2: Advanced Postman & Newman", items: ["Variables in Postman (Global, Environment, Collection)", "Writing Test Scripts in Postman (JavaScript)", "Data-Driven Testing using CSV/JSON", "Running Collections via Newman CLI", "Generating HTML Reports"] },
//                           { trigger: "Weeks 3–4: RestAssured & Java Integration", items: ["Setting up RestAssured Project", "Sending Requests & Validating Responses", "Extracting Response Data (JSONPath/XmlPath)", "Handling Auth: Basic, Bearer Token, OAuth 2.0", "Request & Response Spec Builders"] },
//                           { trigger: "Weeks 5–6: Automation Framework & Mocking", items: ["POJO classes for Serialization & Deserialization", "JSON Schema Validation", "Building a Modular API Framework", "Integrating with TestNG and Allure Reports", "Mocking APIs using WireMock"] },
//                         ].map((item, i, arr) => (
//                           <AccordionItem key={i} value={`api-${i}`} className={i < arr.length - 1 ? "border-b-slate-100 px-6" : "border-none px-6"}>
//                             <AccordionTrigger className="text-lg font-bold hover:no-underline py-6">{item.trigger}</AccordionTrigger>
//                             <AccordionContent className="text-slate-600 text-base pb-6">
//                               <ul className="space-y-2 list-disc pl-5">{item.items.map(li => <li key={li}>{li}</li>)}</ul>
//                             </AccordionContent>
//                           </AccordionItem>
//                         ))}
//                       </Accordion>
//                     </CardContent>
//                   </Card>
//                 </TabsContent>
//               </Tabs>
//             </FadeIn>
//           </div>
//         </section>

//         {/* ── INSTRUCTORS ── */}
//         <section className="py-24 bg-white">
//           <div className="container mx-auto px-4">
//             <FadeIn className="text-center max-w-2xl mx-auto mb-16">
//               <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">Learn From The Best</h2>
//               <p className="text-lg text-slate-600">Your mentors are active industry professionals who know exactly what top companies look for.</p>
//             </FadeIn>
//             <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
//               {[
//                 { initials: "AS", name: "Amit Sharma", role: "SDET @ Leading MNC", color: "text-primary", gradient: "from-blue-600 to-primary", bio: "8+ years building scalable test automation frameworks. Ex-Amazon and Ex-Flipkart. Passionate about clean code and modern test architectures.", tags: ["Java", "Selenium", "CI/CD", "Playwright"] },
//                 { initials: "PN", name: "Priya Nair", role: "API QA Lead @ Fintech", color: "text-teal-700", gradient: "from-teal-500 to-teal-700", bio: "6+ years specializing in backend and API testing for high-traffic financial systems. Ex-Paytm. Expert in RestAssured, Postman, and performance testing.", tags: ["RestAssured", "Postman", "Security", "JMeter"] },
//               ].map((inst, i) => (
//                 <FadeIn key={i} delay={0.1 * (i + 1)}>
//                   <Card className="border-slate-100 shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
//                     <div className={`h-24 bg-gradient-to-r ${inst.gradient}`} />
//                     <CardContent className="pt-0 relative px-8 pb-8 text-center sm:text-left">
//                       <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-12 mb-6">
//                         <Avatar className="h-24 w-24 border-4 border-white shadow-md">
//                           <AvatarFallback className={`bg-white ${inst.color} font-bold text-2xl`}>{inst.initials}</AvatarFallback>
//                         </Avatar>
//                         <div className="pb-1">
//                           <h3 className="text-2xl font-bold text-slate-900">{inst.name}</h3>
//                           <p className={`${inst.color} font-medium`}>{inst.role}</p>
//                         </div>
//                       </div>
//                       <p className="text-slate-600 mb-6 leading-relaxed">{inst.bio}</p>
//                       <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
//                         {inst.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
//                       </div>
//                     </CardContent>
//                   </Card>
//                 </FadeIn>
//               ))}
//             </div>
//           </div>
//         </section>

//         {/* ── TESTIMONIALS ── */}
//         <section id="reviews" className="py-24 bg-slate-900 text-white">
//           <div className="container mx-auto px-4 max-w-6xl">
//             <FadeIn className="text-center mb-16">
//               <h2 className="text-3xl md:text-4xl font-bold mb-4">Success Stories</h2>
//               <p className="text-lg text-slate-400">Join hundreds of learners who have transformed their careers with LearnWithDD.</p>
//             </FadeIn>
//             <div className="grid md:grid-cols-2 gap-6">
//               {[
//                 { name: "Rahul K.", role: "Manual QA → SDET @ TCS", initials: "RK", quote: "I was stuck in manual testing for 3 years. The Selenium bootcamp gave me the exact hands-on experience I needed to crack the TCS technical round. The real-world practice domains made all the difference." },
//                 { name: "Sneha P.", role: "Fresher → QA Engineer @ Infosys", initials: "SP", quote: "As a fresher, I struggled to get interview calls. LearnWithDD's API Masterclass helped me build a strong resume with actual projects. The placement assistance team was incredibly supportive throughout." },
//                 { name: "Vikram S.", role: "Support → Automation Eng @ Wipro", initials: "VS", quote: "Transitioning from IT Support to QA felt impossible until I joined Amit's batch. His way of explaining core Java concepts from scratch made learning WebDriver so much easier." },
//                 { name: "Anjali M.", role: "Career Gap → QA Analyst @ TechM", initials: "AM", quote: "I had a 2-year career gap. The live doubt-clearing sessions and structured curriculum helped me regain my confidence. The certificate added weight to my profile." },
//               ].map((t, i) => (
//                 <FadeIn key={i} delay={0.1 * i}>
//                   <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm h-full">
//                     <CardContent className="p-6">
//                       <div className="flex gap-1 mb-4">
//                         {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
//                       </div>
//                       <p className="text-slate-300 italic mb-6">&ldquo;{t.quote}&rdquo;</p>
//                       <div className="flex items-center gap-4 border-t border-slate-700/50 pt-4">
//                         <Avatar><AvatarFallback className="bg-primary text-white">{t.initials}</AvatarFallback></Avatar>
//                         <div>
//                           <p className="font-bold text-white">{t.name}</p>
//                           <p className="text-sm text-teal-400">{t.role}</p>
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 </FadeIn>
//               ))}
//             </div>
//           </div>
//         </section>

//         {/* ── RECORDINGS ── */}
//         <section id="recordings" className="py-24 bg-slate-50 border-y">
//           <div className="container mx-auto px-4">
//             <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl border overflow-hidden">
//               <div className="grid md:grid-cols-2">
//                 <div className="p-10 lg:p-14 flex flex-col justify-center bg-primary text-white relative overflow-hidden">
//                   <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
//                   <FadeIn>
//                     <Badge className="bg-white/20 text-white hover:bg-white/20 border-none mb-6">Self-Paced Learning</Badge>
//                     <h2 className="text-3xl md:text-4xl font-bold mb-4">Can&apos;t attend live? Get the recordings.</h2>
//                     <p className="text-white/80 text-lg mb-8 leading-relaxed">
//                       Get instant, lifetime access to the complete recordings of our previous live batches. Learn on your own schedule.
//                     </p>
//                     <ul className="space-y-4">
//                       {["Instant access to all videos", "Source code & study materials", "Lifetime access & updates", "Access to Practice Domains"].map(li => (
//                         <li key={li} className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-teal-300" /> {li}</li>
//                       ))}
//                     </ul>
//                   </FadeIn>
//                 </div>
//                 <div className="p-10 lg:p-14 flex flex-col justify-center space-y-6 bg-slate-50">
//                   {[
//                     { course: "Selenium Recordings Pack", price: "₹3,499", original: "₹5,999", hours: "40+ hours of content", color: "" },
//                     { course: "API Testing Recordings Pack", price: "₹2,999", original: "₹4,999", hours: "25+ hours of content", color: "bg-teal-600 hover:bg-teal-700 text-white" },
//                   ].map((pack, i) => (
//                     <FadeIn key={i} delay={0.1 * (i + 1)} className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//                       <div>
//                         <h4 className="font-bold text-lg text-slate-900">{pack.course}</h4>
//                         <p className="text-sm text-slate-500 mt-1">{pack.hours}</p>
//                         <div className="flex items-center gap-2 mt-2">
//                           <span className="text-2xl font-bold text-slate-900">{pack.price}</span>
//                           <span className="text-sm text-slate-400 line-through">{pack.original}</span>
//                         </div>
//                       </div>
//                       <EnrollmentModal
//                         course={pack.course}
//                         price={pack.price}
//                         isRecording={true}
//                         trigger={<Button className={`w-full sm:w-auto shadow-sm ${pack.color}`}>Buy Now</Button>}
//                       />
//                     </FadeIn>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* ── FAQ ── */}
//         <section className="py-24 bg-white">
//           <div className="container mx-auto px-4 max-w-3xl">
//             <FadeIn className="text-center mb-12">
//               <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">Frequently Asked Questions</h2>
//               <p className="text-lg text-slate-600">Everything you need to know before joining.</p>
//             </FadeIn>
//             <FadeIn delay={0.2}>
//               <Accordion type="single" collapsible className="w-full space-y-4">
//                 {[
//                   { q: "What are the timings for the live batches?", a: "The Selenium Java batch runs Mon/Wed/Fri at 8:00 PM IST. The API Testing Masterclass runs Tue/Thu/Sat at 8:00 PM IST. Each session is 1.5–2 hours long." },
//                   { q: "Do I get access to session recordings?", a: "Yes! Even if you enroll in a live batch, you get lifetime access to all session recordings uploaded within 12 hours of the live class." },
//                   { q: "What is the refund policy?", a: "100% money-back guarantee within the first 2 live sessions. No questions asked. Refunds are not applicable on self-paced recording packs." },
//                   { q: "Do you provide placement assistance?", a: "Yes — resume reviews, mock interviews, and referrals to open positions in our corporate network. Our 95% placement rate speaks for our training quality." },
//                   { q: "Are there any prerequisites for joining?", a: "For the Selenium bootcamp, no prior coding knowledge is required — we teach Java from scratch. For API testing, basic understanding of web applications is helpful but not mandatory." },
//                 ].map((faq, i) => (
//                   <AccordionItem key={i} value={`faq-${i}`} className="border rounded-xl px-6 bg-slate-50 data-[state=open]:bg-white shadow-sm">
//                     <AccordionTrigger className="text-left font-bold py-4 hover:no-underline text-slate-900">{faq.q}</AccordionTrigger>
//                     <AccordionContent className="text-slate-600 text-base pb-4">{faq.a}</AccordionContent>
//                   </AccordionItem>
//                 ))}
//               </Accordion>
//             </FadeIn>
//           </div>
//         </section>

//       </main>

//       {/* ── FOOTER ── */}
//       <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-800">
//         <div className="container mx-auto px-4">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
//             <div className="space-y-4">
//               <div className="flex items-center gap-2 mb-4">
//                 <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
//                   <Terminal className="w-5 h-5 text-white" />
//                 </div>
//                 <span className="font-bold text-2xl text-white tracking-tight">LearnWithDD</span>
//               </div>
//               <p className="text-sm leading-relaxed max-w-xs">
//                 Serious QA training for serious career moves. Master manual and automation testing with industry experts.
//               </p>
//             </div>
//             <div>
//               <h4 className="text-white font-bold mb-6 text-lg">Programs</h4>
//               <ul className="space-y-3 text-sm">
//                 {[["#batches","Selenium Live Bootcamp"],["#batches","API Testing Masterclass"],["#recordings","Self-Paced Recordings"],["#domains","Practice Portal"]].map(([href, label]) => (
//                   <li key={label}><a href={href} className="hover:text-teal-400 transition-colors">{label}</a></li>
//                 ))}
//               </ul>
//             </div>
//             <div>
//               <h4 className="text-white font-bold mb-6 text-lg">Company</h4>
//               <ul className="space-y-3 text-sm">
//                 {[["#why-us","Why Choose Us"],["#curriculum","Curriculum"],["#reviews","Success Stories"],["#","Terms & Privacy"]].map(([href, label]) => (
//                   <li key={label}><a href={href} className="hover:text-white transition-colors">{label}</a></li>
//                 ))}
//               </ul>
//             </div>
//             <div>
//               <h4 className="text-white font-bold mb-6 text-lg">Support</h4>
//               <ul className="space-y-3 text-sm">
//                 <li className="flex items-start gap-3">
//                   <HelpCircle className="w-5 h-5 text-slate-500 shrink-0" />
//                   {CONFIG.supportEmail}
//                 </li>
//                 <li className="flex items-start gap-3 mt-4">
//                   <MessageCircle className="w-5 h-5 text-slate-500 shrink-0" />
//                   <a href={CONFIG.whatsappGroup} target="_blank" rel="noreferrer" className="text-teal-400 hover:text-teal-300 transition-colors font-medium">
//                     Join WhatsApp Community
//                   </a>
//                 </li>
//               </ul>
//             </div>
//           </div>
//           <div className="pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
//             <p>&copy; {new Date().getFullYear()} LearnWithDD Training. All rights reserved.</p>
//             <div className="flex items-center gap-4 text-slate-500">
//               <span>UPI ID: {CONFIG.upiId}</span>
//               <span>Merchant: {CONFIG.merchantName}</span>
//             </div>
//           </div>
//         </div>
//       </footer>
//     </div>
//   );
// }
