import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

export default function Withdrawal() {
  const [f, setF] = useState({ accNo:'', amount:'', mode:'', desc:'' });
  const [alert, setAlert] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  function submit() {
    if (!f.accNo || !f.amount || !f.mode) {
      setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
      return;
    }
    // BUG: no balance check
    setAlert({ type: 'success', msg: `✓ Withdrawal of ₹${parseFloat(f.amount).toLocaleString('en-IN')} from account ${f.accNo} processed successfully!` });
  }

  function reset() { setF({ accNo:'', amount:'', mode:'', desc:'' }); setAlert(null); }

  return (
    <>
      <Head><title>QALab — Withdrawal</title></Head>
      <BankingLayout currentPage="Withdrawal" title="Withdrawal" subtitle="Withdraw funds from a customer account">
        <Alert type="info">ℹ Enter a valid account number and withdrawal amount.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required>Account No.</Label>
            <Input id="acc-no" name="account_no" testId="input-account-no" placeholder="e.g. ACC10021" value={f.accNo} onChange={set('accNo')} />
          </FormGroup>
          <FormGroup>
            <Label required bug>Amount</Label>
            <Input id="amount" name="amount" type="number" testId="input-amount" placeholder="Enter amount" value={f.amount} onChange={set('amount')} />
            <Hint>Bug: withdrawal greater than account balance is accepted.</Hint>
          </FormGroup>
          <FormGroup>
            <Label required>Transaction Mode</Label>
            <Select id="mode" name="mode" testId="select-mode" value={f.mode} onChange={set('mode')}>
              <option value="">Select mode</option>
              <option value="cash">Cash</option>
              <option value="cheque">Cheque</option>
              <option value="atm">ATM</option>
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Description</Label>
            <Input id="desc" name="description" testId="input-description" placeholder="Optional note" value={f.desc} onChange={set('desc')} />
          </FormGroup>
          <BtnPrimary onClick={submit} testId="btn-submit">Submit Withdrawal</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>
      </BankingLayout>
    </>
  );
}