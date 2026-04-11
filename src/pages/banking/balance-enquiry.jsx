import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, Label, Input, BtnPrimary, Alert } from '../../components/FormComponents';

export default function BalanceEnquiry() {
  const [accNo, setAccNo] = useState('');
  const [alert, setAlert] = useState(null);
  const [result, setResult] = useState(null);

async function check() {
  if (!accNo.trim()) { setAlert({ type: 'error', msg: '⚠ Please enter an account number.' }); return; }
  setLoading(true);
  setAlert(null);

  const { ok, data } = await bankingApi.getAccount(accNo.trim());

  setLoading(false);

  if (!ok) {
    setAlert({ type: 'error', msg: `⚠ ${data.message}` });
    setResult(null);
    return;
  }

  const a = data.data;
  setResult({
    acc: a.id,
    balance: a.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
    holder: a.customerName,
    type: a.type.charAt(0).toUpperCase() + a.type.slice(1),
    date: a.openDate,
    status: a.status,
    branchCode: a.branchCode,
  });
}

  return (
    <>
      <Head><title>QALab — Balance Enquiry</title></Head>
      <BankingLayout currentPage="Balance Enquiry" title="Balance Enquiry" subtitle="Check the current balance of any account">
        <Alert type="info">ℹ Enter an account number to retrieve the current balance.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required>Account No.</Label>
            <Input id="acc-no" name="account_no" testId="input-account-no" placeholder="e.g. ACC10021" value={accNo} onChange={e => setAccNo(e.target.value)} />
          </FormGroup>
          <BtnPrimary onClick={check} testId="btn-check">Check Balance</BtnPrimary>
        </FormCard>

        {result && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px', maxWidth: '480px', marginTop: '20px' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
              Account Details
              <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px' }}>⚠ Bug</span>
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-1px', marginBottom: '16px' }}>₹{result.balance}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[['Account No.', result.acc], ['Account Type', result.type], ['Account Holder', result.holder], ['Last Updated', result.date]].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text3)', fontWeight: 500, marginBottom: '2px' }}>{k}</div>
                  <div style={{ fontSize: '0.855rem', color: 'var(--text)', fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </BankingLayout>
    </>
  );
}