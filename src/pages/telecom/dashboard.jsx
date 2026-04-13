import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import TelecomLayout from '../../components/TelecomLayout';
import { telecomApi } from '../../lib/telecomApiClient';

const TEAL = '#ea580c';

export default function TelecomDashboard() {
  const router = useRouter();
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [custRes, planRes] = await Promise.all([
        telecomApi.getCustomers(),
        telecomApi.getPlans(),
      ]);
      if (custRes.ok) setCustomers(custRes.data.data.customers);
      if (planRes.ok) setPlans(planRes.data.data.plans);
      setLoading(false);
    }
    fetchData();
  }, []);

  const activeCustomers = customers.filter(c => c.status === 'active').length;
  const inactiveCustomers = customers.filter(c => c.status === 'inactive').length;
  const activePlans = plans.filter(p => p.status === 'active').length;

  const stats = [
    { label: 'Total Customers', value: customers.length.toString() },
    { label: 'Active Customers', value: activeCustomers.toString() },
    { label: 'Inactive Customers', value: inactiveCustomers.toString() },
    { label: 'Active Plans', value: activePlans.toString() },
  ];

  const actions = [
    { icon: '+',  label: 'New Customer',   path: '/telecom/new-customer' },
    { icon: '📶', label: 'Select Plan',    path: '/telecom/select-plan' },
    { icon: '⚙',  label: 'Manage Tariff', path: '/telecom/manage-tariff' },
    { icon: '🧾', label: 'Generate Bill',  path: '/telecom/bill' },
    { icon: '📊', label: 'Usage Report',   path: '/telecom/usage-report' },
  ];

  return (
    <>
      <Head><title>LearnWithDD — Telecom Dashboard</title></Head>
      <TelecomLayout currentPage="Dashboard" title="Welcome back, Agent" subtitle="Telecom management system overview">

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

        {/* Customers Table */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>All Customers</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text3)', fontFamily: "'JetBrains Mono',monospace" }}>{customers.length} records</span>
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text3)' }}>Loading...</div>
          ) : (
            <table data-testid="customers-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Customer ID', 'Name', 'Mobile', 'Plan', 'Balance', 'Status'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customers.map((c, i) => (
                  <tr key={c.id}>
                    <td style={{ padding: '12px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.id}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.name}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.mobile}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>{c.plan}</td>
                    <td style={{ padding: '12px 20px', fontSize: '0.855rem', fontWeight: 600, color: c.balance < 0 ? 'var(--red)' : 'var(--text)', borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>₹{c.balance.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 20px', borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: c.status === 'active' ? 'var(--green-lt)' : 'var(--red-lt)', color: c.status === 'active' ? 'var(--green)' : 'var(--red)' }}>{c.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </TelecomLayout>
    </>
  );
}