import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import HealthcareLayout from '../../components/HealthcareLayout';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

const TIME_SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];

export default function BookAppointment() {
  const router = useRouter();
  const [patients, setPatients]     = useState([]);
  const [doctors, setDoctors]       = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [f, setF] = useState({ patientId:'', doctorId:'', date:'', timeSlot:'', type:'', notes:'' });
  const [errors, setErrors]         = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess]       = useState('');
  const [loading, setLoading]       = useState(false);
  const [user, setUser]             = useState(null);

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_hc_user');
    if (userData) setUser(JSON.parse(userData));
    loadData();
  }, []);

  async function loadData() {
    const [pRes, dRes, aRes] = await Promise.all([
      hcApi.getPatients(),
      hcApi.getDoctors(),
      hcApi.getAppointments(),
    ]);
    if (pRes.ok) setPatients(pRes.data.data.patients);
    if (dRes.ok) setDoctors(dRes.data.data.doctors);
    if (aRes.ok) setAppointments(aRes.data.data.appointments);
  }

  const set = k => e => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

  function isSlotBooked(slot) {
    if (!f.doctorId || !f.date) return false;
    return appointments.some(
      a => a.doctorId === f.doctorId && a.date === f.date && a.timeSlot === slot && a.status !== 'cancelled'
    );
  }

  function getDoctorAvailability() {
    if (!f.doctorId || !f.date) return null;
    const doc = doctors.find(d => d.id === f.doctorId);
    if (!doc) return null;
    const dayName = new Date(f.date).toLocaleDateString('en-US', { weekday: 'long' });
    return { available: doc.availableDays.includes(dayName), dayName, doc };
  }

  async function submit() {
    const e = {};
    if (!f.patientId)  e.patientId  = 'Please select a patient.';
    if (!f.doctorId)   e.doctorId   = 'Please select a doctor.';
    if (!f.date)       e.date       = 'Appointment date is required.';
    if (!f.timeSlot)   e.timeSlot   = 'Please select a time slot.';
    if (!f.type)       e.type       = 'Appointment type is required.';
    if (f.notes && f.notes.length > 500) e.notes = 'Notes cannot exceed 500 characters.';

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    setSubmitError('');

    const { ok, data } = await hcApi.bookAppointment(f);
    setLoading(false);

    if (!ok) {
      if (data.errors?.length > 0) {
        const apiErrors = {};
        data.errors.forEach(err => { apiErrors[err.field] = err.message; });
        setErrors(apiErrors);
      } else {
        setSubmitError(data.message);
      }
      return;
    }

    setSuccess(`✓ Appointment ${data.data.appointmentId} booked for ${data.data.patient} with ${data.data.doctor} on ${data.data.date} at ${data.data.timeSlot}.`);
    setF({ patientId:'', doctorId:'', date:'', timeSlot:'', type:'', notes:'' });
    loadData();
  }

  function reset() {
    setF({ patientId:'', doctorId:'', date:'', timeSlot:'', type:'', notes:'' });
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

  const FieldError = ({ field }) => errors[field]
    ? <div style={{ fontSize: '0.75rem', color: 'var(--red)', marginTop: '4px' }}>⚠ {errors[field]}</div>
    : null;

  const docAvail = getDoctorAvailability();
  const selectedDoc = doctors.find(d => d.id === f.doctorId);

  return (
    <>
      <Head><title>LearnWithDD — Book Appointment</title></Head>
      <HealthcareLayout
        requiredPage="book-appointment"
        currentPage="Book Appointment"
        title="Book Appointment"
        subtitle="Schedule a new patient appointment"
      >
        {/* Bug notice */}
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef9c3', border: '1px solid #fde047', fontSize: '0.78rem', color: '#854d0e', marginBottom: '20px', maxWidth: '660px' }}>
          <span style={{ fontWeight: 700 }}>⚠ Bug:</span> Past dates are accepted without validation error.
        </div>

        {success && (
          <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0', fontSize: '0.855rem', fontWeight: 500, marginBottom: '16px', maxWidth: '660px' }}>
            {success}
          </div>
        )}

        {submitError && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca', fontSize: '0.82rem', marginBottom: '16px', maxWidth: '660px' }}>
            ⚠ {submitError}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', maxWidth: '900px', alignItems: 'start' }}>

          {/* Form */}
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px' }}>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '14px', paddingBottom: '8px', borderBottom: '1px solid #ede9fe' }}>
              Appointment Details
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Patient <span style={{ color: 'var(--red)' }}>*</span></label>
              <select data-testid="select-patient" value={f.patientId} onChange={set('patientId')} style={{ ...inp('patientId'), cursor: 'pointer' }}>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.id} — {p.fullName} ({p.mobile})</option>)}
              </select>
              <FieldError field="patientId" />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Doctor <span style={{ color: 'var(--red)' }}>*</span></label>
              <select data-testid="select-doctor" value={f.doctorId} onChange={set('doctorId')} style={{ ...inp('doctorId'), cursor: 'pointer' }}>
                <option value="">Select doctor</option>
                {doctors.filter(d => d.status === 'active').map(d => (
                  <option key={d.id} value={d.id}>{d.name} — {d.specialisation} (₹{d.consultationFee})</option>
                ))}
              </select>
              <FieldError field="doctorId" />
              {selectedDoc && (
                <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: '4px' }}>
                  Available: {selectedDoc.availableDays.join(', ')} · {selectedDoc.workingHours.start}–{selectedDoc.workingHours.end}
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>
                  Date <span style={{ color: 'var(--red)' }}>*</span>
                  <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '1px 6px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '6px' }}>⚠ Bug</span>
                </label>
                <input data-testid="input-date" type="date" value={f.date} onChange={set('date')} style={inp('date')} />
                <FieldError field="date" />
                {f.date && docAvail && !docAvail.available && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--red)', marginTop: '4px' }}>
                    ⚠ Dr. {docAvail.doc.name} is not available on {docAvail.dayName}s.
                  </div>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Type <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-type" value={f.type} onChange={set('type')} style={{ ...inp('type'), cursor: 'pointer' }}>
                  <option value="">Select type</option>
                  <option value="consultation">Consultation</option>
                  <option value="follow-up">Follow-up</option>
                  <option value="emergency">Emergency</option>
                  <option value="routine-checkup">Routine Checkup</option>
                </select>
                <FieldError field="type" />
              </div>
            </div>

            {/* Time slots */}
            {f.date && (
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>
                  Time Slot <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px' }}>
                  {TIME_SLOTS.map(slot => {
                    const booked = isSlotBooked(slot);
                    const selected = f.timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        data-testid={`slot-${slot}`}
                        onClick={() => { if (!booked) { setF({ ...f, timeSlot: slot }); setErrors({ ...errors, timeSlot: '' }); } }}
                        disabled={booked}
                        style={{
                          padding: '7px 4px', fontFamily: "'Inter',sans-serif",
                          fontSize: '0.78rem', fontWeight: selected ? 700 : 500,
                          border: `1.5px solid ${selected ? PURPLE : booked ? 'var(--border)' : 'var(--border2)'}`,
                          borderRadius: '6px', cursor: booked ? 'not-allowed' : 'pointer',
                          background: selected ? PURPLE : booked ? 'var(--bg)' : 'var(--white)',
                          color: selected ? '#fff' : booked ? 'var(--text3)' : 'var(--text2)',
                          textDecoration: booked ? 'line-through' : 'none',
                        }}
                      >{slot}</button>
                    );
                  })}
                </div>
                <FieldError field="timeSlot" />
                <div style={{ fontSize: '0.72rem', color: 'var(--text3)', marginTop: '6px' }}>
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px', background: PURPLE, marginRight: '4px' }}></span>Selected &nbsp;
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px', background: 'var(--bg)', border: '1px solid var(--border)', marginRight: '4px' }}></span>Booked
                </div>
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Notes (optional)</label>
              <textarea
                data-testid="input-notes"
                placeholder="Any additional notes..."
                value={f.notes}
                onChange={set('notes')}
                rows={3}
                style={{ ...inp('notes'), resize: 'vertical' }}
              />
              <div style={{ fontSize: '0.72rem', color: f.notes.length > 450 ? 'var(--red)' : 'var(--text3)', marginTop: '3px', textAlign: 'right' }}>
                {f.notes.length}/500
              </div>
              <FieldError field="notes" />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button data-testid="btn-submit" onClick={submit} disabled={loading} style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}>
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
              <button data-testid="btn-reset" onClick={reset} style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer' }}>
                Reset
              </button>
            </div>
          </div>

          {/* Upcoming appointments */}
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', background: '#f5f3ff' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: PURPLE }}>Upcoming Appointments</div>
            </div>
            {appointments.filter(a => a.status === 'scheduled').slice(0, 8).map((a, i, arr) => (
              <div key={a.id} style={{ padding: '12px 18px', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>{a.patientName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{a.doctorName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: PURPLE }}>{a.date}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{a.timeSlot}</div>
                  </div>
                </div>
              </div>
            ))}
            {appointments.filter(a => a.status === 'scheduled').length === 0 && (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text3)', fontSize: '0.82rem' }}>No upcoming appointments</div>
            )}
          </div>
        </div>

      </HealthcareLayout>
    </>
  );
}