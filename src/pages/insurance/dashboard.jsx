import Head from 'next/head';
import { useRouter } from 'next/router';
import InsuranceLayout from '../../components/InsuranceLayout';

const stats = [
  { label: 'Total Policies',    value: '248' },
  { label: 'Active Policies',   value: '196' },
  { label: 'Pending Claims',    value: '14' },
  { label: 'Premium Collected', value: '₹12,40,000' },
];

const recentPolicies = [
  { id: 'POL10021', holder: 'Amit Sharma',  type: 'Life',   premium: '₹12,000/yr', status: 'Active',  expiry: '2027-01-10' },
  { id: 'POL10020', holder: 'Priya Nair',   type: 'Health', premium: '₹8,500/yr',  status: 'Active',  expiry: '2026-12-22' },
  { id: 'POL10019', holder: 'Rahul Mehta',  type: 'Motor',  premium: '₹5,200/yr',  status: 'Expired', expiry: '2026-03-15' },
  { id: 'POL10018', holder: 'Sneha Patel',  type: 'Home',   premium: '₹3,800/yr',  status: 'Active',  expiry: '2028-06-01' },
  { id: 'POL10017', holder: 'Kiran Kumar',  type: 'Travel', premium: '₹1,500/yr',  status: 'Pending', expiry: '2026-08-30' },
];

export default function InsuranceDashboard() {
  const router = useRouter();

  const actions = [
    { icon: '💰', label: 'Generate Quote',  path: '/insurance/generate-quote' },
    { icon: '📄', label: 'New Policy',      path: '/insurance/new-policy' },
    { icon: '🔍', label: 'View Policy',     path: '/insurance/view-policy' },
    { icon: '📝', label: 'Submit Claim',    path: '/insurance/submit-claim' },
    { icon: '📊', label: 'Claim Status',    path: '/insurance/claim-status' },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Insurance Dashboard</title></Head>
      <InsuranceLayout currentPage="Dashboard" title="Welcome back, Agent" subtitle="Insurance system overview — demo data for testing purposes">

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '16px', marginBottom: '28px' }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '20px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text3)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px' }}>{s.value}</div>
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

        {/* Recent Policies Table */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Recent Policies</span>
          </div>
          <table data-testid="recent-policies-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Policy ID', 'Holder', 'Type', 'Premium', 'Expiry', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentPolicies.map((p, i) => (
                <tr key={p.id}>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < recentPolicies.length - 1 ? '1px solid var(--border)' : 'none', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.8rem' }}>{p.id}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < recentPolicies.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.holder}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < recentPolicies.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.type}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < recentPolicies.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.premium}</td>
                  <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < recentPolicies.length - 1 ? '1px solid var(--border)' : 'none' }}>{p.expiry}</td>
                  <td style={{ padding: '12px 20px', borderBottom: i < recentPolicies.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <span style={{
                      fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px',
                      background: p.status === 'Active' ? 'var(--green-lt)' : p.status === 'Expired' ? 'var(--red-lt)' : '#fef9c3',
                      color: p.status === 'Active' ? 'var(--green)' : p.status === 'Expired' ? 'var(--red)' : '#854d0e',
                    }}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </InsuranceLayout>
    </>
  );
}