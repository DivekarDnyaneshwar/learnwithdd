import { useState, useEffect } from 'react';
import Head from 'next/head';
import HealthcareLayout from '../../components/HealthcareLayout';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function Billing() {
  const [bills, setBills]         = useState([]);
  const [patients, setPatients]   = useState([]);
  const [doctors, setDoctors]     = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [user, setUser]     = useState(null);
  const [mode, setMode]     = useState('list');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess]   = useState('');

  const [f, setF] = useState({
    appointmentId:'', patientId:'', doctorId:'',
    items:[{ description:'', amount:'' }],
    discount:'0', discountReason:'', paymentMode:'',
  });

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_hc_user');
    if (userData) setUser(JSON.parse(userData));
    loadData();
  }, []);

  async function loadData() {
    const [bRes, pRes, dRes, aRes] = await Promise.all([
      hcApi.getBills(),
      hcApi.getPatients(),
      hcApi.getDoctors(),
      hcApi.getAppointments(),
    ]);
    if (bRes.ok) setBills(bRes.data.data.bills);
    if (pRes.ok) setPatients(pRes.data.data.patients);
    if (dRes.ok) setDoctors(dRes.data.data.doctors);
    if (aRes.ok) setAppointments(aRes.data.data.appointments);
  }

  const set = k => e => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: '' });
    setSubmitError('');
  };

  function setItem(idx, key, val) {
    const items = [...f.items];
    items[idx] = { ...items[idx], [key]: val };
    setF({ ...f, items });
  }

  function addItem() {
    setF({ ...f, items: [...f.items, { description:'', amount:'' }] });
  }

  function removeItem(idx) {
    if (f.items.length === 1) return;
    setF({ ...f, items: f.items.filter((_, i) => i !== idx) });
  }

  // Live calculation
  const subtotal = f.items.reduce((s, item) => s + (parseFloat(item.amount) || 0), 0);
  const discount = parseFloat(f.discount) || 0;
  const afterDiscount = subtotal - discount;
  const gst = parseFloat((afterDiscount * 0.18).toFixed(2));
  const total = parseFloat((afterDiscount + gst).toFixed(2));

  async function submit() {
    const e = {};
    if (!f.appointmentId) e.appointmentId = 'Please select an appointment.';
    if (!f.patientId)     e.patientId     = 'Please select a patient.';
    if (!f.doctorId)      e.doctorId      = 'Please select a doctor.';
    if (!f.paymentMode)   e.paymentMode   = 'Please select a payment mode.';

    f.items.forEach((item, idx) => {
      if (!item.description.trim()) e[`item_${idx}_description`] = `Item ${idx+1}: Description required.`;
      if (!item.amount || parseFloat(item.amount) <= 0) e[`item_${idx}_amount`] = `Item ${idx+1}: Amount must be positive.`;
    });

    if (Object.keys(e).length > 0) { setErrors(e); return; }

    setLoading(true);
    const { ok, data } = await hcApi.createBill({
      appointmentId: f.appointmentId,
      patientId:     f.patientId,
      doctorId:      f.doctorId,
      items:         f.items.map(i => ({ description: i.description, amount: parseFloat(i.amount) })),
      discount:      discount,
      discountReason: f.discountReason,
      paymentMode:   f.paymentMode,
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

    setSuccess(`✓ Bill ${data.data.billId} generated. Total: ₹${data.data.totalAmount.toLocaleString('en-IN')}.`);
    setMode('list');
    loadData();
  }

  const inp = field => ({
    width: '100%', padding: '8px 10px',
    fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)',
    border: `1.5px solid ${errors[field] ? 'var(--red)' : 'var(--border2)'}`,
    borderRadius: '7px', background: 'var(--white)', outline: 'none',
  });

  const FieldError = ({ field }) => errors[field]
    ? <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '3px' }}>⚠ {errors[field]}</div>
    : null;

  const role = user?.role;

  return (
    <>
      <Head><title>LearnWithDD — Billing</title></Head>
      <HealthcareLayout
        requiredPage="billing"
        currentPage="Billing"
        title="Billing"
        subtitle="View and generate patient bills"
      >
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button onClick={() => { setMode('list'); setSuccess(''); }} style={{ padding: '8px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: mode === 'list' ? PURPLE : 'var(--white)', color: mode === 'list' ? '#fff' : 'var(--text2)', border: `1.5px solid ${mode === 'list' ? PURPLE : 'var(--border2)'}`, borderRadius: '7px', cursor: 'pointer' }}>
            🧾 View Bills
          </button>
          {['superadmin','admin'].includes(role) && (
            <button onClick={() => { setMode('create'); setSuccess(''); setErrors({}); setSubmitError(''); setF({ appointmentId:'', patientId:'', doctorId:'', items:[{ description:'', amount:'' }], discount:'0', discountReason:'', paymentMode:'' }); }} style={{ padding: '8px 16px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', fontWeight: 600, background: mode === 'create' ? PURPLE : 'var(--white)', color: mode === 'create' ? '#fff' : 'var(--text2)', border: `1.5px solid ${mode === 'create' ? PURPLE : 'var(--border2)'}`, borderRadius: '7px', cursor: 'pointer' }}>
              + Generate Bill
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
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>All Bills</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{bills.length} records</span>
            </div>
            {bills.length === 0 ? (
              <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text3)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🧾</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>No bills found.</div>
              </div>
            ) : (
              <table data-testid="bills-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Bill ID', 'Patient', 'Doctor', 'Date', 'Amount', 'Payment', 'Status', 'Action'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bills.map((b, i) => (
                    <tr key={b.id}>
                      <td style={{ padding: '11px 16px', fontSize: '0.78rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.id}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.patientName}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.doctorName}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.date}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', fontWeight: 600, color: b.totalAmount < 0 ? 'var(--red)' : 'var(--text)', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '11px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none', textTransform: 'capitalize' }}>{b.paymentMode}</td>
                      <td style={{ padding: '11px 16px', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: b.status === 'paid' ? 'var(--green-lt)' : 'var(--red-lt)', color: b.status === 'paid' ? 'var(--green)' : 'var(--red)' }}>{b.status}</span>
                      </td>
                      <td style={{ padding: '11px 16px', borderBottom: i < bills.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <button onClick={() => { setSelected(b); setMode('view'); }} style={{ padding: '4px 10px', fontFamily: "'Inter',sans-serif", fontSize: '0.75rem', fontWeight: 600, background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe', borderRadius: '5px', cursor: 'pointer' }}>View</button>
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
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '560px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.78rem', color: 'var(--text3)', marginBottom: '4px' }}>{selected.id}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>{selected.patientName}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>{selected.doctorName} · {selected.date}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: selected.totalAmount < 0 ? 'var(--red)' : PURPLE }}>₹{selected.totalAmount?.toLocaleString('en-IN')}</div>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: selected.status === 'paid' ? 'var(--green-lt)' : 'var(--red-lt)', color: selected.status === 'paid' ? 'var(--green)' : 'var(--red)' }}>{selected.status}</span>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              {selected.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < selected.items.length - 1 ? '1px solid var(--border)' : 'none', fontSize: '0.855rem' }}>
                  <span style={{ color: 'var(--text2)' }}>{item.description}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text)' }}>₹{item.amount?.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {[
              ['Subtotal',       `₹${selected.subtotal?.toLocaleString('en-IN')}`],
              ['Discount',       `-₹${selected.discount?.toLocaleString('en-IN')}`],
              ['GST (18%)',      `₹${selected.gst?.toLocaleString('en-IN')}`],
              ['Total Amount',   `₹${selected.totalAmount?.toLocaleString('en-IN')}`],
              ['Payment Mode',   selected.paymentMode],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: k === 'Total Amount' ? '2px solid var(--border)' : 'none', fontSize: k === 'Total Amount' ? '0.9rem' : '0.82rem', fontWeight: k === 'Total Amount' ? 700 : 400 }}>
                <span style={{ color: k === 'Total Amount' ? 'var(--text)' : 'var(--text3)' }}>{k}</span>
                <span style={{ color: k === 'Total Amount' ? PURPLE : 'var(--text2)' }}>{v}</span>
              </div>
            ))}

            <button onClick={() => setMode('list')} style={{ width: '100%', marginTop: '16px', padding: '9px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer' }}>← Back to Bills</button>
          </div>
        )}

        {/* ── CREATE MODE ───────────────────────────────── */}
        {mode === 'create' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', maxWidth: '900px', alignItems: 'start' }}>

            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px' }}>

              {/* Bug notice */}
              <div style={{ padding: '8px 12px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: '7px', fontSize: '0.75rem', color: '#854d0e', marginBottom: '16px' }}>
                <span style={{ fontWeight: 700 }}>⚠ Bug:</span> Discount greater than subtotal is accepted, resulting in a negative total bill.
              </div>

              {submitError && (
                <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--red-lt)', color: 'var(--red)', border: '1px solid #fecaca', fontSize: '0.82rem', marginBottom: '14px' }}>⚠ {submitError}</div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Appointment <span style={{ color: 'var(--red)' }}>*</span></label>
                  <select data-testid="select-appointment" value={f.appointmentId} onChange={set('appointmentId')} style={{ ...inp('appointmentId'), cursor: 'pointer' }}>
                    <option value="">Select</option>
                    {appointments.map(a => <option key={a.id} value={a.id}>{a.id}</option>)}
                  </select>
                  <FieldError field="appointmentId" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Patient <span style={{ color: 'var(--red)' }}>*</span></label>
                  <select data-testid="select-patient" value={f.patientId} onChange={set('patientId')} style={{ ...inp('patientId'), cursor: 'pointer' }}>
                    <option value="">Select</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                  </select>
                  <FieldError field="patientId" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Doctor <span style={{ color: 'var(--red)' }}>*</span></label>
                  <select data-testid="select-doctor" value={f.doctorId} onChange={set('doctorId')} style={{ ...inp('doctorId'), cursor: 'pointer' }}>
                    <option value="">Select</option>
                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <FieldError field="doctorId" />
                </div>
              </div>

              {/* Billing items */}
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', marginBottom: '10px' }}>Billing Items</div>
              {f.items.map((item, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '8px', marginBottom: '8px', alignItems: 'start' }}>
                  <div>
                    <input data-testid={`input-item-${idx}-desc`} type="text" placeholder="Description" value={item.description} onChange={e => setItem(idx,'description',e.target.value)} style={inp(`item_${idx}_description`)} />
                    <FieldError field={`item_${idx}_description`} />
                  </div>
                  <div>
                    <input data-testid={`input-item-${idx}-amount`} type="number" placeholder="Amount ₹" value={item.amount} onChange={e => setItem(idx,'amount',e.target.value)} style={inp(`item_${idx}_amount`)} />
                    <FieldError field={`item_${idx}_amount`} />
                  </div>
                  <button onClick={() => removeItem(idx)} disabled={f.items.length === 1} style={{ padding: '8px 10px', fontFamily: "'Inter',sans-serif", fontSize: '0.82rem', background: f.items.length === 1 ? 'var(--bg)' : 'var(--red-lt)', color: f.items.length === 1 ? 'var(--text3)' : 'var(--red)', border: `1px solid ${f.items.length === 1 ? 'var(--border)' : '#fecaca'}`, borderRadius: '7px', cursor: f.items.length === 1 ? 'not-allowed' : 'pointer' }}>✕</button>
                </div>
              ))}
              <button onClick={addItem} style={{ width: '100%', padding: '7px', fontFamily: "'Inter',sans-serif", fontSize: '0.78rem', fontWeight: 600, background: '#f5f3ff', color: PURPLE, border: '1.5px dashed #ede9fe', borderRadius: '7px', cursor: 'pointer', marginBottom: '14px' }}>+ Add Item</button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>
                    Discount (₹)
                    <span style={{ display: 'inline-flex', fontSize: '0.62rem', fontWeight: 600, padding: '1px 5px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '6px' }}>⚠ Bug</span>
                  </label>
                  <input data-testid="input-discount" type="number" min="0" placeholder="0" value={f.discount} onChange={set('discount')} style={inp('discount')} />
                  <FieldError field="discount" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Discount Reason</label>
                  <input data-testid="input-discount-reason" type="text" placeholder="e.g. Senior citizen" value={f.discountReason} onChange={set('discountReason')} style={inp('discountReason')} />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)', marginBottom: '4px' }}>Payment Mode <span style={{ color: 'var(--red)' }}>*</span></label>
                <select data-testid="select-payment-mode" value={f.paymentMode} onChange={set('paymentMode')} style={{ ...inp('paymentMode'), cursor: 'pointer' }}>
                  <option value="">Select payment mode</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                  <option value="netbanking">Net Banking</option>
                  <option value="cheque">Cheque</option>
                  <option value="insurance">Insurance</option>
                </select>
                <FieldError field="paymentMode" />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button data-testid="btn-submit" onClick={submit} disabled={loading} style={{ flex: 1, padding: '10px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: loading ? '#a78bfa' : PURPLE, color: '#fff', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'Generating...' : 'Generate Bill'}
                </button>
                <button onClick={() => setMode('list')} style={{ flex: 1, padding: '10px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>

            {/* Live bill preview */}
            <div style={{ background: 'var(--white)', border: '1.5px solid #ede9fe', borderRadius: '12px', padding: '24px', position: 'sticky', top: '70px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: PURPLE, textTransform: 'uppercase', marginBottom: '16px' }}>Live Bill Preview</div>
              {f.items.filter(i => i.description || i.amount).map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.82rem', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text2)' }}>{item.description || `Item ${i+1}`}</span>
                  <span style={{ fontWeight: 500 }}>₹{parseFloat(item.amount || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div style={{ padding: '10px 0', marginTop: '4px' }}>
                {[
                  ['Subtotal',     `₹${subtotal.toLocaleString('en-IN')}`,   false],
                  ['Discount',     `-₹${discount.toLocaleString('en-IN')}`,  discount > subtotal],
                  ['After Discount',`₹${afterDiscount.toLocaleString('en-IN')}`, afterDiscount < 0],
                  ['GST (18%)',    `₹${gst.toLocaleString('en-IN')}`,        false],
                ].map(([k, v, warn]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text3)' }}>{k}</span>
                    <span style={{ color: warn ? 'var(--red)' : 'var(--text2)' }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 700, borderTop: '2px solid var(--border)', paddingTop: '10px', marginTop: '4px' }}>
                  <span style={{ color: 'var(--text)' }}>Total</span>
                  <span style={{ color: total < 0 ? 'var(--red)' : PURPLE }}>₹{total.toLocaleString('en-IN')}</span>
                </div>
                {total < 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--red)', marginTop: '6px', padding: '6px 8px', background: 'var(--red-lt)', borderRadius: '5px' }}>
                    ⚠ Bug: Negative total — discount exceeds subtotal.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </HealthcareLayout>
    </>
  );
}