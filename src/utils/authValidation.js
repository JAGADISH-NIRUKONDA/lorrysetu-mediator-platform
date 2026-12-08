/**
 * Shared authentication validation & role mapping utilities used by both the
 * React frontend and the Express backend.
 */

export const REGISTRATION_ROLES = [
  { id: 'customer', label: 'Customer', dashboardRole: 'buyer' },
  { id: 'mediator', label: 'Mediator', dashboardRole: 'mediator' },
  { id: 'truck_owner', label: 'Truck Owner', dashboardRole: 'seller' },
  { id: 'driver', label: 'Driver', dashboardRole: 'seller' },
  { id: 'transport_company', label: 'Transport Company', dashboardRole: 'seller' },
];

const ROLE_ALIASES = {
  customer: 'customer',
  buyer: 'customer',
  mediator: 'mediator',
  truck_owner: 'truck_owner',
  'truck owner': 'truck_owner',
  driver: 'driver',
  transport_company: 'transport_company',
  'transport company': 'transport_company',
  seller: 'truck_owner',
};

const ALLOWED_REG_ROLE_IDS = new Set(REGISTRATION_ROLES.map((r) => r.id));

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function normalizeMobile(mobile) {
  const raw = String(mobile || '').trim();
  const digitsOnly = raw.replace(/\D/g, '');

  let normalized = digitsOnly;
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    normalized = digitsOnly.slice(2);
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    normalized = digitsOnly.slice(1);
  }

  return {
    valid: INDIAN_MOBILE_REGEX.test(normalized),
    normalized,
  };
}

export function normalizeRole(roleInput) {
  const key = String(roleInput || '').trim().toLowerCase();
  return ROLE_ALIASES[key] || '';
}

export function getDashboardRole(roleInput) {
  const normalized = normalizeRole(roleInput);
  if (normalized === 'mediator') return 'mediator';
  if (
    normalized === 'truck_owner' ||
    normalized === 'driver' ||
    normalized === 'transport_company'
  ) {
    return 'seller';
  }
  return 'buyer';
}

export function getRoleDisplayLabel(roleInput) {
  const raw = String(roleInput || '').trim().toLowerCase();
  if (raw === 'buyer') return 'Buyer';
  if (raw === 'seller') return 'Seller';
  const normalized = normalizeRole(raw);
  const found = REGISTRATION_ROLES.find((r) => r.id === normalized);
  return found ? found.label : 'Customer';
}

export function validateRegistrationInput(input = {}) {
  const fullName = String(input.fullName || '').trim();
  const email = normalizeEmail(input.email);
  const mobileResult = normalizeMobile(input.mobile);
  const password = String(input.password || '');
  const confirmPassword = String(input.confirmPassword || '');
  const roleKey = String(input.role || '').trim().toLowerCase();
  const normalizedRole = ROLE_ALIASES[roleKey] || roleKey;

  const errors = {};

  if (fullName.length < 3 || fullName.length > 80) {
    errors.fullName = 'Full name must be between 3 and 80 characters.';
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!mobileResult.valid) {
    errors.mobile = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must include at least one letter and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!ALLOWED_REG_ROLE_IDS.has(normalizedRole)) {
    errors.role = 'Please select a valid user role.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      email,
      mobile: mobileResult.normalized,
      role: normalizedRole,
      dashboardRole: getDashboardRole(normalizedRole),
    },
  };
}

export function validateLoginInput(input = {}) {
  const rawIdentifier = String(input.identifier ?? input.email ?? '').trim();
  const password = String(input.password || '');
  const errors = {};

  let identifierType = 'email';
  let normalizedIdentifier = rawIdentifier.toLowerCase();

  if (!rawIdentifier) {
    errors.email = 'Please enter your email address.';
    errors.identifier = 'Please enter your email address.';
  } else if (rawIdentifier.includes('@')) {
    if (!EMAIL_REGEX.test(normalizeEmail(rawIdentifier))) {
      errors.email = 'Please enter a valid email address.';
      errors.identifier = 'Please enter a valid email address.';
    } else {
      identifierType = 'email';
      normalizedIdentifier = normalizeEmail(rawIdentifier);
    }
  } else if (/^[\d\s+\-()]+$/.test(rawIdentifier)) {
    const mobileRes = normalizeMobile(rawIdentifier);
    if (!mobileRes.valid) {
      errors.email = 'Please enter a valid email address or 10-digit mobile number.';
      errors.identifier =
        'Please enter a valid email address or 10-digit mobile number.';
    } else {
      identifierType = 'mobile';
      normalizedIdentifier = mobileRes.normalized;
    }
  } else {
    errors.email = 'Please enter a valid email address.';
    errors.identifier = 'Please enter a valid email address.';
  }

  if (!password || !password.trim()) {
    errors.password = 'Please enter your password.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    identifierType,
    normalizedIdentifier,
  };
}
