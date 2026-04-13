import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import TelecomLayout from '../../components/TelecomLayout';
import { FormCard, FormGroup, FormRow, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';
import { telecomApi } from '../../lib/telecomApiClient';

export default function NewCustomer() {
  const router = useRouter();
  const [plans, setPlans] = useState([]);
  const [f, setF] = useState({ customerId:'', firstName:'', lastName:'', mobile:'', email:'', address:'', city:'', pin:'', idProof:'', idNumber:'', planId:'' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    telecomApi.getPlans().then(({ ok, data }) => {
      if (ok) setPlans(data.data.plans.filter(p => p.status === 'active'));
    });
  }, []);

  async function submit() {
    setLoading(true);
    setAlert(null);

    const { ok, data } = await telecomApi.createCustomer({
      customerId: f.customerId,
      firstName: f.firstName,
      lastName: f.lastName,
      mobile: f.mobile,
      email: f.email,
      address: f.address,
      city: f.city,
      pin: f.pin,
      idProof: f.idProof,
      idNumber: f.idNumber,
      planId: f.planId,
    });

    setLoading(false);

    if (!ok) {
      const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
      setAlert({ type: 'error', msg: `⚠ ${msgs}` });
      return;
    }

    setAlert({ type: 'success', msg: `✓ ${data.message}` });
    setTimeout(() => router.push('/telecom/dashboard'), 1500);
  }

  function reset() {
    setF({ customerId:'', firstName:'', lastName:'', mobile:'', email:'', address:'', city:'', pin:'', idProof:'', idNumber:'', planId:'' });
    setAlert(null);
  }

  return (
    <>
      <Head><title>LearnWithDD — New Telecom Customer</title></Head>
      <TelecomLayout currentPage="New Customer" title="New Customer Registration" subtitle="Register a new telecom subscriber">

        <Alert type="info">ℹ Fill in all required fields to register a new customer.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <FormCard maxWidth="600px">
          <FormRow>
            <FormGroup>
              <Label required bug>Customer ID</Label>
              <Input id="customer-id" name="customer_id" testId="input-customer-id" placeholder="e.g. TEL004" value={f.customerId} onChange={set('customerId')} />
              <Hint>Bug: duplicate Customer IDs are not validated.</Hint>
            </FormGroup>
            <FormGroup>
              <Label required>Assign Plan</Label>
              <Select id="plan-id" name="plan_id" testId="select-plan-id" value={f.planId} onChange={set('planId')}>
                <option value="">Select a plan</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — ₹{p.monthlyRent}/mo ({p.type})</option>
                ))}
              </Select>
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label required>First Name</Label>
              <Input id="first-name" name="first_name" testId="input-first-name" placeholder="First name" value={f.firstName} onChange={set('firstName')} />
            </FormGroup>
            <FormGroup>
              <Label required>Last Name</Label>
              <Input id="last-name" name="last_name" testId="input-last-name" placeholder="Last name" value={f.lastName} onChange={set('lastName')} />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label required>Mobile No.</Label>
              <Input id="mobile" name="mobile" type="tel" testId="input-mobile" placeholder="10-digit number" value={f.mobile} onChange={set('mobile')} />
            </FormGroup>
            <FormGroup>
              <Label required>Email</Label>
              <Input id="email" name="email" type="email" testId="input-email" placeholder="customer@email.com" value={f.email} onChange={set('email')} />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label required>Address</Label>
            <Input id="address" name="address" testId="input-address" placeholder="Full address" value={f.address} onChange={set('address')} />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label>City</Label>
              <Input id="city" name="city" testId="input-city" placeholder="City" value={f.city} onChange={set('city')} />
            </FormGroup>
            <FormGroup>
              <Label>PIN Code</Label>
              <Input id="pin" name="pin" testId="input-pin" placeholder="6-digit PIN" value={f.pin} onChange={set('pin')} />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label required>ID Proof Type</Label>
              <Select id="id-proof" name="id_proof" testId="select-id-proof" value={f.idProof} onChange={set('idProof')}>
                <option value="">Select ID type</option>
                <option value="AADHAR">Aadhar Card</option>
                <option value="PAN">PAN Card</option>
                <option value="PASSPORT">Passport</option>
                <option value="VOTER">Voter ID</option>
                <option value="DL">Driving License</option>
              </Select>
            </FormGroup>
            <FormGroup>
              <Label required>ID Number</Label>
              <Input id="id-number" name="id_number" testId="input-id-number" placeholder="ID document number" value={f.idNumber} onChange={set('idNumber')} />
            </FormGroup>
          </FormRow>

          <BtnPrimary onClick={submit} testId="btn-submit">{loading ? 'Registering...' : 'Register Customer'}</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>

      </TelecomLayout>
    </>
  );
}