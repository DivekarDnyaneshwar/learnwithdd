import { useState, useEffect } from 'react';
import Head from 'next/head';
import TelecomLayout from '../../components/TelecomLayout';
import { Alert } from '../../components/FormComponents';
import { telecomApi } from '../../lib/telecomApiClient';

const TEAL = '#ea580c';

export default function ManageTariff() {
  const [tariffs, setTariffs] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTariffs();
  }, []);

  async function loadTariffs() {
    const { ok, data } = await telecomApi.getTariffs();
    if (ok) setTariffs(data.data.tariffs);
  }

  function startEdit(tariff) {
    setEditing(tariff.id);
    setForm({
      dataRate:   tariff.dataRate,
      callRate:   tariff.callRate,
      smsRate:    tariff.smsRate,
      discountPct:tariff.discountPct,
      validFrom:  tariff.validFrom,
      validTo:    tariff.validTo,
    });
    setAlert(null);
  }

  async function saveEdit(tariffId) {
    setLoading(true);
    const { ok, data } = await telecomApi.updateTariff({ tariffId, ...form });
    setLoading(false);

    if (!ok) {
      setAlert({ type: 'error', msg: `⚠ ${data.message}` });
      return;
    }

    setAlert({ type: 'success', msg: '✓ Tariff updated successfully.' });
    setEditing(null);
    loadTariffs();
  }

  const inputStyle = {
    padding: '6px 10px', fontFamily: "'Inter',sans-serif", fontSize: '0.855rem',
    color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '7px',
    background: 'var(--white)', outline: 'none', width: '90px',
  };

  return (
    <>
      <Head><title>LearnWithDD — Manage Tariff</title></Head>
      <TelecomLayout currentPage="Manage Tariff" title="Manage Tariff Rates" subtitle="Update data, call, and SMS rates per plan">

        <Alert type="info">ℹ Edit rates for each plan. Click Edit to modify, then Save to apply changes.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '900px' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Tariff Configuration</span>
            <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' }}>⚠ Bug: negative discount accepted</span>
          </div>
          <table data-testid="tariff-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Plan', 'Data Rate (₹/MB)', 'Call Rate (₹/min)', 'SMS Rate (₹/sms)', 'Discount %', 'Valid From', 'Valid To', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tariffs.map((t, i) => (
                <tr key={t.id}>
                  <td style={{ padding: '12px 16px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.planName}</td>
                  {editing === t.id ? (
                    <>
                      {['dataRate','callRate','smsRate','discountPct'].map(field => (
                        <td key={field} style={{ padding: '8px 16px', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                          <input
                            data-testid={`input-${field}-${t.id}`}
                            type="number" step="0.01"
                            value={form[field]}
                            onChange={e => setForm({ ...form, [field]: e.target.value })}
                            style={{ ...inputStyle, border: field === 'discountPct' ? '1.5px solid #fde047' : '1.5px solid var(--border2)' }}
                          />
                          {field === 'discountPct' && (
                            <div style={{ fontSize: '0.68rem', color: '#854d0e', marginTop: '3px' }}>Bug: negative allowed</div>
                          )}
                        </td>
                      ))}
                      <td style={{ padding: '8px 16px', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <input data-testid={`input-validFrom-${t.id}`} type="date" value={form.validFrom} onChange={e => setForm({ ...form, validFrom: e.target.value })} style={{ ...inputStyle, width: '120px' }} />
                      </td>
                      <td style={{ padding: '8px 16px', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <input data-testid={`input-validTo-${t.id}`} type="date" value={form.validTo} onChange={e => setForm({ ...form, validTo: e.target.value })} style={{ ...inputStyle, width: '120px' }} />
                      </td>
                      <td style={{ padding: '8px 16px', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button data-testid={`btn-save-${t.id}`} onClick={() => saveEdit(t.id)} disabled={loading} style={{ padding: '5px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: TEAL, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Save</button>
                          <button onClick={() => setEditing(null)} style={{ padding: '5px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1px solid var(--border2)', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '12px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{t.dataRate}</td>
                      <td style={{ padding: '12px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{t.callRate}</td>
                      <td style={{ padding: '12px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{t.smsRate}</td>
                      <td style={{ padding: '12px 16px', fontSize: '0.855rem', fontWeight: 600, color: t.discountPct < 0 ? 'var(--red)' : 'var(--text)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.discountPct}%</td>
                      <td style={{ padding: '12px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.validFrom}</td>
                      <td style={{ padding: '12px 16px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.validTo}</td>
                      <td style={{ padding: '12px 16px', borderBottom: i < tariffs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <button data-testid={`btn-edit-${t.id}`} onClick={() => startEdit(t)} style={{ padding: '5px 14px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: '#fff7ed', color: TEAL, border: `1.5px solid #fed7aa`, borderRadius: '6px', cursor: 'pointer' }}>Edit</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </TelecomLayout>
    </>
  );
}