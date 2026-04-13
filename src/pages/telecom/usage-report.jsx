import { useState } from 'react';
import Head from 'next/head';
import TelecomLayout from '../../components/TelecomLayout';
import { FormGroup, Label, Input, Alert } from '../../components/FormComponents';
import { telecomApi } from '../../lib/telecomApiClient';

const TEAL = '#ea580c';

export default function UsageReport() {
  const [customerId, setCustomerId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  async function loadReport() {
    if (!customerId.trim()) {
      setAlert({ type: 'error', msg: '⚠ Customer ID is required.' });
      return;
    }

    // BUG: date range end before start is accepted — intentional
    // Real app: if (from && to && from > to) { setAlert error; return; }

    setLoading(true);
    setAlert(null);
    setReport(null);

    const { ok, data } = await telecomApi.getUsage(customerId.trim(), from, to);
    setLoading(false);

    if (!ok) {
      setAlert({ type: 'error', msg: `⚠ ${data.message}` });
      return;
    }

    setReport(data.data);
  }

  function ProgressBar({ value, max, color }) {
    const pct = Math.min(100, Math.round((value / max) * 100));
    const overLimit = value > max;
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '5px' }}>
          <span style={{ color: 'var(--text2)' }}>{value} / {max}</span>
          <span style={{ fontWeight: 600, color: overLimit ? 'var(--red)' : color }}>{pct}%{overLimit ? ' (Exceeded)' : ''}</span>
        </div>
        <div style={{ height: '6px', background: 'var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: overLimit ? 'var(--red)' : color, borderRadius: '10px', transition: 'width 0.4s ease' }} />
        </div>
      </div>
    );
  }

  return (
    <>
      <Head><title>LearnWithDD — Usage Report</title></Head>
      <TelecomLayout currentPage="Usage Report" title="Usage Report" subtitle="View data, call and SMS usage for any customer">

        <div style={{ background: 'var(--green-lt)', border: '1.5px solid #bbf7d0', borderRadius: '10px', padding: '14px 20px', maxWidth: '720px', marginBottom: '20px', fontSize: '0.875rem', color: 'var(--green)', fontWeight: 600 }}>
          ✓ Telecom app complete — all 7 pages visited!
        </div>

        <Alert type="info">ℹ Enter a Customer ID and optional date range to view usage. Try: TEL001, TEL002</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Search form */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px', maxWidth: '720px', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', alignItems: 'flex-end' }}>
            <FormGroup>
              <Label required>Customer ID</Label>
              <Input id="customer-id" name="customer_id" testId="input-customer-id" placeholder="e.g. TEL001" value={customerId} onChange={e => setCustomerId(e.target.value)} />
            </FormGroup>
            <FormGroup>
              <Label bug>From Date</Label>
              <Input id="from-date" name="from_date" type="date" testId="input-from-date" value={from} onChange={e => setFrom(e.target.value)} />
            </FormGroup>
            <FormGroup>
              <Label>To Date</Label>
              <Input id="to-date" name="to_date" type="date" testId="input-to-date" value={to} onChange={e => setTo(e.target.value)} />
            </FormGroup>
            <div style={{ marginBottom: '16px' }}>
              <button
                data-testid="btn-load"
                onClick={loadReport}
                disabled={loading}
                style={{ padding: '9px 20px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: loading ? '#fdba74' : TEAL, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >{loading ? 'Loading...' : 'Load Report'}</button>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#854d0e', background: '#fef9c3', border: '1px solid #fde047', borderRadius: '6px', padding: '6px 10px', marginTop: '4px' }}>
            ⚠ Bug: date range where From is after To is accepted without validation.
          </div>
        </div>

        {/* Report */}
        {report && (
          <div style={{ maxWidth: '720px' }}>

            {/* Customer header */}
            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '20px 24px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>{report.customer.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>{report.customer.id} · {report.customer.mobile} · {report.customer.plan} Plan</div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                {[
                  ['Data Used', `${report.summary.totalData}GB`, TEAL],
                  ['Calls', `${report.summary.totalCalls} min`, 'var(--blue)'],
                  ['SMS', `${report.summary.totalSms}`, 'var(--green)'],
                ].map(([k, v, c]) => (
                  <div key={k} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: c }}>{v}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{k}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Usage bars */}
            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text)', marginBottom: '20px' }}>Plan Usage Summary</div>
              <div style={{ display: 'grid', gap: '20px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '8px' }}>📶 Data (GB)</div>
                  <ProgressBar value={report.summary.totalData} max={report.customer.dataLimit} color={TEAL} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '8px' }}>📞 Call Minutes</div>
                  <ProgressBar value={report.summary.totalCalls} max={report.customer.callLimit} color="var(--blue)" />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '8px' }}>💬 SMS Count</div>
                  <ProgressBar value={report.summary.totalSms} max={report.customer.smsLimit} color="var(--green)" />
                </div>
              </div>
            </div>

            {/* Daily records */}
            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Daily Usage Records</span>
              </div>
              {report.records.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text3)', fontSize: '0.875rem' }}>No usage records found for this period.</div>
              ) : (
                <table data-testid="usage-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Date', 'Data (GB)', 'Call (min)', 'SMS', 'Type'].map(h => (
                        <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.records.map((r, i) => (
                      <tr key={r.id}>
                        <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < report.records.length - 1 ? '1px solid var(--border)' : 'none', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.8rem' }}>{r.date}</td>
                        <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < report.records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.dataUsed}</td>
                        <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < report.records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.callMinutes}</td>
                        <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < report.records.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.smsCount}</td>
                        <td style={{ padding: '10px 20px', fontSize: '0.855rem', borderBottom: i < report.records.length - 1 ? '1px solid var(--border)' : 'none' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: '#fff7ed', color: TEAL }}>{r.type}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

      </TelecomLayout>
    </>
  );
}