// pages/index.jsx
// ─────────────────────────────────────────────────────────────────────────────
// LearnWithDD — Production Landing Page (same stack as original portal)
// No external UI libs · Inline styles · Google Sans + Roboto · Next.js Head
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useRef, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';

// ─────────────────────────────────────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────────────────────────────────────

const CONFIG = {
  upiId:        'learnwithdd@upi',
  merchantName: 'LearnWithDD Training',
  supportEmail: 'support@learnwithdd.in',
  whatsappGroup:'https://chat.whatsapp.com/learnwithdd-community',
};

// ─────────────────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────────────────

const BATCHES = [
  {
    id: 'selenium',
    icon: '☕',
    tag: 'Automation',
    tagColor: '#1557b0', tagBg: '#e8f0fe',
    title: 'Selenium Java',
    subtitle: 'Automation Testing Bootcamp',
    desc: 'Master end-to-end automation with Selenium WebDriver + Java. Build POM frameworks, integrate TestNG, and deploy CI/CD pipelines on real LearnWithDD apps.',
    highlights: ['WebDriver + Java Basics', 'TestNG & Assertions', 'Page Object Model', 'Maven + Jenkins CI/CD', 'GitHub Actions', 'Real Project on LearnWithDD'],
    duration: '8 Weeks', mode: 'Live + Recorded',
    totalSeats: 20, filledSeats: 14,
    startDate: 'May 5, 2025', schedule: 'Mon · Wed · Fri — 8:00 PM IST',
    price: 4999, originalPrice: 7999, level: 'Beginner → Advanced',
    accentColor: '#1a73e8', accentBg: '#e8f0fe',
    lmsUrl: 'https://your-lms.com/selenium-java',
    instructor: 'Amit Sharma', instructorRole: 'SDET @ MNC · 8 yrs experience',
    certificate: true, placement: true,
  },
  {
    id: 'api',
    icon: '🔌',
    tag: 'API Testing',
    tagColor: '#00695c', tagBg: '#e0f2f1',
    title: 'API Testing',
    subtitle: 'REST API Testing Masterclass',
    desc: 'Deep-dive into REST API testing with Postman, RestAssured, and Newman. Master schema validation, auth flows, and CI integration on live APIs.',
    highlights: ['Postman Collections', 'RestAssured + Java', 'JSON Schema Validation', 'OAuth 2.0 & JWT', 'Newman + CI Pipeline', 'Mock Servers'],
    duration: '6 Weeks', mode: 'Live + Recorded',
    totalSeats: 20, filledSeats: 11,
    startDate: 'May 12, 2025', schedule: 'Tue · Thu · Sat — 8:00 PM IST',
    price: 3999, originalPrice: 6499, level: 'Beginner → Intermediate',
    accentColor: '#00796b', accentBg: '#e0f2f1',
    lmsUrl: 'https://your-lms.com/api-testing',
    instructor: 'Priya Nair', instructorRole: 'API QA Lead @ Fintech · 6 yrs experience',
    certificate: true, placement: true,
  },
];

const DOMAINS = [
  { icon: '🏦', title: 'Banking (BFSI)',    desc: 'Accounts, transfers, loans, and branch operations.',    pages: 10, bugs: 6, color: '#1557b0', bg: '#e8f0fe' },
  { icon: '🛡️', title: 'Insurance',         desc: 'Policy lifecycle, premium calculations, and claims.',   pages: 7,  bugs: 5, color: '#00695c', bg: '#e0f2f1' },
  { icon: '📡', title: 'Telecom',            desc: 'Plans, usage tracking, billing, and subscriber lifecycle.', pages: 7, bugs: 5, color: '#e65100', bg: '#fff3e0' },
  { icon: '🏥', title: 'Healthcare',         desc: 'Patients, appointments, prescriptions, hospital billing.', pages: 10, bugs: 6, color: '#7b1fa2', bg: '#f3e5f5' },
  { icon: '🛒', title: 'E-Commerce',         desc: 'Product catalog, cart, checkout, orders, and returns.',  pages: 12, bugs: 8, color: '#3949ab', bg: '#e8eaf6' },
  { icon: '💳', title: 'Payment Gateway',    desc: 'Transactions, refunds, settlements, fraud detection.',  pages: 10, bugs: 5, color: '#00695c', bg: '#e0f2f1' },
];

const WHY_ITEMS = [
  { icon: '🧪', title: 'Real Project Practice',    desc: '6 custom-built industry domains with deliberate bugs and real-world complexity. Not dummy todo apps.' },
  { icon: '🎙️', title: 'Live Doubt Clearing',       desc: 'Share your screen in live sessions. Get errors fixed immediately by our instructors, not a forum.' },
  { icon: '💼', title: 'Placement Assistance',      desc: 'Resume reviews, mock interviews, and referrals to our network of hiring managers across top MNCs.' },
  { icon: '🏆', title: 'Certificate of Completion', desc: 'Industry-recognized certificate that proves your hands-on expertise in manual and automation testing.' },
  { icon: '👥', title: 'Small Batch Size',           desc: 'We limit batches to 20 students. You are not a number on a webinar. We know your name and progress.' },
  { icon: '🧑‍💻', title: 'Industry Experts',           desc: 'Learn from QA Leads and SDETs who actually work at top tech companies, not professional lecturers.' },
];

const CURRICULUM = {
  selenium: [
    { title: 'Weeks 1–2: Core Java for Automation',      items: ['JVM Architecture, Data Types, Variables', 'Control Statements, Loops, Arrays', 'OOPs: Inheritance, Polymorphism, Encapsulation', 'Collections Framework & Exception Handling'] },
    { title: 'Weeks 3–4: Selenium WebDriver Deep Dive',  items: ['WebDriver Architecture & Setup', 'Locators: XPath, CSS, ID, Name', 'Dropdowns, Alerts, Frames, Windows', 'Waits: Implicit, Explicit, Fluent', 'Action Class: Mouse & Keyboard'] },
    { title: 'Weeks 5–6: TestNG & Page Object Model',    items: ['TestNG Annotations & Assertions', 'DataProviders & Parameterization', 'Page Object Model (POM) Pattern', 'Page Factory Concept'] },
    { title: 'Weeks 7–8: Framework Building & CI/CD',    items: ['Hybrid Framework from Scratch', 'Apache POI for Excel Data', 'Extent Reports', 'Maven + GitHub Integration', 'Jenkins & GitHub Actions CI/CD'] },
  ],
  api: [
    { title: 'Week 1: API Fundamentals & Manual Testing', items: ['Client-Server Architecture & HTTP', 'REST vs SOAP APIs', 'HTTP Methods: GET, POST, PUT, DELETE', 'Status Codes & Headers', 'Intro to Postman UI & Workspaces'] },
    { title: 'Week 2: Advanced Postman & Newman',         items: ['Variables: Global, Environment, Collection', 'Writing Test Scripts in JS', 'Data-Driven Testing with CSV/JSON', 'Newman CLI', 'HTML Reports'] },
    { title: 'Weeks 3–4: RestAssured & Java',             items: ['RestAssured Project Setup', 'Sending Requests & Validating Responses', 'JSONPath / XmlPath Extraction', 'Auth: Basic, Bearer, OAuth 2.0', 'Spec Builders'] },
    { title: 'Weeks 5–6: Framework & Mocking',            items: ['POJO Serialization & Deserialization', 'JSON Schema Validation', 'Modular API Framework', 'TestNG + Allure Reports', 'WireMock API Mocking'] },
  ],
};

const TESTIMONIALS = [
  { name: 'Rahul K.',   role: 'Manual QA → SDET @ TCS',           initials: 'RK', quote: 'I was stuck in manual testing for 3 years. The Selenium bootcamp gave me the exact hands-on experience to crack the TCS technical round. The real-world practice domains made all the difference.' },
  { name: 'Sneha P.',   role: 'Fresher → QA Engineer @ Infosys',  initials: 'SP', quote: 'As a fresher I struggled to get interview calls. LearnWithDD\'s API Masterclass helped me build a strong resume with actual projects. The placement team was incredibly supportive throughout the journey.' },
  { name: 'Vikram S.',  role: 'Support → Automation Eng @ Wipro', initials: 'VS', quote: 'Transitioning from IT Support to QA felt impossible until I joined Amit\'s batch. His way of explaining core Java concepts from scratch made learning WebDriver so much easier.' },
  { name: 'Anjali M.', role: 'Career Gap → QA Analyst @ TechM',  initials: 'AM', quote: 'I had a 2-year career gap. The live doubt-clearing sessions and structured curriculum helped me regain confidence. The certificate added real weight to my profile.' },
];

const FAQ_ITEMS = [
  { q: 'What are the timings for the live batches?',       a: 'Selenium Java batch: Mon/Wed/Fri at 8:00 PM IST. API Testing Masterclass: Tue/Thu/Sat at 8:00 PM IST. Each session is 1.5–2 hours long.' },
  { q: 'Do I get access to session recordings?',           a: 'Yes! Even if you enroll in a live batch, you get lifetime access to all session recordings uploaded within 12 hours of every live class.' },
  { q: 'What is the refund policy?',                       a: '100% money-back guarantee if you are not satisfied within the first 2 live sessions. No questions asked. Not applicable on self-paced recording packs.' },
  { q: 'Do you provide placement assistance?',             a: 'Yes — resume reviews, mock interviews, and referrals to our corporate hiring network. Our 95% placement rate speaks for our training quality.' },
  { q: 'Are there any prerequisites for joining?',         a: 'For the Selenium bootcamp no prior coding knowledge is required — we teach Java from scratch. For the API course, basic web knowledge is helpful but not mandatory.' },
  { q: 'Can I attend if I have a full-time job?',          a: 'Absolutely. The evening schedule (8 PM IST) is specifically designed for working professionals. Lifetime recordings ensure you never miss a session.' },
];

const RECORDINGS = [
  { title: 'Selenium Automation Pack', hours: '40+ hours', price: 3499, original: 5999, batch: BATCHES[0] },
  { title: 'API Testing Pack',         hours: '25+ hours', price: 2999, original: 4999, batch: BATCHES[1] },
];

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const inr    = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const pctOff = (p, o) => Math.round((1 - p / o) * 100);

function buildQrUrl(price, title) {
  const data = encodeURIComponent(`upi://pay?pa=${CONFIG.upiId}&pn=${encodeURIComponent(CONFIG.merchantName)}&am=${price}&cu=INR&tn=${encodeURIComponent(title)}`);
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=12&data=${data}`;
}

function buildUpiLink(price, title) {
  return `upi://pay?pa=${CONFIG.upiId}&pn=${encodeURIComponent(CONFIG.merchantName)}&am=${price}&cu=INR&tn=${encodeURIComponent(title)}`;
}

function makeTxnId() {
  return 'QAB' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED STYLE TOKENS
// ─────────────────────────────────────────────────────────────────────────────

const FF   = "'Google Sans', Roboto, sans-serif";
const FFRB = 'Roboto, sans-serif';

const primaryBtn = (color) => ({
  border: 'none', background: color, color: '#fff',
  fontFamily: FF, fontWeight: 600, fontSize: 14,
  padding: '11px 24px', borderRadius: 8, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 8,
  transition: 'opacity .15s', lineHeight: 1, textDecoration: 'none',
});

const outlineBtn = (color) => ({
  border: `2px solid ${color}`, background: 'transparent', color: color,
  fontFamily: FF, fontWeight: 600, fontSize: 14,
  padding: '10px 24px', borderRadius: 8, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', gap: 8,
  transition: 'all .15s', lineHeight: 1, textDecoration: 'none',
});

const inputBase = (hasErr) => ({
  height: 42, border: `1px solid ${hasErr ? '#d93025' : '#dadce0'}`,
  borderRadius: 8, padding: '0 12px', fontSize: 14, fontFamily: FFRB,
  color: '#202124', outline: 'none', width: '100%',
  background: hasErr ? '#fce8e6' : '#fff', transition: 'border-color .15s',
});

// ─────────────────────────────────────────────────────────────────────────────
// SPINNER
// ─────────────────────────────────────────────────────────────────────────────

function Spinner() {
  return <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.35)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'learnwithdd-spin .7s linear infinite' }} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP BAR
// ─────────────────────────────────────────────────────────────────────────────

function StepBar({ step, accent }) {
  const steps = ['Details', 'Payment', 'Confirmed'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
      {steps.map((s, i) => {
        const done = i < step - 1, active = i === step - 1;
        return (
          <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, fontFamily: FF, background: (done || active) ? accent : '#f1f3f4', color: (done || active) ? '#fff' : '#80868b', transition: 'all .25s' }}>
                {done ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: 13, fontFamily: FF, fontWeight: active ? 600 : 400, color: active ? '#202124' : done ? accent : '#80868b' }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, background: done ? accent : '#f1f3f4', margin: '0 10px', transition: 'background .25s' }} />}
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

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1 — REGISTRATION FORM
// ─────────────────────────────────────────────────────────────────────────────

const VALIDATORS = {
  name:       (v) => !v.trim() ? 'Full name is required' : v.trim().length < 3 ? 'Enter your full name' : null,
  email:      (v) => !v.trim() ? 'Email is required' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email' : null,
  phone:      (v) => !v.trim() ? 'Mobile number is required' : !/^\d{10}$/.test(v.replace(/[\s-]/g, '')) ? 'Enter a valid 10-digit number' : null,
  experience: (v) => !v ? 'Please select your experience level' : null,
  city:       (v) => !v.trim() ? 'City is required' : null,
};

const REQUIRED_FIELDS = ['name', 'email', 'phone', 'experience', 'city'];

function Step1Form({ batch, form, setForm, onNext }) {
  const [errors, setErrors]   = useState({});
  const [touched, setTouched] = useState({});

  const blur   = (f) => () => { setTouched(t => ({ ...t, [f]: true })); setErrors(e => ({ ...e, [f]: VALIDATORS[f]?.(form[f]) })); };
  const change = (f) => (e) => { const v = e.target.value; setForm(p => ({ ...p, [f]: v })); if (touched[f]) setErrors(er => ({ ...er, [f]: VALIDATORS[f]?.(v) })); };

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

      <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 16px', marginBottom: 20 }}>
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
  const [utr, setUtr]         = useState('');
  const [utrError, setUtrError] = useState('');
  const [copied, setCopied]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(PAYMENT_SECS);
  const [qrFail, setQrFail]   = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTimeLeft(t => (t <= 1 ? (clearInterval(timerRef.current), 0) : t - 1)), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const expired = timeLeft === 0;
  const urgent  = timeLeft < 120 && !expired;

  const copyUpi = async () => {
    try { await navigator.clipboard.writeText(CONFIG.upiId); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch (_) {}
  };

  const confirm = async () => {
    if (!utr.trim())           { setUtrError('Enter your UPI transaction / UTR number'); return; }
    if (utr.trim().length < 8) { setUtrError('Enter a valid UTR (at least 8 characters)'); return; }
    setUtrError(''); setLoading(true);
    // ── POST to your API in production ────────────────────────────────────────
    // await fetch('/api/confirm-payment', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ txnId, utr, batchId: batch.id, name: form.name, email: form.email, phone: form.phone }) });
    // ─────────────────────────────────────────────────────────────────────────
    await new Promise(r => setTimeout(r, 1800));
    setLoading(false);
    onSuccess(utr);
  };

  const qrUrl  = buildQrUrl(batch.price, `LearnWithDD ${batch.title} Batch`);
  const upiUrl = buildUpiLink(batch.price, `LearnWithDD ${batch.title} Batch`);

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: expired ? '#fce8e6' : urgent ? '#fffbf0' : '#f8f9fa', border: `1px solid ${expired ? '#f5c6c6' : urgent ? '#fde68a' : '#e8eaed'}`, borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
        <span style={{ fontSize: 13, color: expired ? '#d93025' : urgent ? '#b45309' : '#5f6368', fontWeight: 500 }}>
          {expired ? '⏰ Session expired — please close and try again' : '⏱ Complete payment before time runs out'}
        </span>
        <span style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: expired ? '#d93025' : urgent ? '#d93025' : '#202124' }}>{mins}:{secs}</span>
      </div>

      <div className="pay-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: '#f8f9fa', borderRadius: 12, padding: 16, textAlign: 'center', border: '1px solid #dadce0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Scan &amp; Pay</div>
          {qrFail ? (
            <div style={{ width: 180, height: 180, background: '#fff', borderRadius: 10, border: '1px solid #dadce0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <span style={{ fontSize: 30 }}>📱</span>
              <span style={{ fontSize: 12, color: '#5f6368', textAlign: 'center', lineHeight: 1.4 }}>Use the UPI ID on the right to pay</span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrUrl} alt="UPI QR" width={180} height={180} onError={() => setQrFail(true)} style={{ borderRadius: 8, border: '1px solid #dadce0' }} />
          )}
          <div style={{ fontSize: 11, color: '#80868b' }}>PhonePe · GPay · Paytm · BHIM</div>
          <a href={upiUrl} style={{ fontSize: 12, color: batch.accentColor, fontWeight: 600, textDecoration: 'none', background: batch.accentBg, padding: '6px 14px', borderRadius: 6 }}>Open UPI App →</a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', border: '1px solid #dadce0' }}>
            <div style={{ fontSize: 11, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 5 }}>UPI ID</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontFamily: 'monospace', fontSize: 14, fontWeight: 700, color: '#202124' }}>{CONFIG.upiId}</span>
              <button onClick={copyUpi} style={{ border: `1px solid ${copied ? '#a8d5b5' : '#dadce0'}`, background: copied ? '#e6f4ea' : '#fff', borderRadius: 6, padding: '4px 10px', fontSize: 12, fontWeight: 600, color: copied ? '#188038' : batch.accentColor, cursor: 'pointer' }}>
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', border: '1px solid #dadce0' }}>
            <div style={{ fontSize: 11, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Amount to Pay</div>
            <div style={{ fontFamily: FF, fontSize: 24, fontWeight: 700, color: '#202124' }}>{inr(batch.price)}</div>
          </div>
          <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', border: '1px solid #dadce0' }}>
            <div style={{ fontSize: 11, color: '#80868b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Order ID</div>
            <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#202124', wordBreak: 'break-all' }}>{txnId}</div>
          </div>
          <div style={{ background: '#fffbf0', borderRadius: 10, padding: '10px 12px', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: 11, color: '#b45309', fontWeight: 600, marginBottom: 3 }}>⚠ Important</div>
            <div style={{ fontSize: 11, color: '#92400e', lineHeight: 1.5 }}>Pay exactly {inr(batch.price)}. Screenshot your payment confirmation.</div>
          </div>
        </div>
      </div>

      <div style={{ background: '#f8f9fa', borderRadius: 10, padding: '12px 16px', marginBottom: 16, border: '1px solid #e8eaed' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Enrollment Summary</div>
        {[['Name', form.name], ['Email', form.email], ['Course', `${batch.title} · ${batch.startDate}`], ['Amount', inr(batch.price)]].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderBottom: '1px solid #e8eaed' }}>
            <span style={{ color: '#5f6368' }}>{k}</span>
            <span style={{ fontWeight: 500, color: '#202124', textAlign: 'right', maxWidth: '60%' }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#202124', fontFamily: FF, display: 'block', marginBottom: 6 }}>
          UPI Transaction / UTR Number <span style={{ color: '#d93025' }}>*</span>
        </label>
        <input
          style={{ width: '100%', height: 44, border: `1px solid ${utrError ? '#d93025' : '#dadce0'}`, borderRadius: 8, padding: '0 14px', fontSize: 15, fontFamily: 'monospace', color: '#202124', outline: 'none', background: utrError ? '#fce8e6' : '#fff', letterSpacing: 1 }}
          placeholder="e.g. 512345678901 or T2504XXXXXXXX"
          value={utr} onChange={e => { setUtr(e.target.value); setUtrError(''); }} disabled={expired}
        />
        {utrError && <span style={{ fontSize: 12, color: '#d93025', marginTop: 4, display: 'block' }}>⚠ {utrError}</span>}
        <p style={{ fontSize: 12, color: '#80868b', marginTop: 5, lineHeight: 1.5 }}>Find the UTR/transaction ID in your UPI app under payment history.</p>
      </div>

      <button onClick={confirm} disabled={loading || expired}
        style={{ ...primaryBtn(expired ? '#dadce0' : batch.accentColor), width: '100%', justifyContent: 'center', fontSize: 15, padding: '14px 0', opacity: loading ? 0.8 : 1, cursor: (loading || expired) ? 'not-allowed' : 'pointer', color: expired ? '#80868b' : '#fff' }}>
        {loading ? <><Spinner /> Verifying payment…</> : expired ? 'Session expired — please close and restart' : '✓ I Have Paid — Confirm Enrollment'}
      </button>
      <p style={{ fontSize: 12, color: '#80868b', textAlign: 'center', marginTop: 8 }}>
        Issue with payment? Email <a href={`mailto:${CONFIG.supportEmail}`} style={{ color: '#1a73e8', textDecoration: 'none' }}>{CONFIG.supportEmail}</a>
      </p>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 3 — SUCCESS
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
      <div style={{ background: '#f8f9fa', borderRadius: 12, padding: '16px 20px', marginBottom: 20, textAlign: 'left', border: '1px solid #e8eaed' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Enrollment Confirmation</div>
        {[['Name', form.name], ['Email', form.email], ['Phone', form.phone], ['Course', batch.title], ['Starts', batch.startDate], ['Schedule', batch.schedule], ['Order ID', txnId], ['UTR / Ref', utr]].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: '1px solid #e8eaed', gap: 8 }}>
            <span style={{ color: '#5f6368', flexShrink: 0, minWidth: 90 }}>{k}</span>
            <span style={{ fontWeight: 500, color: '#202124', textAlign: 'right', wordBreak: 'break-all' }}>{v}</span>
          </div>
        ))}
      </div>
      <div style={{ background: '#e8f0fe', borderRadius: 10, padding: '14px 16px', marginBottom: 24, textAlign: 'left', border: '1px solid #c5d8fb' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#1557b0', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.4px' }}>📋 What happens next</div>
        {[`Confirmation email sent to ${form.email}`, 'WhatsApp group invite shared within 2 hours', 'LMS access granted 24 hrs before batch start', `Orientation session on ${batch.startDate}`].map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6, fontSize: 13, color: '#1557b0' }}>
            <span style={{ fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span><span>{s}</span>
          </div>
        ))}
      </div>
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 13, color: '#5f6368', marginBottom: 10 }}>Redirecting to LMS in <strong style={{ color: batch.accentColor }}>{countdown}s</strong>…</p>
        <div style={{ height: 4, background: '#f1f3f4', borderRadius: 99, overflow: 'hidden', maxWidth: 220, margin: '0 auto' }}>
          <div style={{ height: '100%', background: batch.accentColor, borderRadius: 99, width: `${progress}%`, transition: 'width 1s linear' }} />
        </div>
      </div>
      <div className="success-btns" style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href={batch.lmsUrl} target="_blank" rel="noopener noreferrer" style={{ ...primaryBtn(batch.accentColor), padding: '12px 28px' }}>Go to LMS Portal →</a>
        <a href={CONFIG.whatsappGroup} target="_blank" rel="noopener noreferrer" style={{ ...primaryBtn('#25d366'), padding: '12px 20px' }}>Join WhatsApp Group</a>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ENROLL MODAL (orchestrator)
// ─────────────────────────────────────────────────────────────────────────────

function EnrollModal({ batch, onClose }) {
  const [step, setStep] = useState(1);
  const [utr,  setUtr]  = useState('');
  const [txnId]         = useState(makeTxnId);
  const [form, setForm] = useState({ name: '', email: '', phone: '', experience: '', city: '', linkedin: '', goal: '' });

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape' && step < 3) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [step, onClose]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(32,33,36,.65)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(3px)' }}
      onClick={e => { if (e.target === e.currentTarget && step < 3) onClose(); }}>
      <div className="modal-pad" style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 600, maxHeight: '94vh', overflowY: 'auto', boxShadow: '0 24px 56px rgba(0,0,0,.22)', padding: '24px 28px' }} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f3f4' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: batch.accentBg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{batch.icon}</div>
            <div>
              <div style={{ fontFamily: FF, fontSize: 17, fontWeight: 700, color: '#202124', lineHeight: 1.2 }}>{batch.title}</div>
              <div style={{ fontSize: 12, color: batch.accentColor, fontWeight: 500, marginTop: 2 }}>{batch.startDate} · {batch.schedule}</div>
            </div>
          </div>
          {step < 3 && (
            <button onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5f6368', padding: 6, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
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
// SECTION HEADING HELPER
// ─────────────────────────────────────────────────────────────────────────────

function SectionHeading({ badge, title, subtitle, center = true }) {
  return (
    <div style={{ textAlign: center ? 'center' : 'left', marginBottom: 48 }}>
      {badge && <div style={{ display: 'inline-block', fontSize: 12, fontWeight: 600, padding: '4px 14px', borderRadius: 20, background: '#e8f0fe', color: '#1557b0', fontFamily: FF, marginBottom: 14, letterSpacing: '0.3px' }}>{badge}</div>}
      <h2 style={{ fontFamily: FF, fontSize: 32, fontWeight: 700, color: '#202124', marginBottom: 12, lineHeight: 1.25 }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 16, color: '#5f6368', maxWidth: 580, margin: center ? '0 auto' : 0, lineHeight: 1.65 }}>{subtitle}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ACCORDION (for Curriculum & FAQ)
// ─────────────────────────────────────────────────────────────────────────────

function Accordion({ items, accentColor = '#1a73e8' }) {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ border: '1px solid #e8eaed', borderRadius: 12, overflow: 'hidden' }}>
      {items.map((item, i) => (
        <div key={i} style={{ borderBottom: i < items.length - 1 ? '1px solid #e8eaed' : 'none' }}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px', background: open === i ? '#f8f9fa' : '#fff', border: 'none', cursor: 'pointer', textAlign: 'left', gap: 12 }}
          >
            <span style={{ fontFamily: FF, fontSize: 15, fontWeight: 600, color: '#202124', lineHeight: 1.4 }}>{item.title || item.q}</span>
            <span style={{ fontSize: 20, color: accentColor, flexShrink: 0, transform: open === i ? 'rotate(45deg)' : 'none', transition: 'transform .2s', lineHeight: 1 }}>+</span>
          </button>
          {open === i && (
            <div style={{ padding: '4px 20px 20px', background: '#f8f9fa' }}>
              {item.items ? (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {item.items.map((li, j) => (
                    <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8, fontSize: 14, color: '#3c4043', lineHeight: 1.55 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 3 }}><polyline points="20 6 9 17 4 12"/></svg>
                      {li}
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontSize: 14, color: '#3c4043', lineHeight: 1.65, margin: 0 }}>{item.a}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAV
// ─────────────────────────────────────────────────────────────────────────────

function Navbar({ onEnroll }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, background: scrolled ? 'rgba(255,255,255,.97)' : '#fff', borderBottom: '1px solid #e8eaed', boxShadow: scrolled ? '0 2px 12px rgba(0,0,0,.08)' : 'none', transition: 'all .25s' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 34, height: 34, background: '#1a73e8', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🧪</div>
          <span style={{ fontFamily: FF, fontWeight: 700, fontSize: 20, color: '#202124', letterSpacing: '-0.3px' }}>LearnWithDD</span>
        </div>
        <nav className="hide-mobile" style={{ display: 'flex', gap: 4 }}>
          {[['#batches','Live Batches'],['#domains','Practice Portal'],['#why-us','Why Us'],['#curriculum','Curriculum'],['#reviews','Reviews']].map(([href, label]) => (
            <a key={href} href={href} style={{ fontFamily: FF, fontSize: 14, fontWeight: 500, color: '#5f6368', padding: '6px 12px', borderRadius: 8, textDecoration: 'none', transition: 'background .15s' }}
              onMouseEnter={e => e.target.style.background='#f1f3f4'} onMouseLeave={e => e.target.style.background='transparent'}>
              {label}
            </a>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <a href={`mailto:${CONFIG.supportEmail}`} className="hide-mobile" style={{ fontSize: 13, color: '#5f6368', textDecoration: 'none', fontFamily: FF }}>{CONFIG.supportEmail}</a>
          <button onClick={() => onEnroll(BATCHES[0])} style={primaryBtn('#1a73e8')}>Enroll Now →</button>
        </div>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO
// ─────────────────────────────────────────────────────────────────────────────

function Hero({ onEnroll }) {
  return (
    <section style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #e8f0fe 100%)', padding: '80px 24px 72px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div className="learnwithdd-fadeup" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #c5d8fb', borderRadius: 20, padding: '6px 16px', marginBottom: 28, boxShadow: '0 1px 4px rgba(26,115,232,.1)' }}>
          <span style={{ width: 8, height: 8, background: '#188038', borderRadius: '50%', animation: 'learnwithdd-pulse 2s ease infinite', display: 'inline-block' }} />
          <span style={{ fontFamily: FF, fontSize: 13, fontWeight: 600, color: '#1557b0' }}>Next batches start May 5th · Limited seats</span>
        </div>

        <h1 className="hero-title learnwithdd-fadeup" style={{ fontFamily: FF, fontSize: 48, fontWeight: 700, color: '#202124', lineHeight: 1.15, marginBottom: 20, letterSpacing: '-0.5px' }}>
          Crack top QA roles with{' '}
          <span style={{ color: '#1a73e8' }}>real practice</span>,{' '}
          not just theory.
        </h1>

        <p className="learnwithdd-fadeup" style={{ fontSize: 17, color: '#5f6368', lineHeight: 1.7, maxWidth: 580, margin: '0 auto 36px' }}>
          We train freshers and professionals to master manual and automation testing. Learn from industry leads, practice on 6 real domains, and land your next big career move.
        </p>

        <div className="learnwithdd-fadeup" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 52 }}>
          <button onClick={() => onEnroll(BATCHES[0])} style={{ ...primaryBtn('#1a73e8'), fontSize: 15, padding: '14px 30px', borderRadius: 10, boxShadow: '0 4px 16px rgba(26,115,232,.35)' }}>
            View Live Batches →
          </button>
          <a href="#recordings" style={{ ...outlineBtn('#1a73e8'), fontSize: 15, padding: '14px 30px', borderRadius: 10 }}>Explore Recordings</a>
        </div>

        {/* Stats strip */}
        <div className="stat-bar" style={{ display: 'inline-flex', background: '#fff', borderRadius: 14, border: '1px solid #e8eaed', boxShadow: '0 2px 12px rgba(0,0,0,.06)', overflow: 'hidden' }}>
          {[['500+','Students Trained'],['95%','Placement Rate'],['4.8★','Google Rating'],['6+','Years Training']].map(([val, label], i) => (
            <div key={label} style={{ padding: '16px 28px', borderRight: i < 3 ? '1px solid #e8eaed' : 'none', textAlign: 'center', flex: '1 1 auto' }}>
              <div style={{ fontFamily: FF, fontSize: 22, fontWeight: 700, color: '#202124' }}>{val}</div>
              <div style={{ fontSize: 12, color: '#80868b', marginTop: 2, fontWeight: 500 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LIVE BATCHES
// ─────────────────────────────────────────────────────────────────────────────

function BatchCard({ batch, onEnroll }) {
  const seatsLeft = batch.totalSeats - batch.filledSeats;
  const pct       = Math.round((batch.filledSeats / batch.totalSeats) * 100);
  const urgent    = seatsLeft <= 6;

  return (
    <div style={{ background: '#fff', border: '1px solid #dadce0', borderTop: `3px solid ${batch.accentColor}`, borderRadius: 14, padding: 24, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ width: 52, height: 52, background: batch.accentBg, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{batch.icon}</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
          <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: batch.tagBg, color: batch.tagColor, fontFamily: FF }}>{batch.tag}</span>
          {urgent && <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 20, background: '#fce8e6', color: '#d93025' }}>🔥 {seatsLeft} seats left</span>}
        </div>
      </div>
      <div style={{ fontFamily: FF, fontSize: 20, fontWeight: 700, color: '#202124', marginBottom: 2 }}>{batch.title}</div>
      <div style={{ fontSize: 13, fontWeight: 500, color: batch.accentColor, marginBottom: 10 }}>{batch.subtitle}</div>
      <p style={{ fontSize: 13, color: '#5f6368', lineHeight: 1.55, marginBottom: 16 }}>{batch.desc}</p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 12px', marginBottom: 16 }}>
        {batch.highlights.map(h => (
          <span key={h} style={{ fontSize: 12, color: '#202124', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 500 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={batch.accentColor} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            {h}
          </span>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, background: '#f8f9fa', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>
        {[['Start Date', batch.startDate], ['Duration', batch.duration], ['Mode', batch.mode], ['Level', batch.level]].map(([k, v]) => (
          <div key={k}><div style={{ fontSize: 11, color: '#80868b', fontWeight: 500 }}>{k}</div><div style={{ fontSize: 13, color: '#202124', fontWeight: 600 }}>{v}</div></div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, padding: '10px 12px', background: '#f8f9fa', borderRadius: 10, border: '1px solid #e8eaed' }}>
        <div style={{ width: 36, height: 36, background: batch.accentBg, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: batch.accentColor, fontFamily: FF, fontSize: 13, flexShrink: 0 }}>
          {batch.instructor.split(' ').map(w => w[0]).join('')}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#202124', fontFamily: FF }}>{batch.instructor}</div>
          <div style={{ fontSize: 12, color: '#5f6368' }}>{batch.instructorRole}</div>
        </div>
      </div>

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

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {batch.certificate && <span style={{ fontSize: 11, background: batch.accentBg, color: batch.accentColor, padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>🏆 Certificate</span>}
        {batch.placement   && <span style={{ fontSize: 11, background: '#e6f4ea', color: '#188038', padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>💼 Placement Support</span>}
        <span style={{ fontSize: 11, background: '#fffbf0', color: '#b45309', padding: '3px 9px', borderRadius: 20, fontWeight: 600 }}>📹 Lifetime Recordings</span>
      </div>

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
// PAGE COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [enrollBatch, setEnrollBatch] = useState(null);
  const [activeCurriculum, setActiveCurriculum] = useState('selenium');
  const [openFaq, setOpenFaq] = useState(null);

  const handleEnroll   = useCallback((batch) => setEnrollBatch(batch), []);
  const closeModal     = useCallback(() => setEnrollBatch(null), []);

  return (
    <>
      <Head>
        <title>LearnWithDD — Professional QA Training | Selenium & API Testing</title>
        <meta name="description" content="Master manual and automation testing with live batches. Selenium Java, API Testing, CI/CD. 500+ students trained. 95% placement rate." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Roboto:wght@400;500&display=swap" rel="stylesheet" />
        <style>{`
          *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
          body{font-family:Roboto,sans-serif;background:#fff;color:#202124;-webkit-font-smoothing:antialiased}
          @keyframes learnwithdd-spin{to{transform:rotate(360deg)}}
          @keyframes learnwithdd-fadeup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
          @keyframes learnwithdd-pulse{0%,100%{opacity:1}50%{opacity:.4}}
          .learnwithdd-fadeup{animation:learnwithdd-fadeup .5s ease both}
          input:focus,select:focus,textarea:focus{border-color:#1a73e8!important;box-shadow:0 0 0 3px rgba(26,115,232,.15)!important}
          @media(max-width:768px){
            .hide-mobile{display:none!important}
            .batch-grid{grid-template-columns:1fr!important}
            .domain-grid{grid-template-columns:1fr 1fr!important}
            .why-grid{grid-template-columns:1fr!important}
            .hero-title{font-size:30px!important}
            .stat-bar{flex-direction:column!important;width:100%!important}
            .stat-bar>div{border-right:none!important;border-bottom:1px solid #e8eaed!important}
            .modal-pad{padding:18px 16px!important}
            .pay-grid{grid-template-columns:1fr!important}
            .form-grid{grid-template-columns:1fr!important}
            .success-btns{flex-direction:column!important;align-items:stretch!important}
            .recordings-grid{grid-template-columns:1fr!important}
            .instructor-grid{grid-template-columns:1fr!important}
            .testimonial-grid{grid-template-columns:1fr!important}
            .footer-grid{grid-template-columns:1fr 1fr!important}
            .tab-row{flex-direction:column!important}
          }
          @media(max-width:480px){
            .domain-grid{grid-template-columns:1fr!important}
            .footer-grid{grid-template-columns:1fr!important}
          }
        `}</style>
      </Head>

      <Navbar onEnroll={handleEnroll} />
      <Hero   onEnroll={handleEnroll} />

      {/* ── LIVE BATCHES ── */}
      <section id="batches" style={{ padding: '80px 24px', background: '#f8f9fa' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <SectionHeading
            badge="Intensive Coaching"
            title="Current Live Batches"
            subtitle="Intensive, interactive, and placement-focused. Small batch sizes to ensure personal attention from instructors."
          />
          <div className="batch-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {BATCHES.map(b => <BatchCard key={b.id} batch={b} onEnroll={handleEnroll} />)}
          </div>
        </div>
      </section>

      {/* ── PRACTICE DOMAINS ── */}
      <section id="domains" style={{ padding: '80px 24px', background: '#1e2a3a' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ display: 'inline-block', fontSize: 12, fontWeight: 600, padding: '4px 14px', borderRadius: 20, background: 'rgba(255,255,255,.1)', color: '#93c5fd', fontFamily: FF, marginBottom: 14 }}>Real Practice Environment</div>
            <h2 style={{ fontFamily: FF, fontSize: 32, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Stop testing dummy sites.<br /><span style={{ color: '#5eead4' }}>Test the real deal.</span></h2>
            <p style={{ fontSize: 16, color: '#94a3b8', maxWidth: 540, margin: '0 auto', lineHeight: 1.65 }}>6 fully functional industry domains with deliberate bugs. Build a portfolio that actually impresses interviewers.</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap', marginBottom: 48 }}>
            {[['6','Domains'],['60+','APIs'],['56+','Pages'],['35+','Seeded Bugs']].map(([val, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: FF, fontSize: 40, fontWeight: 700, color: '#fff' }}>{val}</div>
                <div style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>

          <div className="domain-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {DOMAINS.map((d, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 14, padding: '22px 20px', transition: 'all .2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.1)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.05)'; e.currentTarget.style.transform = 'none'; }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>{d.icon}</div>
                <div style={{ fontFamily: FF, fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{d.title}</div>
                <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.5, marginBottom: 12 }}>{d.desc}</p>
                <div style={{ display: 'flex', gap: 10, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>📄 {d.pages} pages</span>
                  <span style={{ color: '#f59e0b', fontWeight: 600 }}>🐛 {d.bugs} bugs</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY QALAB ── */}
      <section id="why-us" style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <SectionHeading
            badge="Why We're Different"
            title="Why Choose LearnWithDD?"
            subtitle="We're not a generic coding bootcamp. We are specifically focused on building elite QA Engineers ready for real interviews."
          />
          <div className="why-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {WHY_ITEMS.map((item, i) => (
              <div key={i} style={{ background: '#f8f9fa', borderRadius: 14, padding: '24px 22px', border: '1px solid #e8eaed' }}>
                <div style={{ fontSize: 28, marginBottom: 14 }}>{item.icon}</div>
                <div style={{ fontFamily: FF, fontSize: 16, fontWeight: 700, color: '#202124', marginBottom: 8 }}>{item.title}</div>
                <p style={{ fontSize: 13, color: '#5f6368', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CURRICULUM ── */}
      <section id="curriculum" style={{ padding: '80px 24px', background: '#f8f9fa' }}>
        <div style={{ maxWidth: 780, margin: '0 auto' }}>
          <SectionHeading
            title="What You'll Learn"
            subtitle="Comprehensive, up-to-date syllabus designed to match current industry demands."
          />
          {/* Tabs */}
          <div className="tab-row" style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            {[['selenium','☕  Selenium + Java'],['api','🔌  API Testing']].map(([key, label]) => (
              <button key={key} onClick={() => setActiveCurriculum(key)}
                style={{ flex: 1, padding: '12px 20px', borderRadius: 10, border: `2px solid ${activeCurriculum === key ? '#1a73e8' : '#dadce0'}`, background: activeCurriculum === key ? '#e8f0fe' : '#fff', color: activeCurriculum === key ? '#1a73e8' : '#5f6368', fontFamily: FF, fontWeight: 600, fontSize: 14, cursor: 'pointer', transition: 'all .2s' }}>
                {label}
              </button>
            ))}
          </div>
          <Accordion items={CURRICULUM[activeCurriculum]} accentColor={activeCurriculum === 'selenium' ? '#1a73e8' : '#00796b'} />
        </div>
      </section>

      {/* ── INSTRUCTORS ── */}
      <section style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 920, margin: '0 auto' }}>
          <SectionHeading
            title="Learn From The Best"
            subtitle="Your mentors are active industry professionals who know exactly what top companies look for in technical interviews."
          />
          <div className="instructor-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {[
              { initials: 'AS', name: 'Amit Sharma', role: 'SDET @ Leading MNC', color: '#1a73e8', headerBg: 'linear-gradient(135deg, #1557b0, #1a73e8)', bio: '8+ years building scalable test automation frameworks. Ex-Amazon and Ex-Flipkart. Passionate about clean code and modern test architectures.', tags: ['Java', 'Selenium', 'CI/CD', 'Playwright'] },
              { initials: 'PN', name: 'Priya Nair', role: 'API QA Lead @ Fintech', color: '#00796b', headerBg: 'linear-gradient(135deg, #004d40, #00796b)', bio: '6+ years specializing in backend and API testing for high-traffic financial systems. Ex-Paytm. Expert in RestAssured, Postman, and performance testing.', tags: ['RestAssured', 'Postman', 'Security', 'JMeter'] },
            ].map((inst, i) => (
              <div key={i} style={{ background: '#fff', border: '1px solid #e8eaed', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,.06)' }}>
                <div style={{ height: 80, background: inst.headerBg }} />
                <div style={{ padding: '0 24px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginTop: -36, marginBottom: 16 }}>
                    <div style={{ width: 72, height: 72, background: '#fff', border: `3px solid #fff`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 700, fontSize: 22, color: inst.color, boxShadow: '0 2px 8px rgba(0,0,0,.12)', flexShrink: 0 }}>{inst.initials}</div>
                    <div style={{ paddingBottom: 4 }}>
                      <div style={{ fontFamily: FF, fontSize: 18, fontWeight: 700, color: '#202124' }}>{inst.name}</div>
                      <div style={{ fontSize: 13, color: inst.color, fontWeight: 500 }}>{inst.role}</div>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: '#5f6368', lineHeight: 1.65, marginBottom: 16 }}>{inst.bio}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {inst.tags.map(tag => <span key={tag} style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: '#f1f3f4', color: '#3c4043', fontWeight: 500 }}>{tag}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="reviews" style={{ padding: '80px 24px', background: '#1e2a3a' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontFamily: FF, fontSize: 32, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Success Stories</h2>
            <p style={{ fontSize: 16, color: '#94a3b8', lineHeight: 1.65 }}>Join hundreds of learners who have transformed their careers with LearnWithDD.</p>
          </div>
          <div className="testimonial-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 14, padding: 24 }}>
                <div style={{ display: 'flex', gap: 3, marginBottom: 14 }}>
                  {[1,2,3,4,5].map(s => <span key={s} style={{ color: '#f59e0b', fontSize: 16 }}>★</span>)}
                </div>
                <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>&ldquo;{t.quote}&rdquo;</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.08)' }}>
                  <div style={{ width: 40, height: 40, background: '#1a73e8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FF, fontWeight: 700, fontSize: 13, color: '#fff', flexShrink: 0 }}>{t.initials}</div>
                  <div>
                    <div style={{ fontFamily: FF, fontWeight: 600, color: '#fff', fontSize: 14 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: '#5eead4' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RECORDINGS ── */}
      <section id="recordings" style={{ padding: '80px 24px', background: '#f8f9fa', borderTop: '1px solid #e8eaed', borderBottom: '1px solid #e8eaed' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div className="recordings-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, background: '#fff', borderRadius: 18, border: '1px solid #e8eaed', boxShadow: '0 4px 24px rgba(0,0,0,.07)', overflow: 'hidden' }}>
            {/* Left panel */}
            <div style={{ padding: '48px 40px', background: '#1a73e8', color: '#fff', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, background: 'rgba(255,255,255,.08)', borderRadius: '50%' }} />
              <div style={{ display: 'inline-block', fontSize: 12, fontWeight: 600, padding: '4px 14px', borderRadius: 20, background: 'rgba(255,255,255,.15)', color: '#fff', marginBottom: 20 }}>Self-Paced Learning</div>
              <h2 style={{ fontFamily: FF, fontSize: 26, fontWeight: 700, lineHeight: 1.3, marginBottom: 16 }}>Can&apos;t attend live? Get the recordings.</h2>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,.8)', lineHeight: 1.7, marginBottom: 24 }}>
                Instant, lifetime access to the complete recordings of our previous live batches. Learn on your own schedule.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {['Instant access to all videos', 'Source code & study materials', 'Lifetime access & updates', 'Access to Practice Domains'].map(li => (
                  <li key={li} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 14 }}>
                    <span style={{ color: '#86efac', fontSize: 16 }}>✓</span> {li}
                  </li>
                ))}
              </ul>
            </div>
            {/* Right panel */}
            <div style={{ padding: '48px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 }}>
              {RECORDINGS.map((rec, i) => (
                <div key={i} style={{ background: '#f8f9fa', borderRadius: 12, padding: '20px 22px', border: '1px solid #e8eaed', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ fontFamily: FF, fontSize: 15, fontWeight: 700, color: '#202124', marginBottom: 4 }}>{rec.title}</div>
                    <div style={{ fontSize: 12, color: '#80868b', marginBottom: 8 }}>{rec.hours} of content</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontFamily: FF, fontSize: 20, fontWeight: 700, color: '#202124' }}>{inr(rec.price)}</span>
                      <span style={{ fontSize: 13, color: '#80868b', textDecoration: 'line-through' }}>{inr(rec.original)}</span>
                    </div>
                  </div>
                  <button onClick={() => handleEnroll(rec.batch)} style={primaryBtn(rec.batch.accentColor)}>Buy Now →</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <SectionHeading
            title="Frequently Asked Questions"
            subtitle="Everything you need to know before joining."
          />
          <Accordion items={FAQ_ITEMS} />
          <p style={{ textAlign: 'center', marginTop: 28, fontSize: 14, color: '#5f6368' }}>
            Still have questions? Email us at{' '}
            <a href={`mailto:${CONFIG.supportEmail}`} style={{ color: '#1a73e8', textDecoration: 'none', fontWeight: 500 }}>{CONFIG.supportEmail}</a>
          </p>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={{ padding: '60px 24px', background: 'linear-gradient(135deg, #1557b0 0%, #1a73e8 100%)', textAlign: 'center' }}>
        <h2 style={{ fontFamily: FF, fontSize: 30, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Ready to launch your QA career?</h2>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,.8)', marginBottom: 28, lineHeight: 1.6 }}>Seats are filling fast. Join the next batch and transform your career in 6–8 weeks.</p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => handleEnroll(BATCHES[0])} style={{ ...primaryBtn('#fff'), color: '#1a73e8', fontSize: 15, padding: '14px 32px', borderRadius: 10 }}>Enroll in Selenium Batch →</button>
          <button onClick={() => handleEnroll(BATCHES[1])} style={{ ...outlineBtn('#fff'), fontSize: 15, padding: '14px 32px', borderRadius: 10 }}>Enroll in API Batch →</button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#0d1117', color: '#8b949e', padding: '56px 24px 28px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '40px 24px', marginBottom: 40 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <div style={{ width: 32, height: 32, background: '#1a73e8', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🧪</div>
                <span style={{ fontFamily: FF, fontWeight: 700, fontSize: 20, color: '#e6edf3' }}>LearnWithDD</span>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.7, maxWidth: 240 }}>Serious QA training for serious career moves. Master manual and automation testing with industry experts.</p>
            </div>
            {[
              { title: 'Programs', links: [['#batches','Selenium Live Bootcamp'],['#batches','API Testing Masterclass'],['#recordings','Self-Paced Recordings'],['#domains','Practice Portal']] },
              { title: 'Company',  links: [['#why-us','Why Choose Us'],['#curriculum','Curriculum'],['#reviews','Success Stories'],['#','Terms & Privacy']] },
              { title: 'Support',  links: [[`mailto:${CONFIG.supportEmail}`,'support@learnwithdd.in'],[CONFIG.whatsappGroup,'WhatsApp Community']] },
            ].map(col => (
              <div key={col.title}>
                <div style={{ fontFamily: FF, fontWeight: 700, color: '#e6edf3', fontSize: 14, marginBottom: 16 }}>{col.title}</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {col.links.map(([href, label]) => (
                    <li key={label} style={{ marginBottom: 10 }}>
                      <a href={href} style={{ fontSize: 13, color: '#8b949e', textDecoration: 'none', transition: 'color .15s' }}
                        onMouseEnter={e => e.target.style.color='#58a6ff'} onMouseLeave={e => e.target.style.color='#8b949e'}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ paddingTop: 24, borderTop: '1px solid #21262d', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, fontSize: 12 }}>
            <span>&copy; {new Date().getFullYear()} LearnWithDD Training. All rights reserved.</span>
            <span>UPI: {CONFIG.upiId} · {CONFIG.merchantName}</span>
          </div>
        </div>
      </footer>

      {/* ── MODAL ── */}
      {enrollBatch && <EnrollModal batch={enrollBatch} onClose={closeModal} />}
    </>
  );
}
