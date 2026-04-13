import { useState, useEffect } from 'react';
import Head from 'next/head';
import HealthcareLayout from '../../components/HealthcareLayout';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function MedicalRecords() {
  const [patients, setPatients]         = useState([]);
  const [doctors, setDoctors]           = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords]           = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [user, setUser]   = useState(null);
  const [mode, setMode]   = useState('list');   // 'list' | 'create' | 'view'
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess]   = useState('');

  const [f, setF] = useState({
    appointmentId:'', patientId:'', doctorId:'',
    symptoms:[], newSymptom:'',
    diagnosis:'', bp:'', temperature:'', weight:'', pulse:'', notes:'',
  });

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_hc_user');
    if (userData) {
      const u = JSON.parse(userData);
      setUser(u);
    }
    loadData();
  }, []);

  async function loadData(patientId) {
    const [pRes, dRes, aRes, rRes] = await Promise.all([
      hcApi.getPatients(),
      hcApi.getDoctors(),
      hcApi.getAppointments(),
      hcApi.getRecords(patientId || ''),
    ]);
    if (pRes.ok) setPatients(pRes.data.data.patients);
    if (dRes.ok) setDoctors(dRes.data.data.doctors);
    if (aRes.ok) setAppointments(aRes.data.data.appointments);
    if (rRes.ok) setRecords(rRes.data.data.records);
  }

  async function filterPatient(pid) {
    setSelectedPatient(pid);
    if (pid) {
      const res = await hcApi.getRecords(pid);
      if (res.ok) setRecords(res.data.data.records);
    } else {
      const res = await hcApi.getRecords('');
      if (res.ok) setRecords(res.data.data.records);
    }
  }

  const set = k => e => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

  function addSymptom() {
    if (!f.newSymptom.trim()) return;
    setF({ ...f, symptoms: [...f.symptoms, f.newSymptom.trim()], newSymptom: '' });
    if (errors.symptoms) setErrors({ ...errors, symptoms: '' });
  }

  function removeSymptom(idx) {
    setF({ ...f, symptoms: f.symptoms.filter((_, i) => i !== idx) });
  }

  async function submit() {
    const e = {};
    if (!f.appointmentId) e.appointmentId = 'Please select an appointment.';
    if (!f.patientId)     e.patientId     = 'Please select a patient.';
    if (!f.doctorId)      e.doctorId      = 'Please select a doctor.';
    if (f.symptoms.length === 0) e.symptoms = 'At least one symptom is required.';
    if (!f.diagnosis.trim())     e.diagnosis = 'Diagnosis is required.';
    else if (f.diagnosis.trim().length < 10) e.diagnosis = 'Diagnosis must be at least 10 characters.';
    if (f.bp && !/^\d{2,3}\/\d{2,3}$/.test(f.bp)) e.bp = 'BP format must be XXX/XX (e.g. 120/80).';
    if (f.temperature && (parseFloat(f.temperature) < 95 || parseFloat(f.temperature) > 107)) e.temperature = 'Temperature must be between 95°F and 107°F.';
    if (f.weight && (parseFloat(f.weight) < 1 || parseFloat(f.weight) > 300)) e.weight = 'Weight must be between 1kg and 300kg.';
    if (f.pulse && (parseInt(f.pulse) < 30 || parseInt(f.pulse) > 250)) e.pulse = 'Pulse must be between 30 and 250 bpm.';

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await hcApi.createRecord({
      appointmentId: f.appointmentId,
      patientId:     f.patientId,
      doctorId:      f.doctorId,
      symptoms:      f.symptoms,
      diagnosis:     f.diagnosis,
      bp:            f.bp,
      temperature:   f.temperature,
      weight:        f.weight,
      pulse:         f.pulse,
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

    setSuccess(`✓ Medical record ${data.data.recordId} created successfully.`);
    setMode('list');
    loadData();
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

  const role = user?.role;

  return (
    <>
      <Head><title>LearnWithDD — Medical Records</title></Head>
      <HealthcareLayout
        requiredPage="medical-records"
        currentPage="Medical Records"
        title="Medical Records"
        subtitle="View and manage patient medical history"
      >
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={() => { setMode('list'); setSuccess(''); setSubmitError(''); }}
            style={{ padding: '8px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: mode === 'list' ? PURPLE : 'var(--white)', color: mode === 'list' ? '#fff' : 'var(--text2)', border: `1.5px solid ${mode === 'list' ? PURPLE : 'var(--border2)'}`, borderRadius: '7px', cursor: 'pointer' }}
          >📋 View Records</button>
          {['superadmin','admin','doctor'].includes(role) && (
            <button
              onClick={() => { setMode('create'); setSuccess(''); setSubmitError(''); setErrors({}); setF({ appointmentId:'', patientId:'', doctorId:'', symptoms:[], newSymptom:'', diagnosis:'', bp:'', temperature:'', weight:'', pulse:'', notes:'' }); }}
              style={{ padding: '8px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: mode === 'create' ? PURPLE : 'var(--white)', color: mode === 'create' ? '#fff' : 'var(--text2)', border: `1.5px solid ${mode === 'create' ? PURPLE : 'var(--border2)'}`, borderRadius: '7px', cursor: 'pointer' }}
            >+ New Record</button>
          )}
          {mode === 'list' && (
            <select
              value={selectedPatient}
              onChange={e => filterPatient(e.target.value)}
              style={{ padding: '7px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', border: '1.5px solid var(--border2)', borderRadius: '7px', background: 'var(--white)', cursor: 'pointer', minWidth: '200px' }}
            >
              <option value="">All patients</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </select>
          )}
        </div>

        {success && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid #bbf7d0', fontSize: '0.855rem', marginBottom: '16px', maxWidth: '720px' }}>
            {success}
          </div>
        )}

        {/* ── LIST MODE ─────────────────────────────────── */}
        {mode === 'list' && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '900px' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Medical Records</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{records.length} records</span>
            </div>
            {records.length === 0 ? (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text3)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📋</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>No medical records found.</div>
              </div>
            ) : (
              <table data-testid="records-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Record ID', 'Patient', 'Doctor', 'Date', 'Diagnosis', 'Vitals', 'Action'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={r.id}>
                      <td style={{ padding: '11px 16px', fontSize: '0.78rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.id}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.patientName}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.doctorName}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.date}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.82rem', color: 'var(--text)', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none', maxWidth: '200px' }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.diagnosis}</div>
                      </td>
                      <td style={{ padding: '11px 16px', fontSize: '0.78rem', color: 'var(--text3)', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        {r.bp && <span>BP:{r.bp} </span>}
                        {r.temperature && <span>T:{r.temperature}°F </span>}
                      </td>
                      <td style={{ padding: '11px 16px', borderBottom: i < records.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <button onClick={() => { setSelected(r); setMode('view'); }} style={{ padding: '4px 10px', fontFamily: "'Inter',sans-serif", fontSize: '0.75rem', fontWeight: 600, background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe', borderRadius: '5px', cursor: 'pointer' }}>View</button>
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
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)' }}>{selected.patientName}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>{selected.doctorName} · {selected.date}</div>
              </div>
              <button onClick={() => setMode('list')} style={{ padding: '6px 14px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1px solid var(--border2)', borderRadius: '7px', cursor: 'pointer' }}>← Back</button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', marginBottom: '8px' }}>Symptoms</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {selected.symptoms.map((s, i) => (
                  <span key={i} style={{ fontSize: '0.78rem', padding: '3px 10px', borderRadius: '20px', background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe', fontWeight: 500 }}>{s}</span>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', marginBottom: '6px' }}>Diagnosis</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.6, background: 'var(--bg)', padding: '12px', borderRadius: '8px' }}>{selected.diagnosis}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px', marginBottom: '16px' }}>
              {[
                ['Blood Pressure', selected.bp || '—'],
                ['Temperature',   selected.temperature ? `${selected.temperature}°F` : '—'],
                ['Weight',        selected.weight ? `${selected.weight}kg` : '—'],
                ['Pulse',         selected.pulse ? `${selected.pulse} bpm` : '—'],
              ].map(([k,v]) => (
                <div key={k} style={{ background: 'var(--bg)', borderRadius: '8px', padding: '10px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>{k}</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>{v}</div>
                </div>
              ))}
            </div>

            {selected.notes && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', marginBottom: '6px' }}>Doctor Notes</div>
                <div style={{ fontSize: '0.855rem', color: 'var(--text2)', lineHeight: 1.6, fontStyle: 'italic' }}>{selected.notes}</div>
              </div>
            )}
          </div>
        )}

        {/* ── CREATE MODE ───────────────────────────────── */}
        {mode === 'create' && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '680px' }}>

            {/* Bug notice */}
            <div style={{ padding: '8px 12px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: '7px', fontSize: '0.75rem', color: '#854d0e', marginBottom: '20px' }}>
              <span style={{ fontWeight: 700 }}>⚠ Bug:</span> BP field accepts 999/999 — no upper limit validation.
            </div>

            {submitError && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca', fontSize: '0.82rem', marginBottom: '16px' }}>⚠ {submitError}</div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Appointment <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-appointment" value={f.appointmentId} onChange={set('appointmentId')} style={{ ...inp('appointmentId'), cursor: 'pointer' }}>
                  <option value="">Select appointment</option>
                  {appointments.filter(a => ['scheduled','completed'].includes(a.status)).map(a => (
                    <option key={a.id} value={a.id}>{a.id} — {a.patientName} ({a.date})</option>
                  ))}
                </select>
                <FieldError field="appointmentId" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Patient <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-patient" value={f.patientId} onChange={set('patientId')} style={{ ...inp('patientId'), cursor: 'pointer' }}>
                  <option value="">Select patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
                <FieldError field="patientId" />
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Doctor <span style={{ color: 'var(--red)' }}>*</span></label>
              <select data-testid="select-doctor" value={f.doctorId} onChange={set('doctorId')} style={{ ...inp('doctorId'), cursor: 'pointer' }}>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <FieldError field="doctorId" />
            </div>

            {/* Symptoms */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>
                Symptoms <span style={{ color: 'var(--red)' }}>*</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 400, marginLeft: '6px' }}>Add one at a time</span>
              </label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  data-testid="input-symptom"
                  type="text"
                  placeholder="Type symptom and press Add"
                  value={f.newSymptom}
                  onChange={e => setF({ ...f, newSymptom: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && addSymptom()}
                  style={{ flex: 1, padding: '9px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '8px', outline: 'none' }}
                />
                <button onClick={addSymptom} style={{ padding: '9px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap' }}>+ Add</button>
              </div>
              {f.symptoms.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {f.symptoms.map((s, i) => (
                    <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', padding: '3px 10px', borderRadius: '20px', background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe' }}>
                      {s}
                      <span onClick={() => removeSymptom(i)} style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>×</span>
                    </span>
                  ))}
                </div>
              )}
              <FieldError field="symptoms" />
            </div>

            {/* Diagnosis */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Diagnosis <span style={{ color: 'var(--red)' }}>*</span></label>
              <textarea
                data-testid="input-diagnosis"
                placeholder="Enter detailed diagnosis (min 10 characters)"
                value={f.diagnosis}
                onChange={set('diagnosis')}
                rows={4}
                style={{ ...inp('diagnosis'), resize: 'vertical' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
                <FieldError field="diagnosis" />
                <span style={{ fontSize: '0.72rem', color: f.diagnosis.length > 480 ? 'var(--red)' : 'var(--text3)' }}>{f.diagnosis.length}/500</span>
              </div>
            </div>

            {/* Vitals */}
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Vital Signs (Optional)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px', marginBottom: '14px' }}>
              {[
                { key:'bp',          label:'Blood Pressure',  placeholder:'e.g. 120/80',  testId:'input-bp',          bug: true },
                { key:'temperature', label:'Temperature (°F)', placeholder:'e.g. 98.6',   testId:'input-temperature' },
                { key:'weight',      label:'Weight (kg)',      placeholder:'e.g. 70',      testId:'input-weight' },
                { key:'pulse',       label:'Pulse (bpm)',      placeholder:'e.g. 72',      testId:'input-pulse' },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
                    {field.label}
                    {field.bug && <span style={{ display: 'inline-flex', fontSize: '0.62rem', fontWeight: 600, padding: '1px 5px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '4px' }}>⚠</span>}
                  </label>
                  <input
                    data-testid={field.testId}
                    type="text"
                    placeholder={field.placeholder}
                    value={f[field.key]}
                    onChange={set(field.key)}
                    style={{ ...inp(field.key), padding: '7px 10px', fontSize: '0.82rem' }}
                  />
                  <FieldError field={field.key} />
                </div>
              ))}
            </div>

            {/* Notes */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)', marginBottom: '5px' }}>Doctor Notes</label>
              <textarea
                data-testid="input-notes"
                placeholder="Additional notes or instructions..."
                value={f.notes}
                onChange={set('notes')}
                rows={3}
                style={{ ...inp('notes'), resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button data-testid="btn-submit" onClick={submit} disabled={loading} style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}>
                {loading ? 'Saving...' : 'Save Medical Record'}
              </button>
              <button onClick={() => setMode('list')} style={{ flex: 1, padding: '11px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        )}

      </HealthcareLayout>
    </>
  );
}