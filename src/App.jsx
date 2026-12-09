import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import AuthPage from './components/AuthPage';
import ProtectedRoute from './components/ProtectedRoute';
import Marketplace from './components/Marketplace';
import BuyerActivity from './components/BuyerActivity';
import SellerListings from './components/SellerListings';
import LorryDetailModal from './components/LorryDetailModal';
import OfferModal from './components/OfferModal';
import YardVisitModal from './components/YardVisitModal';
import SellerListingForm from './components/SellerListingForm';
import MediatorAdmin from './components/MediatorAdmin';
import FareCalculator from './components/FareCalculator';
import { SearchFilterPreview } from './components/SearchFilterBar';
import ToastNotification from './components/ToastNotification';
import ShipperLayout from './components/shipper/ShipperLayout';
import ShipperDashboardView from './components/shipper/ShipperDashboardView';
import CompanyLayout from './components/company/CompanyLayout';
import CompanyDashboardView from './components/company/CompanyDashboardView';
import ChangePasswordPage from './components/ChangePasswordPage';
import LogoutConfirmationDialog from './components/LogoutConfirmationDialog';
import SessionExpiryWarningDialog from './components/SessionExpiryWarningDialog';
import { t } from './i18n/translations';
import {
  getJwtExpirationMs,
  getSessionWarningLeadMs,
} from './utils/jwtSession';
import { useAuth } from './context/AuthContext';
import { getDashboardRole } from './utils/authValidation';
import {
  defaultPathForRole,
  defaultTabForRole,
  isRoleAllowedForPath,
  normalizePathname,
  pathForTab,
  readRedirectParam,
  readResetTokenParam,
  resolveRoute,
  sanitizeRedirectPath,
} from './utils/protectedRoutes';
import {
  INITIAL_TRUCKS,
  INITIAL_PENDING_INSPECTIONS,
  INITIAL_NEGOTIATIONS,
  INITIAL_YARD_VISITS,
  INITIAL_CLOSED_DEALS,
} from './data/mockData';
import { calculateMediatorCommission, formatINR } from './utils/finance';

function pickTruckImage(brand, bodyType) {
  if (bodyType === 'Tipper') return '/trucks/eicher-pro-6028t.jpg';
  if (bodyType === 'Container' && brand === 'Mahindra') return '/trucks/mahindra-blazo-x42.jpg';
  if (bodyType === 'Container') return '/trucks/tata-ultra-1918.jpg';
  if (brand === 'Tata') return '/trucks/tata-signa-3518.jpg';
  if (brand === 'BharatBenz') return '/trucks/bharatbenz-3523r.jpg';
  if (brand === 'Eicher') return '/trucks/eicher-pro-6028t.jpg';
  if (brand === 'Mahindra') return '/trucks/mahindra-blazo-x42.jpg';
  return '/trucks/ashok-leyland-4825.jpg';
}

const COMPANY_NAV_TABS = new Set([
  'overview',
  'fleet',
  'drivers',
  'staff',
  'bookings',
  'allocation',
  'earnings',
  'reports',
  'settings',
]);
export default function App() {
  const {
    currentUser,
    authToken,
    authChecking,
    isAuthenticated,
    logout,
    expireSession,
    reverifySession,
  } = useAuth();
  const [lang, setLang] = useState('en');
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined' ? normalizePathname(window.location.pathname) : '/'
  );
  const [pendingRedirect, setPendingRedirect] = useState(() => {
    if (typeof window === 'undefined') return null;
    return (
      sanitizeRedirectPath(window.location.pathname) ||
      readRedirectParam(window.location.search)
    );
  });

  const currentDashboardRole = currentUser
    ? currentUser.dashboardRole || getDashboardRole(currentUser.role)
    : 'buyer';
  const [activeTab, setActiveTab] = useState(() => {
    const initialRoute =
      typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : null;
    if (initialRoute?.type === 'protected' && initialRoute.tab) {
      return initialRoute.tab;
    }
    return defaultTabForRole(currentUser?.role);
  });
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const logoutInFlightRef = useRef(false);
  const [sessionWarningOpen, setSessionWarningOpen] = useState(false);
  const [sessionRemainingMs, setSessionRemainingMs] = useState(null);
  const [sessionCheckBusy, setSessionCheckBusy] = useState(false);
  const [sessionWarningError, setSessionWarningError] = useState('');
  const warnedOrDismissedTokenRef = useRef(null);
  const expiredTokenHandledRef = useRef(null);
  const sessionCheckInFlightRef = useRef(false);

  const navigateTo = useCallback((nextPath, { replace = false, search = '' } = {}) => {
    const clean = normalizePathname(nextPath);
    if (typeof window !== 'undefined' && window.history) {
      const targetUrl = `${clean}${search}`;
      if (
        window.location.pathname !== clean ||
        window.location.search !== search
      ) {
        if (replace) {
          window.history.replaceState(null, '', targetUrl);
        } else {
          window.history.pushState(null, '', targetUrl);
        }
      }
    }
    setCurrentPath(clean);
  }, []);

  // Sync browser back/forward history navigation
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      const clean = normalizePathname(window.location.pathname);
      setCurrentPath(clean);
      const nextRoute = resolveRoute(clean);
      if (nextRoute.type === 'protected' && nextRoute.tab) {
        setActiveTab(nextRoute.tab);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [trucks, setTrucks] = useState(INITIAL_TRUCKS);
  const [pendingInspections, setPendingInspections] = useState(
    INITIAL_PENDING_INSPECTIONS
  );
  const [negotiations, setNegotiations] = useState(INITIAL_NEGOTIATIONS);
  const [yardVisits, setYardVisits] = useState(INITIAL_YARD_VISITS);
  const [closedDeals, setClosedDeals] = useState(INITIAL_CLOSED_DEALS);

  const [detailTruck, setDetailTruck] = useState(null);
  const [offerTruck, setOfferTruck] = useState(null);
  const [yardTruck, setYardTruck] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Handle authenticated post-login / session-restore destination & logout cleanup
  useEffect(() => {
    setDetailTruck(null);
    setOfferTruck(null);
    setYardTruck(null);

    if (authChecking) return;

    if (!isAuthenticated || !currentUser || !authToken) {
      return;
    }

    const activeRoute = resolveRoute(currentPath);
    if (activeRoute.type === 'not_found') {
      return;
    }

    const fromPending =
      pendingRedirect && isRoleAllowedForPath(pendingRedirect, currentUser.role)
        ? pendingRedirect
        : null;
    const fromCurrent =
      activeRoute.type === 'protected' &&
      isRoleAllowedForPath(currentPath, currentUser.role)
        ? currentPath
        : null;

    const targetPath = fromPending || fromCurrent || defaultPathForRole(currentUser.role);
    const targetRoute = resolveRoute(targetPath);

    setActiveTab(targetRoute.tab || defaultTabForRole(currentUser.role));
    if (pendingRedirect) {
      setPendingRedirect(null);
    }

    if (
      currentPath !== targetPath ||
      (typeof window !== 'undefined' && window.location.search)
    ) {
      navigateTo(targetPath, { replace: true });
    }
  }, [
    authChecking,
    isAuthenticated,
    currentUser?.id,
    currentUser?.role,
    authToken,
    currentPath,
    pendingRedirect,
    navigateTo,
  ]);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    if (isAuthenticated && currentUser) {
      navigateTo(pathForTab(nextTab, currentUser.role));
    }
  };

  const handleRequestLogout = () => {
    if (logoutInFlightRef.current) return;
    setLogoutConfirmOpen(true);
  };

  const handleCancelLogout = () => {
    if (logoutInFlightRef.current) return;
    setLogoutConfirmOpen(false);
  };

  const handleConfirmLogout = async () => {
    if (logoutInFlightRef.current) return;
    logoutInFlightRef.current = true;
    setIsLoggingOut(true);
    try {
      await Promise.resolve(logout());
      setPendingRedirect(null);
      setLogoutConfirmOpen(false);
      setSessionWarningOpen(false);
      navigateTo('/login', { replace: true });
    } finally {
      logoutInFlightRef.current = false;
      setIsLoggingOut(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleDismissSessionWarning = useCallback(() => {
    if (sessionCheckInFlightRef.current) return;
    warnedOrDismissedTokenRef.current = authToken || null;
    setSessionWarningOpen(false);
    setSessionWarningError('');
  }, [authToken]);

  const handleContinueSession = useCallback(async () => {
    if (sessionCheckInFlightRef.current) return;
    sessionCheckInFlightRef.current = true;
    setSessionCheckBusy(true);
    setSessionWarningError('');
    try {
      const res = await reverifySession();
      if (res?.expired) {
        setSessionWarningOpen(false);
        return;
      }
      if (res?.ok) {
        warnedOrDismissedTokenRef.current = authToken || null;
        setSessionWarningOpen(false);
        showToast(t(lang, 'sessionContinueVerifiedToast'));
        return;
      }
      setSessionWarningError(
        res?.error || 'Unable to verify your active session right now.'
      );
    } finally {
      sessionCheckInFlightRef.current = false;
      setSessionCheckBusy(false);
    }
  }, [authToken, lang, reverifySession]);

  const handleSignInAgainFromWarning = useCallback(() => {
    if (sessionCheckInFlightRef.current) return;
    setSessionWarningOpen(false);
    setLogoutConfirmOpen(false);
    expireSession('Please sign in again to start a fresh session.');
    navigateTo('/login', { replace: true });
  }, [expireSession, navigateTo]);

  useEffect(() => {
    if (!isAuthenticated || !authToken) {
      warnedOrDismissedTokenRef.current = null;
      expiredTokenHandledRef.current = null;
      sessionCheckInFlightRef.current = false;
      setSessionWarningOpen(false);
      setSessionRemainingMs(null);
      setSessionCheckBusy(false);
      setSessionWarningError('');
      return undefined;
    }

    const expMs = getJwtExpirationMs(authToken);
    if (expMs === null) {
      setSessionWarningOpen(false);
      setSessionRemainingMs(null);
      return undefined;
    }

    const MAX_TIMER_MS = 2147483647;
    const leadMs = getSessionWarningLeadMs(authToken);
    let warningTimerId = null;
    let expiryTimerId = null;
    let countdownIntervalId = null;

    const clearTimers = () => {
      if (warningTimerId !== null) {
        clearTimeout(warningTimerId);
        warningTimerId = null;
      }
      if (expiryTimerId !== null) {
        clearTimeout(expiryTimerId);
        expiryTimerId = null;
      }
      if (countdownIntervalId !== null) {
        clearInterval(countdownIntervalId);
        countdownIntervalId = null;
      }
    };

    const triggerExpiry = () => {
      if (expiredTokenHandledRef.current === authToken) return;
      expiredTokenHandledRef.current = authToken;
      clearTimers();
      setSessionWarningOpen(false);
      setLogoutConfirmOpen(false);
      setSessionRemainingMs(0);
      expireSession('Your session has expired. Please sign in again.');
    };

    const startCountdownIfNeeded = () => {
      if (countdownIntervalId !== null) return;
      countdownIntervalId = setInterval(() => {
        const left = expMs - Date.now();
        if (left <= 0) {
          triggerExpiry();
          return;
        }
        setSessionRemainingMs(left);
      }, 1000);
    };

    const evaluateSession = () => {
      const remaining = expMs - Date.now();
      if (remaining <= 0) {
        triggerExpiry();
        return;
      }

      setSessionRemainingMs(remaining);

      if (remaining <= leadMs) {
        if (warnedOrDismissedTokenRef.current !== authToken) {
          warnedOrDismissedTokenRef.current = authToken;
          setSessionWarningError('');
          setSessionWarningOpen(true);
        }
        startCountdownIfNeeded();
      } else if (warningTimerId === null) {
        const untilWarn = remaining - leadMs;
        warningTimerId = setTimeout(() => {
          warningTimerId = null;
          evaluateSession();
        }, Math.min(untilWarn, MAX_TIMER_MS));
      }

      if (expiryTimerId === null) {
        expiryTimerId = setTimeout(() => {
          expiryTimerId = null;
          evaluateSession();
        }, Math.min(remaining, MAX_TIMER_MS));
      }
    };

    const handleVisibilityOrFocus = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        return;
      }
      evaluateSession();
    };

    evaluateSession();

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleVisibilityOrFocus);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    }

    return () => {
      clearTimers();
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleVisibilityOrFocus);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      }
    };
  }, [isAuthenticated, authToken, expireSession]);

  const handleSubmitOffer = ({ truck, buyerName, buyerPhone, offerPriceLakhs }) => {
    const newNeg = {
      id: `NEG-${Date.now().toString().slice(-4)}`,
      truckId: truck.id,
      sellerId: truck.sellerId,
      buyerId: currentUser?.id,
      lorryTitle: truck.title,
      location: truck.location,
      sellerName: truck.ownerName,
      buyerName,
      buyerPhone,
      askingPriceLakhs: truck.askingPriceLakhs,
      offerPriceLakhs,
      status: 'New Offer',
      updatedAt: 'Just now',
    };
    setNegotiations((prev) => [newNeg, ...prev]);
    showToast(`Offer of ₹${offerPriceLakhs} L sent to Mediator Desk!`);
  };

  const handleConfirmYardVisit = ({ truck, date, slot, phone }) => {
    const newVisit = {
      id: `VISIT-${Date.now().toString().slice(-4)}`,
      truckId: truck.id,
      buyerId: currentUser?.id,
      buyerName: currentUser?.fullName || 'Verified Buyer',
      lorryTitle: truck.title,
      yardName: truck.yardName,
      date,
      slot,
      phone,
      status: 'Scheduled',
    };
    setYardVisits((prev) => [newVisit, ...prev]);
    showToast(`Yard visit scheduled for ${date} (${slot})!`);
  };

  const handleSubmitPendingLorry = (submission) => {
    const newPending = {
      id: `PEND-${Date.now().toString().slice(-4)}`,
      ...submission,
      sellerId: submission.sellerId || currentUser?.id,
      image: pickTruckImage(submission.brand, submission.bodyType),
      submittedAt: 'Just now',
    };
    setPendingInspections((prev) => [newPending, ...prev]);
  };

  const handleApprovePending = (pendingId) => {
    const item = pendingInspections.find((p) => p.id === pendingId);
    if (!item) return;

    const tyreBase = item.tyreLife || 80;
    const newLiveTruck = {
      id: `TRK-${Date.now().toString().slice(-4)}`,
      sellerId: item.sellerId,
      title: `${item.brand} ${item.model} ${item.wheelType}`,
      brand: item.brand,
      model: item.model,
      wheelType: item.wheelType,
      bodyType: item.bodyType,
      year: item.year,
      odometerKm: item.odometerKm,
      tyreLife: tyreBase,
      location: item.location,
      yardName: `Mediator Verified Yard, ${item.location}`,
      regNumber: item.regNumber,
      askingPriceLakhs: item.expectedPriceLakhs,
      fuelType: 'Diesel • BS6',
      ownerName: item.ownerName,
      image: item.image,
      verified: true,
      inspection: {
        overallScore: '9.0/10',
        engineScore: 9,
        gearboxScore: 9,
        chassisCondition: '200-Point Yard Inspected — No cracks or structural rust',
        tyreBreakdown: {
          front: Math.min(98, tyreBase + 5),
          middle: tyreBase,
          rear: Math.max(55, tyreBase - 5),
        },
        docs: {
          rcVerified: true,
          nocClear: true,
          insuranceValid: true,
          fcValid: true,
          zeroChallans: true,
        },
        inspectorName: 'Ramesh Babu (Sr. Yard Engineer)',
        inspectedDate: 'Today',
      },
    };

    setPendingInspections((prev) => prev.filter((p) => p.id !== pendingId));
    setTrucks((prev) => [newLiveTruck, ...prev]);
    showToast(`${newLiveTruck.title} approved & published to Buyer Marketplace!`);
  };

  const handleLockDeal = (negId, agreedPriceLakhs) => {
    const neg = negotiations.find((n) => n.id === negId);
    if (!neg) return;

    const { commissionINR, inspectionFeeINR, totalEarningsINR } =
      calculateMediatorCommission(agreedPriceLakhs);

    setNegotiations((prev) =>
      prev.map((n) =>
        n.id === negId
          ? {
              ...n,
              status: 'Deal Locked',
              earnedINR: totalEarningsINR,
              updatedAt: 'Locked just now',
            }
          : n
      )
    );

    const newClosedDeal = {
      id: `DEAL-${Date.now().toString().slice(-4)}`,
      lorryTitle: neg.lorryTitle,
      agreedPriceLakhs,
      commissionINR,
      inspectionFeeINR,
      totalEarningsINR,
      closedAt: 'Today',
    };

    setClosedDeals((prev) => [newClosedDeal, ...prev]);
    showToast(
      `Deal Locked! Mediator Earned ${formatINR(totalEarningsINR)} (2% + ₹2,000 fee)`
    );
  };

  // Role-scoped derived slices
  const buyerOffers = useMemo(
    () =>
      negotiations.filter(
        (n) =>
          n.buyerId === currentUser?.id ||
          n.buyerName?.toLowerCase() === currentUser?.fullName?.toLowerCase()
      ),
    [negotiations, currentUser]
  );

  const buyerVisits = useMemo(
    () => yardVisits.filter((v) => v.buyerId === currentUser?.id),
    [yardVisits, currentUser]
  );

  const sellerPublishedTrucks = useMemo(
    () =>
      trucks.filter(
        (t) =>
          t.sellerId === currentUser?.id ||
          t.ownerName?.toLowerCase() === currentUser?.fullName?.toLowerCase()
      ),
    [trucks, currentUser]
  );

  const sellerPendingTrucks = useMemo(
    () =>
      pendingInspections.filter(
        (p) =>
          p.sellerId === currentUser?.id ||
          p.ownerName?.toLowerCase() === currentUser?.fullName?.toLowerCase()
      ),
    [pendingInspections, currentUser]
  );

  const sellerReceivedOffers = useMemo(() => {
    const sellerTruckIds = new Set(sellerPublishedTrucks.map((t) => t.id));
    return negotiations.filter(
      (n) =>
        n.sellerId === currentUser?.id ||
        sellerTruckIds.has(n.truckId) ||
        n.sellerName?.toLowerCase() === currentUser?.fullName?.toLowerCase()
    );
  }, [negotiations, sellerPublishedTrucks, currentUser]);

  const resolvedRoute = resolveRoute(currentPath);
  const authRedirectSearch = pendingRedirect
    ? `?redirect=${encodeURIComponent(pendingRedirect)}`
    : '';

  const renderAuthPage = () => {
    const authInitialMode =
      resolvedRoute.page === 'register'
        ? 'signup'
        : resolvedRoute.page === 'forgot_password'
          ? 'forgot'
          : resolvedRoute.page === 'reset_password'
            ? 'reset'
            : 'login';
    const resetToken =
      resolvedRoute.page === 'reset_password' && typeof window !== 'undefined'
        ? readResetTokenParam(window.location.search)
        : '';

    return (
      <AuthPage
        lang={lang}
        onLangChange={setLang}
        initialMode={authInitialMode}
        resetToken={resetToken}
        onForgotPassword={() => navigateTo('/forgot-password')}
        onModeChange={(nextMode) => {
          const target =
            nextMode === 'signup'
              ? '/register'
              : nextMode === 'forgot'
                ? '/forgot-password'
                : nextMode === 'reset'
                  ? '/reset-password'
                  : '/login';
          navigateTo(target, {
            replace: true,
            search:
              nextMode === 'login' || nextMode === 'signup'
                ? authRedirectSearch
                : '',
          });
        }}
      />
    );
  };

  // Unknown routes render clean 404 without causing redirect loops
  if (resolvedRoute.type === 'not_found' && !authChecking) {
    const returnPath =
      isAuthenticated && currentUser
        ? defaultPathForRole(currentUser.role)
        : '/login';
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F97316] text-xs font-extrabold uppercase tracking-wider">
            404 Not Found
          </div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">
            Page Not Found
          </h1>
          <p className="text-sm font-medium text-slate-500">
            The requested route <code className="text-[#1E293B] font-bold">{resolvedRoute.path}</code> does not exist.
          </p>
          <button
            type="button"
            onClick={() => navigateTo(returnPath, { replace: true })}
            className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm transition-colors cursor-pointer"
          >
            {isAuthenticated ? 'Return to Dashboard' : 'Go to Login'}
          </button>
        </div>
      </div>
    );
  }

  // Show verification loader while restoring session on protected or root routes
  if (authChecking && (resolvedRoute.type !== 'public' || currentPath === '/')) {
    return <ProtectedRoute requestedPath={currentPath} />;
  }

  // Public landing/login/registration pages when unauthenticated
  if (!isAuthenticated || !currentUser || !authToken) {
    if (resolvedRoute.type === 'public') {
      return renderAuthPage();
    }

    return (
      <ProtectedRoute
        allowedRoles={resolvedRoute.allowedRoles}
        requestedPath={currentPath}
        onRedirectToLogin={(dest) => {
          const safeDest = sanitizeRedirectPath(dest);
          if (safeDest) {
            setPendingRedirect(safeDest);
          }
          navigateTo('/login', {
            replace: true,
            search: safeDest ? `?redirect=${encodeURIComponent(safeDest)}` : '',
          });
        }}
        fallback={renderAuthPage()}
      />
    );
  }

  const activeNegCount = negotiations.filter((n) => n.status !== 'Deal Locked').length;
  const isMediatorReadOnly = currentDashboardRole === 'mediator';
  const isShipper = currentDashboardRole === 'buyer';
  const isCompany = currentUser?.role === 'company';
  const companyActiveNav = COMPANY_NAV_TABS.has(activeTab) ? activeTab : 'overview';

  const protectedContent = isCompany ? (
    <>
      <CompanyLayout
        activeNav={companyActiveNav}
        onNavChange={setActiveTab}
        currentUser={currentUser}
        onLogout={handleRequestLogout}
        lang={lang}
        onLangChange={setLang}
      >
        <CompanyDashboardView
          activeNav={companyActiveNav}
          onNavChange={setActiveTab}
          currentUser={currentUser}
          trucks={sellerPublishedTrucks}
        />
      </CompanyLayout>

      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-sm bg-[#1E293B] text-white px-4 py-3 rounded-xl shadow-xl border-l-4 border-[#16A34A] text-sm font-bold">
          {toastMessage}
        </div>
      )}
    </>
  ) : isShipper ? (
    <>
      <ShipperLayout
        activeNav={activeTab}
        onNavChange={handleTabChange}
        currentUser={currentUser}
        onLogout={handleRequestLogout}
        lang={lang}
        onLangChange={setLang}
      >
        <ShipperDashboardView
          activeNav={activeTab}
          onNavChange={handleTabChange}
          currentUser={currentUser}
          offersCount={buyerOffers.length}
          visitsCount={buyerVisits.length}
        />
      </ShipperLayout>

      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-sm bg-[#1E293B] text-white px-4 py-3 rounded-xl shadow-xl border-l-4 border-[#16A34A] text-sm font-bold">
          {toastMessage}
        </div>
      )}
    </>
  ) : (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]">
      <Header
        currentUser={currentUser}
        onLogout={handleRequestLogout}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        lang={lang}
        onLangChange={setLang}
        pendingCount={pendingInspections.length}
        negotiationCount={activeNegCount}
        buyerActivityCount={buyerOffers.length + buyerVisits.length}
        sellerListingsCount={
          sellerPublishedTrucks.length + sellerPendingTrucks.length
        }
      />

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed top-28 right-4 z-50 max-w-sm bg-[#1E293B] text-white px-4 py-3 rounded-xl shadow-xl border-l-4 border-[#16A34A] text-sm font-bold">
          {toastMessage}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Buyer Tabs */}
        {currentDashboardRole === 'buyer' && activeTab === 'marketplace' && (
          <Marketplace
            trucks={trucks}
            lang={lang}
            onViewReport={(truck) => setDetailTruck(truck)}
            onMakeOffer={(truck) => setOfferTruck(truck)}
          />
        )}

        {currentDashboardRole === 'buyer' && activeTab === 'buyer_activity' && (
          <BuyerActivity
            lang={lang}
            offers={buyerOffers}
            yardVisits={buyerVisits}
            onBrowseMarketplace={() => handleTabChange('marketplace')}
          />
        )}

        {/* Seller Tabs */}
        {currentDashboardRole === 'seller' && activeTab === 'seller_listings' && (
          <SellerListings
            lang={lang}
            publishedTrucks={sellerPublishedTrucks}
            pendingTrucks={sellerPendingTrucks}
            receivedOffers={sellerReceivedOffers}
            onAddNewLorry={() => handleTabChange('sell')}
          />
        )}

        {currentDashboardRole === 'seller' && activeTab === 'sell' && (
          <SellerListingForm
            lang={lang}
            currentUser={currentUser}
            onSubmitPendingLorry={handleSubmitPendingLorry}
            onViewMyListings={() => handleTabChange('seller_listings')}
          />
        )}

        {/* Mediator Admin Tabs */}
        {currentDashboardRole === 'mediator' && activeTab === 'admin' && (
          <MediatorAdmin
            lang={lang}
            activeTrucksCount={trucks.length}
            pendingInspections={pendingInspections}
            negotiations={negotiations}
            closedDeals={closedDeals}
            onApprovePending={handleApprovePending}
            onLockDeal={handleLockDeal}
          />
        )}

        {currentDashboardRole === 'mediator' && activeTab === 'marketplace' && (
          <Marketplace
            trucks={trucks}
            lang={lang}
            readOnly
            onViewReport={(truck) => setDetailTruck(truck)}
            onMakeOffer={() => {}}
          />
        )}

        {/* Shared Testable Tab: Freight & Commission Calculator */}
        {activeTab === 'fare_calculator' && <FareCalculator />}

        {/* Shared Testable Tab: Load & Lorry Search & Filter Preview */}
        {activeTab === 'search_filter_preview' && <SearchFilterPreview />}

        {/* Shared Authenticated Screen: Account Settings & Change Password */}
        {activeTab === 'account_settings' && (
          <ChangePasswordPage
            lang={lang}
            currentUser={currentUser}
            onBack={() =>
              handleTabChange(defaultTabForRole(currentUser?.role || 'seller'))
            }
            onCancel={() =>
              handleTabChange(defaultTabForRole(currentUser?.role || 'seller'))
            }
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-5 text-center text-xs text-slate-500 font-semibold px-4">
        LorrySetu Commercial Transport Mediator Platform • Vijayawada • Guntur • Hyderabad • Chennai • 200-Point Inspected Trucks
      </footer>

      {/* Modals */}
      {detailTruck && (
        <LorryDetailModal
          truck={detailTruck}
          lang={lang}
          readOnly={isMediatorReadOnly}
          onClose={() => setDetailTruck(null)}
          onMakeOffer={(truck) => {
            setDetailTruck(null);
            setOfferTruck(truck);
          }}
          onBookYardVisit={(truck) => {
            setDetailTruck(null);
            setYardTruck(truck);
          }}
        />
      )}

      {offerTruck && !isMediatorReadOnly && (
        <OfferModal
          truck={offerTruck}
          lang={lang}
          currentUser={currentUser}
          onClose={() => setOfferTruck(null)}
          onSubmitOffer={handleSubmitOffer}
        />
      )}

      {yardTruck && !isMediatorReadOnly && (
        <YardVisitModal
          truck={yardTruck}
          lang={lang}
          currentUser={currentUser}
          onClose={() => setYardTruck(null)}
          onConfirmYardVisit={handleConfirmYardVisit}
        />
      )}
      {/* Mediator Context Toast Notification */}
      <ToastNotification />
    </div>
  );

  return (
    <ProtectedRoute
      allowedRoles={resolvedRoute.allowedRoles}
      requestedPath={currentPath}
      onNavigateFallback={() => {
        const fallbackPath = defaultPathForRole(currentUser.role);
        setActiveTab(defaultTabForRole(currentUser.role));
        navigateTo(fallbackPath, { replace: true });
      }}
      fallback={renderAuthPage()}
    >
      {protectedContent}
      <LogoutConfirmationDialog
        isOpen={logoutConfirmOpen}
        lang={lang}
        currentUser={currentUser}
        isSubmitting={isLoggingOut}
        onCancel={handleCancelLogout}
        onConfirm={handleConfirmLogout}
      />
      <SessionExpiryWarningDialog
        isOpen={sessionWarningOpen}
        remainingMs={sessionRemainingMs ?? 0}
        lang={lang}
        isChecking={sessionCheckBusy}
        errorMessage={sessionWarningError}
        onContinue={handleContinueSession}
        onSignInAgain={handleSignInAgainFromWarning}
        onLogout={handleConfirmLogout}
        onDismiss={handleDismissSessionWarning}
      />
    </ProtectedRoute>
  );
}
