import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, Label, Input, Alert } from '../../components/FormComponents';

export default function DeleteAccount() {
  const [f, setF] = useState({ accNo:'', custId:'' });
  const [alert, setAlert] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });

 async function deleteAcc() {
  if (!f.accNo || !f.custId) {
    setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
    return;
  }

  // Verify account belongs to customer first
  setLoading(true);
  setAlert(null);

  const { ok: accOk, data: accData } = await bankingApi.getAccount(f.accNo.trim());

  if (!accOk) {
    setLoading(false);
    setAlert({ type: 'error', msg: `⚠ ${accData.message}` });
    return;
  }

  if (accData.data.customerId !== f.custId.trim().toUpperCase()) {
    setLoading(false);
    setAlert({ type: 'error', msg: '⚠ Account does not belong to this Customer ID.' });
    return;
  }

  if (accData.data.balance > 0) {
    setLoading(false);
    setAlert({ type: 'error', msg: `⚠ Account has balance of ₹${accData.data.balance.toLocaleString('en-IN')}. Withdraw all funds before closing.` });
    return;
  }

  const { ok, data } = await bankingApi.closeAccount(f.accNo.trim());

  setLoading(false);

  if (!ok) {
    const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
    setAlert({ type: 'error', msg: `⚠ ${msgs}` });
    return;
  }

  setAlert({ type: 'success', msg: `✓ ${data.message}` });
}

  return (
    <>
      <Head><title>LearnWithDD — Delete Account</title></Head>
      <BankingLayout currentPage="Delete Account" title="Delete Account" subtitle="Permanently remove an account from the system">

        <div style={{ background: 'var(--green-lt)', border: '1.5px solid #bbf7d0', borderRadius: '10px', padding: '14px 20px', maxWidth: '480px', marginBottom: '20px', fontSize: '0.875rem', color: 'var(--green)', fontWeight: 600 }}>
          ✓ Banking app complete — all 10 pages visited!
        </div>

        <Alert type="warning">⚠ This action is irreversible. The account and all its data will be permanently deleted.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required>Account No.</Label>
            <Input id="acc-no" name="account_no" testId="input-account-no" placeholder="e.g. ACC10021" value={f.accNo} onChange={set('accNo')} />
          </FormGroup>
          <FormGroup>
            <Label required>Customer ID</Label>
            <Input id="cust-id" name="customer_id" testId="input-customer-id" placeholder="e.g. CUST001" value={f.custId} onChange={set('custId')} />
          </FormGroup>
          <button
            data-testid="btn-delete"
            onClick={deleteAcc}
            style={{ width: '100%', padding: '10px 20px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: 'var(--red)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '4px' }}
          >
            🗑 Delete Account
            <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px' }}>⚠ Bug</span>
          </button>
        </FormCard>

      </BankingLayout>
    </>
  );
}