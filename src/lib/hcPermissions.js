// ============================================================
// Healthcare Role-Based Access Control
// Defines which roles can access which pages and actions
// ============================================================

const PERMISSIONS = {
  superadmin: {
    pages: ['dashboard','register-patient','book-appointment','medical-records','prescription','billing'],
    canManageUsers: true,
    canDeleteRecords: true,
    canViewAllPatients: true,
    canWritePrescription: true,
    canGenerateBill: true,
    canViewBilling: true,
    canManageDoctors: true,
  },
  admin: {
    pages: ['dashboard','register-patient','book-appointment','medical-records','prescription','billing'],
    canManageUsers: false,
    canDeleteRecords: false,
    canViewAllPatients: true,
    canWritePrescription: false,
    canGenerateBill: true,
    canViewBilling: true,
    canManageDoctors: true,
  },
  doctor: {
    pages: ['dashboard','medical-records','prescription'],
    canManageUsers: false,
    canDeleteRecords: false,
    canViewAllPatients: true,
    canWritePrescription: true,
    canGenerateBill: false,
    canViewBilling: false,
    canManageDoctors: false,
  },
  receptionist: {
    pages: ['dashboard','register-patient','book-appointment'],
    canManageUsers: false,
    canDeleteRecords: false,
    canViewAllPatients: true,
    canWritePrescription: false,
    canGenerateBill: false,
    canViewBilling: false,
    canManageDoctors: false,
  },
  patient: {
    pages: ['dashboard','book-appointment','medical-records','prescription','billing'],
    canManageUsers: false,
    canDeleteRecords: false,
    canViewAllPatients: false,
    canWritePrescription: false,
    canGenerateBill: false,
    canViewBilling: true,
    canManageDoctors: false,
  },
};

// Check if a role can access a page
function canAccess(role, page) {
  if (!PERMISSIONS[role]) return false;
  return PERMISSIONS[role].pages.includes(page);
}

// Check if a role has a specific permission
function hasPermission(role, permission) {
  if (!PERMISSIONS[role]) return false;
  return PERMISSIONS[role][permission] === true;
}

// Get all pages a role can access
function getAllowedPages(role) {
  if (!PERMISSIONS[role]) return [];
  return PERMISSIONS[role].pages;
}

module.exports = { PERMISSIONS, canAccess, hasPermission, getAllowedPages };