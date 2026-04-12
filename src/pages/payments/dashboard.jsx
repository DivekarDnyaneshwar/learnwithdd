import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import PaymentLayout from '../../components/PaymentLayout';
import { paymentApi } from '../../lib/paymentApiClient';

const INDIGO = '#4f46e5';

export default function PaymentDashboard() {
  const router  = useRouter();
  const [cards,  setCards]   = useState([]);
  const [txns,   setTxns]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [cardRes, txnRes] = await Promise.all([
        paymentApi.getCards(),
        paymentApi.getTransactions(),
      ]);
      if (cardRes.ok) setCards(cardRes.data.data || []);
      if (txnRes.ok)  setTxns(txnRes.data.data  || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  const activeCards   = cards.filter(c => c.status === 'active').length;
  const blockedCards  = cards.filter(c => c.status === 'blocked').length;
  const successTxns   = txns.filter(t => t.status === 'success').length;
  const totalSpend    = txns.filter(t => t.status === 'success').reduce((s, t) => s + t.amount, 0);

  const stats = [
    { label: 'Total Cards',      value: cards.length.toString() },
    { label: 'Active Cards',     value: activeCards.toString() },
    { label: 'Blocked Cards',    value: blockedCards.toString() },
    { label: 'Total Spend',      value: `₹${totalSpend.toLocaleString('en-IN')}` },
  ];

  const actions = [
    { icon: '💳', label: 'Virtual Cards',  path: '/payments/cards' },
    { icon: '💸', label: 'Transactions',   path: '/payments/transactions' },
    { icon: '↩',  label: 'Refunds',        path: '/payments/refunds' },
  ];

  return (
    <>
      <Head><title>QALab — Payment Dashboard</title></Head>
      <PaymentLayout currentPage="Dashboard" title="Welcome back" subtitle="Payment gateway management overview">

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '16px', marginBottom: '28px' }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '20px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text3)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px' }}>
                {loading ? '—' : s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '12px', marginBottom: '28px' }}>
          {actions.map(a => (
            <div key={a.label} onClick={() => router.push(a.path)} style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '16px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s' }}>
              <div style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{a.icon}</div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)' }}>{a.label}</div>
            </div>
          ))}
        </div>

        {/* Cards Table */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Virtual Cards</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{cards.length} records</span>
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text3)' }}>Loading...</div>
          ) : (
            <table data-testid="cards-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Card ID', 'Name', 'Number', 'Limit', 'Used', 'Available', 'Status'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cards.map((c, i) => (
                  <tr key={c.id}>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.id}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.name}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.number}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{c.limit?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{c.used?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{(c.limit - c.used)?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', borderBottom: i < cards.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: c.status === 'active' ? 'var(--green-lt)' : 'var(--red-lt)', color: c.status === 'active' ? 'var(--green)' : 'var(--red)' }}>{c.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </PaymentLayout>
    </>
  );
}