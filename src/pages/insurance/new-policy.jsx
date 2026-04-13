import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InsuranceLayout from '../../components/InsuranceLayout';
import { FormCard, FormGroup, FormRow, Label, Input, Select, Hint, BtnPrimary, BtnSecondary, Alert } from '../../components/FormComponents';

export default function NewPolicy() {
  const router = useRouter();
  const [f, setF] = useState({
    policyId: '', holderName: '', dob: '', mobile: '', email: '',
    policyType: '', coverageAmount: '', premium: '', tenure: '',
    startDate: '', nomineeNName: '', nomineeRelation: '',
  });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = k => e => setF({ ...f, [k]: e.target.value });

  function validate() {
    const errors = [];
    if (!f.policyId.trim())      errors.push({ field: 'policyId',    msg: 'Policy ID is required.' });
    if (!f.holderName.trim())    errors.push({ field: 'holderName',  msg: 'Policy holder name is required.' });
    if (!f.dob)                  errors.push({ field: 'dob',         msg: 'Date of birth is required.' });
    if (!f.mobile.trim())        errors.push({ field: 'mobile',      msg: 'Mobile number is required.' });
    if (!f.email.trim())         errors.push({ field: 'email',       msg: 'Email is required.' });
    if (!f.policyType)           errors.push({ field: 'policyType',  msg: 'Policy type is required.' });
    if (!f.coverageAmount)       errors.push({ field: 'coverage',    msg: 'Coverage amount is required.' });
    if (!f.premium)              errors.push({ field: 'premium',     msg: 'Premium amount is required.' });
    if (!f.tenure)               errors.push({ field: 'tenure',      msg: 'Tenure is required.' });
    if (!f.startDate)            errors.push({ field: 'startDate',   msg: 'Start date is required.' });
    return errors;
  }

  function submit() {
    const errors = validate();
    if (errors.length > 0) {
      setAlert({ type: 'error', msg: `⚠ ${errors[0].msg}` });
      return;
    }

    // BUG: duplicate policy ID not checked
    // BUG: start date in the past is accepted

    setLoading(true);
    setTimeout(() => {
      setAlert({ type: 'success', msg: `✓ Policy ${f.policyId.toUpperCase()} created successfully!` });
      setLoading(false);
      setTimeout(() => router.push('/insurance/view-policy'), 1500);
    }, 600);
  }

  function reset() {
    setF({ policyId: '', holderName: '', dob: '', mobile: '', email: '', policyType: '', coverageAmount: '', premium: '', tenure: '', startDate: '', nomineeNName: '', nomineeRelation: '' });
    setAlert(null);
  }

  return (
    <>
      <Head><title>LearnWithDD — New Policy</title></Head>
      <InsuranceLayout currentPage="New Policy" title="New Policy Registration" subtitle="Register a new insurance policy for a customer">

        <Alert type="info">ℹ Fill in all required fields to register a new insurance policy.</Alert>
        {alert && <Alert type={alert.type}>{alert.msg}</Alert>}

        <FormCard maxWidth="620px">
          <FormRow>
            <FormGroup>
              <Label required bug>Policy ID</Label>
              <Input id="policy-id" name="policy_id" testId="input-policy-id" placeholder="e.g. POL10030" value={f.policyId} onChange={set('policyId')} />
              <Hint>Bug: duplicate policy IDs are not validated.</Hint>
            </FormGroup>
            <FormGroup>
              <Label required>Policy Type</Label>
              <Select id="policy-type" name="policy_type" testId="select-policy-type" value={f.policyType} onChange={set('policyType')}>
                <option value="">Select type</option>
                <option value="life">Life Insurance</option>
                <option value="health">Health Insurance</option>
                <option value="motor">Motor Insurance</option>
                <option value="home">Home Insurance</option>
                <option value="travel">Travel Insurance</option>
              </Select>
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label required>Policy Holder Name</Label>
            <Input id="holder-name" name="holder_name" testId="input-holder-name" placeholder="Full name" value={f.holderName} onChange={set('holderName')} />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label required>Date of Birth</Label>
              <Input id="dob" name="dob" type="date" testId="input-dob" value={f.dob} onChange={set('dob')} />
            </FormGroup>
            <FormGroup>
              <Label required>Mobile No.</Label>
              <Input id="mobile" name="mobile" type="tel" testId="input-mobile" placeholder="10-digit number" value={f.mobile} onChange={set('mobile')} />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label required>Email</Label>
            <Input id="email" name="email" type="email" testId="input-email" placeholder="holder@email.com" value={f.email} onChange={set('email')} />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label required>Coverage Amount (₹)</Label>
              <Input id="coverage" name="coverage_amount" type="number" testId="input-coverage" placeholder="e.g. 500000" value={f.coverageAmount} onChange={set('coverageAmount')} />
            </FormGroup>
            <FormGroup>
              <Label required>Annual Premium (₹)</Label>
              <Input id="premium" name="premium" type="number" testId="input-premium" placeholder="e.g. 12000" value={f.premium} onChange={set('premium')} />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label required>Tenure (years)</Label>
              <Select id="tenure" name="tenure" testId="select-tenure" value={f.tenure} onChange={set('tenure')}>
                <option value="">Select tenure</option>
                {[1,2,3,5,10,15,20,25,30].map(y => <option key={y} value={y}>{y} year{y > 1 ? 's' : ''}</option>)}
              </Select>
            </FormGroup>
            <FormGroup>
              <Label required bug>Start Date</Label>
              <Input id="start-date" name="start_date" type="date" testId="input-start-date" value={f.startDate} onChange={set('startDate')} />
              <Hint>Bug: past start dates are accepted without error.</Hint>
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label>Nominee Name</Label>
              <Input id="nominee" name="nominee_name" testId="input-nominee" placeholder="Full name" value={f.nomineeNName} onChange={set('nomineeNName')} />
            </FormGroup>
            <FormGroup>
              <Label>Nominee Relation</Label>
              <Select id="nominee-relation" name="nominee_relation" testId="select-nominee-relation" value={f.nomineeRelation} onChange={set('nomineeRelation')}>
                <option value="">Select relation</option>
                <option value="spouse">Spouse</option>
                <option value="parent">Parent</option>
                <option value="child">Child</option>
                <option value="sibling">Sibling</option>
                <option value="other">Other</option>
              </Select>
            </FormGroup>
          </FormRow>

          <BtnPrimary onClick={submit} testId="btn-submit">{loading ? 'Creating Policy...' : 'Create Policy'}</BtnPrimary>
          <BtnSecondary onClick={reset} testId="btn-reset">Reset</BtnSecondary>
        </FormCard>

      </InsuranceLayout>
    </>
  );
}