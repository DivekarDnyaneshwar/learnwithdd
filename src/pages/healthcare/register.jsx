import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function HealthcareRegister() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    mobile: '', gender: '', dob: '',
  });
  const [errors, setErrors]       = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess]     = useState('');
  const [loading, setLoading]     = useState(false);
  const [showPwdRules, setShowPwdRules] = useState(false);

  const set = k => e => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
    if (k === 'password') setShowPwdRules(true);
  };

  // Live password strength checks
  const pwdChecks = {
    length:    form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    number:    /[0-9]/.test(form.password),
    special:   /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password),
  };
  const pwdStrength = Object.values(pwdChecks).filter(Boolean).length;

  function validate() {
    const e = {};
    if (!form.fullName.trim())        e.fullName        = 'Full name is required.';
    else if (!/^[a-zA-Z\s.]{3,100}$/.test(form.fullName.trim())) e.fullName = 'Name must be 3-100 characters. Only letters and spaces allowed.';

    if (!form.email.trim())           e.email           = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address.';

    if (!form.mobile.trim())          e.mobile          = 'Mobile number is required.';
    else if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) e.mobile = 'Mobile must be 10 digits and start with 6, 7, 8, or 9.';

    if (!form.gender)                 e.gender          = 'Please select your gender.';
    if (!form.dob)                    e.dob             = 'Date of birth is required.';
    else if (new Date(form.dob) >= new Date()) e.dob    = 'Date of birth must be in the past.';

    if (!form.password)               e.password        = 'Password is required.';
    else if (!pwdChecks.length)       e.password        = 'Password must be at least 8 characters.';
    else if (!pwdChecks.uppercase)    e.password        = 'Password must contain at least one uppercase letter.';
    else if (!pwdChecks.number)       e.password        = 'Password must contain at least one number.';
    else if (!pwdChecks.special)      e.password        = 'Password must contain at least one special character.';

    if (!form.confirmPassword)        e.confirmPassword = 'Please confirm your password.';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';

    return e;
  }

  async function doRegister() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setSubmitError('');

    const { ok, data } = await hcApi.register({
      fullName:        form.fullName.trim(),
      email:           form.email.trim(),
      password:        form.password,
      confirmPassword: form.confirmPassword,
      mobile:          form.mobile.trim(),
      gender:          form.gender,
      dob:             form.dob,
    });

    setLoading(false);

    if (!ok) {
      if (data.errors && data.errors.length > 0) {
        const apiErrors = {};
        data.errors.forEach(e => { apiErrors[e.field] = e.message; });
        setErrors(apiErrors);
      } else {
        setSubmitError(data.message || 'Registration failed. Please try again.');
      }
      return;
    }

    setSuccess('Account created successfully! Redirecting to login...');
    setTimeout(() => router.push('/healthcare/login'), 2000);
  }

  const inputStyle = field => ({
    width: '100%', padding: '10px 12px',
    fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)',
    border: `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px', background: 'var(--white)', outline: 'none',
  });

  const strengthColors = ['var(--border2)', 'var(--red)', '#f59e0b', '#3b82f6', 'var(--green)'];
  const strengthLabels = ['', 'Very weak', 'Weak', 'Good', 'Strong'];

  return (
    <>
      <Head><title>LearnWithDD — Create Account</title></Head>
      <div style={{ fontFamily: "'Inter',sans-serif", background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', height: '56px', display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)', textDecoration: 'none' }}>
            <div style={{ width: '28px', height: '28px', background: PURPLE, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.65rem', fontWeight: 500 }}>QA</div>
            LearnWithDD
          </Link>
          <Link href="/healthcare/login" style={{ fontSize: '0.82rem', color: 'var(--text2)', textDecoration: 'none' }}>← Back to login</Link>
        </nav>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
          <div style={{ width: '100%', maxWidth: '500px' }}>

            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ width: '52px', height: '52px', background: '#f5f3ff', border: '1.5px solid #ede9fe', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', margin: '0 auto 12px' }}>👤</div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text)', marginBottom: '6px' }}>Create Patient Account</h1>
              <p style={{ fontSize: '0.855rem', color: 'var(--text2)' }}>Register as a patient to book appointments and view your records</p>
            </div>

            {success && (
              <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '0.855rem', fontWeight: 500, marginBottom: '16px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0' }}>
                ✓ {success}
              </div>
            )}

            {submitError && (
              <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '0.855rem', fontWeight: 500, marginBottom: '16px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca' }}>
                ⚠ {submitError}
              </div>
            )}

            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '14px', padding: '32px' }}>

              {/* Bug note */}
              <div style={{ padding: '8px 12px', borderRadius: '7px', background: '#fef9c3', border: '1px solid #fde047', fontSize: '0.75rem', color: '#854d0e', marginBottom: '20px' }}>
                <span style={{ fontWeight: 700 }}>⚠ Bug:</span> Email check is case-sensitive — user@email.com and User@email.com are treated as different accounts.
              </div>

              {/* Full Name */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                  Full Name <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="fullName" name="fullName" type="text"
                  data-testid="input-fullname"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={set('fullName')}
                  style={inputStyle('fullName')}
                />
                {errors.fullName && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.fullName}</div>}
                <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: '4px' }}>Only letters and spaces. Min 3 characters.</div>
              </div>

              {/* Email */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                  Email Address <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="email" name="email" type="email"
                  data-testid="input-email"
                  placeholder="your.email@example.com"
                  value={form.email}
                  onChange={set('email')}
                  style={inputStyle('email')}
                />
                {errors.email && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.email}</div>}
              </div>

              {/* Mobile + Gender row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                    Mobile <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <input
                    id="mobile" name="mobile" type="tel"
                    data-testid="input-mobile"
                    placeholder="10-digit number"
                    value={form.mobile}
                    onChange={set('mobile')}
                    style={inputStyle('mobile')}
                  />
                  {errors.mobile && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.mobile}</div>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                    Gender <span style={{ color: 'var(--red)' }}>*</span>
                  </label>
                  <select
                    id="gender" name="gender"
                    data-testid="select-gender"
                    value={form.gender}
                    onChange={set('gender')}
                    style={{ ...inputStyle('gender'), cursor: 'pointer' }}
                  >
                    <option value="">Select gender</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="O">Other</option>
                  </select>
                  {errors.gender && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.gender}</div>}
                </div>
              </div>

              {/* DOB */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                  Date of Birth <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="dob" name="dob" type="date"
                  data-testid="input-dob"
                  value={form.dob}
                  onChange={set('dob')}
                  style={inputStyle('dob')}
                />
                {errors.dob && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.dob}</div>}
              </div>

              {/* Password */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                  Password <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="password" name="password" type="password"
                  data-testid="input-password"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={set('password')}
                  style={inputStyle('password')}
                />
                {errors.password && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.password}</div>}

                {/* Password strength bar */}
                {form.password && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                      {[1,2,3,4].map(n => (
                        <div key={n} style={{ flex: 1, height: '4px', borderRadius: '4px', background: n <= pwdStrength ? strengthColors[pwdStrength] : 'var(--border)', transition: 'background 0.2s' }} />
                      ))}
                    </div>
                    {pwdStrength > 0 && <div style={{ fontSize: '0.72rem', fontWeight: 600, color: strengthColors[pwdStrength] }}>{strengthLabels[pwdStrength]}</div>}
                  </div>
                )}

                {/* Password rules */}
                {showPwdRules && (
                  <div style={{ marginTop: '8px', padding: '10px 12px', background: 'var(--bg)', borderRadius: '7px', border: '1px solid var(--border)' }}>
                    {[
                      [pwdChecks.length,    'At least 8 characters'],
                      [pwdChecks.uppercase, '1 uppercase letter (A-Z)'],
                      [pwdChecks.number,    '1 number (0-9)'],
                      [pwdChecks.special,   '1 special character (!@#$...)'],
                    ].map(([ok, label]) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: ok ? 'var(--green)' : 'var(--text3)', marginBottom: '4px' }}>
                        <span>{ok ? '✓' : '○'}</span>{label}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '6px' }}>
                  Confirm Password <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <input
                  id="confirmPassword" name="confirmPassword" type="password"
                  data-testid="input-confirm-password"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={set('confirmPassword')}
                  style={inputStyle('confirmPassword')}
                />
                {errors.confirmPassword && <div style={{ fontSize: '0.78rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors.confirmPassword}</div>}
                {form.confirmPassword && form.password === form.confirmPassword && !errors.confirmPassword && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--green)', marginTop: '4px' }}>✓ Passwords match</div>
                )}
              </div>

              <button
                id="btn-register" data-testid="btn-register"
                onClick={doRegister}
                disabled={loading}
                style={{ width: '100%', padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}
              >{loading ? 'Creating account...' : 'Create Account'}</button>

              <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.82rem', color: 'var(--text2)' }}>
                Already have an account?{' '}
                <Link href="/healthcare/login" style={{ color: PURPLE, fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}