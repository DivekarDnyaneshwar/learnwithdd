import { useState, useEffect } from 'react';
import Head from 'next/head';
import TelecomLayout from '../../components/TelecomLayout';
import { FormCard, FormGroup, Label, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';
import { telecomApi } from '../../lib/telecomApiClient';

const TEAL = '#ea580c';

export default function Bill() {
  const [customers, setCustomers] = useState([]);
  const [f, setF] = useState({ customerId: '', billingPeriod: '' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generatedBill, setGeneratedBill] = useState(null);
  const [allBills, setAllBills] = useState([]);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    loadCustomers();
    loadBills();
  }, []);

  async function loadCustomers() {
    try {
      const res = await telecomApi.getCustomers();
      if (res.ok && res.data && res.data.data) {
        setCustomers(res.data.data.customers || []);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  }

  async function loadBills() {
    try {
      const res = await telecomApi.getBills();
      if (res.ok && res.data && res.data.data) {
        setAllBills(res.data.data.bills || []);
      }
    } catch (err) {
      console.error('Failed to load bills:', err);
    }
  }

  async function generate() {
    if (!f.customerId || !f.billingPeriod) {
      setAlert({ type: 'error', msg: '⚠ Please fill in all required fields.' });
      return;
    }

    setLoading(true);
    setAlert(null);
    setGeneratedBill(null);

    try {
      const res = await telecomApi.generateBill({
        customerId: f.customerId,
        billingPeriod: f.billingPeriod,
      });

      setLoading(false);

      if (!res.ok) {
        const msgs = res.data?.errors?.map(e => e.message).join(' ') || res.data?.message || 'Failed to generate bill.';
        setAlert({ type: 'error', msg: `⚠ ${msgs}` });
        return;
      }

      const billData = res.data?.data;
      if (!billData) {
        setAlert({ type: 'error', msg: '⚠ Unexpected response from server.' });
        return;
      }

      setGeneratedBill(billData);
      setAlert({
        type: billData.note ? 'warning' : 'success',
        msg: billData.note
          ? `⚠ ${billData.note} — ${res.data.message}`
          : `✓ ${res.data.message}`,
      });

      // Refresh bill list after generation
      await loadBills();

    } catch (err) {
      setLoading(false);
      console.error('Bill generation error:', err);
      setAlert({ type: 'error', msg: '⚠ Something went wrong. Please try again.' });
    }
  }

  function reset() {
    setF({ customerId: '', billingPeriod: '' });
    setAlert(null);
    setGeneratedBill(null);
  }

  const months = ['Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026'];

  return (
    <>
      <Head><title>LearnWithDD — Generate Bill</title></Head>
      <TelecomLayout currentPage="Generate Bill" title="Generate Bill" subtitle="Create bills for customer usage in a billing period">

        <Alert type="info">ℹ Select a customer and billing period to generate their bill.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start', maxWidth: '900px' }}>

          {/* Form */}
          <FormCard maxWidth="100%">
            <FormGroup>
              <Label required bug>Customer</Label>
              <Select
                id="customer-id"
                name="customer_id"
                testId="select-customer-id"
                value={f.customerId}
                onChange={set('customerId')}
              >
                <option value="">Select customer</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.name} ({c.status})
                  </option>
                ))}
              </Select>
              <Hint>Bug: bill can be generated for inactive accounts.</Hint>
            </FormGroup>

            <FormGroup>
              <Label required>Billing Period</Label>
              <Select
                id="billing-period"
                name="billing_period"
                testId="select-billing-period"
                value={f.billingPeriod}
                onChange={set('billingPeriod')}
              >
                <option value="">Select billing period</option>
                {months.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Select>
            </FormGroup>

            <BtnPrimary onClick={generate} testId="btn-generate">
              {loading ? 'Generating...' : 'Generate Bill'}
            </BtnPrimary>
            <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
          </FormCard>

          {/* Bill preview */}
          {generatedBill ? (
            <div style={{
              background: 'var(--white)', border: `1.5px solid #fed7aa`,
              borderRadius: '12px', padding: '24px',
            }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'flex-start', marginBottom: '20px',
                paddingBottom: '16px', borderBottom: '1px solid var(--border)',
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: TEAL, fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Bill Generated</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>#{generatedBill.billId}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text2)', marginTop: '2px' }}>{generatedBill.customerName}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.6rem', fontWeight: 700, color: TEAL }}>
                    ₹{generatedBill.totalAmount?.toLocaleString('en-IN') || '0'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>Due: {generatedBill.dueDate}</div>
                </div>
              </div>

              {[
                ['Customer ID',    generatedBill.customerId],
                ['Plan',           generatedBill.plan],
                ['Billing Period', generatedBill.billingPeriod],
                ['Total Amount',   `₹${generatedBill.totalAmount?.toLocaleString('en-IN') || '0'}`],
                ['Due Date',       generatedBill.dueDate],
              ].map(([k, v]) => (
                <div key={k} style={{
                  display: 'flex', justifyContent: 'space-between',
                  padding: '7px 0', borderBottom: '1px solid var(--border)',
                  fontSize: '0.855rem',
                }}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text)' }}>{v}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              background: 'var(--white)', border: '1.5px dashed var(--border2)',
              borderRadius: '12px', padding: '48px 24px', textAlign: 'center',
              color: 'var(--text3)',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🧾</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text2)', marginBottom: '6px' }}>
                Bill preview will appear here
              </div>
              <div style={{ fontSize: '0.82rem' }}>Select customer and period, then click Generate</div>
            </div>
          )}
        </div>

        {/* Bills history */}
        {allBills.length > 0 && (
          <div style={{
            background: 'var(--white)', border: '1.5px solid var(--border)',
            borderRadius: '10px', overflow: 'hidden', maxWidth: '900px', marginTop: '28px',
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Bill History</span>
            </div>
            <table data-testid="bills-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Bill ID', 'Customer', 'Plan', 'Period', 'Amount', 'Due Date', 'Status'].map(h => (
                    <th key={h} style={{
                      padding: '10px 20px', textAlign: 'left',
                      fontSize: '0.72rem', fontWeight: 600, color: 'var(--text3)',
                      textTransform: 'uppercase', letterSpacing: '0.4px',
                      borderBottom: '1px solid var(--border)', background: 'var(--bg)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allBills.map((b, i) => (
                  <tr key={b.id}>
                    <td style={{ padding: '10px 20px', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.id}</td>
                    <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.customerName}</td>
                    <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.planName}</td>
                    <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.billingPeriod}</td>
                    <td style={{ padding: '10px 20px', fontSize: '0.855rem', fontWeight: 600, color: 'var(--text)', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      ₹{b.totalAmount?.toLocaleString('en-IN') || '0'}
                    </td>
                    <td style={{ padding: '10px 20px', fontSize: '0.855rem', color: 'var(--text2)', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>{b.dueDate}</td>
                    <td style={{ padding: '10px 20px', borderBottom: i < allBills.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <span style={{
                        fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px',
                        borderRadius: '20px',
                        background: b.status === 'paid' ? 'var(--green-lt)' : 'var(--red-lt)',
                        color: b.status === 'paid' ? 'var(--green)' : 'var(--red)',
                      }}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </TelecomLayout>
    </>
  );
}