import { useState } from 'react';
import Head from 'next/head';
import InsuranceLayout from '../../components/InsuranceLayout';
import { FormGroup, Label, Input, Alert } from '../../components/FormComponents';

const sampleClaims = {
  'CLM10021': { id: 'CLM10021', policyId: 'POL10021', holder: 'Amit Sharma',  type: 'Medical Expenses',  amount: 45000,  incidentDate: '2026-03-10', submittedDate: '2026-03-12', status: 'Approved',   remarks: 'Claim verified and approved.' },
  'CLM10020': { id: 'CLM10020', policyId: 'POL10020', holder: 'Priya Nair',   type: 'Accident',          amount: 28000,  incidentDate: '2026-04-01', submittedDate: '2026-04-03', status: 'Under Review', remarks: 'Documents under verification.' },
  'CLM10019': { id: 'CLM10019', policyId: 'POL10019', holder: 'Rahul Mehta',  type: 'Fire Damage',       amount: 120000, incidentDate: '2026-02-20', submittedDate: '2026-02-22', status: 'Rejected',  remarks: 'Policy was expired at time of incident.' },
  'CLM10018': { id: 'CLM10018', policyId: 'POL10021', holder: 'Amit Sharma',  type: 'Natural Disaster',  amount: 15000,  incidentDate: '2026-01-05', submittedDate: '2026-01-07', status: 'Pending',   remarks: 'Awaiting additional documents.' },
};

const allClaims = Object.values(sampleClaims);

const statusStyle = {
  'Approved':     { bg: 'var(--green-lt)', color: 'var(--green)' },
  'Rejected':     { bg: 'var(--red-lt)',   color: 'var(--red)' },
  'Under Review': { bg: 'var(--blue-lt)',  color: 'var(--blue)' },
  'Pending':      { bg: '#fef9c3',         color: '#854d0e' },
};

export default function ClaimStatus() {
  const [claimId, setClaimId] = useState('');
  const [alert, setAlert] = useState(null);
  const [result, setResult] = useState(null);
  const [showAll, setShowAll] = useState(true);

  function search() {
    if (!claimId.trim()) {
      setAlert({ type: 'error', msg: '⚠ Please enter a Claim ID.' });
      return;
    }
    const found = sampleClaims[claimId.trim().toUpperCase()];
    if (!found) {
      setAlert({ type: 'error', msg: `⚠ Claim ${claimId.toUpperCase()} not found.` });
      setResult(null);
      return;
    }
    setAlert(null);
    setResult(found);
    setShowAll(false);
  }

  function showAllClaims() {
    setResult(null);
    setClaimId('');
    setAlert(null);
    setShowAll(true);
  }

  return (
    <>
      <Head><title>LearnWithDD — Claim Status</title></Head>
      <InsuranceLayout currentPage="Claim Status" title="Claim Status Tracker" subtitle="Track the status of submitted insurance claims">

        <div style={{ background: 'var(--green-lt)', border: '1.5px solid #bbf7d0', borderRadius: '10px', padding: '14px 20px', maxWidth: '620px', marginBottom: '20px', fontSize: '0.875rem', color: 'var(--green)', fontWeight: 600 }}>
          ✓ Insurance app complete — all 7 pages visited!
        </div>

        <Alert type="info">ℹ Try: CLM10021, CLM10020, CLM10019, or CLM10018</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Search */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px', maxWidth: '480px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <FormGroup>
              <Label>Claim ID</Label>
              <Input id="claim-id" name="claim_id" testId="input-claim-id" placeholder="e.g. CLM10021" value={claimId} onChange={e => setClaimId(e.target.value)} />
            </FormGroup>
          </div>
          <button data-testid="btn-search" onClick={search} style={{ padding: '9px 20px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: '#0f766e', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: '16px' }}>Search</button>
          <button onClick={showAllClaims} style={{ padding: '9px 20px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: 'var(--bg)', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: '16px' }}>Show All</button>
        </div>

        {/* Single claim detail */}
        {result && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '580px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.8rem', color: 'var(--text3)', marginBottom: '4px' }}>{result.id}</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)' }}>{result.holder}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text2)', marginTop: '2px' }}>Policy: {result.policyId} · {result.type}</div>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, padding: '5px 14px', borderRadius: '20px', ...statusStyle[result.status] }}>
                {result.status}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              {[
                ['Claim Amount',    `₹${result.amount.toLocaleString('en-IN')}`],
                ['Incident Date',   result.incidentDate],
                ['Submitted Date',  result.submittedDate],
                ['Current Status',  result.status],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '10px', background: 'var(--bg)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 500, marginBottom: '3px', textTransform: 'uppercase' }}>{k}</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ background: 'var(--bg)', borderRadius: '8px', padding: '12px', fontSize: '0.855rem', color: 'var(--text2)' }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>Remarks: </span>{result.remarks}
            </div>
          </div>
        )}

        {/* All claims table */}
        {showAll && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '800px' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>All Claims</span>
            </div>
            <table data-testid="claims-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Claim ID', 'Policy ID', 'Holder', 'Type', 'Amount', 'Status'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allClaims.map((c, i) => (
                  <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => { setResult(c); setShowAll(false); setClaimId(c.id); }}>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', color: 'var(--text2)', borderBottom: i < allClaims.length - 1 ? '1px solid var(--border)' : 'none', fontFamily: "'JetBrains Mono',monospace" }}>{c.id}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', color: 'var(--text2)', borderBottom: i < allClaims.length - 1 ? '1px solid var(--border)' : 'none', fontFamily: "'JetBrains Mono',monospace" }}>{c.policyId}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < allClaims.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.holder}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < allClaims.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.type}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < allClaims.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{c.amount.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', borderBottom: i < allClaims.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', ...statusStyle[c.status] }}>{c.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </InsuranceLayout>
    </>
  );
}