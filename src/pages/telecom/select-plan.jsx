import { useState, useEffect } from 'react';
import Head from 'next/head';
import TelecomLayout from '../../components/TelecomLayout';
import { FormCard, FormGroup, Label, Input, BtnPrimary, Alert } from '../../components/FormComponents';
import { telecomApi } from '../../lib/telecomApiClient';

const TEAL = '#ea580c';

export default function SelectPlan() {
  const [customerId, setCustomerId] = useState('');
  const [plans, setPlans] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    telecomApi.getPlans().then(({ ok, data }) => {
      if (ok) setPlans(data.data.plans);
    });
  }, []);

  async function searchCustomer() {
    if (!customerId.trim()) {
      setAlert({ type: 'error', msg: '⚠ Please enter a Customer ID.' });
      return;
    }
    setSearching(true);
    setAlert(null);
    setCustomer(null);

    const { ok, data } = await telecomApi.getCustomer(customerId.trim());
    setSearching(false);

    if (!ok) {
      setAlert({ type: 'error', msg: `⚠ ${data.message}` });
      return;
    }

    setCustomer(data.data);
    setSelectedPlan(data.data.planId);
  }

  async function updatePlan() {
    if (!selectedPlan) {
      setAlert({ type: 'error', msg: '⚠ Please select a plan.' });
      return;
    }
    if (selectedPlan === customer.planId) {
      setAlert({ type: 'error', msg: '⚠ Customer is already on this plan.' });
      return;
    }

    setLoading(true);
    const { ok, data } = await telecomApi.updatePlan(customer.id, { planId: selectedPlan });
    setLoading(false);

    if (!ok) {
      setAlert({ type: 'error', msg: `⚠ ${data.message}` });
      return;
    }

    setAlert({ type: 'success', msg: `✓ ${data.message}` });
    setCustomer({ ...customer, planId: selectedPlan });
  }

  const currentPlan = plans.find(p => customer && p.id === customer.planId);
  const newPlan     = plans.find(p => p.id === selectedPlan);

  return (
    <>
      <Head><title>LearnWithDD — Select Plan</title></Head>
      <TelecomLayout currentPage="Select Plan" title="Select / Change Plan" subtitle="Assign or update a plan for an existing customer">

        <Alert type="info">ℹ Enter a Customer ID to search and update their plan. Try: TEL001, TEL002, TEL003</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        {/* Customer search */}
        <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px', maxWidth: '480px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <FormGroup>
              <Label required>Customer ID</Label>
              <Input id="customer-id" name="customer_id" testId="input-customer-id" placeholder="e.g. TEL001" value={customerId} onChange={e => setCustomerId(e.target.value)} />
            </FormGroup>
          </div>
          <button
            data-testid="btn-search"
            onClick={searchCustomer}
            disabled={searching}
            style={{ padding: '9px 20px', fontFamily: "'Inter',sans-serif", fontSize: '0.875rem', fontWeight: 600, background: searching ? '#fdba74' : TEAL, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: '16px' }}
          >{searching ? 'Searching...' : 'Find Customer'}</button>
        </div>

        {/* Customer info + plan selector */}
        {customer && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', maxWidth: '900px' }}>

            {/* Customer card */}
            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: '12px' }}>Customer Details</div>
              {[
                ['ID', customer.id],
                ['Name', `${customer.firstName} ${customer.lastName}`],
                ['Mobile', customer.mobile],
                ['Email', customer.email],
                ['City', customer.city],
                ['Status', customer.status],
                ['Current Plan', currentPlan ? currentPlan.name : 'None'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: '0.855rem' }}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: v === 'active' ? 'var(--green)' : v === 'inactive' ? 'var(--red)' : 'var(--text)' }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Plan selection */}
            <div style={{ background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: '12px', padding: '24px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Select New Plan
                <span style={{ display: 'inline-flex', fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047', marginLeft: '8px' }}>⚠ Bug</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text3)', marginBottom: '12px' }}>Bug: plan downgrade accepted without warning to customer.</div>

              {plans.filter(p => p.status === 'active').map(p => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlan(p.id)}
                  data-testid={`plan-${p.id}`}
                  style={{
                    border: `1.5px solid ${selectedPlan === p.id ? TEAL : 'var(--border)'}`,
                    borderRadius: '10px', padding: '14px 16px', marginBottom: '10px',
                    cursor: 'pointer',
                    background: selectedPlan === p.id ? '#fff7ed' : 'var(--white)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 700, color: selectedPlan === p.id ? TEAL : 'var(--text)', fontSize: '0.9rem' }}>{p.name}</div>
                    <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.9rem' }}>₹{p.monthlyRent}/mo</div>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>
                    {p.dataLimit}GB · {p.callMinutes === 9999 ? 'Unlimited' : p.callMinutes + ' min'} · {p.speed} · {p.type}
                  </div>
                  {customer.planId === p.id && (
                    <div style={{ marginTop: '6px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--green)' }}>✓ Current plan</div>
                  )}
                </div>
              ))}

              <button
                data-testid="btn-update-plan"
                onClick={updatePlan}
                disabled={loading || !selectedPlan || selectedPlan === customer.planId}
                style={{ width: '100%', padding: '10px', fontFamily: "'Inter',sans-serif", fontSize: '0.9rem', fontWeight: 600, background: loading ? '#fdba74' : TEAL, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', marginTop: '8px', opacity: !selectedPlan || selectedPlan === customer.planId ? 0.6 : 1 }}
              >{loading ? 'Updating...' : 'Update Plan'}</button>
            </div>
          </div>
        )}

      </TelecomLayout>
    </>
  );
}