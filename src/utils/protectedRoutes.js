import { getDashboardRole } from './authValidation';

export const PUBLIC_PATHS = new Set([
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]);

export const PROTECTED_ROUTE_TABLE = {
  '/dashboard': {
    tab: 'dashboard',
    allowedRoles: ['buyer'],
    label: 'Shipper Dashboard',
  },
  '/post-load': {
    tab: 'post_load',
    allowedRoles: ['buyer'],
    label: 'Post a Load',
  },
  '/my-loads': {
    tab: 'my_loads',
    allowedRoles: ['buyer'],
    label: 'My Loads',
  },
  '/shipments': {
    tab: 'shipments',
    allowedRoles: ['buyer'],
    label: 'Shipments',
  },
  '/bookings': {
    tab: 'bookings',
    allowedRoles: ['buyer'],
    label: 'Bookings',
  },
  '/payments': {
    tab: 'payments',
    allowedRoles: ['buyer'],
    label: 'Payments',
  },
  '/support': {
    tab: 'support',
    allowedRoles: ['buyer'],
    label: 'Support',
  },
  '/marketplace': {
    tab: 'marketplace',
    allowedRoles: ['buyer'],
    label: 'Verified Lorries Marketplace',
  },
  '/buyer-activity': {
    tab: 'buyer_activity',
    allowedRoles: ['buyer'],
    label: 'My Offers & Visits',
  },
  '/seller/listings': {
    tab: 'seller_listings',
    allowedRoles: ['seller'],
    label: 'My Listed Lorries',
  },
  '/seller/new': {
    tab: 'sell',
    allowedRoles: ['seller'],
    label: 'List a New Lorry',
  },
  '/mediator/admin': {
    tab: 'admin',
    allowedRoles: ['mediator'],
    label: 'Mediator Control Center',
  },
  '/mediator/marketplace': {
    tab: 'marketplace',
    allowedRoles: ['mediator'],
    label: 'Live Marketplace (Mediator)',
  },
  '/fare-calculator': {
    tab: 'fare_calculator',
    allowedRoles: ['buyer', 'seller', 'mediator'],
    label: 'Fare Calculator',
  },
  '/search-filter': {
    tab: 'search_filter_preview',
    allowedRoles: ['buyer', 'seller', 'mediator'],
    label: 'Search & Filter',
  },
  '/settings': {
    tab: 'account_settings',
    allowedRoles: ['buyer', 'seller', 'mediator'],
    label: 'Account Settings',
  },
};

export function normalizePathname(pathname) {
  const raw = String(pathname || '/').split('?')[0].split('#')[0].trim();
  if (!raw || raw === '/') return '/';
  return raw.replace(/\/+$/, '') || '/';
}

export function defaultPathForRole(role) {
  const dashboardRole = getDashboardRole(role);
  if (dashboardRole === 'seller') return '/seller/listings';
  if (dashboardRole === 'mediator') return '/mediator/admin';
  return '/dashboard';
}

export function defaultTabForRole(role) {
  const dashboardRole = getDashboardRole(role);
  if (dashboardRole === 'seller') return 'seller_listings';
  if (dashboardRole === 'mediator') return 'admin';
  return 'dashboard';
}

export function pathForTab(tab, role) {
  const dashboardRole = getDashboardRole(role);
  if (tab === 'fare_calculator') return '/fare-calculator';
  if (tab === 'search_filter_preview') return '/search-filter';
  if (tab === 'account_settings') return '/settings';
  if (dashboardRole === 'mediator' && tab === 'marketplace') {
    return '/mediator/marketplace';
  }
  const match = Object.entries(PROTECTED_ROUTE_TABLE).find(
    ([, cfg]) => cfg.tab === tab && cfg.allowedRoles.includes(dashboardRole)
  );
  return match ? match[0] : defaultPathForRole(role);
}

/**
 * Classifies a pathname into public, protected, or not_found.
 */
export function resolveRoute(pathname) {
  const clean = normalizePathname(pathname);
  if (clean === '/') {
    return { type: 'public', page: 'landing', path: '/' };
  }
  if (clean === '/login') {
    return { type: 'public', page: 'login', path: '/login' };
  }
  if (clean === '/register') {
    return { type: 'public', page: 'register', path: '/register' };
  }
  if (clean === '/forgot-password') {
    return { type: 'public', page: 'forgot_password', path: '/forgot-password' };
  }
  if (clean === '/reset-password') {
    return { type: 'public', page: 'reset_password', path: '/reset-password' };
  }

  const protectedMatch = PROTECTED_ROUTE_TABLE[clean];
  if (protectedMatch) {
    return {
      type: 'protected',
      path: clean,
      tab: protectedMatch.tab,
      allowedRoles: protectedMatch.allowedRoles,
      label: protectedMatch.label,
    };
  }

  return { type: 'not_found', path: clean };
}

export function isRoleAllowedForPath(pathname, userRole) {
  const resolved = resolveRoute(pathname);
  if (resolved.type !== 'protected') return false;
  const dashboardRole = getDashboardRole(userRole);
  return resolved.allowedRoles.includes(dashboardRole);
}

/**
 * Safely validates an internal redirect destination (prevents open redirects & loops).
 */
export function sanitizeRedirectPath(candidate) {
  if (typeof candidate !== 'string') return null;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  const normalized = normalizePathname(trimmed);
  if (PUBLIC_PATHS.has(normalized)) return null;
  const resolved = resolveRoute(normalized);
  return resolved.type === 'protected' ? normalized : null;
}

export function readRedirectParam(search = '') {
  try {
    const params = new URLSearchParams(search);
    return sanitizeRedirectPath(params.get('redirect'));
  } catch {
    return null;
  }
}

export function readResetTokenParam(search = '') {
  try {
    const params = new URLSearchParams(search);
    const token = String(params.get('token') || '').trim();
    return token || '';
  } catch {
    return '';
  }
}
