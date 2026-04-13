import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import HealthcareLayout from '../../components/HealthcareLayout';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function RegisterPatient() {
  const router = useRouter();
  const [f, setF] = useState({
    fullName:'', dob:'', gender:'', mobile:'', email:'',
    address:'', city:'', pin:'', bloodGroup:'',
    emergencyContact:'', emergencyName:'', emergencyRelation:'',
    allergies:'None',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const set = k => e => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

  async function submit() {
    const e = {};
    if (!f.fullName.trim())          e.fullName          = 'Patient full name is required.';
    else if (!/^[a-zA-Z\s.]{3,100}$/.test(f.fullName.trim())) e.fullName = 'Name must be 3-100 characters. Only letters and spaces allowed.';
    if (!f.dob)                      e.dob               = 'Date of birth is required.';
    else if (new Date(f.dob) >= new Date()) e.dob         = 'Date of birth must be in the past.';
    if (!f.gender)                   e.gender            = 'Gender is required.';
    if (!f.mobile.trim())            e.mobile            = 'Mobile number is required.';
    else if (!/^[6-9]\d{9}$/.test(f.mobile.trim())) e.mobile = 'Mobile must be 10 digits starting with 6-9.';
    if (!f.email.trim())             e.email             = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Please enter a valid email address.';
    if (!f.address.trim())           e.address           = 'Address is required.';
    else if (f.address.trim().length < 10) e.address     = 'Please enter a complete address (min 10 characters).';
    if (!f.bloodGroup)               e.bloodGroup        = 'Blood group is required.';
    if (!f.emergencyContact.trim())  e.emergencyContact  = 'Emergency contact number is required.';
    else if (!/^[6-9]\d{9}$/.test(f.emergencyContact.trim())) e.emergencyContact = 'Emergency contact must be a valid 10-digit number.';
    if (!f.emergencyName.trim())     e.emergencyName     = 'Emergency contact name is required.';
    if (!f.emergencyRelation.trim()) e.emergencyRelation = 'Emergency contact relation is required.';

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setSubmitError('');

    const { ok, data } = await hcApi.registerPatient(f);
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setSubmitError(data.message || 'Registration failed.');
      }
      return;
    }

    setSuccess(`✓ Patient ${data.data.patientId} registered successfully!`);
    setTimeout(() => router.push('/healthcare/dashboard'), 2000);
  }

  function reset() {
    setF({ fullName:'', dob:'', gender:'', mobile:'', email:'', address:'', city:'', pin:'', bloodGroup:'', emergencyContact:'', emergencyName:'', emergencyRelation:'', allergies:'None' });
    setErrors({});
    setSubmitError('');
    setSuccess('');
  }

  const inp = field => ({
    width: '100%', padding: '9px 12px',
    fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)',
    border: `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '8px', background: 'var(--white)', outline: 'none',
  });

  const sel = field => ({ ...inp(field), cursor: 'pointer' });

  const FieldError = ({ field }) => errors[field]
    ? <div style={{ fontSize: '0.75rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors[field]}</div>
    : null;

  return (
    <>
      <Head><title>LearnWithDD — Register Patient</title></Head>
      <HealthcareLayout
        requiredPage="register-patient"
        currentPage="Register Patient"
        title="Register New Patient"
        subtitle="Add a new patient to the hospital system"
      >
        {/* Bug notice */}
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef9c3', border: '1px solid #fde047', fontSize: '0.78rem', color: '#854d0e', marginBottom: '20px', maxWidth: '640px' }}>
          <span style={{ fontWeight: 700 }}>⚠ Bug:</span> Emergency contact same as patient mobile is accepted without validation.
        </div>

        {success && (
          <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0', fontSize: '0.875rem', fontWeight: 500, marginBottom: '16px', maxWidth: '640px' }}>
            {success}
          </div>
        )}

        {submitError && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca', fontSize: '0.82rem', marginBottom: '16px', maxWidth: '640px' }}>
            ⚠ {submitError}
          </div>
        )}

        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '640px' }}>

          {/* Section: Personal Info */}
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '14px', paddingBottom: '8px', borderBottom: '1px solid #ede9fe' }}>
            Personal Information
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Full Name <span style={{ color: 'var(--red)' }}>*</span></label>
              <input data-testid="input-fullname" type="text" placeholder="Patient full name" value={f.fullName} onChange={set('fullName')} style={inp('fullName')} />
              <FieldError field="fullName" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Date of Birth <span style={{ color: 'var(--red)' }}>*</span></label>
              <input data-testid="input-dob" type="date" value={f.dob} onChange={set('dob')} style={inp('dob')} />
              <FieldError field="dob" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Gender <span style={{ color: 'var(--red)' }}>*</span></label>
              <select data-testid="select-gender" value={f.gender} onChange={set('gender')} style={sel('gender')}>
                <option value="">Select gender</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
              <FieldError field="gender" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Blood Group <span style={{ color: 'var(--red)' }}>*</span></label>
              <select data-testid="select-blood-group" value={f.bloodGroup} onChange={set('bloodGroup')} style={sel('bloodGroup')}>
                <option value="">Select blood group</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
              <FieldError field="bloodGroup" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Mobile <span style={{ color: 'var(--red)' }}>*</span></label>
              <input data-testid="input-mobile" type="tel" placeholder="10-digit number" value={f.mobile} onChange={set('mobile')} style={inp('mobile')} />
              <FieldError field="mobile" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Email <span style={{ color: 'var(--red)' }}>*</span></label>
              <input data-testid="input-email" type="email" placeholder="patient@email.com" value={f.email} onChange={set('email')} style={inp('email')} />
              <FieldError field="email" />
            </div>
          </div>

          {/* Section: Address */}
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', letterSpacing: '0.5px', margin: '20px 0 14px', paddingBottom: '8px', borderBottom: '1px solid #ede9fe' }}>
            Address
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Street Address <span style={{ color: 'var(--red)' }}>*</span></label>
            <input data-testid="input-address" type="text" placeholder="Full address (min 10 characters)" value={f.address} onChange={set('address')} style={inp('address')} />
            <FieldError field="address" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>City</label>
              <input data-testid="input-city" type="text" placeholder="City" value={f.city} onChange={set('city')} style={inp('city')} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>PIN Code</label>
              <input data-testid="input-pin" type="text" placeholder="6-digit PIN" value={f.pin} onChange={set('pin')} style={inp('pin')} />
              <FieldError field="pin" />
            </div>
          </div>

          {/* Section: Emergency Contact */}
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', letterSpacing: '0.5px', margin: '20px 0 14px', paddingBottom: '8px', borderBottom: '1px solid #ede9fe' }}>
            Emergency Contact
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Contact Name <span style={{ color: 'var(--red)' }}>*</span></label>
              <input data-testid="input-emergency-name" type="text" placeholder="Contact person's name" value={f.emergencyName} onChange={set('emergencyName')} style={inp('emergencyName')} />
              <FieldError field="emergencyName" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Relation <span style={{ color: 'var(--red)' }}>*</span></label>
              <select data-testid="select-emergency-relation" value={f.emergencyRelation} onChange={set('emergencyRelation')} style={sel('emergencyRelation')}>
                <option value="">Select relation</option>
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Child">Child</option>
                <option value="Sibling">Sibling</option>
                <option value="Friend">Friend</option>
                <option value="Other">Other</option>
              </select>
              <FieldError field="emergencyRelation" />
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>
              Emergency Mobile <span style={{ color: 'var(--red)' }}>*</span>
              <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '1px 6px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px' }}>⚠ Bug</span>
            </label>
            <input data-testid="input-emergency-contact" type="tel" placeholder="Same as patient mobile — Bug: accepted" value={f.emergencyContact} onChange={set('emergencyContact')} style={inp('emergencyContact')} />
            <FieldError field="emergencyContact" />
            <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: '4px' }}>Bug: same number as patient mobile is accepted.</div>
          </div>

          {/* Allergies */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Known Allergies</label>
            <input data-testid="input-allergies" type="text" placeholder="e.g. Penicillin, Dust (or None)" value={f.allergies} onChange={set('allergies')} style={inp('allergies')} />
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              data-testid="btn-submit"
              onClick={submit} disabled={loading}
              style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}
            >{loading ? 'Registering...' : 'Register Patient'}</button>
            <button
              data-testid="btn-reset"
              onClick={reset}
              style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer' }}
            >Reset Form</button>
          </div>
        </div>
      </HealthcareLayout>
    </>
  );
}