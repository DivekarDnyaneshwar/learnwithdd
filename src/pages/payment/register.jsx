// ============================================================
// Payment Gateway Merchant Registration
// Full business onboarding with KYC details
// PAN, GST, bank account, IFSC validation
// BUG: email duplicate check case-sensitive — intentional
// ============================================================

import { useState } from 'react';
import { useRouter } from 'next/router';
import Head          from 'next/head';
import Link          from 'next/link';
import { pgApi }     from '../../lib/pgApiClient';

const TEAL = '#0f766e';

const BUSINESS_TYPES = [
  { value: 'ecommerce',   label: 'E-Commerce'       },
  { value: 'retail',      label: 'Retail'            },
  { value: 'food',        label: 'Food & Restaurant' },
  { value: 'travel',      label: 'Travel & Tourism'  },
  { value: 'education',   label: 'Education'         },
  { value: 'healthcare',  label: 'Healthcare'        },
  { value: 'financial',   label: 'Financial Services'},
  { value: 'gaming',      label: 'Gaming'            },
  { value: 'saas',        label: 'SaaS / Software'   },
  { value: 'other',       label: 'Other'             },
];

const STEPS = [
  { id: 1, label: 'Personal Info',  icon: '👤' },
  { id: 2, label: 'Business Info',  icon: '🏢' },
  { id: 3, label: 'KYC Details',    icon: '📋' },
  { id: 4, label: 'Bank Details',   icon: '🏦' },
];

export default function PaymentRegister() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    // Step 1 — Personal
    fullName:        '',
    email:           '',
    password:        '',
    confirmPassword: '',
    mobile:          '',
    // Step 2 — Business
    businessName:    '',
    businessType:    '',
    businessEmail:   '',
    website:         '',
    // Step 3 — KYC
    panNumber:       '',
    gstNumber:       '',
    // Step 4 — Bank
    bankAccount:     '',
    confirmAccount:  '',
    ifscCode:        '',
    bankName:        '',
  });

  const [errors,      setErrors]      = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success,     setSuccess]     = useState('');
  const [loading,     setLoading]     = useState(false);

  const [showPwdRules, setShowPwdRules] = useState(false);

  // ── Live password checks ───────────────────────────────
  const pwdChecks = {
    length:    form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    number:    /[0-9]/.test(form.password),
    special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password),
  };
  const pwdStrength   = Object.values(pwdChecks).filter(Boolean).length;
  const strengthColors = ['var(--border2)', 'var(--red)', '#f59e0b', '#3b82f6', 'var(--green)'];
  const strengthLabels = ['', 'Very weak', 'Weak', 'Good', 'Strong'];

  const set = k => e => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
    if (k === 'password') setShowPwdRules(true);
  };

  // ── Validate per step ──────────────────────────────────
  function validateStep(s) {
    const e = {};
    if (s === 1) {
      if (!form.fullName.trim())
        e.fullName = 'Full name is required.';
      else if (!/^[a-zA-Z\s.]{3,100}$/.test(form.fullName.trim()))
        e.fullName = 'Name must be 3-100 characters. Letters and spaces only.';

      if (!form.email.trim())
        e.email = 'Email is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
        e.email = 'Please enter a valid email address.';

      if (!form.mobile.trim())
        e.mobile = 'Mobile number is required.';
      else if (!/^[6-9]\d{9}$/.test(form.mobile.trim()))
        e.mobile = 'Mobile must be 10 digits starting with 6-9.';

      if (!form.password)
        e.password = 'Password is required.';
      else if (!pwdChecks.length)
        e.password = 'Password must be at least 8 characters.';
      else if (!pwdChecks.uppercase)
        e.password = 'Password must have at least one uppercase letter.';
      else if (!pwdChecks.number)
        e.password = 'Password must have at least one number.';
      else if (!pwdChecks.special)
        e.password = 'Password must have at least one special character.';

      if (!form.confirmPassword)
        e.confirmPassword = 'Please confirm your password.';
      else if (form.password !== form.confirmPassword)
        e.confirmPassword = 'Passwords do not match.';
    }

    if (s === 2) {
      if (!form.businessName.trim())
        e.businessName = 'Business name is required.';
      else if (form.businessName.trim().length < 3)
        e.businessName = 'Business name must be at least 3 characters.';

      if (!form.businessType)
        e.businessType = 'Please select a business type.';

      if (form.businessEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.businessEmail.trim()))
        e.businessEmail = 'Please enter a valid business email.';
    }

    if (s === 3) {
      if (!form.panNumber.trim())
        e.panNumber = 'PAN number is required.';
      else if (!/^[A-Z]{5}\d{4}[A-Z]{1}$/.test(form.panNumber.trim().toUpperCase()))
        e.panNumber = 'PAN must be in format: ABCDE1234F';

      if (form.gstNumber && !/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/.test(
        form.gstNumber.trim().toUpperCase()
      )) {
        e.gstNumber = 'Invalid GST format. Example: 27AABCU9603R1ZX';
      }
    }

    if (s === 4) {
      if (!form.bankAccount.trim())
        e.bankAccount = 'Bank account number is required.';
      else if (!/^\d{9,18}$/.test(form.bankAccount.trim()))
        e.bankAccount = 'Account number must be 9-18 digits.';

      if (!form.confirmAccount.trim())
        e.confirmAccount = 'Please confirm your account number.';
      else if (form.bankAccount.trim() !== form.confirmAccount.trim())
        e.confirmAccount = 'Account numbers do not match.';

      if (!form.ifscCode.trim())
        e.ifscCode = 'IFSC code is required.';
      else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.trim().toUpperCase()))
        e.ifscCode = 'IFSC must be in format: ABCD0123456';

      if (!form.bankName.trim())
        e.bankName = 'Bank name is required.';
    }

    return e;
  }

  function nextStep() {
    const e = validateStep(step);
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setStep(s => s + 1);
  }

  function prevStep() {
    setErrors({});
    setStep(s => s - 1);
  }

  async function submit() {
    const e = validateStep(4);
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setSubmitError('');

    const { ok, data } = await pgApi.register({
      fullName:        form.fullName.trim(),
      email:           form.email.trim(),
      password:        form.password,
      confirmPassword: form.confirmPassword,
      mobile:          form.mobile.trim(),
      businessName:    form.businessName.trim(),
      businessType:    form.businessType,
      businessEmail:   form.businessEmail.trim() || form.email.trim(),
      panNumber:       form.panNumber.trim().toUpperCase(),
      gstNumber:       form.gstNumber.trim().toUpperCase() || null,
      bankAccount:     form.bankAccount.trim(),
      ifscCode:        form.ifscCode.trim().toUpperCase(),
    });

    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
        // Go back to step with error
        const step1Fields = ['fullName', 'email', 'password', 'confirmPassword', 'mobile'];
        const step2Fields = ['businessName', 'businessType', 'businessEmail'];
        const step3Fields = ['panNumber', 'gstNumber'];
        const step4Fields = ['bankAccount', 'ifscCode'];
        const errFields   = Object.keys(apiErrors);
        if (errFields.some(f => step1Fields.includes(f))) setStep(1);
        else if (errFields.some(f => step2Fields.includes(f))) setStep(2);
        else if (errFields.some(f => step3Fields.includes(f))) setStep(3);
        else setStep(4);
      } else {
        setSubmitError(data.message || 'Registration failed.');
      }
      return;
    }

    setSuccess('Merchant account created! Redirecting to login...');
    setTimeout(() => router.push('/payment/login'), 2500);
  }

  const inp = field => ({
    width:        '100%',
    padding:      '10px 12px',
    fontFamily:   "'Inter', sans-serif",
    fontSize:     '0.875rem',
    color:        'var(--text)',
    border:       `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px',
    background:   'var(--white)',
    outline:      'none',
    transition:   'border-color 0.15s',
  });

  const FE = ({ field }) => errors[field] ? (
    <div style={{ fontSize: '0.75rem', color: 'var(--red)', marginTop: '4px' }}>
      ⚠ {errors[field]}
    </div>
  ) : null;

  const Label = ({ children, required }) => (
    <label style={{
      display:      'block',
      fontSize:     '0.82rem',
      fontWeight:   600,
      color:        'var(--text)',
      marginBottom: '5px',
    }}>
      {children}{required && <span style={{ color: 'var(--red)' }}> *</span>}
    </label>
  );

  return (
    <>
      <Head><title>LearnWithDD — Merchant Registration</title></Head>
      <div style={{
        fontFamily:    "'Inter', sans-serif",
        background:    'var(--bg)',
        minHeight:     '100vh',
        display:       'flex',
        flexDirection: 'column',
      }}>

        {/* Navbar */}
        <nav style={{
          background:     'var(--white)',
          borderBottom:   '1px solid var(--border)',
          height:         '56px',
          display:        'flex',
          alignItems:     'center',
          padding:        '0 24px',
          justifyContent: 'space-between',
        }}>
          <Link href="/" style={{
            display:        'flex',
            alignItems:     'center',
            gap:            '8px',
            fontWeight:     700,
            fontSize:       '0.95rem',
            color:          'var(--text)',
            textDecoration: 'none',
          }}>
            <div style={{
              width:          '28px',
              height:         '28px',
              background:     TEAL,
              borderRadius:   '7px',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              color:          '#fff',
              fontSize:       '0.65rem',
              fontWeight:     500,
            }}>QA</div>
            LearnWithDD
          </Link>
          <Link href="/payment/login" style={{
            fontSize:       '0.82rem',
            color:          'var(--text2)',
            textDecoration: 'none',
          }}>
            ← Back to login
          </Link>
        </nav>

        {/* Content */}
        <div style={{
          flex:           1,
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          padding:        '40px 24px',
        }}>
          <div style={{ width: '100%', maxWidth: '560px' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                width:          '56px',
                height:         '56px',
                background:     '#f0fdfa',
                border:         '1.5px solid #ccfbf1',
                borderRadius:   '14px',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                fontSize:       '1.6rem',
                margin:         '0 auto 14px',
              }}>
                🏪
              </div>
              <h1 style={{
                fontSize:      '1.3rem',
                fontWeight:    700,
                color:         'var(--text)',
                marginBottom:  '6px',
              }}>
                Register Your Business
              </h1>
              <p style={{ fontSize: '0.855rem', color: 'var(--text2)' }}>
                Complete merchant onboarding in 4 simple steps
              </p>
            </div>

            {/* Step indicator */}
            <div style={{
              display:      'flex',
              alignItems:   'center',
              marginBottom: '24px',
              padding:      '16px',
              background:   'var(--white)',
              border:       '1px solid var(--border)',
              borderRadius: '12px',
            }}>
              {STEPS.map((s, i) => (
                <div
                  key={s.id}
                  style={{
                    display:    'flex',
                    alignItems: 'center',
                    flex:       1,
                  }}
                >
                  <div style={{
                    display:        'flex',
                    flexDirection:  'column',
                    alignItems:     'center',
                    flex:           1,
                  }}>
                    <div style={{
                      width:          '34px',
                      height:         '34px',
                      borderRadius:   '50%',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       step > s.id ? '0.85rem' : '0.9rem',
                      fontWeight:     700,
                      background:     step > s.id
                        ? 'var(--green)'
                        : step === s.id
                          ? TEAL
                          : 'var(--bg)',
                      color:          step >= s.id ? '#fff' : 'var(--text3)',
                      border:         step === s.id
                        ? `2px solid ${TEAL}`
                        : '2px solid transparent',
                      transition:     'all 0.2s',
                    }}>
                      {step > s.id ? '✓' : s.icon}
                    </div>
                    <div style={{
                      fontSize:   '0.65rem',
                      color:      step === s.id ? TEAL : 'var(--text3)',
                      fontWeight: step === s.id ? 600 : 400,
                      marginTop:  '4px',
                      textAlign:  'center',
                    }}>
                      {s.label}
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div style={{
                      flex:         '0 0 16px',
                      height:       '2px',
                      background:   step > s.id ? 'var(--green)' : 'var(--border)',
                      marginBottom: '18px',
                      transition:   'background 0.3s',
                    }} />
                  )}
                </div>
              ))}
            </div>

            {/* Success */}
            {success && (
              <div style={{
                padding:      '12px 16px',
                borderRadius: '8px',
                background:   'var(--green-lt)',
                color:        'var(--green)',
                border:       '1px solid #bbf7d0',
                fontSize:     '0.875rem',
                fontWeight:   500,
                marginBottom: '16px',
              }}>
                ✓ {success}
              </div>
            )}

            {/* Submit error */}
            {submitError && (
              <div style={{
                padding:      '10px 14px',
                borderRadius: '8px',
                background:   'var(--red-lt)',
                color:        'var(--red)',
                border:       '1px solid #fecaca',
                fontSize:     '0.855rem',
                fontWeight:   500,
                marginBottom: '16px',
              }}>
                ⚠ {submitError}
              </div>
            )}

            {/* Form card */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '14px',
              padding:      '32px',
            }}>

              {/* ── STEP 1: Personal ─────────────────────── */}
              {step === 1 && (
                <div>
                  <div style={{
                    fontSize:     '0.95rem',
                    fontWeight:   700,
                    color:        'var(--text)',
                    marginBottom: '20px',
                    paddingBottom:'12px',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    👤 Personal Information
                  </div>

                  {/* Bug note */}
                  <div style={{
                    padding:      '8px 12px',
                    background:   '#fef9c3',
                    border:       '1px solid #fde047',
                    borderRadius: '7px',
                    fontSize:     '0.75rem',
                    color:        '#854d0e',
                    marginBottom: '18px',
                  }}>
                    <span style={{ fontWeight: 700 }}>⚠ Bug:</span>
                    {' '}Email duplicate check is case-sensitive.
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Full Name</Label>
                    <input
                      data-testid="input-fullname"
                      type="text"
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={set('fullName')}
                      style={inp('fullName')}
                    />
                    <FE field="fullName" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Email Address</Label>
                    <input
                      data-testid="input-email"
                      type="email"
                      placeholder="your@email.com"
                      value={form.email}
                      onChange={set('email')}
                      style={inp('email')}
                    />
                    <FE field="email" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Mobile Number</Label>
                    <input
                      data-testid="input-mobile"
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={form.mobile}
                      onChange={set('mobile')}
                      style={inp('mobile')}
                    />
                    <FE field="mobile" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Password</Label>
                    <input
                      data-testid="input-password"
                      type="password"
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={set('password')}
                      style={inp('password')}
                      autoComplete="new-password"
                    />
                    <FE field="password" />

                    {/* Password strength */}
                    {form.password && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{
                          display:      'flex',
                          gap:          '4px',
                          marginBottom: '4px',
                        }}>
                          {[1, 2, 3, 4].map(n => (
                            <div key={n} style={{
                              flex:         1,
                              height:       '4px',
                              borderRadius: '4px',
                              background:   n <= pwdStrength
                                ? strengthColors[pwdStrength]
                                : 'var(--border)',
                              transition:   'background 0.2s',
                            }} />
                          ))}
                        </div>
                        {pwdStrength > 0 && (
                          <div style={{
                            fontSize:   '0.72rem',
                            fontWeight: 600,
                            color:      strengthColors[pwdStrength],
                          }}>
                            {strengthLabels[pwdStrength]}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Password rules */}
                    {showPwdRules && (
                      <div style={{
                        marginTop:    '8px',
                        padding:      '10px 12px',
                        background:   'var(--bg)',
                        borderRadius: '7px',
                        border:       '1px solid var(--border)',
                      }}>
                        {[
                          [pwdChecks.length,    'At least 8 characters'],
                          [pwdChecks.uppercase, '1 uppercase letter (A-Z)'],
                          [pwdChecks.number,    '1 number (0-9)'],
                          [pwdChecks.special,   '1 special character (!@#$...)'],
                        ].map(([ok, label]) => (
                          <div key={label} style={{
                            fontSize:    '0.75rem',
                            color:       ok ? 'var(--green)' : 'var(--text3)',
                            marginBottom:'3px',
                            display:     'flex',
                            alignItems:  'center',
                            gap:         '6px',
                          }}>
                            <span>{ok ? '✓' : '○'}</span>{label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <Label required>Confirm Password</Label>
                    <input
                      data-testid="input-confirm-password"
                      type="password"
                      placeholder="Re-enter your password"
                      value={form.confirmPassword}
                      onChange={set('confirmPassword')}
                      style={inp('confirmPassword')}
                      autoComplete="new-password"
                    />
                    <FE field="confirmPassword" />
                    {form.confirmPassword &&
                     form.password === form.confirmPassword && (
                      <div style={{
                        fontSize:  '0.75rem',
                        color:     'var(--green)',
                        marginTop: '4px',
                      }}>
                        ✓ Passwords match
                      </div>
                    )}
                  </div>

                  <button
                    data-testid="btn-next"
                    onClick={nextStep}
                    style={{
                      width:        '100%',
                      padding:      '11px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.9rem',
                      fontWeight:   600,
                      background:   TEAL,
                      color:        '#fff',
                      border:       'none',
                      borderRadius: '8px',
                      cursor:       'pointer',
                    }}
                  >
                    Continue to Business Info →
                  </button>
                </div>
              )}

              {/* ── STEP 2: Business ─────────────────────── */}
              {step === 2 && (
                <div>
                  <div style={{
                    fontSize:     '0.95rem',
                    fontWeight:   700,
                    color:        'var(--text)',
                    marginBottom: '20px',
                    paddingBottom:'12px',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    🏢 Business Information
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Business Name</Label>
                    <input
                      data-testid="input-business-name"
                      type="text"
                      placeholder="Your registered business name"
                      value={form.businessName}
                      onChange={set('businessName')}
                      style={inp('businessName')}
                    />
                    <FE field="businessName" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Business Type</Label>
                    <select
                      data-testid="select-business-type"
                      value={form.businessType}
                      onChange={set('businessType')}
                      style={{ ...inp('businessType'), cursor: 'pointer' }}
                    >
                      <option value="">Select business type</option>
                      {BUSINESS_TYPES.map(bt => (
                        <option key={bt.value} value={bt.value}>
                          {bt.label}
                        </option>
                      ))}
                    </select>
                    <FE field="businessType" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label>Business Email</Label>
                    <input
                      data-testid="input-business-email"
                      type="email"
                      placeholder="business@yourdomain.com (optional)"
                      value={form.businessEmail}
                      onChange={set('businessEmail')}
                      style={inp('businessEmail')}
                    />
                    <FE field="businessEmail" />
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <Label>Website URL</Label>
                    <input
                      data-testid="input-website"
                      type="text"
                      placeholder="https://yourwebsite.com (optional)"
                      value={form.website}
                      onChange={set('website')}
                      style={inp('website')}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={prevStep}
                      style={{
                        flex:         1,
                        padding:      '11px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.875rem',
                        fontWeight:   600,
                        background:   'var(--bg)',
                        color:        'var(--text2)',
                        border:       '1.5px solid var(--border2)',
                        borderRadius: '8px',
                        cursor:       'pointer',
                      }}
                    >
                      ← Back
                    </button>
                    <button
                      data-testid="btn-next"
                      onClick={nextStep}
                      style={{
                        flex:         1,
                        padding:      '11px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.875rem',
                        fontWeight:   600,
                        background:   TEAL,
                        color:        '#fff',
                        border:       'none',
                        borderRadius: '8px',
                        cursor:       'pointer',
                      }}
                    >
                      Continue to KYC →
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 3: KYC ──────────────────────────── */}
              {step === 3 && (
                <div>
                  <div style={{
                    fontSize:     '0.95rem',
                    fontWeight:   700,
                    color:        'var(--text)',
                    marginBottom: '20px',
                    paddingBottom:'12px',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    📋 KYC / Compliance Details
                  </div>

                  <div style={{
                    padding:      '10px 14px',
                    background:   '#eef2ff',
                    border:       '1px solid #e0e7ff',
                    borderRadius: '8px',
                    fontSize:     '0.78rem',
                    color:        '#3730a3',
                    marginBottom: '18px',
                    lineHeight:   1.6,
                  }}>
                    ℹ Your KYC documents are required by RBI regulations.
                    PAN is mandatory. GST is optional for businesses
                    with turnover under ₹20 Lakhs.
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>PAN Number</Label>
                    <input
                      data-testid="input-pan"
                      type="text"
                      placeholder="e.g. ABCDE1234F"
                      maxLength={10}
                      value={form.panNumber}
                      onChange={e => {
                        setForm({
                          ...form,
                          panNumber: e.target.value.toUpperCase(),
                        });
                        if (errors.panNumber) {
                          setErrors({ ...errors, panNumber: '' });
                        }
                      }}
                      style={{
                        ...inp('panNumber'),
                        fontFamily:    "'JetBrains Mono', monospace",
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                      }}
                    />
                    <FE field="panNumber" />
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      marginTop: '3px',
                    }}>
                      Format: 5 letters + 4 digits + 1 letter
                      (e.g. ABCDE1234F)
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <Label>GST Number (Optional)</Label>
                    <input
                      data-testid="input-gst"
                      type="text"
                      placeholder="e.g. 27AABCU9603R1ZX"
                      maxLength={15}
                      value={form.gstNumber}
                      onChange={e => {
                        setForm({
                          ...form,
                          gstNumber: e.target.value.toUpperCase(),
                        });
                        if (errors.gstNumber) {
                          setErrors({ ...errors, gstNumber: '' });
                        }
                      }}
                      style={{
                        ...inp('gstNumber'),
                        fontFamily:    "'JetBrains Mono', monospace",
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                      }}
                    />
                    <FE field="gstNumber" />
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      marginTop: '3px',
                    }}>
                      15-character GST format:
                      2 digits + PAN + 1 + Z + 1
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={prevStep}
                      style={{
                        flex:         1,
                        padding:      '11px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.875rem',
                        fontWeight:   600,
                        background:   'var(--bg)',
                        color:        'var(--text2)',
                        border:       '1.5px solid var(--border2)',
                        borderRadius: '8px',
                        cursor:       'pointer',
                      }}
                    >
                      ← Back
                    </button>
                    <button
                      data-testid="btn-next"
                      onClick={nextStep}
                      style={{
                        flex:         1,
                        padding:      '11px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.875rem',
                        fontWeight:   600,
                        background:   TEAL,
                        color:        '#fff',
                        border:       'none',
                        borderRadius: '8px',
                        cursor:       'pointer',
                      }}
                    >
                      Continue to Bank →
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 4: Bank ──────────────────────────── */}
              {step === 4 && (
                <div>
                  <div style={{
                    fontSize:     '0.95rem',
                    fontWeight:   700,
                    color:        'var(--text)',
                    marginBottom: '20px',
                    paddingBottom:'12px',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    🏦 Bank Account Details
                  </div>

                  <div style={{
                    padding:      '10px 14px',
                    background:   '#fef9c3',
                    border:       '1px solid #fde047',
                    borderRadius: '8px',
                    fontSize:     '0.78rem',
                    color:        '#854d0e',
                    marginBottom: '18px',
                    lineHeight:   1.6,
                  }}>
                    ⚠ Settlement amounts will be transferred to
                    this bank account. Ensure details are accurate.
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Bank Name</Label>
                    <input
                      data-testid="input-bank-name"
                      type="text"
                      placeholder="e.g. HDFC Bank, SBI, ICICI Bank"
                      value={form.bankName}
                      onChange={set('bankName')}
                      style={inp('bankName')}
                    />
                    <FE field="bankName" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Account Number</Label>
                    <input
                      data-testid="input-bank-account"
                      type="text"
                      placeholder="9-18 digit account number"
                      value={form.bankAccount}
                      onChange={set('bankAccount')}
                      style={{
                        ...inp('bankAccount'),
                        fontFamily:    "'JetBrains Mono', monospace",
                        letterSpacing: '2px',
                      }}
                    />
                    <FE field="bankAccount" />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <Label required>Confirm Account Number</Label>
                    <input
                      data-testid="input-confirm-account"
                      type="text"
                      placeholder="Re-enter account number"
                      value={form.confirmAccount}
                      onChange={set('confirmAccount')}
                      style={{
                        ...inp('confirmAccount'),
                        fontFamily:    "'JetBrains Mono', monospace",
                        letterSpacing: '2px',
                      }}
                    />
                    <FE field="confirmAccount" />
                    {form.confirmAccount &&
                     form.bankAccount === form.confirmAccount && (
                      <div style={{
                        fontSize:  '0.75rem',
                        color:     'var(--green)',
                        marginTop: '4px',
                      }}>
                        ✓ Account numbers match
                      </div>
                    )}
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <Label required>IFSC Code</Label>
                    <input
                      data-testid="input-ifsc"
                      type="text"
                      placeholder="e.g. HDFC0001234"
                      maxLength={11}
                      value={form.ifscCode}
                      onChange={e => {
                        setForm({
                          ...form,
                          ifscCode: e.target.value.toUpperCase(),
                        });
                        if (errors.ifscCode) {
                          setErrors({ ...errors, ifscCode: '' });
                        }
                      }}
                      style={{
                        ...inp('ifscCode'),
                        fontFamily:    "'JetBrains Mono', monospace",
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                      }}
                    />
                    <FE field="ifscCode" />
                    <div style={{
                      fontSize:  '0.72rem',
                      color:     'var(--text3)',
                      marginTop: '3px',
                    }}>
                      Format: 4 letters + 0 + 6 alphanumeric
                      (e.g. HDFC0001234)
                    </div>
                  </div>

                  {/* Terms */}
                  <div style={{
                    padding:      '12px 14px',
                    background:   'var(--bg)',
                    border:       '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize:     '0.78rem',
                    color:        'var(--text2)',
                    marginBottom: '20px',
                    lineHeight:   1.6,
                  }}>
                    By registering, you agree to our{' '}
                    <span style={{ color: TEAL, fontWeight: 600 }}>
                      Terms of Service
                    </span>
                    {' '}and{' '}
                    <span style={{ color: TEAL, fontWeight: 600 }}>
                      Privacy Policy
                    </span>
                    . Your account will be reviewed for KYC compliance.
                    API keys will be generated automatically.
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={prevStep}
                      style={{
                        flex:         1,
                        padding:      '11px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.875rem',
                        fontWeight:   600,
                        background:   'var(--bg)',
                        color:        'var(--text2)',
                        border:       '1.5px solid var(--border2)',
                        borderRadius: '8px',
                        cursor:       'pointer',
                      }}
                    >
                      ← Back
                    </button>
                    <button
                      data-testid="btn-submit"
                      onClick={submit}
                      disabled={loading}
                      style={{
                        flex:         1,
                        padding:      '11px',
                        fontFamily:   "'Inter', sans-serif",
                        fontSize:     '0.875rem',
                        fontWeight:   600,
                        background:   loading ? '#5eead4' : TEAL,
                        color:        '#fff',
                        border:       'none',
                        borderRadius: '8px',
                        cursor:       loading ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {loading
                        ? 'Creating Account...'
                        : 'Create Merchant Account'}
                    </button>
                  </div>
                </div>
              )}

              {/* Login link */}
              <div style={{
                textAlign:  'center',
                marginTop:  '16px',
                fontSize:   '0.82rem',
                color:      'var(--text2)',
              }}>
                Already have an account?{' '}
                <Link href="/payment/login" style={{
                  color:          TEAL,
                  fontWeight:     600,
                  textDecoration: 'none',
                }}>
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}