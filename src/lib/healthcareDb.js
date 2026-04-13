// ============================================================
// Healthcare In-Memory Database
// Acts like a real database but resets on server restart
// Replace with PostgreSQL later
// ============================================================

const hcDb = {

  // ── USERS ──────────────────────────────────────────────────
  users: [
    {
      id: 'USR001',
      fullName: 'Super Admin',
      email: 'super@learnwithdd.com',
      password: 'Super@123',
      mobile: '9800000001',
      role: 'superadmin',
      gender: 'M',
      dob: '1980-01-01',
      status: 'active',
      createdAt: '2024-01-01',
      lastLogin: null,
    },
    {
      id: 'USR002',
      fullName: 'Admin User',
      email: 'admin@learnwithdd.com',
      password: 'Admin@123',
      mobile: '9800000002',
      role: 'admin',
      gender: 'M',
      dob: '1985-03-15',
      status: 'active',
      createdAt: '2024-01-01',
      lastLogin: null,
    },
    {
      id: 'USR003',
      fullName: 'Dr. Priya Sharma',
      email: 'doctor@learnwithdd.com',
      password: 'Doctor@123',
      mobile: '9800000003',
      role: 'doctor',
      gender: 'F',
      dob: '1982-07-22',
      status: 'active',
      createdAt: '2024-01-01',
      lastLogin: null,
    },
    {
      id: 'USR004',
      fullName: 'Ravi Kumar',
      email: 'reception@learnwithdd.com',
      password: 'Recept@123',
      mobile: '9800000004',
      role: 'receptionist',
      gender: 'M',
      dob: '1990-05-10',
      status: 'active',
      createdAt: '2024-01-01',
      lastLogin: null,
    },
    {
      id: 'USR005',
      fullName: 'Amit Patel',
      email: 'patient@learnwithdd.com',
      password: 'Patient@123',
      mobile: '9876543210',
      role: 'patient',
      gender: 'M',
      dob: '1995-08-20',
      status: 'active',
      createdAt: '2024-01-15',
      lastLogin: null,
    },
  ],

  // ── DOCTORS ────────────────────────────────────────────────
  doctors: [
    {
      id: 'DOC001',
      userId: 'USR003',
      name: 'Dr. Priya Sharma',
      specialisation: 'General Medicine',
      qualification: 'MBBS, MD',
      experience: 12,
      consultationFee: 500,
      availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
      workingHours: { start: '09:00', end: '17:00' },
      status: 'active',
    },
    {
      id: 'DOC002',
      userId: null,
      name: 'Dr. Rajesh Nair',
      specialisation: 'Cardiology',
      qualification: 'MBBS, MD, DM',
      experience: 18,
      consultationFee: 1000,
      availableDays: ['Monday','Wednesday','Friday'],
      workingHours: { start: '10:00', end: '16:00' },
      status: 'active',
    },
    {
      id: 'DOC003',
      userId: null,
      name: 'Dr. Sunita Mehta',
      specialisation: 'Paediatrics',
      qualification: 'MBBS, DCH',
      experience: 10,
      consultationFee: 600,
      availableDays: ['Tuesday','Thursday','Saturday'],
      workingHours: { start: '09:00', end: '14:00' },
      status: 'active',
    },
  ],

  // ── PATIENTS ───────────────────────────────────────────────
  patients: [
    {
      id: 'PAT001',
      userId: 'USR005',
      fullName: 'Amit Patel',
      dob: '1995-08-20',
      gender: 'M',
      mobile: '9876543210',
      email: 'patient@learnwithdd.com',
      address: '12 Shivaji Nagar, Pune',
      city: 'Pune',
      pin: '411005',
      bloodGroup: 'B+',
      emergencyContact: '9876500000',
      emergencyName: 'Meena Patel',
      emergencyRelation: 'Mother',
      allergies: 'None',
      status: 'active',
      registeredAt: '2024-01-15',
    },
    {
      id: 'PAT002',
      userId: null,
      fullName: 'Sneha Rao',
      dob: '1988-12-05',
      gender: 'F',
      mobile: '9765432109',
      email: 'sneha.rao@email.com',
      address: '34 Baner Road, Pune',
      city: 'Pune',
      pin: '411045',
      bloodGroup: 'A+',
      emergencyContact: '9765400000',
      emergencyName: 'Suresh Rao',
      emergencyRelation: 'Spouse',
      allergies: 'Penicillin',
      status: 'active',
      registeredAt: '2024-02-20',
    },
    {
      id: 'PAT003',
      userId: null,
      fullName: 'Kiran Joshi',
      dob: '1970-03-14',
      gender: 'M',
      mobile: '9654321098',
      email: 'kiran.joshi@email.com',
      address: '78 Kothrud, Pune',
      city: 'Pune',
      pin: '411038',
      bloodGroup: 'O-',
      emergencyContact: '9654300000',
      emergencyName: 'Anita Joshi',
      emergencyRelation: 'Spouse',
      allergies: 'Aspirin, Dust',
      status: 'active',
      registeredAt: '2024-03-10',
    },
  ],

  // ── APPOINTMENTS ───────────────────────────────────────────
  appointments: [
    {
      id: 'APT001',
      patientId: 'PAT001',
      doctorId: 'DOC001',
      date: '2026-04-15',
      timeSlot: '10:00',
      type: 'consultation',
      status: 'scheduled',
      notes: 'Routine checkup',
      createdBy: 'USR004',
      createdAt: '2026-04-10',
    },
    {
      id: 'APT002',
      patientId: 'PAT002',
      doctorId: 'DOC001',
      date: '2026-04-11',
      timeSlot: '11:00',
      type: 'follow-up',
      status: 'completed',
      notes: 'Follow up for fever',
      createdBy: 'USR004',
      createdAt: '2026-04-08',
    },
    {
      id: 'APT003',
      patientId: 'PAT003',
      doctorId: 'DOC002',
      date: '2026-04-14',
      timeSlot: '10:30',
      type: 'consultation',
      status: 'scheduled',
      notes: 'Chest pain evaluation',
      createdBy: 'USR002',
      createdAt: '2026-04-09',
    },
  ],

  // ── MEDICAL RECORDS ────────────────────────────────────────
  medicalRecords: [
    {
      id: 'REC001',
      appointmentId: 'APT002',
      patientId: 'PAT002',
      doctorId: 'DOC001',
      date: '2026-04-11',
      symptoms: ['Fever', 'Headache', 'Body ache'],
      diagnosis: 'Viral fever with body ache. Patient presented with 3 days history of fever.',
      bp: '120/80',
      temperature: 101.2,
      weight: 58.5,
      pulse: 88,
      notes: 'Rest and adequate hydration recommended. Review after 3 days.',
      createdBy: 'USR003',
      createdAt: '2026-04-11',
    },
  ],

  // ── PRESCRIPTIONS ──────────────────────────────────────────
  prescriptions: [
    {
      id: 'PRE001',
      appointmentId: 'APT002',
      patientId: 'PAT002',
      doctorId: 'DOC001',
      date: '2026-04-11',
      medicines: [
        { name: 'Paracetamol', dosage: '500mg', frequency: 'Thrice daily', duration: 5, instructions: 'After food' },
        { name: 'Ibuprofen',   dosage: '400mg', frequency: 'Twice daily',  duration: 3, instructions: 'With food' },
      ],
      notes: 'Take complete rest. Drink plenty of fluids.',
      createdBy: 'USR003',
      createdAt: '2026-04-11',
    },
  ],

  // ── BILLS ──────────────────────────────────────────────────
  bills: [
    {
      id: 'BIL001',
      appointmentId: 'APT002',
      patientId: 'PAT002',
      doctorId: 'DOC001',
      date: '2026-04-11',
      items: [
        { description: 'Consultation Fee', amount: 500 },
        { description: 'Medicine Charges', amount: 150 },
      ],
      subtotal: 650,
      discount: 0,
      discountReason: '',
      gst: 117,
      totalAmount: 767,
      paidAmount: 767,
      paymentMode: 'cash',
      status: 'paid',
      createdBy: 'USR002',
      createdAt: '2026-04-11',
    },
  ],

  // ── OTP STORE ──────────────────────────────────────────────
  otpStore: {},

  // ── SESSIONS ───────────────────────────────────────────────
  sessions: {},

  // ── COUNTERS for ID generation ─────────────────────────────
  _counters: {
    user: 6,
    patient: 4,
    appointment: 4,
    record: 2,
    prescription: 2,
    bill: 2,
  },
};

// ── ID GENERATORS ──────────────────────────────────────────
hcDb.nextUserId = () => {
  const id = `USR${String(hcDb._counters.user).padStart(3, '0')}`;
  hcDb._counters.user++;
  return id;
};

hcDb.nextPatientId = () => {
  const id = `PAT${String(hcDb._counters.patient).padStart(3, '0')}`;
  hcDb._counters.patient++;
  return id;
};

hcDb.nextAppointmentId = () => {
  const id = `APT${String(hcDb._counters.appointment).padStart(3, '0')}`;
  hcDb._counters.appointment++;
  return id;
};

hcDb.nextRecordId = () => {
  const id = `REC${String(hcDb._counters.record).padStart(3, '0')}`;
  hcDb._counters.record++;
  return id;
};

hcDb.nextPrescriptionId = () => {
  const id = `PRE${String(hcDb._counters.prescription).padStart(3, '0')}`;
  hcDb._counters.prescription++;
  return id;
};

hcDb.nextBillId = () => {
  const id = `BIL${String(hcDb._counters.bill).padStart(3, '0')}`;
  hcDb._counters.bill++;
  return id;
};

module.exports = hcDb;