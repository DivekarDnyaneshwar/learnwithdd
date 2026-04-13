import { useRouter } from 'next/router';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';

const txns = [
  { id: 'TXN10021', customer: 'Amit Sharma',  type: 'Deposit',    amount: '+₹5,000',  date: '11 Apr 2026', status: 'Success' },
  { id: 'TXN10020', customer: 'Priya Nair',   type: 'Withdrawal', amount: '-₹2,000',  date: '11 Apr 2026', status: 'Success' },
  { id: 'TXN10019', customer: 'Rahul Mehta',  type: 'Transfer',   amount: '-₹10,000', date: '10 Apr 2026', status: 'Success' },
  { id: 'TXN10018', customer: 'Sneha Patel',  type: 'Deposit',    amount: '+₹15,000', date: '10 Apr 2026', status: 'Pending' },
  { id: 'TXN10017', customer: 'Kiran Kumar',  type: 'Withdrawal', amount: '-₹3,500',  date: '09 Apr 2026', status: 'Success' },
];

export default function BankingDashboard() {
  const router = useRouter();

  const actions = [
    { icon: '+',  label: 'New Customer',    path: '/banking/new-customer' },
    { icon: '↑',  label: 'Deposit',         path: '/banking/deposit' },
    { icon: '↓',  label: 'Withdrawal',      path: '/banking/withdrawal' },
    { icon: '⇄',  label: 'Fund Transfer',   path: '/banking/fund-transfer' },
    { icon: '≡',  label: 'Balance Enquiry', path: '/banking/balance-enquiry' },
    { icon: '📋', label: 'Mini Statement',  path: '/banking/mini-statement' },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Banking Dashboard</title></Head>
      <BankingLayout currentPage="Dashboard" title="Welcome back, Admin" subtitle="Banking system overview — demo data for testing purposes">

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '16px', marginBottom: '28px' }}>
          {[['Total Customers','124 accounts'],['Total Balance','₹8,42,500'],["Today's Transactions",'18 txns'],['Pending Actions','3 items']].map(([label, val]) => (
            <div key={label} style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '20px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text3)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px' }}>{val}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '12px', marginBottom: '28px' }}>
          {actions.map(a => (
            <div
              key={a.label}
              onClick={() => router.push(a.path)}
              style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '16px', textAlign: 'center', cursor: 'pointer' }}
            >
              <div style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{a.icon}</div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)' }}>{a.label}</div>
            </div>
          ))}
        </div>

        {/* Transactions Table */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Recent Transactions</span>
          </div>
          <table data-testid="recent-transactions-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Transaction ID', 'Customer', 'Type', 'Amount', 'Date', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {txns.map((t, i) => (
                <tr key={t.id}>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.id}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.customer}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.type}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: t.amount.startsWith('+') ? 'var(--green)' : 'var(--red)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.amount}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>{t.date}</td>
                  <td style={{ padding: '12px 20px', borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: t.status === 'Success' ? 'var(--green-lt)' : '#fef9c3', color: t.status === 'Success' ? 'var(--green)' : '#854d0e' }}>{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </BankingLayout>
    </>
  );
}