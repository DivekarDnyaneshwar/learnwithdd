// ============================================================
// Payment Gateway Forgot Password — 3-step OTP flow
// Step 1: Email → Step 2: OTP → Step 3: New password
// ============================================================

import { useState }  from 'react';
import { useRouter } from 'next/router';
import Head          from 'next/head';
import Link          from 'next/link';
import { pgApi }     from '../../lib/pgApiClient';

const TEAL = '#0f766e';

export default function PaymentForgotPassword() {
  const router = useRouter();

  const [step,        setStep]        = useState(1);
  const [email,       setEmail]       = useState('');
  const [otp,         setOtp]         = useState('');
  const [otpDisplay,  setOtpDisplay]  = useState('');
  const [resetToken,  setResetToken]  = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPwd,  setConfirmPwd]  = useState('');
  const [errors,      setErrors]      = useState({});
  const [loading,     setLoading]     = useState(false);
  const [successMsg,  setSuccessMsg]  = useState('');

  const pwdChecks = {
    length:    newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    number:    /[0-9]/.test(newPassword),
    special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword),
  };

  // ── Step 1 ─────────────────────────────────────────────
  async function sendOtp() {
    setErrors({});
    if (!email.trim()) {
      setErrors({ email: 'Please enter your registered email.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrors({ email: 'Please enter a valid email address.' });
      return;
    }
    setLoading(true);
    const { ok, data } = await pgApi.forgotPassword({ email: email.trim() });
    setLoading(false);
    if (!ok) {
      setErrors({ email: data.errors?.[0]?.message || data.message });
      return;
    }
    setOtpDisplay(data.data.otp);
    setStep(2);
  }

  // ── Step 2 ─────────────────────────────────────────────
  async function verifyOtp() {
    setErrors({});
    if (!otp.trim()) {
      setErrors({ otp: 'Please enter the 6-digit OTP.' });
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setErrors({ otp: 'OTP must be exactly 6 digits.' });
      return;
    }
    setLoading(true);
    const { ok, data } = await pgApi.verifyOtp({
      email: email.trim(),
      otp:   otp.trim(),
    });
    setLoading(false);
    if (!ok) {
      setErrors({ otp: data.errors?.[0]?.message || data.message });
      return;
    }
    setResetToken(data.data.resetToken);
    setStep(3);
  }

  // ── Step 3 ─────────────────────────────────────────────
  async function resetPassword() {
    setErrors({});
    const e = {};
    if (!newPassword) {
      e.newPassword = 'New password is required.';
    } else if (!pwdChecks.length) {
      e.newPassword = 'Password must be at least 8 characters.';
    } else if (!pwdChecks.uppercase) {
      e.newPassword = 'Password must have at least one uppercase letter.';
    } else if (!pwdChecks.number) {
      e.newPassword = 'Password must have at least one number.';
    } else if (!pwdChecks.special) {
      e.newPassword = 'Password must have at least one special character.';
    }
    if (!confirmPwd) {
      e.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPwd) {
      e.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await pgApi.resetPassword({
      email:           email.trim(),
      resetToken,
      newPassword,
      confirmPassword: confirmPwd,
    });
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setErrors({ newPassword: data.message });
      }
      return;
    }
    setSuccessMsg(data.message);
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
  });

  const FE = ({ field }) => errors[field] ? (
    <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>
      ⚠ {errors[field]}
    </div>
  ) : null;

  const stepMeta = [
    { icon: '📧', title: 'Forgot Password',  sub: 'Enter your registered email address.' },
    { icon: '🔢', title: 'Verify OTP',       sub: `Enter the 6-digit OTP sent to ${email || 'your email'}.` },
    { icon: '🔑', title: 'Reset Password',   sub: 'Set a new strong password for your account.' },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Forgot Password</title></Head>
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
          <div style={{ width: '100%', maxWidth: '440px' }}>

            {/* Step indicator */}
            <div style={{
              display:      'flex',
              alignItems:   'center',
              marginBottom: '28px',
              padding:      '16px',
              background:   'var(--white)',
              border:       '1px solid var(--border)',
              borderRadius: '12px',
            }}>
              {[1, 2, 3].map((s, i) => (
                <div key={s} style={{
                  display:    'flex',
                  alignItems: 'center',
                  flex:       1,
                }}>
                  <div style={{
                    display:        'flex',
                    flexDirection:  'column',
                    alignItems:     'center',
                    flex:           1,
                  }}>
                    <div style={{
                      width:          '32px',
                      height:         '32px',
                      borderRadius:   '50%',
                      display:        'flex',
                      alignItems:     'center',
                      justifyContent: 'center',
                      fontSize:       step > s ? '0.8rem' : '0.75rem',
                      fontWeight:     700,
                      background:     step > s
                        ? 'var(--green)'
                        : step === s
                          ? TEAL
                          : 'var(--bg)',
                      color:          step >= s ? '#fff' : 'var(--text3)',
                      border:         step === s
                        ? `2px solid ${TEAL}`
                        : '2px solid transparent',
                      transition:     'all 0.2s',
                    }}>
                      {step > s ? '✓' : s}
                    </div>
                    <div style={{
                      fontSize:   '0.68rem',
                      color:      step === s ? TEAL : 'var(--text3)',
                      fontWeight: step === s ? 600  : 400,
                      marginTop:  '4px',
                      textAlign:  'center',
                    }}>
                      {['Email', 'OTP', 'Password'][s - 1]}
                    </div>
                  </div>
                  {i < 2 && (
                    <div style={{
                      flex:         '0 0 24px',
                      height:       '2px',
                      background:   step > s ? 'var(--green)' : 'var(--border)',
                      marginBottom: '16px',
                      transition:   'background 0.3s',
                    }} />
                  )}
                </div>
              ))}
            </div>

            {/* Success */}
            {successMsg && (
              <div style={{
                padding:      '14px 16px',
                borderRadius: '10px',
                marginBottom: '16px',
                background:   'var(--green-lt)',
                color:        'var(--green)',
                border:       '1px solid #bbf7d0',
                fontSize:     '0.875rem',
                fontWeight:   500,
              }}>
                ✓ {successMsg}
                <div style={{ fontSize: '0.78rem', fontWeight: 400, marginTop: '4px' }}>
                  Redirecting to login...
                </div>
              </div>
            )}

            {/* Card */}
            <div style={{
              background:   'var(--white)',
              border:       '1.5px solid var(--border)',
              borderRadius: '14px',
              padding:      '32px',
            }}>

              {/* Step header */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {stepMeta[step - 1].icon}
                </div>
                <h1 style={{
                  fontSize:     '1.2rem',
                  fontWeight:   700,
                  color:        'var(--text)',
                  marginBottom: '6px',
                }}>
                  {stepMeta[step - 1].title}
                </h1>
                <p style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>
                  {stepMeta[step - 1].sub}
                </p>
              </div>

              {/* ── Step 1 ──────────────────────────────── */}
              {step === 1 && (
                <>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display:      'block',
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      marginBottom: '6px',
                    }}>
                      Email Address <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      data-testid="input-email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setErrors({}); }}
                      onKeyDown={e => e.key === 'Enter' && sendOtp()}
                      style={inp('email')}
                      autoComplete="email"
                    />
                    <FE field="email" />
                  </div>
                  <button
                    data-testid="btn-send-otp"
                    onClick={sendOtp}
                    disabled={loading}
                    style={{
                      width:        '100%',
                      padding:      '11px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.9rem',
                      fontWeight:   600,
                      background:   loading ? '#5eead4' : TEAL,
                      color:        '#fff',
                      border:       'none',
                      borderRadius: '8px',
                      cursor:       loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                </>
              )}

              {/* ── Step 2 ──────────────────────────────── */}
              {step === 2 && (
                <>
                  {/* OTP display */}
                  {otpDisplay && (
                    <div style={{
                      padding:      '14px 16px',
                      background:   '#f0fdfa',
                      border:       '1px solid #ccfbf1',
                      borderRadius: '8px',
                      marginBottom: '16px',
                      textAlign:    'center',
                    }}>
                      <div style={{
                        fontSize:      '0.72rem',
                        color:         TEAL,
                        fontWeight:    600,
                        marginBottom:  '6px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        Demo OTP — not shown in production
                      </div>
                      <div style={{
                        fontSize:      '2rem',
                        fontWeight:    700,
                        color:         TEAL,
                        letterSpacing: '8px',
                        fontFamily:    "'JetBrains Mono', monospace",
                      }}>
                        {otpDisplay}
                      </div>
                      <div style={{
                        fontSize:  '0.72rem',
                        color:     'var(--text3)',
                        marginTop: '6px',
                      }}>
                        Valid for 10 minutes
                      </div>
                    </div>
                  )}

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display:      'block',
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      marginBottom: '6px',
                    }}>
                      Enter OTP <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      data-testid="input-otp"
                      type="text"
                      placeholder="6-digit OTP"
                      maxLength={6}
                      value={otp}
                      onChange={e => {
                        setOtp(e.target.value.replace(/\D/g, ''));
                        setErrors({});
                      }}
                      onKeyDown={e => e.key === 'Enter' && verifyOtp()}
                      style={{
                        ...inp('otp'),
                        textAlign:     'center',
                        fontSize:      '1.4rem',
                        letterSpacing: '8px',
                        fontFamily:    "'JetBrains Mono', monospace",
                        fontWeight:    700,
                      }}
                    />
                    <FE field="otp" />
                    <div style={{
                      display:        'flex',
                      justifyContent: 'space-between',
                      marginTop:      '6px',
                      fontSize:       '0.75rem',
                      color:          'var(--text3)',
                    }}>
                      <span>OTP sent to {email}</span>
                      <span
                        onClick={() => {
                          setStep(1);
                          setOtp('');
                          setOtpDisplay('');
                          setErrors({});
                        }}
                        style={{
                          color:      TEAL,
                          cursor:     'pointer',
                          fontWeight: 500,
                        }}
                      >
                        Resend OTP
                      </span>
                    </div>
                  </div>
                  <button
                    data-testid="btn-verify-otp"
                    onClick={verifyOtp}
                    disabled={loading}
                    style={{
                      width:        '100%',
                      padding:      '11px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.9rem',
                      fontWeight:   600,
                      background:   loading ? '#5eead4' : TEAL,
                      color:        '#fff',
                      border:       'none',
                      borderRadius: '8px',
                      cursor:       loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </>
              )}

              {/* ── Step 3 ──────────────────────────────── */}
              {step === 3 && (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{
                      display:      'block',
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      marginBottom: '6px',
                    }}>
                      New Password <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      data-testid="input-new-password"
                      type="password"
                      placeholder="Create a strong password"
                      value={newPassword}
                      onChange={e => {
                        setNewPassword(e.target.value);
                        setErrors({});
                      }}
                      style={inp('newPassword')}
                      autoComplete="new-password"
                    />
                    <FE field="newPassword" />
                    {newPassword && (
                      <div style={{
                        marginTop:    '8px',
                        padding:      '8px 10px',
                        background:   'var(--bg)',
                        borderRadius: '6px',
                        border:       '1px solid var(--border)',
                      }}>
                        {[
                          [pwdChecks.length,    'Min 8 characters'],
                          [pwdChecks.uppercase, '1 uppercase letter'],
                          [pwdChecks.number,    '1 number'],
                          [pwdChecks.special,   '1 special character'],
                        ].map(([ok, label]) => (
                          <div key={label} style={{
                            fontSize:    '0.72rem',
                            color:       ok ? 'var(--green)' : 'var(--text3)',
                            marginBottom:'2px',
                          }}>
                            {ok ? '✓' : '○'} {label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display:      'block',
                      fontSize:     '0.82rem',
                      fontWeight:   600,
                      color:        'var(--text)',
                      marginBottom: '6px',
                    }}>
                      Confirm New Password <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      data-testid="input-confirm-password"
                      type="password"
                      placeholder="Re-enter new password"
                      value={confirmPwd}
                      onChange={e => {
                        setConfirmPwd(e.target.value);
                        setErrors({});
                      }}
                      style={inp('confirmPassword')}
                      autoComplete="new-password"
                    />
                    <FE field="confirmPassword" />
                    {confirmPwd && newPassword === confirmPwd && (
                      <div style={{
                        fontSize:  '0.78rem',
                        color:     'var(--green)',
                        marginTop: '4px',
                      }}>
                        ✓ Passwords match
                      </div>
                    )}
                  </div>

                  <button
                    data-testid="btn-reset-password"
                    onClick={resetPassword}
                    disabled={loading}
                    style={{
                      width:        '100%',
                      padding:      '11px',
                      fontFamily:   "'Inter', sans-serif",
                      fontSize:     '0.9rem',
                      fontWeight:   600,
                      background:   loading ? '#5eead4' : TEAL,
                      color:        '#fff',
                      border:       'none',
                      borderRadius: '8px',
                      cursor:       loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </>
              )}

              <div style={{
                textAlign:  'center',
                marginTop:  '16px',
                fontSize:   '0.82rem',
                color:      'var(--text2)',
              }}>
                Remember your password?{' '}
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