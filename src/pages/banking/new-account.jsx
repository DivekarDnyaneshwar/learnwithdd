import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import {
  FormCard,
  FormGroup,
  FormRow,
  Label,
  Input,
  Select,
  Hint,
  BtnPrimary,
  BtnSecondary,
  Alert
} from '../../components/FormComponents';
import { bankingApi } from '../../lib/apiClient';

const types = [
  { value: 'savings', label: 'Savings', icon: '💰', rate: '3.5% p.a.' },
  { value: 'current', label: 'Current', icon: '💼', rate: '0% p.a.' },
  { value: 'fixed', label: 'Fixed Deposit', icon: '🔒', rate: '6.5% p.a.' },
];

export default function NewAccount() {
  const router = useRouter();

  const [accType, setAccType] = useState('savings');
  const [f, setF] = useState({
    custId: '',
    branch: '',
    deposit: '',
    nominee: '',
    relation: '',
    openDate: ''
  });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = key => e => setF({ ...f, [key]: e.target.value });

  async function submit() {
    setLoading(true);
    setAlert(null);

    try {
      const { ok, data } = await bankingApi.createAccount({
        customerId: f.custId,
        accountType: accType,
        branchCode: f.branch,
        initialDeposit: Number(f.deposit),
        nomineeName: f.nominee,
        relation: f.relation,
        openDate: f.openDate,
      });

      if (!ok) {
        const msgs =
          data?.errors?.map(e => e.message).join(' ') ||
          data?.message ||
          'Something went wrong';
        setAlert({ type: 'error', msg: `⚠ ${msgs}` });
        return;
      }

      setAlert({ type: 'success', msg: `✓ ${data.message}` });
      setTimeout(() => router.push('/banking/deposit'), 1800);
    } catch (err) {
      setAlert({ type: 'error', msg: '⚠ Server error. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setF({
      custId: '',
      branch: '',
      deposit: '',
      nominee: '',
      relation: '',
      openDate: ''
    });
    setAccType('savings');
    setAlert(null);
  }

  return (
    <>
      <Head>
        <title>LearnWithDD — New Account</title>
      </Head>

      <BankingLayout
        currentPage="New Account"
        title="New Account"
        subtitle="Open a new bank account for an existing customer"
      >
        <Alert type="info">
          ℹ The customer must already be registered. Enter their Customer ID below.
        </Alert>

        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <FormCard maxWidth="520px">
          <FormGroup>
            <Label required>Account Type</Label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3,1fr)',
                gap: '10px',
                marginTop: '4px'
              }}
            >
              {types.map(t => (
                <div
                  key={t.value}
                  onClick={() => setAccType(t.value)}
                  style={{
                    border: `1.5px solid ${
                      accType === t.value ? 'var(--blue)' : 'var(--border2)'
                    }`,
                    borderRadius: '9px',
                    padding: '14px 10px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background:
                      accType === t.value ? 'var(--blue-lt)' : 'var(--white)',
                  }}
                >
                  <div style={{ fontSize: '1.3rem', marginBottom: '6px' }}>
                    {t.icon}
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color:
                        accType === t.value
                          ? 'var(--blue)'
                          : 'var(--text2)',
                    }}
                  >
                    {t.label}
                  </div>
                  <div
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '2px 7px',
                      borderRadius: '20px',
                      background: 'var(--green-lt)',
                      color: 'var(--green)',
                      border: '1px solid #bbf7d0',
                      marginTop: '4px',
                      display: 'inline-block'
                    }}
                  >
                    {t.rate}
                  </div>
                </div>
              ))}
            </div>
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label required>Customer ID</Label>
              <Input
                id="cust-id"
                name="customer_id"
                testId="input-customer-id"
                placeholder="e.g. CUST001"
                value={f.custId}
                onChange={set('custId')}
              />
            </FormGroup>

            <FormGroup>
              <Label required>Branch Code</Label>
              <Input
                id="branch"
                name="branch_code"
                testId="input-branch-code"
                placeholder="e.g. BR001"
                value={f.branch}
                onChange={set('branch')}
              />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label required>Initial Deposit (₹)</Label>
            <Input
              id="initial-deposit"
              name="initial_deposit"
              type="number"
              testId="input-initial-deposit"
              placeholder="Minimum ₹500"
              value={f.deposit}
              onChange={set('deposit')}
            />
            <Hint>Bug: zero and negative deposit amounts are accepted.</Hint>
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label>Nominee Name</Label>
              <Input
                id="nominee"
                name="nominee_name"
                testId="input-nominee"
                placeholder="Full name"
                value={f.nominee}
                onChange={set('nominee')}
              />
            </FormGroup>

            <FormGroup>
              <Label>Relation</Label>
              <Select
                id="relation"
                name="relation"
                testId="select-relation"
                value={f.relation}
                onChange={set('relation')}
              >
                <option value="">Select relation</option>
                <option value="spouse">Spouse</option>
                <option value="parent">Parent</option>
                <option value="child">Child</option>
                <option value="sibling">Sibling</option>
                <option value="other">Other</option>
              </Select>
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label required>Date of Opening</Label>
            <Input
              id="open-date"
              name="open_date"
              type="date"
              testId="input-open-date"
              value={f.openDate}
              onChange={set('openDate')}
            />
            <Hint>Bug: future dates are accepted without validation.</Hint>
          </FormGroup>

          <BtnPrimary
            onClick={submit}
            disabled={loading}
            testId="btn-submit"
          >
            {loading ? 'Opening...' : 'Open Account'}
          </BtnPrimary>

          <BtnSecondary onClick={reset} testId="btn-reset">
            Reset
          </BtnSecondary>
        </FormCard>
      </BankingLayout>
    </>
  );
}