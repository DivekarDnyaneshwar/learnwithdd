import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import BankingLayout from '../../components/BankingLayout';
import { FormCard, FormGroup, FormRow, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';
 import { bankingApi } from '../../lib/apiClient';
export default function NewCustomer() {
  const router = useRouter();
  const [f, setF] = useState({ custId:'', dob:'', fname:'', lname:'', address:'', city:'', pin:'', mobile:'', gender:'', email:'', password:'' });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = key => e => setF({ ...f, [key]: e.target.value });

async function submit() {
  setLoading(true);
  setAlert(null);

  const { ok, data } = await bankingApi.createCustomer({
    customerId: f.custId,
    firstName: f.fname,
    lastName: f.lname,
    dob: f.dob,
    address: f.address,
    city: f.city,
    pin: f.pin,
    mobile: f.mobile,
    gender: f.gender,
    email: f.email,
    password: f.password,
  });

  setLoading(false);

  if (!ok) {
    const msgs = data.errors?.map(e => e.message).join(' ') || data.message;
    setAlert({ type: 'error', msg: `⚠ ${msgs}` });
    return;
  }

  setAlert({ type: 'success', msg: `✓ ${data.message}` });
  setTimeout(() => router.push('/banking/new-account'), 1500);
}

  function reset() {
    setF({ custId:'', dob:'', fname:'', lname:'', address:'', city:'', pin:'', mobile:'', gender:'', email:'', password:'' });
    setAlert(null);
  }

  return (
    <>
      <Head><title>LearnWithDD — New Customer</title></Head>
      <BankingLayout currentPage="New Customer" title="New Customer Registration" subtitle="Register a new customer in the banking system">
        <Alert type="info">ℹ Fill in all required fields. Customer ID must be unique across the system.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}
        <FormCard maxWidth="580px">
          <FormRow>
            <FormGroup>
              <Label required bug>Customer ID</Label>
              <Input id="customer-id" name="customer_id" testId="input-customer-id" placeholder="e.g. CUST001" value={f.custId} onChange={set('custId')} />
              <Hint>Bug: duplicate IDs are not validated.</Hint>
            </FormGroup>
            <FormGroup>
              <Label required>Date of Birth</Label>
              <Input id="dob" name="dob" type="date" testId="input-dob" value={f.dob} onChange={set('dob')} />
            </FormGroup>
          </FormRow>
          <FormRow>
            <FormGroup>
              <Label required>First Name</Label>
              <Input id="first-name" name="first_name" testId="input-first-name" placeholder="First name" value={f.fname} onChange={set('fname')} />
            </FormGroup>
            <FormGroup>
              <Label required>Last Name</Label>
              <Input id="last-name" name="last_name" testId="input-last-name" placeholder="Last name" value={f.lname} onChange={set('lname')} />
            </FormGroup>
          </FormRow>
          <FormGroup>
            <Label required>Address</Label>
            <Input id="address" name="address" testId="input-address" placeholder="Street address" value={f.address} onChange={set('address')} />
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
              <Label required>Mobile No.</Label>
              <Input id="mobile" name="mobile" type="tel" testId="input-mobile" placeholder="10-digit number" value={f.mobile} onChange={set('mobile')} />
            </FormGroup>
            <FormGroup>
              <Label required>Gender</Label>
              <Select id="gender" name="gender" testId="select-gender" value={f.gender} onChange={set('gender')}>
                <option value="">Select gender</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </Select>
            </FormGroup>
          </FormRow>
          <FormGroup>
            <Label required>Email</Label>
            <Input id="email" name="email" type="email" testId="input-email" placeholder="customer@email.com" value={f.email} onChange={set('email')} />
          </FormGroup>
          <FormGroup>
            <Label required bug>Password</Label>
            <Input id="password" name="password" type="text" testId="input-password" placeholder="Min 8 characters" value={f.password} onChange={set('password')} />
            <Hint>Bug: password shown as plain text — should be type=&quot;password&quot;.</Hint>
          </FormGroup>
          <BtnPrimary onClick={submit} testId="btn-submit">Submit Registration</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>
      </BankingLayout>
    </>
  );
}