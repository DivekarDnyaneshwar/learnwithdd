import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, Label, Input, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

export default function FundTransfer() {
  const [f, setF] = useState({ from:'', to:'', amount:'', desc:'' });
  const [alert, setAlert] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });

async function submit() {
  setLoading(true);
  setAlert(null);

  const { ok, data } = await bankingApi.transfer({
    fromAccountId: f.from,
    toAccountId: f.to,
    amount: f.amount,
    description: f.desc,
  });

  setLoading(false);

  if (!ok) {
    const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
    setAlert({ type: 'error', msg: `⚠ ${msgs}` });
    return;
  }

  setAlert({ type: 'success', msg: `✓ ${data.message}` });
  setF({ from: '', to: '', amount: '', desc: '' });
}

  function reset() { setF({ from:'', to:'', amount:'', desc:'' }); setAlert(null); }

  return (
    <>
      <Head><title>LearnWithDD — Fund Transfer</title></Head>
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