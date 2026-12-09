import React, { useEffect, useRef } from 'react';
import { Loader2, ShieldAlert, ArrowRight, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardRole } from '../utils/authValidation';

/**
 * Reusable ProtectedRoute guard for LorrySetu dashboards and authenticated views.
 * - Shows a loading spinner while restoring/verifying session against backend /api/auth/me.
 * - Redirects unauthenticated users to login while preserving requested destination.
 * - Never trusts unverified client roles; enforces server-authorized role permissions.
 */
export default function ProtectedRoute({
  allowedRoles = [],
  requestedPath = '/',
  onRedirectToLogin,
  onNavigateFallback,
  fallback = null,
  children,
}) {
  const { currentUser, authToken, authChecking, isAuthenticated } = useAuth();
  const redirectedPathRef = useRef(null);

  const authorized = Boolean(isAuthenticated && currentUser && authToken);
  const dashboardRole = currentUser ? getDashboardRole(currentUser.role) : '';
  const rawRole = String(currentUser?.role || '').toLowerCase();

  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());
  const rolePermitted =
    normalizedAllowed.length === 0 ||
    normalizedAllowed.includes(dashboardRole) ||
    normalizedAllowed.includes(rawRole);

  useEffect(() => {
    if (authChecking) return;

    if (!authorized) {
      if (
        onRedirectToLogin &&
        redirectedPathRef.current !== requestedPath
      ) {
        redirectedPathRef.current = requestedPath;
        onRedirectToLogin(requestedPath);
      }
      return;
    }

    redirectedPathRef.current = null;
  }, [authChecking, authorized, requestedPath, onRedirectToLogin]);

  if (authChecking) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4"
      >
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col items-center gap-3 text-center max-w-sm w-full">
          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
            <Loader2
              className="w-6 h-6 text-[#F97316] animate-spin"
              aria-hidden="true"
            />
          </div>
          <h2 className="text-base font-extrabold text-[#1E293B]">
            Verifying your session...
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Checking your LorrySetu authentication credentials.
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    if (fallback) {
      return fallback;
    }

    return (
      <div
        data-testid="protected-redirect-login"
        data-redirect-from={requestedPath}
        className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4"
      >
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 text-center max-w-md w-full space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#1E293B] text-white flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            Authentication Required
          </h2>
          <p className="text-sm font-medium text-slate-500">
            Please sign in to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (!rolePermitted) {
    return (
      <div
        role="alert"
        className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4"
      >
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 text-center max-w-md w-full space-y-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-[#1E293B]">
              Access Restricted
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Your account role does not have permission to view this dashboard section.
            </p>
          </div>
          {onNavigateFallback && (
            <button
              type="button"
              onClick={onNavigateFallback}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Go to My Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
