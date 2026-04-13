import { useState } from 'react';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormGroup, Label, Input, Alert } from '../../components/FormComponents';
import { bankingApi } from '../../lib/apiClient';

const fallbackTxns = [
  { id: 'TXN10021', date: '11/04/2026', desc: 'Cash Deposit',      type: 'Credit', amount: '+₹5,000',  balance: '₹29,500' },
  { id: 'TXN10019', date: '10/04/2026', desc: 'Fund Transfer Out', type: 'Debit',  amount: '-₹10,000', balance: '₹24,500' },
  { id: 'TXN10015', date: '09/04/2026', desc: 'ATM Withdrawal',    type: 'Debit',  amount: '-₹2,000',  balance: '₹34,500' },
  { id: 'TXN10012', date: '08/04/2026', desc: 'Salary Credit',     type: 'Credit', amount: '+₹45,000', balance: '₹36,500' },
  { id: 'TXN10008', date: '07/04/2026', desc: 'Bill Payment',      type: 'Debit',  amount: '-₹1,200',  balance: '₹1,200'  },
];

export default function MiniStatement() {
  const [accNo, setAccNo] = useState('');
  const [alert, setAlert] = useState(null);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statementData, setStatementData] = useState(null);

  async function load() {
    if (!accNo.trim()) {
      setAlert({ type: 'error', msg: '⚠ Please enter an account number.' });
      return;
    }
    setLoading(true);
    setAlert(null);
    setShow(false);
    setStatementData(null);

    try {
      const { ok, data } = await bankingApi.getStatement(accNo.trim(), 5);

      if (!ok) {
        setAlert({ type: 'error', msg: `⚠ ${data.message}` });
        setLoading(false);
        return;
      }

      setStatementData(data.data);
      setShow(true);
    } catch (err) {
      // Fallback to static data if API not available
      setStatementData(null);
      setShow(true);
    }

    setLoading(false);
  }

  // Build rows from API data or fallback to static
  function getRows() {
    if (statementData && statementData.transactions) {
      return statementData.transactions.map(t => ({
        id: t.id,
        date: t.date,
        desc: t.description,
        type: t.type === 'credit' ? 'Credit' : 'Debit',
        amount: t.type === 'credit'
          ? `+₹${t.amount.toLocaleString('en-IN')}`
          : `-₹${t.amount.toLocaleString('en-IN')}`,
        balance: `₹${t.balanceAfter.toLocaleString('en-IN')}`,
      }));
    }
    // BUG: fallback dates shown as DD-MM-YYYY instead of DD/MM/YYYY
    return fallbackTxns;
  }

  function getAccountInfo() {
    if (statementData && statementData.account) {
      return statementData.account;
    }
    return null;
  }

  return (
    <>
      <Head><title>LearnWithDD — Mini Statement</title></Head>
      <BankingLayout currentPage="Mini Statement" title="Mini Statement" subtitle="View last 5 transactions for any account">

        <Alert type="info">ℹ Enter an account number to view the last 5 transactions. Try: ACC10021</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Search bar */}
        <div style={{
          background: 'var(--white)', border: '1.5px solid var(--border)',
          borderRadius: '12px', padding: '24px', maxWidth: '480px',
          marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'flex-end',
        }}>
          <div style={{ flex: 1 }}>
            <FormGroup>
              <Label required>Account No.</Label>
              <Input
                id="acc-no" name="account_no"
                testId="input-account-no"
                placeholder="e.g. ACC10021"
                value={accNo}
                onChange={e => setAccNo(e.target.value)}
              />
            </FormGroup>
          </div>
          <button
            data-testid="btn-search"
            onClick={load}
            disabled={loading}
            style={{
              padding: '9px 20px', fontFamily: "'Inter',sans-serif",
              fontSize: '0.875rem', fontWeight: 600,
              background: loading ? '#93c5fd' : 'var(--blue)',
              color: '#fff', border: 'none', borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap', marginBottom: '16px',
            }}
          >{loading ? 'Loading...' : 'View Statement'}</button>
        </div>

        {/* Account summary strip */}
        {show && getAccountInfo() && (
          <div style={{
            background: 'var(--white)', border: '1.5px solid var(--border)',
            borderRadius: '10px', padding: '16px 20px', maxWidth: '740px',
            marginBottom: '12px', display: 'flex', gap: '32px', flexWrap: 'wrap',
          }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>Account</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>{getAccountInfo().id}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>Holder</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>{getAccountInfo().customerName}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>Type</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>{getAccountInfo().type}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>Current Balance</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--green)' }}>{getAccountInfo().formattedBalance}</div>
            </div>
          </div>
        )}

        {/* Transactions table */}
        {show && (
          <div style={{
            background: 'var(--white)', border: '1.5px solid var(--border)',
            borderRadius: '10px', overflow: 'hidden', maxWidth: '740px',
          }}>
            <div style={{
              padding: '16px 20px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>
                Transaction History
                {!statementData && (
                  <span style={{
                    display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600,
                    padding: '2px 7px', borderRadius: '4px', background: '#fef9c3',
                    color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px',
                  }}>⚠ Bug</span>
                )}
              </span>
              <span style={{
                fontSize: '0.8rem', color: 'var(--text3)',
                fontFamily: "'JetBrains Mono',monospace",
              }}>Account: {accNo.toUpperCase()}</span>
            </div>

            <table
              data-testid="statement-table"
              style={{ width: '100%', borderCollapse: 'collapse' }}
            >
              <thead>
                <tr>
                  {['Txn ID', 'Date', 'Description', 'Type', 'Amount', 'Balance'].map(h => (
                    <th key={h} style={{
                      padding: '10px 20px', textAlign: 'left',
                      fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)',
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                      borderBottom: '1px solid var(--border)', background: 'var(--bg)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {getRows().map((t, i) => (
                  <tr key={t.id}>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', color: 'var(--text2)', borderBottom: i < getRows().length - 1 ? '1px solid var(--border)' : 'none', fontFamily: "'JetBrains Mono',monospace" }}>{t.id}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < getRows().length - 1 ? '1px solid var(--border)' : 'none' }}>{t.date}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < getRows().length - 1 ? '1px solid var(--border)' : 'none' }}>{t.desc}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < getRows().length - 1 ? '1px solid var(--border)' : 'none' }}>{t.type}</td>
                    <td style={{
                      padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600,
                      color: t.amount.startsWith('+') ? 'var(--green)' : 'var(--red)',
                      borderBottom: i < getRows().length - 1 ? '1px solid var(--border)' : 'none',
                    }}>{t.amount}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < getRows().length - 1 ? '1px solid var(--border)' : 'none' }}>{t.balance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </BankingLayout>
    </>
  );
}