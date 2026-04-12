import { useState, useEffect } from 'react';
import Head from 'next/head';
import PaymentLayout from '../../components/PaymentLayout';
import { FormCard, FormGroup, Label, Input, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';
import { paymentApi } from '../../lib/paymentApiClient';

const INDIGO = '#4f46e5';

export default function CardsPage() {
  const [cards,   setCards]   = useState([]);
  const [f,       setF]       = useState({ name: '', limit: '' });
  const [alert,   setAlert]   = useState(null);
  const [loading, setLoading] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  useEffect(() => { loadCards(); }, []);

  async function loadCards() {
    const res = await paymentApi.getCards();
    if (res.ok) setCards(res.data.data || []);
  }

  async function createCard() {
    if (!f.name || !f.limit) {
      setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
      return;
    }

    setLoading(true);
    setAlert(null);

    const { ok, data } = await paymentApi.createCard({ name: f.name, limit: Number(f.limit) });
    setLoading(false);

    if (!ok) {
      const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
      setAlert({ type: 'error', msg: `⚠ ${msgs}` });
      return;
    }

    setAlert({ type: 'success', msg: `✓ ${data.message}` });
    setF({ name: '', limit: '' });
    loadCards();
  }

  async function blockCard(cardId) {
    const { ok, data } = await paymentApi.blockCard(cardId);
    if (ok) {
      setAlert({ type: 'success', msg: '✓ Card blocked successfully.' });
      loadCards();
    } else {
      setAlert({ type: 'error', msg: `⚠ ${data.message}` });
    }
  }

  function reset() {
    setF({ name: '', limit: '' });
    setAlert(null);
  }

  return (
    <>
      <Head><title>QALab — Virtual Cards</title></Head>
      <PaymentLayout currentPage="Virtual Cards" title="Virtual Cards" subtitle="Create and manage virtual payment cards">

        <Alert type="info">ℹ Create a virtual card by entering a cardholder name and credit limit.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start', maxWidth: '900px' }}>

          {/* Create form */}
          <FormCard maxWidth="100%">
            <FormGroup>
              <Label required>Cardholder Name</Label>
              <Input id="card-name" name="card_name" testId="input-card-name" placeholder="e.g. John Doe" value={f.name} onChange={set('name')} />
            </FormGroup>

            <FormGroup>
              <Label required bug>Credit Limit</Label>
              <Input id="card-limit" name="card_limit" testId="input-card-limit" placeholder="e.g. 50000" value={f.limit} onChange={set('limit')} />
              <Hint>Bug: no min/max limit validation enforced.</Hint>
            </FormGroup>

            <BtnPrimary onClick={createCard} testId="btn-create-card">
              {loading ? 'Creating...' : 'Create Card'}
            </BtnPrimary>
            <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
          </FormCard>

          {/* Empty state */}
          {cards.length === 0 && (
            <div style={{ background: 'var(--white)', border: '1.5px dashed var(--border2)', borderRadius: '12px', padding: '48px 24px', textAlign: 'center', color: 'var(--text3)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>💳</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '6px' }}>No cards yet</div>
              <div style={{ fontSize: '0.82rem' }}>Create a card to get started</div>
            </div>
          )}
        </div>

        {/* Cards list */}
        {cards.length > 0 && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', maxWidth: '900px', marginTop: '28px' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Your Cards</span>
              <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' }}>⚠ Bug: blocked cards still usable</span>
            </div>
            <table data-testid="cards-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Card ID', 'Name', 'Limit', 'Used', 'Available', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cards.map((c, i) => (
                  <tr key={c.id}>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.id}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.name}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{c.limit?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{c.used?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{(c.limit - c.used)?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: c.status === 'active' ? 'var(--green-lt)' : 'var(--red-lt)', color: c.status === 'active' ? 'var(--green)' : 'var(--red)' }}>{c.status}</span>
                    </td>
                    <td style={{ padding: '12px 20px', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <button
                        data-testid={`btn-block-${c.id}`}
                        onClick={() => blockCard(c.id)}
                        disabled={c.status === 'blocked'}
                        style={{ padding: '5px 14px', fontFamily: "'Inter',sans-serif", fontSize: '0.8rem', fontWeight: 600, background: c.status === 'blocked' ? 'var(--bg)' : '#fef2f2', color: c.status === 'blocked' ? 'var(--text3)' : 'var(--red)', border: `1.5px solid ${c.status === 'blocked' ? 'var(--border)' : '#fecaca'}`, borderRadius: '6px', cursor: c.status === 'blocked' ? 'not-allowed' : 'pointer' }}
                      >{c.status === 'blocked' ? 'Blocked' : 'Block'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </PaymentLayout>
    </>
  );
}