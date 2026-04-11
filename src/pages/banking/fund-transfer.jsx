import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, Label, Input, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

export default function FundTransfer() {
  const [f, setF] = useState({ from:'', to:'', amount:'', desc:'' });
  const [alert, setAlert] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  function submit() {
    if (!f.from || !f.to || !f.amount) {
      setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
      return;
    }
    // BUG: no validation that 'to' account exists
    setAlert({ type: 'success', msg: `✓ Transfer of ₹${parseFloat(f.amount).toLocaleString('en-IN')} from ${f.from} to ${f.to} completed!` });
  }

  function reset() { setF({ from:'', to:'', amount:'', desc:'' }); setAlert(null); }

  return (
    <>
      <Head><title>QALab — Fund Transfer</title></Head>
      <BankingLayout currentPage="Fund Transfer" title="Fund Transfer" subtitle="Transfer funds between two accounts">
        <Alert type="info">ℹ Enter source and destination account numbers with the transfer amount.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required>From Account</Label>
            <Input id="from-acc" name="from_account" testId="input-from-account" placeholder="Source account no." value={f.from} onChange={set('from')} />
          </FormGroup>
          <FormGroup>
            <Label required bug>To Account</Label>
            <Input id="to-acc" name="to_account" testId="input-to-account" placeholder="Destination account no." value={f.to} onChange={set('to')} />
            <Hint>Bug: transfer to a non-existent account succeeds without error.</Hint>
          </FormGroup>
          <FormGroup>
            <Label required>Amount</Label>
            <Input id="amount" name="amount" type="number" testId="input-amount" placeholder="Transfer amount" value={f.amount} onChange={set('amount')} />
          </FormGroup>
          <FormGroup>
            <Label>Description</Label>
            <Input id="desc" name="description" testId="input-description" placeholder="Transfer reason (optional)" value={f.desc} onChange={set('desc')} />
          </FormGroup>
          <BtnPrimary onClick={submit} testId="btn-submit">Transfer Funds</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>
      </BankingLayout>
    </>
  );
}