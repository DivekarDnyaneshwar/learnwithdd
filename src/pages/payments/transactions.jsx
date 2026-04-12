import { useState, useEffect } from 'react';
import Head from 'next/head';
import PaymentLayout from '../../components/PaymentLayout';
import { FormCard, FormGroup, Label, Select, Input, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';
import { paymentApi } from '../../lib/paymentApiClient';

const INDIGO = '#4f46e5';

export default function TransactionsPage() {
  const [txns,    setTxns]    = useState([]);
  const [cards,   setCards]   = useState([]);
  const [f,       setF]       = useState({ cardId: '', amount: '' });
  const [alert,   setAlert]   = useState(null);
  const [loading, setLoading] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const [txnRes, cardRes] = await Promise.all([
      paymentApi.getTransactions(),
      paymentApi.getCards(),
    ]);
    if (txnRes.ok)  setTxns(txnRes.data.data   || []);
    if (cardRes.ok) setCards(cardRes.data.data  || []);
  }

  async function makePayment() {
    if (!f.cardId || !f.amount) {
      setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
      return;
    }

    setLoading(true);
    setAlert(null);

    const { ok, data } = await paymentApi.makePayment({ cardId: f.cardId, amount: Number(f.amount) });
    setLoading(false);

    if (!ok) {
      const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
      setAlert({ type: 'error', msg: `⚠ ${msgs}` });
      return;
    }

    const txn = data.data;
    setAlert({
      type: txn.status === 'success' ? 'success' : 'error',
      msg: txn.status === 'success' ? `✓ Payment successful. TXN: ${txn.id}` : `⚠ Payment failed. TXN: ${txn.id}`,
    });

    setF({ cardId: '', amount: '' });
    loadData();
  }

  async function refund(txnId) {
    const { ok, data } = await paymentApi.refund({ txnId });
    if (ok) {
      setAlert({ type: 'success', msg: `✓ Refund processed for ${txnId}.` });
      loadData();
    } else {
      setAlert({ type: 'error', msg: `⚠ ${data.message}` });
    }
  }

  function reset() {
    setF({ cardId: '', amount: '' });
    setAlert(null);
  }

  const statusColor = s => s === 'success' ? { bg: 'var(--green-lt)', color: 'var(--green)' }
    : s === 'refunded' ? { bg: '#eef2ff', color: INDIGO }
    : { bg: 'var(--red-lt)', color: 'var(--red)' };

  return (
    <>
      <Head><title>QALab — Transactions</title></Head>
      <PaymentLayout currentPage="Transactions" title="Transactions" subtitle="Process payments and view transaction history">

        <Alert type="info">ℹ Select a card and enter an amount to make a payment.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Payment form */}
        <FormCard maxWidth="480px">
          <FormGroup>
            <Label required bug>Card</Label>
            <Select id="card-id" name="card_id" testId="select-card-id" value={f.cardId} onChange={set('cardId')}>
              <option value="">Select card</option>
              {cards.map(c => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.name} (Available: ₹{(c.limit - c.used)?.toLocaleString('en-IN')})
                </option>
              ))}
            </Select>
            <Hint>Bug: blocked cards can still be selected and used.</Hint>
          </FormGroup>

          <FormGroup>
            <Label required bug>Amount (₹)</Label>
            <Input id="amount" name="amount" testId="input-amount" placeholder="e.g. 500" value={f.amount} onChange={set('amount')} />
            <Hint>Bug: zero and negative amounts are accepted.</Hint>
          </FormGroup>

          <BtnPrimary onClick={makePayment} testId="btn-pay">{loading ? 'Processing...' : 'Pay Now'}</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>

        {/* Transactions table */}
        {txns.length > 0 && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '900px', marginTop: '28px' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Transaction History</span>
              <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' }}>⚠ Bug: failed txns may still deduct balance</span>
            </div>
            <table data-testid="transactions-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['TXN ID', 'Card', 'Amount', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {txns.map((t, i) => {
                  const sc = statusColor(t.status);
                  return (
                    <tr key={t.id}>
                      <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.id}</td>
                      <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.cardId}</td>
                      <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{t.amount?.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '12px 20px', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: sc.bg, color: sc.color }}>{t.status}</span>
                      </td>
                      <td style={{ padding: '12px 20px', fontSize: '0.8rem', color: 'var(--text2)', fontFamily: "'JetBrains Mono',monospace", borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.createdAt?.slice(0, 10)}</td>
                      <td style={{ padding: '12px 20px', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <button
                          data-testid={`btn-refund-${t.id}`}
                          onClick={() => refund(t.id)}
                          disabled={t.status !== 'success'}
                          style={{ padding: '5px 12px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: t.status === 'success' ? '#eef2ff' : 'var(--bg)', color: t.status === 'success' ? INDIGO : 'var(--text3)', border: `1.5px solid ${t.status === 'success' ? '#c7d2fe' : 'var(--border)'}`, borderRadius: '6px', cursor: t.status === 'success' ? 'pointer' : 'not-allowed' }}
                        >Refund</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </PaymentLayout>
    </>
  );
}