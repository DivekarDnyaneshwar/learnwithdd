import { useRouter } from 'next/router';
import { useState } from 'react';
import Head from 'next/head';

const domains = [
  {
    icon: '🏦', title: 'Banking Application', tag: 'BFSI',
    desc: 'Login flows, fund transfer, balance enquiry, deposits, withdrawals and full account management with built-in defects.',
    meta: ['Manual testing', 'Selenium ready', 'API testable'],
    pages: '10 pages · 12 scenarios', path: '/banking/login',
  },
  {
    icon: '🛡️', title: 'Insurance Platform', tag: 'BFSI',
    desc: 'Generate quotes, register policies, submit and track claims. Boundary value and equivalence partitioning scenarios built in.',
    meta: ['Manual testing', 'Playwright ready', 'API testable'],
    pages: '7 pages · 10 scenarios', path: '/insurance/login',
  },
  {
    icon: '📡', title: 'Telecom Portal', tag: 'Telecom',
    desc: 'Create customer accounts, configure tariff plans, generate bills and detect billing anomalies in a complete telecom workflow.',
    meta: ['Manual testing', 'Selenium ready', 'API testable'],
    pages: '7 pages · 9 scenarios', path: '/telecom/login',
  },
  {
    icon: '🏥', title: 'Healthcare System', tag: 'Healthcare',
    desc: 'Patient registration, appointment booking, prescriptions, medical records and billing in a full hospital management workflow.',
    meta: ['Manual testing', 'Playwright ready', 'API testable'],
    pages: '7 pages · 11 scenarios', path: '/healthcare/login',
  },
  {
    icon: '🛒', title: 'E-Commerce Store', tag: 'Retail',
    desc: 'Product browsing, cart management, checkout, order tracking, returns and coupon validation with planted defects throughout.',
    meta: ['Manual testing', 'Cypress ready', 'API testable'],
    pages: '8 pages · 14 scenarios', path: '/ecommerce/login',
  },
  {
    icon: '💳', title: 'Payment Gateway', tag: 'Fintech',
    desc: 'Generate virtual cards, process purchases, validate credit limits, detect failed transactions and initiate refunds.',
    meta: ['Manual testing', 'Selenium ready', 'API testable'],
    pages: '6 pages · 10 scenarios', path: '/payments/login',
  },
];

export default function Portal() {
  const router = useRouter();
  const [hovered, setHovered] = useState(null);

  return (
    <>
      <Head><title>QALab — QA Training Portal</title></Head>
      <div style={{ fontFamily: "'Inter', sans-serif", background: 'var(--white)', minHeight: '100vh' }}>

        {/* Banner */}
        <div style={{ background: 'var(--blue)', color: '#fff', textAlign: 'center', padding: '9px 20px', fontSize: '0.82rem', fontWeight: 500 }}>
          All 6 demo environments are live and free to use.
        </div>

        {/* Nav */}
        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 200 }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 32px', height: '64px', display: 'flex', alignItems: 'center', gap: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontWeight: 700, fontSize: '1.05rem', color: 'var(--text)', flexShrink: 0 }}>
              <div style={{ width: '34px', height: '34px', background: 'var(--blue)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', fontWeight: 500 }}>QA</div>
              QALab
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
              {['Products', 'Domains', 'Test Cases', 'Docs', 'Community'].map(n => (
                <div key={n} style={{ padding: '6px 12px', borderRadius: '7px', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text2)', cursor: 'pointer' }}>{n}</div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button style={{ background: 'transparent', color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '8px', padding: '8px 18px', fontFamily: "'Inter', sans-serif", fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Log in</button>
              <button style={{ background: 'var(--blue)', color: '#fff', border: '1.5px solid var(--blue)', borderRadius: '8px', padding: '8px 18px', fontFamily: "'Inter', sans-serif", fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Start for free</button>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section style={{ background: 'linear-gradient(180deg,#f0f7ff 0%,#fff 100%)', borderBottom: '1px solid var(--border)', padding: '72px 32px 64px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', background: 'var(--white)', border: '1px solid var(--border2)', borderRadius: '20px', padding: '5px 14px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '24px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            6 domains live — Banking · Insurance · Telecom · Healthcare · E-Commerce · Payments
          </div>
          <h1 style={{ fontSize: 'clamp(2.1rem,4vw,3rem)', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-1px', color: 'var(--text)', maxWidth: '780px', margin: '0 auto 18px' }}>
            The QA practice platform for{' '}
            <span style={{ color: 'var(--blue)' }}>real-world testing</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text2)', maxWidth: '560px', margin: '0 auto 36px', lineHeight: 1.75 }}>
            Six fully functional demo applications across major industry domains. Practice manual testing, build automation scripts, and grow your QA career — completely free.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <button style={{ background: 'var(--blue)', color: '#fff', border: '1.5px solid var(--blue)', borderRadius: '9px', padding: '12px 28px', fontFamily: "'Inter', sans-serif", fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer' }}>Start practising free</button>
            <button style={{ background: 'transparent', color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '9px', padding: '12px 28px', fontFamily: "'Inter', sans-serif", fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer' }}>Browse test cases →</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text3)' }}>
            <span style={{ color: '#f59e0b' }}>★★★★★</span>
            <span>Trusted by 2,000+ QA learners · No credit card required · Free forever</span>
          </div>
        </section>

        {/* Stats */}
        <div style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderLeft: '1px solid var(--border)' }}>
            {[['6+','Domain apps'],['50+','Test scenarios'],['100%','Free forever'],['2x','Manual + Automation']].map(([n, l]) => (
              <div key={l} style={{ padding: '28px 24px', borderRight: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-1px', lineHeight: 1, marginBottom: '6px' }}>{n}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text3)', fontWeight: 500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Main */}
        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '56px 32px 80px' }}>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>Demo environments</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text2)', marginTop: '4px' }}>Click any domain to open the live application and start testing</div>
            </div>
          </div>

          {/* Domain Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: '20px', marginBottom: '56px' }}>
            {domains.map((d, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--white)',
                  border: `1.5px solid ${hovered === i ? 'var(--blue)' : 'var(--border)'}`,
                  borderRadius: '12px', padding: '24px', cursor: 'pointer',
                  transform: hovered === i ? 'translateY(-2px)' : 'none',
                  transition: 'all 0.2s',
                  boxShadow: hovered === i ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
                }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ width: '46px', height: '46px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', border: '1.5px solid var(--border)', background: 'var(--bg)' }}>{d.icon}</div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '3px 9px', borderRadius: '20px', background: 'var(--blue-lt)', color: 'var(--blue)', border: '1px solid var(--blue-mid)' }}>{d.tag}</span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '3px 9px', borderRadius: '20px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0' }}>Free</span>
                  </div>
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>{d.title}</div>
                <div style={{ fontSize: '0.855rem', color: 'var(--text2)', lineHeight: 1.65, marginBottom: '20px' }}>{d.desc}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)', flexWrap: 'wrap', marginBottom: '16px' }}>
                  {d.meta.map(m => (
                    <div key={m} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: 'var(--text3)', fontWeight: 500 }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)' }} />{m}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono', monospace" }}>{d.pages}</span>
                  <button
                    onClick={() => router.push(d.path)}
                    style={{ background: 'var(--blue-lt)', color: 'var(--blue)', border: '1.5px solid var(--blue-mid)', borderRadius: '7px', padding: '7px 16px', fontSize: '0.82rem', fontWeight: 600, fontFamily: "'Inter', sans-serif", cursor: 'pointer' }}
                  >Open app →</button>
                </div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)', marginBottom: '24px' }}>Everything included, nothing to pay</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '16px', marginBottom: '56px' }}>
            {[
              ['🐛', 'Intentional defects', 'Every app has real bugs planted across UI validation, business logic and API layers — just like real production projects.'],
              ['📋', 'Expert test cases', 'Pre-written test cases for every domain. Attempt them yourself first, then reveal the expert version to compare.'],
              ['🤖', 'Automation-ready', 'All elements carry consistent id, name and data-testid attributes for Selenium, Playwright and Cypress.'],
              ['📊', 'Progress & certificate', 'Track completed modules, log the bugs you find, and generate a completion certificate for your resume.'],
            ].map(([icon, title, desc]) => (
              <div key={title} style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '22px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '9px', background: 'var(--white)', border: '1.5px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', marginBottom: '14px' }}>{icon}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>{title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)', lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>

          {/* Trust bar */}
          <div style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>Free forever — no credit card required</div>
              <div style={{ fontSize: '0.855rem', color: 'var(--text2)' }}>All 6 domain apps, test cases and automation guides are completely free.</div>
            </div>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              {['No sign-up to explore', 'Works with Selenium & Playwright', 'Sample test cases included', 'Resume-worthy certificate'].map(t => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.82rem', color: 'var(--text2)', fontWeight: 500 }}>
                  <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'var(--green-lt)', border: '1.5px solid #86efac', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: 'var(--green)', fontWeight: 700 }}>✓</div>
                  {t}
                </div>
              ))}
            </div>
            <button style={{ background: 'var(--blue)', color: '#fff', border: '1.5px solid var(--blue)', borderRadius: '9px', padding: '12px 28px', fontFamily: "'Inter', sans-serif", fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer' }}>Get started free</button>
          </div>
        </main>

        {/* Footer */}
        <footer style={{ background: 'var(--text)', color: '#94a3b8', padding: '40px 32px 32px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '40px', flexWrap: 'wrap', paddingBottom: '32px', borderBottom: '1px solid #1e293b', marginBottom: '24px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontWeight: 700, fontSize: '1.05rem', color: '#fff', marginBottom: '10px' }}>
                  <div style={{ width: '34px', height: '34px', background: 'var(--blue)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem' }}>QA</div>
                  QALab
                </div>
                <p style={{ fontSize: '0.82rem', color: '#64748b', maxWidth: '240px', lineHeight: 1.65 }}>Free QA training platform with real-world demo applications for manual and automation testing practice.</p>
              </div>
              {[
                ['Domains', ['Banking', 'Insurance', 'Telecom', 'Healthcare', 'E-Commerce', 'Payment Gateway']],
                ['Resources', ['Test case library', 'Automation guides', 'Bug report templates', 'Documentation']],
                ['Company', ['About', 'GitHub', 'Contact', 'Privacy policy']],
              ].map(([heading, items]) => (
                <div key={heading}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '14px' }}>{heading}</div>
                  {items.map(item => <div key={item} style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '9px', cursor: 'pointer' }}>{item}</div>)}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontSize: '0.78rem', color: '#475569' }}>
              <span>© 2026 QALab. All rights reserved.</span>
              <span>Built for QA learners — 100% free — Hosted on Vercel</span>
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}