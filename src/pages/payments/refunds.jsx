import { useState, useEffect } from 'react';
import Head from 'next/head';
import PaymentLayout from '../../components/PaymentLayout';
import { FormCard, FormGroup, Label, Input, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';
import { paymentApi } from '../../lib/paymentApiClient';

const INDIGO = '#4f46e5';

export default function RefundsPage() {
  const [refunds, setRefunds] = useState([]);
  const [txnId,   setTxnId]   = useState('');
  const [alert,   setAlert]   = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadRefunds(); }, []);

  async function loadRefunds() {
    const { ok, data } = await paymentApi.getRefunds();
    if (ok) setRefunds(data.data || []);
  }

  async function handleRefund() {
    if (!txnId.trim()) {
      setAlert({ type: 'error', msg: '⚠ Transaction ID is required.' });
      return;
    }

    setLoading(true);
    setAlert(null);

    const { ok, data } = await paymentApi.refund({ txnId: txnId.trim() });
    setLoading(false);

    if (!ok) {
      const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
      setAlert({ type: 'error', msg: `⚠ ${msgs}` });
      return;
    }

    setAlert({ type: 'success', msg: `✓ ${data.message}` });
    setTxnId('');
    loadRefunds();
  }

  function reset() {
    setTxnId('');
    setAlert(null);
  }

  return (
    <>
      <Head><title>QALab — Refunds</title></Head>
      <PaymentLayout currentPage="Refunds" title="Refunds" subtitle="Process refunds and view refund history">

        <Alert type="info">ℹ Enter a Transaction ID to process a refund. Only successful transactions can be refunded.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Refund form */}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required bug>Transaction ID</Label>
            <Input id="txn-id" name="txn_id" testId="input-txn-id" placeholder="e.g. TXN001" value={txnId} onChange={e => setTxnId(e.target.value)} />
            <Hint>Bug: duplicate refunds are not prevented.</Hint>
          </FormGroup>

          <BtnPrimary onClick={handleRefund} testId="btn-refund">{loading ? 'Processing...' : 'Process Refund'}</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>

        {/* Refunds table */}
        {refunds.length > 0 && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '900px', marginTop: '28px' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Refund History</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{refunds.length} records</span>
            </div>
            <table data-testid="refunds-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Refund ID', 'Transaction', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {refunds.map((r, i) => (
                  <tr key={r.id}>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < refunds.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.id}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < refunds.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.txnId}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < refunds.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{r.amount?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', borderBottom: i < refunds.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: '#eef2ff', color: INDIGO }}>{r.status}</span>
                    </td>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', color: 'var(--text2)', fontFamily: "'JetBrains Mono',monospace", borderBottom: i < refunds.length - 1 ? '1px solid var(--border)' : 'none' }}>{r.createdAt?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {refunds.length === 0 && (
          <div style={{ background: 'var(--white)', border: '1.5px dashed var(--border2)', borderRadius: '12px', padding: '48px 24px', textAlign: 'center', color: 'var(--text3)', maxWidth: '480px', marginTop: '28px' }}>
            <div style={{ fontSize: '2rem', marginBottom: '12px' }}>↩</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '6px' }}>No refunds yet</div>
            <div style={{ fontSize: '0.82rem' }}>Processed refunds will appear here</div>
          </div>
        )}

      </PaymentLayout>
    </>
  );
}