import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import HealthcareLayout from '../../components/HealthcareLayout';
import { hcApi } from '../../lib/hcApiClient';

const PURPLE = '#7c3aed';

export default function HealthcareDashboard() {
  const router = useRouter();
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = sessionStorage.getItem('learnwithdd_hc_user');
    if (userData) setUser(JSON.parse(userData));
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const [patientsRes, appointmentsRes, billsRes] = await Promise.all([
        hcApi.getPatients(),
        hcApi.getAppointments(),
        hcApi.getBills(),
      ]);

      const patients     = patientsRes.ok     ? patientsRes.data.data.patients           : [];
      const appointments = appointmentsRes.ok ? appointmentsRes.data.data.appointments   : [];
      const bills        = billsRes.ok        ? billsRes.data.data.bills                 : [];

      setStats({
        totalPatients:       patients.length,
        activePatients:      patients.filter(p => p.status === 'active').length,
        totalAppointments:   appointments.length,
        todayAppointments:   appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length,
        scheduledAppts:      appointments.filter(a => a.status === 'scheduled').length,
        completedAppts:      appointments.filter(a => a.status === 'completed').length,
        totalBills:          bills.length,
        pendingBills:        bills.filter(b => b.status === 'unpaid').length,
        totalRevenue:        bills.filter(b => b.status === 'paid').reduce((s, b) => s + b.totalAmount, 0),
        recentAppointments:  appointments.slice(0, 5),
        recentPatients:      patients.slice(0, 5),
      });
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  const role = user?.role || 'patient';

  const allActions = [
    { icon: '+',  label: 'Register Patient',  path: '/healthcare/register-patient', roles: ['superadmin','admin','receptionist'] },
    { icon: '📅', label: 'Book Appointment',  path: '/healthcare/book-appointment', roles: ['superadmin','admin','receptionist','patient'] },
    { icon: '📋', label: 'Medical Records',   path: '/healthcare/medical-records',  roles: ['superadmin','admin','doctor','patient'] },
    { icon: '💊', label: 'Prescription',      path: '/healthcare/prescription',     roles: ['superadmin','admin','doctor','patient'] },
    { icon: '🧾', label: 'Billing',           path: '/healthcare/billing',          roles: ['superadmin','admin','patient'] },
  ];

  const actions = allActions.filter(a => a.roles.includes(role));

  const roleGreetings = {
    superadmin:   'Super Admin Dashboard',
    admin:        'Admin Dashboard',
    doctor:       "Doctor's Dashboard",
    receptionist: 'Reception Dashboard',
    patient:      'My Health Portal',
  };

  return (
    <>
      <Head><title>LearnWithDD — Healthcare Dashboard</title></Head>
      <HealthcareLayout
        requiredPage="dashboard"
        currentPage="Dashboard"
        title={roleGreetings[role] || 'Dashboard'}
        subtitle={`Welcome back, ${user?.name || 'User'}. Here's your overview.`}
      >
        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '12px', marginBottom: '28px' }}>
          {actions.map(a => (
            <div
              key={a.label}
              onClick={() => router.push(a.path)}
              style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '16px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s' }}
            >
              <div style={{ fontSize: '1.3rem', marginBottom: '8px' }}>{a.icon}</div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text2)' }}>{a.label}</div>
            </div>
          ))}
        </div>

        {/* Stats — only for admin roles */}
        {['superadmin','admin','receptionist'].includes(role) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: '16px', marginBottom: '28px' }}>
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '20px', height: '80px', animation: 'pulse 1.5s infinite' }} />
              ))
            ) : stats && [
              ['Total Patients',       stats.totalPatients,     '👥'],
              ['Today\'s Appts',       stats.todayAppointments, '📅'],
              ['Scheduled',            stats.scheduledAppts,    '🕐'],
              ['Pending Bills',        stats.pendingBills,      '🧾'],
            ].map(([label, value, icon]) => (
              <div key={label} style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</div>
                  <span style={{ fontSize: '1rem' }}>{icon}</span>
                </div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px' }}>{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Revenue strip — admin only */}
        {['superadmin','admin'].includes(role) && stats && (
          <div style={{ background: '#f5f3ff', border: '1.5px solid #ede9fe', borderRadius: '10px', padding: '20px 24px', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '32px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: PURPLE, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '4px' }}>Total Revenue</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: PURPLE }}>₹{stats.totalRevenue.toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '4px' }}>Total Bills</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text)' }}>{stats.totalBills}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '4px' }}>Completed Appointments</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text)' }}>{stats.completedAppts}</div>
            </div>
          </div>
        )}

        {/* Recent Appointments table */}
        {stats && stats.recentAppointments.length > 0 && (
          <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>
                {role === 'patient' ? 'My Appointments' : 'Recent Appointments'}
              </span>
              <button
                onClick={() => router.push('/healthcare/book-appointment')}
                style={{ fontSize: '0.78rem', fontWeight: 600, padding: '5px 12px', borderRadius: '6px', background: '#f5f3ff', color: PURPLE, border: '1px solid #ede9fe', cursor: 'pointer', fontFamily: "'Inter',sans-serif" }}
              >View all →</button>
            </div>
            <table data-testid="appointments-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Appt ID', 'Patient', 'Doctor', 'Date', 'Time', 'Type', 'Status'].map(h => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recentAppointments.map((a, i) => (
                  <tr key={a.id}>
                    <td style={{ padding: '11px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.id}</td>
                    <td style={{ padding: '11px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.patientName}</td>
                    <td style={{ padding: '11px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.doctorName}</td>
                    <td style={{ padding: '11px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.date}</td>
                    <td style={{ padding: '11px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.timeSlot}</td>
                    <td style={{ padding: '11px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none', textTransform: 'capitalize' }}>{a.type}</td>
                    <td style={{ padding: '11px 20px', borderBottom: i < stats.recentAppointments.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{
                        fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px',
                        background: a.status === 'completed' ? 'var(--green-lt)' : a.status === 'scheduled' ? '#f5f3ff' : 'var(--red-lt)',
                        color: a.status === 'completed' ? 'var(--green)' : a.status === 'scheduled' ? PURPLE : 'var(--red)',
                      }}>{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </HealthcareLayout>
    </>
  );
}