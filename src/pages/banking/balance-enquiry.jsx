// ============================================================
// Balance Enquiry Page
// Features:
// - Validate account number
// - API call with proper error handling
// - Loading state
// - Clean UI + disabled button while loading
// ============================================================

import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { bankingApi } from '../../lib/apiClient';
import {
  FormCard,
  FormGroup,
  Label,
  Input,
  BtnPrimary,
  Alert
} from '../../components/FormComponents';


export default function BalanceEnquiry() {
  const [accNo, setAccNo] = useState('');
  const [alert, setAlert] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // ============================================================
  // Validate Account Number
  // ============================================================
  function validateAccount(acc) {
    if (!acc) return '⚠ Account number is required.';
    if (acc.length < 5) return '⚠ Invalid account number format.';
    return null;
  }

  // ============================================================
  // API Call
  // ============================================================
  async function handleCheck() {
    const trimmedAcc = accNo.trim();

    // Reset state
    setAlert(null);
    setResult(null);

    // Validation
    const error = validateAccount(trimmedAcc);
    if (error) {
      setAlert({ type: 'error', msg: error });
      return;
    }

    setLoading(true);

    try {
      const { ok, data } = await bankingApi.getAccount(trimmedAcc);

      if (!ok) {
        setAlert({
          type: 'error',
          msg: `⚠ ${data?.message || 'Account not found'}`
        });
        return;
      }

      const a = data?.data;

      if (!a) {
        setAlert({
          type: 'error',
          msg: '⚠ Invalid response from server'
        });
        return;
      }

      setResult({
        acc: a.id,
        balance: Number(a.balance || 0).toLocaleString('en-IN', {
          minimumFractionDigits: 2
        }),
        holder: a.customerName || '-',
        type: a.type
          ? a.type.charAt(0).toUpperCase() + a.type.slice(1)
          : '-',
        date: a.openDate || '-',
        status: a.status || '-',
        branchCode: a.branchCode || '-'
      });

    } catch (err) {
      console.error('Balance Enquiry Error:', err);

      setAlert({
        type: 'error',
        msg: '⚠ Server error. Please try again later.'
      });

    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // UI
  // ============================================================
  return (
    <>
      <Head>
        <title>LearnWithDD — Balance Enquiry</title>
      </Head>

      <BankingLayout
        currentPage="Balance Enquiry"
        title="Balance Enquiry"
        subtitle="Check the current balance of any account"
      >
        {/* Info Alert */}
        <Alert type="info">
          ℹ Enter an account number to retrieve the current balance.
        </Alert>

        {/* Error / Success Alert */}
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Form */}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required>Account No.</Label>
            <Input
              id="acc-no"
              name="account_no"
              testId="input-account-no"
              placeholder="e.g. ACC10021"
              value={accNo}
              onChange={(e) => setAccNo(e.target.value)}
              disabled={loading}
            />
          </FormGroup>

          <BtnPrimary
            onClick={handleCheck}
            testId="btn-check"
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Check Balance'}
          </BtnPrimary>
        </FormCard>

        {/* Result Card */}
        {result && (
          <div
            style={{
              background: 'var(--white)',
              border: '1.5px solid var(--border)',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '480px',
              marginTop: '20px'
            }}
          >
            {/* Header */}
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--text3)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '12px'
              }}
            >
              Account Details
            </div>

            {/* Balance */}
            <div
              style={{
                fontSize: '2.2rem',
                fontWeight: 700,
                color: 'var(--text)',
                letterSpacing: '-1px',
                marginBottom: '16px'
              }}
            >
              ₹{result.balance}
            </div>

            {/* Details Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}
            >
              {[
                ['Account No.', result.acc],
                ['Account Type', result.type],
                ['Account Holder', result.holder],
                ['Last Updated', result.date],
                ['Status', result.status],
                ['Branch Code', result.branchCode]
              ].map(([key, value]) => (
                <div key={key}>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text3)',
                      fontWeight: 500,
                      marginBottom: '2px'
                    }}
                  >
                    {key}
                  </div>
                  <div
                    style={{
                      fontSize: '0.855rem',
                      color: 'var(--text)',
                      fontWeight: 600
                    }}
                  >
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </BankingLayout>
    </>
  );
}