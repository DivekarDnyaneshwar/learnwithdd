import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

export default function Deposit() {
  const [f, setF] = useState({ accNo:'', amount:'', mode:'', desc:'' });
  const [alert, setAlert] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });

async function submit() {
  setLoading(true);
  setAlert(null);

  const { ok, data } = await bankingApi.deposit({
    accountId: f.accNo,
    amount: f.amount,
    mode: f.mode,
    description: f.desc,
  });

  setLoading(false);

  if (!ok) {
    const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
    setAlert({ type: 'error', msg: `⚠ ${msgs}` });
    return;
  }

  setAlert({ type: 'success', msg: `✓ ${data.message} Transaction ID: ${data.data.transactionId}. New balance: ${data.data.formattedBalance}.` });
  setF({ accNo: '', amount: '', mode: '', desc: '' });
}

  function reset() { setF({ accNo:'', amount:'', mode:'', desc:'' }); setAlert(null); }

  return (
    <>
      <Head><title>LearnWithDD — Deposit</title></Head>
      <BankingLayout currentPage="Deposit" title="Deposit Amount" subtitle="Add funds to a customer account">
        <Alert type="info">ℹ Enter a valid account number and amount to process the deposit.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required>Account No.</Label>
            <Input id="acc-no" name="account_no" testId="input-account-no" placeholder="e.g. ACC10021" value={f.accNo} onChange={set('accNo')} />
          </FormGroup>
          <FormGroup>
            <Label required bug>Amount</Label>
            <Input id="amount" name="amount" type="number" testId="input-amount" placeholder="Enter amount" value={f.amount} onChange={set('amount')} />
            <Hint>Bug: negative amounts are accepted without validation.</Hint>
          </FormGroup>
          <FormGroup>
            <Label required>Transaction Mode</Label>
            <Select id="mode" name="mode" testId="select-mode" value={f.mode} onChange={set('mode')}>
              <option value="">Select mode</option>
              <option value="cash">Cash</option>
              <option value="cheque">Cheque</option>
              <option value="neft">NEFT</option>
              <option value="rtgs">RTGS</option>
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Description</Label>
            <Input id="desc" name="description" testId="input-description" placeholder="Optional note" value={f.desc} onChange={set('desc')} />
          </FormGroup>
          <BtnPrimary onClick={submit} testId="btn-submit">Submit Deposit</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>
      </BankingLayout>
    </>
  );
}