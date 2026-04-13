import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InsuranceLayout from '../../components/InsuranceLayout';
import { FormCard, FormGroup, FormRow, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

const expiredPolicies = ['POL10019'];

export default function SubmitClaim() {
  const router = useRouter();
  const [f, setF] = useState({ policyId: '', claimType: '', incidentDate: '', claimAmount: '', description: '', documents: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  function submit() {
    if (!f.policyId.trim() || !f.claimType || !f.incidentDate || !f.claimAmount || !f.description.trim()) {
      setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
      return;
    }

    const claimAmt = parseFloat(f.claimAmount);
    if (isNaN(claimAmt) || claimAmt <= 0) {
      setAlert({ type: 'error', msg: '⚠ Claim amount must be a positive number.' });
      return;
    }

    // BUG: claim on expired policy should be rejected but goes through
    const isExpired = expiredPolicies.includes(f.policyId.trim().toUpperCase());
    if (isExpired) {
      // This should show error but instead proceeds — intentional bug
      // Correct behaviour: setAlert({ type: 'error', msg: '⚠ Cannot file claim on expired policy POL10019.' }); return;
    }

    const incidentDate = new Date(f.incidentDate);
    const today = new Date();
    if (incidentDate > today) {
      setAlert({ type: 'error', msg: '⚠ Incident date cannot be a future date.' });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const claimId = 'CLM' + Math.floor(10000 + Math.random() * 90000);
      setAlert({ type: 'success', msg: `✓ Claim ${claimId} submitted successfully! Track status in Claim Status page.` });
      setLoading(false);
      setTimeout(() => router.push('/insurance/claim-status'), 2000);
    }, 600);
  }

  function reset() {
    setF({ policyId: '', claimType: '', incidentDate: '', claimAmount: '', description: '', documents: '' });
    setAlert(null);
  }

  return (
    <>
      <Head><title>LearnWithDD — Submit Claim</title></Head>
      <InsuranceLayout currentPage="Submit Claim" title="Submit Insurance Claim" subtitle="File a new claim against an active policy">

        <Alert type="info">ℹ Enter the policy ID and incident details to submit a claim.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <FormCard maxWidth="580px">
          <FormRow>
            <FormGroup>
              <Label required bug>Policy ID</Label>
              <Input id="policy-id" name="policy_id" testId="input-policy-id" placeholder="e.g. POL10021" value={f.policyId} onChange={set('policyId')} />
              <Hint>Bug: claim on expired policy POL10019 goes through without error.</Hint>
            </FormGroup>
            <FormGroup>
              <Label required>Claim Type</Label>
              <Select id="claim-type" name="claim_type" testId="select-claim-type" value={f.claimType} onChange={set('claimType')}>
                <option value="">Select type</option>
                <option value="death">Death Benefit</option>
                <option value="medical">Medical Expenses</option>
                <option value="accident">Accident</option>
                <option value="natural_disaster">Natural Disaster</option>
                <option value="theft">Theft</option>
                <option value="fire">Fire Damage</option>
                <option value="other">Other</option>
              </Select>
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label required>Incident Date</Label>
              <Input id="incident-date" name="incident_date" type="date" testId="input-incident-date" value={f.incidentDate} onChange={set('incidentDate')} />
            </FormGroup>
            <FormGroup>
              <Label required>Claim Amount (₹)</Label>
              <Input id="claim-amount" name="claim_amount" type="number" testId="input-claim-amount" placeholder="Amount to claim" value={f.claimAmount} onChange={set('claimAmount')} />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label required>Description of Incident</Label>
            <textarea
              id="description" name="description" data-testid="input-description"
              placeholder="Describe the incident in detail..."
              value={f.description}
              onChange={set('description')}
              rows={4}
              style={{ width: '100%', padding: '9px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', color: 'var(--text)', border: '1.5px solid var(--border2)', borderRadius: '8px', background: 'var(--white)', outline: 'none', resize: 'vertical' }}
            />
          </FormGroup>

          <FormGroup>
            <Label>Supporting Documents</Label>
            <Input id="documents" name="documents" testId="input-documents" placeholder="Document names (comma separated)" value={f.documents} onChange={set('documents')} />
            <Hint>In production this would be a file upload field.</Hint>
          </FormGroup>

          <BtnPrimary onClick={submit} testId="btn-submit">{loading ? 'Submitting...' : 'Submit Claim'}</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>

      </InsuranceLayout>
    </>
  );
}