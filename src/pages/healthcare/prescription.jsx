import { useState, useEffect } from 'react';
import Head from 'next/head';
import HealthcareLayout from '../../components/HealthcareLayout';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

const FREQUENCIES = ['Once daily','Twice daily','Thrice daily','Four times daily','Every 6 hours','Every 8 hours','As needed'];

export default function Prescription() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients]           = useState([]);
  const [doctors, setDoctors]             = useState([]);
  const [appointments, setAppointments]   = useState([]);
  const [user, setUser]     = useState(null);
  const [mode, setMode]     = useState('list');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess]   = useState('');

  const [f, setF] = useState({
    appointmentId:'', patientId:'', doctorId:'', notes:'',
    medicines:[{ name:'', dosage:'', frequency:'', duration:'', instructions:'' }],
  });

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_hc_user');
    if (userData) setUser(JSON.parse(userData));
    loadData();
  }, []);

  async function loadData() {
    const [prRes, pRes, dRes, aRes] = await Promise.all([
      hcApi.getPrescriptions(''),
      hcApi.getPatients(),
      hcApi.getDoctors(),
      hcApi.getAppointments(),
    ]);
    if (prRes.ok) setPrescriptions(prRes.data.data.prescriptions);
    if (pRes.ok)  setPatients(pRes.data.data.patients);
    if (dRes.ok)  setDoctors(dRes.data.data.doctors);
    if (aRes.ok)  setAppointments(aRes.data.data.appointments);
  }

  const set = k => e => setF({ ...f, [k]: e.target.value });

  function setMed(idx, key, val) {
    const meds = [...f.medicines];
    meds[idx] = { ...meds[idx], [key]: val };
    setF({ ...f, medicines: meds });
    if (errors[`medicine_${idx}_${key}`]) {
      setErrors({ ...errors, [`medicine_${idx}_${key}`]: '' });
    }
  }

  function addMedicine() {
    setF({ ...f, medicines: [...f.medicines, { name:'', dosage:'', frequency:'', duration:'', instructions:'' }] });
  }

  function removeMedicine(idx) {
    if (f.medicines.length === 1) return;
    setF({ ...f, medicines: f.medicines.filter((_, i) => i !== idx) });
  }

  async function submit() {
    const e = {};
    if (!f.appointmentId) e.appointmentId = 'Please select an appointment.';
    if (!f.patientId)     e.patientId     = 'Please select a patient.';
    if (!f.doctorId)      e.doctorId      = 'Please select a doctor.';
    if (f.notes && f.notes.length > 500) e.notes = 'Notes cannot exceed 500 characters.';

    f.medicines.forEach((m, idx) => {
      if (!m.name.trim() || m.name.trim().length < 3) e[`medicine_${idx}_name`] = `Medicine ${idx+1}: Name must be at least 3 characters.`;
      if (!m.dosage.trim()) e[`medicine_${idx}_dosage`] = `Medicine ${idx+1}: Dosage is required.`;
      if (!m.frequency)     e[`medicine_${idx}_frequency`] = `Medicine ${idx+1}: Frequency is required.`;
      if (!m.duration || parseInt(m.duration) < 1 || parseInt(m.duration) > 365) e[`medicine_${idx}_duration`] = `Medicine ${idx+1}: Duration must be 1–365 days.`;
    });

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await hcApi.createPrescription({
      appointmentId: f.appointmentId,
      patientId:     f.patientId,
      doctorId:      f.doctorId,
      medicines:     f.medicines,
      notes:         f.notes,
    });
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

    setSuccess(`✓ Prescription ${data.data.prescriptionId} created with ${data.data.medicineCount} medicine(s).`);
    setMode('list');
    loadData();
  }

  const inp = (field) => ({
    width: '100%', padding: '8px 10px',
    fontFamily: "'Inter',sans-serif", fontSize: '0.855rem', color: 'var(--text)',
    border: `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '7px', background: 'var(--white)', outline: 'none',
  });

  const FieldError = ({ field }) => errors[field]
    ? <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '3px' }}>⚠ {errors[field]}</div>
    : null;

  const role = user?.role;

  return (
    <>
      <Head><title>LearnWithDD — Prescription</title></Head>
      <HealthcareLayout
        requiredPage="prescription"
        currentPage="Prescription"
        title="Prescriptions"
        subtitle="View and create patient prescriptions"
      >
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button onClick={() => { setMode('list'); setSuccess(''); }} style={{ padding: '8px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: mode === 'list' ? PURPLE : 'var(--white)', color: mode === 'list' ? '#fff' : 'var(--text2)', border: `1.5px solid ${mode === 'list' ? PURPLE : 'var(--border2)'}`, borderRadius: '7px', cursor: 'pointer' }}>
            💊 View Prescriptions
          </button>
          {['superadmin','admin','doctor'].includes(role) && (
            <button onClick={() => { setMode('create'); setSuccess(''); setErrors({}); setSubmitError(''); setF({ appointmentId:'', patientId:'', doctorId:'', notes:'', medicines:[{ name:'', dosage:'', frequency:'', duration:'', instructions:'' }] }); }} style={{ padding: '8px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: mode === 'create' ? PURPLE : 'var(--white)', color: mode === 'create' ? '#fff' : 'var(--text2)', border: `1.5px solid ${mode === 'create' ? PURPLE : 'var(--border2)'}`, borderRadius: '7px', cursor: 'pointer' }}>
              + New Prescription
            </button>
          )}
        </div>

        {success && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0', fontSize: '0.855rem', marginBottom: '16px', maxWidth: '800px' }}>
            {success}
          </div>
        )}

        {/* ── LIST MODE ─────────────────────────────────── */}
        {mode === 'list' && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '900px' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>All Prescriptions</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{prescriptions.length} records</span>
            </div>
            {prescriptions.length === 0 ? (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text3)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>💊</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>No prescriptions found.</div>
              </div>
            ) : (
              <table data-testid="prescriptions-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['ID', 'Patient', 'Doctor', 'Date', 'Medicines', 'Action'].map(h => (
                      <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {prescriptions.map((p, i) => (
                    <tr key={p.id}>
                      <td style={{ padding: '11px 18px', fontSize: '0.78rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < prescriptions.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.id}</td>
                      <td style={{ padding: '11px 18px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < prescriptions.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.patientName}</td>
                      <td style={{ padding: '11px 18px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < prescriptions.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.doctorName}</td>
                      <td style={{ padding: '11px 18px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < prescriptions.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.date}</td>
                      <td style={{ padding: '11px 18px', borderBottom: i < prescriptions.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: '#f5f3ff', color: PURPLE }}>{p.medicines.length} medicine(s)</span>
                      </td>
                      <td style={{ padding: '11px 18px', borderBottom: i < prescriptions.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <button onClick={() => { setSelected(p); setMode('view'); }} style={{ padding: '4px 10px', fontFamily: "'Inter',sans-serif", fontSize: '0.75rem', fontWeight: 600, background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe', borderRadius: '5px', cursor: 'pointer' }}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ── VIEW MODE ─────────────────────────────────── */}
        {mode === 'view' && selected && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '680px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.78rem', color: 'var(--text3)', marginBottom: '4px' }}>{selected.id}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>{selected.patientName}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>{selected.doctorName} · {selected.date}</div>
              </div>
              <button onClick={() => setMode('list')} style={{ padding: '6px 14px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1px solid var(--border2)', borderRadius: '7px', cursor: 'pointer' }}>← Back</button>
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', marginBottom: '12px' }}>Medicines</div>
            {selected.medicines.map((m, i) => (
              <div key={i} style={{ background: 'var(--bg)', borderRadius: '8px', padding: '14px 16px', marginBottom: '10px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>{m.name}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: PURPLE, background: '#f5f3ff', padding: '2px 8px', borderRadius: '4px' }}>{m.dosage}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text2)', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <span>📅 {m.frequency}</span>
                  <span>⏱ {m.duration} day(s)</span>
                  {m.instructions && <span>ℹ {m.instructions}</span>}
                </div>
              </div>
            ))}

            {selected.notes && (
              <div style={{ marginTop: '12px', padding: '12px', background: '#f5f3ff', borderRadius: '8px', fontSize: '0.855rem', color: 'var(--text2)', fontStyle: 'italic' }}>
                <span style={{ fontWeight: 600, color: PURPLE }}>Doctor Notes: </span>{selected.notes}
              </div>
            )}
          </div>
        )}

        {/* ── CREATE MODE ───────────────────────────────── */}
        {mode === 'create' && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '720px' }}>

            {/* Bug notice */}
            <div style={{ padding: '8px 12px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: '7px', fontSize: '0.75rem', color: '#854d0e', marginBottom: '20px' }}>
              <span style={{ fontWeight: 700 }}>⚠ Bug:</span> Same medicine can be added twice — no duplicate check.
            </div>

            {submitError && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca', fontSize: '0.82rem', marginBottom: '16px' }}>⚠ {submitError}</div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Appointment <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-appointment" value={f.appointmentId} onChange={set('appointmentId')} style={{ ...inp('appointmentId'), cursor: 'pointer' }}>
                  <option value="">Select</option>
                  {appointments.filter(a => ['scheduled','completed'].includes(a.status)).map(a => (
                    <option key={a.id} value={a.id}>{a.id} ({a.date})</option>
                  ))}
                </select>
                <FieldError field="appointmentId" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Patient <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-patient" value={f.patientId} onChange={set('patientId')} style={{ ...inp('patientId'), cursor: 'pointer' }}>
                  <option value="">Select</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
                <FieldError field="patientId" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Doctor <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-doctor" value={f.doctorId} onChange={set('doctorId')} style={{ ...inp('doctorId'), cursor: 'pointer' }}>
                  <option value="">Select</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <FieldError field="doctorId" />
              </div>
            </div>

            {/* Medicines */}
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
              Medicines <span style={{ fontSize: '0.7rem', color: 'var(--text3)', fontWeight: 400, textTransform: 'none' }}>— add at least 1</span>
            </div>

            {f.medicines.map((m, idx) => (
              <div key={idx} style={{ background: 'var(--bg)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '14px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text2)' }}>Medicine {idx + 1}</span>
                  {f.medicines.length > 1 && (
                    <button onClick={() => removeMedicine(idx)} style={{ padding: '2px 8px', fontFamily: "'Inter',sans-serif", fontSize: '0.75rem', fontWeight: 600, background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca', borderRadius: '5px', cursor: 'pointer' }}>Remove</button>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Medicine Name <span style={{ color: 'var(--red)' }}>*</span></label>
                    <input data-testid={`input-med-${idx}-name`} type="text" placeholder="e.g. Paracetamol" value={m.name} onChange={e => setMed(idx,'name',e.target.value)} style={inp(`medicine_${idx}_name`)} />
                    <FieldError field={`medicine_${idx}_name`} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Dosage <span style={{ color: 'var(--red)' }}>*</span></label>
                    <input data-testid={`input-med-${idx}-dosage`} type="text" placeholder="e.g. 500mg" value={m.dosage} onChange={e => setMed(idx,'dosage',e.target.value)} style={inp(`medicine_${idx}_dosage`)} />
                    <FieldError field={`medicine_${idx}_dosage`} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Frequency <span style={{ color: 'var(--red)' }}>*</span></label>
                    <select data-testid={`select-med-${idx}-frequency`} value={m.frequency} onChange={e => setMed(idx,'frequency',e.target.value)} style={{ ...inp(`medicine_${idx}_frequency`), cursor: 'pointer' }}>
                      <option value="">Select frequency</option>
                      {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                    <FieldError field={`medicine_${idx}_frequency`} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Duration (days) <span style={{ color: 'var(--red)' }}>*</span></label>
                    <input data-testid={`input-med-${idx}-duration`} type="number" min="1" max="365" placeholder="e.g. 5" value={m.duration} onChange={e => setMed(idx,'duration',e.target.value)} style={inp(`medicine_${idx}_duration`)} />
                    <FieldError field={`medicine_${idx}_duration`} />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Instructions</label>
                  <input data-testid={`input-med-${idx}-instructions`} type="text" placeholder="e.g. After food, with water" value={m.instructions} onChange={e => setMed(idx,'instructions',e.target.value)} style={inp(`medicine_${idx}_instructions`)} />
                </div>
              </div>
            ))}

            <button onClick={addMedicine} style={{ width: '100%', padding: '9px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: '#f5f3ff', color: PURPLE, border: '1.5px dashed #ede9fe', borderRadius: '8px', cursor: 'pointer', marginBottom: '16px' }}>
              + Add Another Medicine
            </button>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Notes</label>
              <textarea
                data-testid="input-notes"
                placeholder="Additional instructions for the patient..."
                value={f.notes}
                onChange={set('notes')}
                rows={3}
                style={{ ...inp('notes'), resize: 'vertical' }}
              />
              <FieldError field="notes" />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button data-testid="btn-submit" onClick={submit} disabled={loading} style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}>
                {loading ? 'Saving...' : 'Save Prescription'}
              </button>
              <button onClick={() => setMode('list')} style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        )}

      </HealthcareLayout>
    </>
  );
}