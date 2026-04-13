import { useState } from 'react';
import Head from 'next/head';
import InsuranceLayout from '../../components/InsuranceLayout';
import { FormCard, FormGroup, FormRow, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

const policyTypes = [
  { value: 'life',   label: 'Life Insurance',   baseRate: 0.03,  description: 'Coverage for life with nominee benefits' },
  { value: 'health', label: 'Health Insurance',  baseRate: 0.025, description: 'Medical expenses and hospitalisation coverage' },
  { value: 'motor',  label: 'Motor Insurance',   baseRate: 0.02,  description: 'Vehicle damage and third party coverage' },
  { value: 'home',   label: 'Home Insurance',    baseRate: 0.015, description: 'Property damage and natural disaster coverage' },
  { value: 'travel', label: 'Travel Insurance',  baseRate: 0.01,  description: 'Trip cancellation and emergency coverage' },
];

export default function GenerateQuote() {
  const [f, setF] = useState({ name: '', age: '', policyType: '', coverageAmount: '', tenure: '' });
  const [alert, setAlert] = useState(null);
  const [quote, setQuote] = useState(null);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  function calculate() {
    const errors = [];
    if (!f.name.trim())        errors.push('Full name is required.');
    if (!f.age)                errors.push('Age is required.');
    if (!f.policyType)         errors.push('Policy type is required.');
    if (!f.coverageAmount)     errors.push('Coverage amount is required.');
    if (!f.tenure)             errors.push('Tenure is required.');

    if (errors.length > 0) {
      setAlert({ type: 'error', msg: '⚠ ' + errors[0] });
      return;
    }

    const age = parseInt(f.age);
    const coverage = parseFloat(f.coverageAmount);
    const tenure = parseInt(f.tenure);

    // Validation
    if (age < 0 || age > 200) {
      // BUG: age 0 and age 200 should be invalid but passes
      setAlert({ type: 'error', msg: '⚠ Age must be between 1 and 100.' });
      return;
    }

    if (coverage <= 0) {
      setAlert({ type: 'error', msg: '⚠ Coverage amount must be positive.' });
      return;
    }

    if (tenure < 1 || tenure > 30) {
      setAlert({ type: 'error', msg: '⚠ Tenure must be between 1 and 30 years.' });
      return;
    }

    const policy = policyTypes.find(p => p.value === f.policyType);

    // Premium calculation
    let baseRate = policy.baseRate;

    // Age loading
    if (age > 60) baseRate += 0.01;
    else if (age > 45) baseRate += 0.005;

    const annualPremium = Math.round(coverage * baseRate);
    const monthlyPremium = Math.round(annualPremium / 12);
    const totalPremium = annualPremium * tenure;
    const gst = Math.round(annualPremium * 0.18);
    const totalWithGst = annualPremium + gst;

    setQuote({
      quoteId: 'QT' + Math.floor(10000 + Math.random() * 90000),
      name: f.name,
      age,
      policyType: policy.label,
      coverage,
      tenure,
      annualPremium,
      monthlyPremium,
      gst,
      totalWithGst,
      totalPremium,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN'),
    });
    setAlert(null);
  }

  function reset() {
    setF({ name: '', age: '', policyType: '', coverageAmount: '', tenure: '' });
    setQuote(null);
    setAlert(null);
  }

  return (
    <>
      <Head><title>LearnWithDD — Generate Quote</title></Head>
      <InsuranceLayout currentPage="Generate Quote" title="Generate Insurance Quote" subtitle="Calculate premium based on customer details and coverage">

        <Alert type="info">ℹ Fill in customer details to generate an accurate insurance quote.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

          {/* Form */}
          <FormCard maxWidth="100%">
            <FormGroup>
              <Label required>Full Name</Label>
              <Input id="full-name" name="full_name" testId="input-full-name" placeholder="Customer full name" value={f.name} onChange={set('name')} />
            </FormGroup>
            <FormRow>
              <FormGroup>
                <Label required bug>Age</Label>
                <Input id="age" name="age" type="number" testId="input-age" placeholder="e.g. 35" value={f.age} onChange={set('age')} />
                <Hint>Bug: age 0 and age 200 are accepted — no boundary validation.</Hint>
              </FormGroup>
              <FormGroup>
                <Label required>Policy Type</Label>
                <Select id="policy-type" name="policy_type" testId="select-policy-type" value={f.policyType} onChange={set('policyType')}>
                  <option value="">Select type</option>
                  {policyTypes.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </Select>
              </FormGroup>
            </FormRow>
            <FormGroup>
              <Label required>Coverage Amount (₹)</Label>
              <Input id="coverage" name="coverage_amount" type="number" testId="input-coverage" placeholder="e.g. 500000" value={f.coverageAmount} onChange={set('coverageAmount')} />
            </FormGroup>
            <FormGroup>
              <Label required>Tenure (years)</Label>
              <Select id="tenure" name="tenure" testId="select-tenure" value={f.tenure} onChange={set('tenure')}>
                <option value="">Select tenure</option>
                {[1, 2, 3, 5, 10, 15, 20, 25, 30].map(y => <option key={y} value={y}>{y} year{y > 1 ? 's' : ''}</option>)}
              </Select>
            </FormGroup>
            <BtnPrimary onClick={calculate} testId="btn-calculate">Calculate Premium</BtnPrimary>
            <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
          </FormCard>

          {/* Quote Result */}
          {quote ? (
            <div style={{ background: 'var(--white)', border: '1.5px solid #99f6e4', borderRadius: '12px', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Quote Generated</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)' }}>#{quote.quoteId}</div>
                </div>
                <div style={{ background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: '8px', padding: '8px 12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', color: '#0f766e', fontWeight: 600 }}>Valid until</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>{quote.validUntil}</div>
                </div>
              </div>

              <div style={{ background: 'var(--bg)', borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text3)', marginBottom: '4px' }}>Annual Premium</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#0f766e', letterSpacing: '-1px' }}>
                  ₹{quote.annualPremium.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginTop: '2px' }}>
                  or ₹{quote.monthlyPremium.toLocaleString('en-IN')}/month
                </div>
              </div>

              {[
                ['Policy Type',      quote.policyType],
                ['Coverage Amount',  `₹${quote.coverage.toLocaleString('en-IN')}`],
                ['Tenure',           `${quote.tenure} year${quote.tenure > 1 ? 's' : ''}`],
                ['Base Premium',     `₹${quote.annualPremium.toLocaleString('en-IN')}/yr`],
                ['GST (18%)',        `₹${quote.gst.toLocaleString('en-IN')}`],
                ['Total with GST',   `₹${quote.totalWithGst.toLocaleString('en-IN')}/yr`],
                ['Total (all years)',`₹${quote.totalPremium.toLocaleString('en-IN')}`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.855rem' }}>
                  <span style={{ color: 'var(--text2)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text)' }}>{v}</span>
                </div>
              ))}

              <button
                data-testid="btn-proceed"
                onClick={() => window.location.href = '/insurance/new-policy'}
                style={{ width: '100%', marginTop: '16px', padding: '10px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: '#0f766e', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >Proceed to New Policy →</button>
            </div>
          ) : (
            <div style={{ background: 'var(--white)', border: '1.5px dashed var(--border2)', borderRadius: '12px', padding: '48px 24px', textAlign: 'center', color: 'var(--text3)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>💰</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '6px' }}>Quote will appear here</div>
              <div style={{ fontSize: '0.82rem' }}>Fill in the form and click Calculate Premium</div>
            </div>
          )}
        </div>

      </InsuranceLayout>
    </>
  );
}