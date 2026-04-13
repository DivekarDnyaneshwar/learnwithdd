import { useState } from 'react';
import Head from 'next/head';
import InsuranceLayout from '../../components/InsuranceLayout';
import { FormGroup, Label, Input, BtnPrimary, Alert } from '../../components/FormComponents';

const samplePolicies = {
  'POL10021': { id: 'POL10021', holder: 'Amit Sharma',  type: 'Life',   coverage: 500000, premium: 12000, tenure: 20, startDate: '2024-01-10', endDate: '2044-01-10', status: 'Active',  mobile: '9876543210', email: 'amit@email.com',  nominee: 'Sunita Sharma', relation: 'Spouse' },
  'POL10020': { id: 'POL10020', holder: 'Priya Nair',   type: 'Health', coverage: 300000, premium: 8500,  tenure: 1,  startDate: '2025-12-22', endDate: '2026-12-22', status: 'Active',  mobile: '9765432109', email: 'priya@email.com',  nominee: 'Ramesh Nair',   relation: 'Parent' },
  'POL10019': { id: 'POL10019', holder: 'Rahul Mehta',  type: 'Motor',  coverage: 200000, premium: 5200,  tenure: 1,  startDate: '2025-03-15', endDate: '2026-03-15', status: 'Expired', mobile: '9654321098', email: 'rahul@email.com',  nominee: '',              relation: '' },
};

export default function ViewPolicy() {
  const [policyId, setPolicyId] = useState('');
  const [alert, setAlert] = useState(null);
  const [policy, setPolicy] = useState(null);

  function search() {
    if (!policyId.trim()) {
      setAlert({ type: 'error', msg: '⚠ Please enter a Policy ID.' });
      return;
    }
    const found = samplePolicies[policyId.trim().toUpperCase()];
    if (!found) {
      setAlert({ type: 'error', msg: `⚠ Policy ${policyId.toUpperCase()} not found.` });
      setPolicy(null);
      return;
    }
    setAlert(null);
    setPolicy(found);
  }

  const statusColor = {
    Active:  { bg: 'var(--green-lt)', color: 'var(--green)' },
    Expired: { bg: 'var(--red-lt)',   color: 'var(--red)' },
    Pending: { bg: '#fef9c3',         color: '#854d0e' },
  };

  return (
    <>
      <Head><title>LearnWithDD — View Policy</title></Head>
      <InsuranceLayout currentPage="View Policy" title="View Policy Details" subtitle="Search for a policy by Policy ID">

        <Alert type="info">ℹ Try: POL10021, POL10020, or POL10019</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Search */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px', maxWidth: '480px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <FormGroup>
              <Label required>Policy ID</Label>
              <Input id="policy-id" name="policy_id" testId="input-policy-id" placeholder="e.g. POL10021" value={policyId} onChange={e => setPolicyId(e.target.value)} />
            </FormGroup>
          </div>
          <button
            data-testid="btn-search"
            onClick={search}
            style={{ padding: '9px 20px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: '#0f766e', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: '16px' }}
          >Search</button>
        </div>

        {/* Policy Details */}
        {policy && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '28px', maxWidth: '620px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.8rem', color: 'var(--text3)', marginBottom: '4px' }}>{policy.id}</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)' }}>{policy.holder}</div>
                <div style={{ fontSize: '0.855rem', color: 'var(--text2)', marginTop: '2px' }}>{policy.type} Insurance</div>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, padding: '5px 14px', borderRadius: '20px', ...statusColor[policy.status] }}>
                {policy.status}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[
                ['Coverage Amount', `₹${policy.coverage.toLocaleString('en-IN')}`],
                ['Annual Premium',  `₹${policy.premium.toLocaleString('en-IN')}`],
                ['Tenure',          `${policy.tenure} year${policy.tenure > 1 ? 's' : ''}`],
                ['Start Date',      policy.startDate],
                ['End Date',        policy.endDate],
                ['Mobile',          policy.mobile],
                ['Email',           policy.email],
                ['Nominee',         policy.nominee || '—'],
                ['Relation',        policy.relation || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '12px', background: 'var(--bg)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text3)', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{k}</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)' }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
              <button
                data-testid="btn-edit"
                style={{ flex: 1, padding: '9px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: 'var(--white)', color: '#0f766e', border: '1.5px solid #0f766e', borderRadius: '8px', cursor: 'pointer' }}
              >Edit Policy</button>
              <button
                data-testid="btn-claim"
                onClick={() => window.location.href = '/insurance/submit-claim'}
                style={{ flex: 1, padding: '9px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: '#0f766e', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >Submit Claim</button>
            </div>
          </div>
        )}

      </InsuranceLayout>
    </>
  );
}