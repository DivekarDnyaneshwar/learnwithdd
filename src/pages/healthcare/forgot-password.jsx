import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function ForgotPassword() {
  const router = useRouter();

  // Step 1 = enter email, Step 2 = enter OTP, Step 3 = new password
  const [step, setStep]   = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp]     = useState('');
  const [otpDisplay, setOtpDisplay] = useState(''); // Demo only
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const pwdChecks = {
    length:    newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    number:    /[0-9]/.test(newPassword),
    special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword),
  };

  // ── STEP 1: Request OTP ──────────────────────────────────
  async function requestOtp() {
    setErrors({});
    if (!email.trim()) { setErrors({ email: 'Email address is required.' }); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErrors({ email: 'Please enter a valid email address.' }); return; }

    setLoading(true);
    const { ok, data } = await hcApi.forgotPassword({ email: email.trim() });
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) setErrors({ email: data.errors[0].message });
      else setErrors({ email: data.message });
      return;
    }

    // Demo: show OTP on screen
    setOtpDisplay(data.data.otp);
    setStep(2);
  }

  // ── STEP 2: Verify OTP ───────────────────────────────────
  async function verifyOtp() {
    setErrors({});
    if (!otp.trim()) { setErrors({ otp: 'Please enter the OTP.' }); return; }
    if (!/^\d{6}$/.test(otp)) { setErrors({ otp: 'OTP must be exactly 6 digits.' }); return; }

    setLoading(true);
    const { ok, data } = await hcApi.verifyOtp({ email: email.trim(), otp });
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) setErrors({ otp: data.errors[0].message });
      else setErrors({ otp: data.message });
      return;
    }

    setResetToken(data.data.resetToken);
    setStep(3);
  }

  // ── STEP 3: Reset Password ───────────────────────────────
  async function resetPassword() {
    setErrors({});
    const e = {};

    if (!newPassword) e.newPassword = 'New password is required.';
    else if (!pwdChecks.length)    e.newPassword = 'Password must be at least 8 characters.';
    else if (!pwdChecks.uppercase) e.newPassword = 'Password must contain at least one uppercase letter.';
    else if (!pwdChecks.number)    e.newPassword = 'Password must contain at least one number.';
    else if (!pwdChecks.special)   e.newPassword = 'Password must contain at least one special character.';

    if (!confirmPassword) e.confirmPassword = 'Please confirm your new password.';
    else if (newPassword !== confirmPassword) e.confirmPassword = 'Passwords do not match.';

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await hcApi.resetPassword({
      email: email.trim(),
      resetToken,
      newPassword,
      confirmPassword,
    });
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(e => { apiErrors[e.field] = e.message; });
        setErrors(apiErrors);
      } else {
        setErrors({ newPassword: data.message });
      }
      return;
    }

    setSuccessMsg(data.message);
    setTimeout(() => router.push('/healthcare/login'), 2500);
  }

  const inputStyle = field => ({
    width: '100%', padding: '10px 12px',
    fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)',
    border: `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px', background: 'var(--white)', outline: 'none',
  });

  const stepTitles = ['Forgot Password', 'Verify OTP', 'Reset Password'];
  const stepIcons  = ['🔐', '📱', '🔑'];

  return (
    <>
      <Head><title>LearnWithDD — Forgot Password</title></Head>
      <div style={{ fontFamily: "'Inter',sans-serif", background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', height: '56px', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', textDecoration: 'none' }}>
            <div style={{ width: '28px', height: '28px', background: PURPLE, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem', fontWeight: 500 }}>QA</div>
            LearnWithDD
          </Link>
          <Link href="/healthcare/login" style={{ fontSize: '0.82rem', color: 'var(--text2)', textDecoration: 'none' }}>← Back to login</Link>
        </nav>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
          <div style={{ width: '100%', maxWidth: '420px' }}>

            {/* Step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '28px', padding: '16px', background: 'var(--white)', border: '1px solid var(--border)', borderRadius: '12px' }}>
              {[1,2,3].map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: step > s ? '0.8rem' : '0.75rem',
                      fontWeight: 700,
                      background: step > s ? 'var(--green)' : step === s ? PURPLE : 'var(--bg)',
                      color: step >= s ? '#fff' : 'var(--text3)',
                      border: step === s ? `2px solid ${PURPLE}` : '2px solid transparent',
                    }}>
                      {step > s ? '✓' : s}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: step === s ? PURPLE : 'var(--text3)', fontWeight: step === s ? 600 : 400, marginTop: '4px', textAlign: 'center' }}>
                      {['Email','OTP','Password'][s-1]}
                    </div>
                  </div>
                  {i < 2 && <div style={{ width: '100%', height: '2px', background: step > s ? 'var(--green)' : 'var(--border)', flex: 0.5, margin: '0 4px', marginBottom: '16px' }} />}
                </div>
              ))}
            </div>

            {/* Success */}
            {successMsg && (
              <div style={{ padding: '14px 16px', borderRadius: '10px', marginBottom: '16px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0', fontSize: '0.875rem', fontWeight: 500 }}>
                ✓ {successMsg}<br />
                <span style={{ fontSize: '0.78rem', fontWeight: 400 }}>Redirecting to login...</span>
              </div>
            )}

            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '14px', padding: '32px' }}>

              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{stepIcons[step-1]}</div>
                <h1 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>{stepTitles[step-1]}</h1>
                <p style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>
                  {step === 1 && 'Enter your registered email to receive an OTP.'}
                  {step === 2 && `Enter the 6-digit OTP sent to ${email}.`}
                  {step === 3 && 'Set a new strong password for your account.'}
                </p>
              </div>

              {/* Bug note for step 2 */}
              {step === 2 && (
                <div style={{ padding: '8px 12px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: '7px', fontSize: '0.75rem', color: '#854d0e', marginBottom: '16px' }}>
                  <span style={{ fontWeight: 700 }}>⚠ Bug:</span> OTP does not expire — any valid OTP is accepted even after 10 minutes.
                </div>
              )}

              {/* STEP 1 */}
              {step === 1 && (
                <div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                      Email Address <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      id="email" type="email"
                      data-testid="input-email"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setErrors({}); }}
                      onKeyDown={e => e.key === 'Enter' && requestOtp()}
                      style={inputStyle('email')}
                    />
                    {errors.email && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.email}</div>}
                  </div>
                  <button
                    data-testid="btn-send-otp"
                    onClick={requestOtp} disabled={loading}
                    style={{ width: '100%', padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                  >{loading ? 'Sending OTP...' : 'Send OTP'}</button>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div>
                  {/* Demo OTP display */}
                  {otpDisplay && (
                    <div style={{ padding: '12px 16px', background: '#f5f3ff', border: '1px solid #ede9fe', borderRadius: '8px', marginBottom: '16px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: PURPLE, fontWeight: 600, marginBottom: '4px' }}>Demo OTP (not shown in production)</div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 700, color: PURPLE, letterSpacing: '6px', fontFamily: "'JetBrains Mono',monospace" }}>{otpDisplay}</div>
                    </div>
                  )}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                      Enter OTP <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      id="otp" type="text"
                      data-testid="input-otp"
                      placeholder="6-digit OTP"
                      maxLength={6}
                      value={otp}
                      onChange={e => { setOtp(e.target.value.replace(/\D/g,'')); setErrors({}); }}
                      onKeyDown={e => e.key === 'Enter' && verifyOtp()}
                      style={{ ...inputStyle('otp'), textAlign: 'center', fontSize: '1.2rem', letterSpacing: '6px', fontFamily: "'JetBrains Mono',monospace" }}
                    />
                    {errors.otp && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.otp}</div>}
                    <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: '4px' }}>
                      OTP valid for 10 minutes.{' '}
                      <span onClick={() => { setStep(1); setOtp(''); }} style={{ color: PURPLE, cursor: 'pointer', fontWeight: 500 }}>Resend OTP</span>
                    </div>
                  </div>
                  <button
                    data-testid="btn-verify-otp"
                    onClick={verifyOtp} disabled={loading}
                    style={{ width: '100%', padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                  >{loading ? 'Verifying...' : 'Verify OTP'}</button>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                      New Password <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      id="newPassword" type="password"
                      data-testid="input-new-password"
                      placeholder="Create a strong password"
                      value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); setErrors({}); }}
                      style={inputStyle('newPassword')}
                    />
                    {errors.newPassword && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.newPassword}</div>}
                    {newPassword && (
                      <div style={{ marginTop: '8px', padding: '8px 10px', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                        {[
                          [pwdChecks.length,    'Min 8 characters'],
                          [pwdChecks.uppercase, '1 uppercase letter'],
                          [pwdChecks.number,    '1 number'],
                          [pwdChecks.special,   '1 special character'],
                        ].map(([ok, label]) => (
                          <div key={label} style={{ fontSize: '0.72rem', color: ok ? 'var(--green)' : 'var(--text3)', marginBottom: '2px' }}>
                            {ok ? '✓' : '○'} {label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                      Confirm New Password <span style={{ color: 'var(--red)' }}>*</span>
                    </label>
                    <input
                      id="confirmPassword" type="password"
                      data-testid="input-confirm-password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); setErrors({}); }}
                      style={inputStyle('confirmPassword')}
                    />
                    {errors.confirmPassword && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.confirmPassword}</div>}
                    {confirmPassword && newPassword === confirmPassword && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--green)', marginTop: '4px' }}>✓ Passwords match</div>
                    )}
                  </div>
                  <button
                    data-testid="btn-reset-password"
                    onClick={resetPassword} disabled={loading}
                    style={{ width: '100%', padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                  >{loading ? 'Resetting...' : 'Reset Password'}</button>
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.82rem', color: 'var(--text2)' }}>
                Remember your password?{' '}
                <Link href="/healthcare/login" style={{ color: PURPLE, fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}