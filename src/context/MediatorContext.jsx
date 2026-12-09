import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { mockLorries, mockLoads } from '../data/mockListings';
import { calculateFreight } from '../utils/fareCalculator';

export const MEDIATOR_STORAGE_KEY = 'lorrysetu_state_v1';
export const MAX_ACTIVITY_LOG_ENTRIES = 25;
export const TOAST_DURATION_MS = 3500;

export const TRIP_STATUS_ORDER = ['Requested', 'Matched', 'In-Transit', 'Delivered'];

export const NEXT_TRIP_STATUS = {
  Requested: 'Matched',
  Matched: 'In-Transit',
  'In-Transit': 'Delivered',
};

const BLOCKED_MATCH_STATUSES = new Set(['Matched', 'In-Transit', 'Delivered']);

export function getNextTripStatus(currentStatus) {
  return NEXT_TRIP_STATUS[currentStatus] || null;
}

const MediatorContext = createContext(null);

function getDefaultMediatorState() {
  return {
    lorries: mockLorries.map((l) => ({ ...l })),
    loads: mockLoads.map((l) => ({ ...l })),
    bookings: [],
    activityLog: [],
  };
}

function loadInitialMediatorState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return getDefaultMediatorState();
    }
    const raw = window.localStorage.getItem(MEDIATOR_STORAGE_KEY);
    if (!raw) return getDefaultMediatorState();

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return getDefaultMediatorState();
    }

    return {
      lorries: Array.isArray(parsed.lorries)
        ? parsed.lorries
        : mockLorries.map((l) => ({ ...l })),
      loads: Array.isArray(parsed.loads)
        ? parsed.loads
        : mockLoads.map((l) => ({ ...l })),
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      activityLog: Array.isArray(parsed.activityLog)
        ? parsed.activityLog.slice(0, MAX_ACTIVITY_LOG_ENTRIES)
        : [],
    };
  } catch {
    return getDefaultMediatorState();
  }
}

function formatDateYYYYMMDD(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function generateBookingRef(existingBookings = []) {
  const datePart = formatDateYYYYMMDD(new Date());
  const existingRefs = new Set(existingBookings.map((b) => b.bookingRef));
  let ref = '';
  do {
    const randomPart = String(Math.floor(1000 + Math.random() * 9000));
    ref = `LS-${datePart}-${randomPart}`;
  } while (existingRefs.has(ref));
  return ref;
}

function createActivityEntry(type, message, timestamp = new Date().toISOString()) {
  const suffix = Math.floor(100 + Math.random() * 900);
  return {
    id: `ACT-${Date.now()}-${suffix}`,
    type,
    message,
    timestamp,
  };
}

export function MediatorProvider({ children }) {
  const [state, setState] = useState(loadInitialMediatorState);
  const [toast, setToast] = useState(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(MEDIATOR_STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((message, variant = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, variant });
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, TOAST_DURATION_MS);
  }, []);

  /**
   * Atomically matches a verified, available lorry to a requested load
   * and creates a new booking record with itemized fareEstimate and statusLogs.
   */
  const matchLorryToLoad = useCallback(
    (lorryId, loadId, distanceKm) => {
      const current = stateRef.current;
      const lorry = current.lorries.find((l) => l.id === lorryId);
      const load = current.loads.find((l) => l.id === loadId);

      if (!lorry) {
        return { ok: false, error: `Lorry ${lorryId} was not found.` };
      }
      if (!load) {
        return { ok: false, error: `Load ${loadId} was not found.` };
      }
      if (lorry.verified !== true) {
        return {
          ok: false,
          error: `Lorry ${lorry.id} is unverified and cannot be matched.`,
        };
      }
      if (BLOCKED_MATCH_STATUSES.has(lorry.status) || lorry.status !== 'Available') {
        return {
          ok: false,
          error: `Lorry ${lorry.id} is already ${lorry.status} and cannot be double-booked.`,
        };
      }
      if (BLOCKED_MATCH_STATUSES.has(load.status) || load.status !== 'Requested') {
        return {
          ok: false,
          error: `Load ${load.id} is already ${load.status} and cannot be double-booked.`,
        };
      }

      const hasActiveLorryBooking = current.bookings.some(
        (b) =>
          b.lorryId === lorry.id &&
          b.status !== 'Delivered' &&
          b.status !== 'Cancelled'
      );
      if (hasActiveLorryBooking) {
        return {
          ok: false,
          error: `Lorry ${lorry.id} already has an active booking and cannot be double-booked.`,
        };
      }

      const hasLoadBooking = current.bookings.some(
        (b) => b.loadId === load.id && b.status !== 'Cancelled'
      );
      if (hasLoadBooking) {
        return {
          ok: false,
          error: `Load ${load.id} already has a booking and cannot be double-booked.`,
        };
      }

      const effectiveDistance =
        distanceKm !== undefined && distanceKm !== ''
          ? distanceKm
          : load.fareEstimate?.distanceKm;

      const fareEstimate = calculateFreight({
        distanceKm: effectiveDistance,
        weightTons: load.capacityTons,
        truckType: load.truckType,
      });

      if (!fareEstimate.isValid) {
        return { ok: false, error: fareEstimate.error };
      }

      const bookingRef = generateBookingRef(current.bookings);
      const timestamp = new Date().toISOString();

      const newBooking = {
        bookingRef,
        lorryId: lorry.id,
        loadId: load.id,
        routeFrom: load.routeFrom,
        routeTo: load.routeTo,
        truckType: load.truckType,
        capacityTons: load.capacityTons,
        fareEstimate,
        status: 'Matched',
        statusLogs: [
          {
            status: 'Matched',
            timestamp,
          },
        ],
      };

      const activityEntry = createActivityEntry(
        'MATCH',
        `Matched ${lorry.id} to ${load.id} (${load.routeFrom} → ${load.routeTo}) • Ref ${bookingRef}`,
        timestamp
      );

      const nextState = {
        lorries: current.lorries.map((item) =>
          item.id === lorry.id ? { ...item, status: 'Matched' } : item
        ),
        loads: current.loads.map((item) =>
          item.id === load.id
            ? { ...item, status: 'Matched', fareEstimate }
            : item
        ),
        bookings: [newBooking, ...current.bookings],
        activityLog: [activityEntry, ...(current.activityLog || [])].slice(
          0,
          MAX_ACTIVITY_LOG_ENTRIES
        ),
      };

      stateRef.current = nextState;
      setState(nextState);
      showToast(`Match confirmed! Booking ${bookingRef} created.`, 'success');

      return { ok: true, booking: newBooking };
    },
    [showToast]
  );

  /**
   * Advances a booking through the strict forward-only trip lifecycle:
   * Requested -> Matched -> In-Transit -> Delivered
   */
  const advanceTripStatus = useCallback(
    (bookingRef, targetStatus) => {
      const current = stateRef.current;
      const booking = current.bookings.find((b) => b.bookingRef === bookingRef);

      if (!booking) {
        return { ok: false, error: `Booking ${bookingRef} was not found.` };
      }

      if (booking.status === 'Delivered') {
        return {
          ok: false,
          error: `Booking ${bookingRef} is already Delivered and cannot advance further.`,
        };
      }

      const nextStatus = getNextTripStatus(booking.status);
      if (!nextStatus) {
        return {
          ok: false,
          error: `Invalid current status "${booking.status}" for booking ${bookingRef}.`,
        };
      }

      if (targetStatus !== undefined && targetStatus !== nextStatus) {
        return {
          ok: false,
          error: `Invalid transition from "${booking.status}" to "${targetStatus}". Next valid stage is "${nextStatus}".`,
        };
      }

      const timestamp = new Date().toISOString();
      const updatedBooking = {
        ...booking,
        status: nextStatus,
        statusLogs: [
          ...(Array.isArray(booking.statusLogs) ? booking.statusLogs : []),
          { status: nextStatus, timestamp },
        ],
      };

      const activityEntry = createActivityEntry(
        'STATUS_UPDATE',
        `Booking ${bookingRef} moved from ${booking.status} to ${nextStatus}`,
        timestamp
      );

      const nextState = {
        lorries: current.lorries.map((item) =>
          item.id === booking.lorryId ? { ...item, status: nextStatus } : item
        ),
        loads: current.loads.map((item) =>
          item.id === booking.loadId ? { ...item, status: nextStatus } : item
        ),
        bookings: current.bookings.map((item) =>
          item.bookingRef === bookingRef ? updatedBooking : item
        ),
        activityLog: [activityEntry, ...(current.activityLog || [])].slice(
          0,
          MAX_ACTIVITY_LOG_ENTRIES
        ),
      };

      stateRef.current = nextState;
      setState(nextState);
      showToast(`${bookingRef} marked as ${nextStatus}.`, 'success');

      return {
        ok: true,
        booking: updatedBooking,
        previousStatus: booking.status,
        nextStatus,
      };
    },
    [showToast]
  );

  /**
   * Restores lorries, loads, bookings, and activityLog to initial mockListings.js data.
   */
  const resetDemoData = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(MEDIATOR_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    const freshState = getDefaultMediatorState();
    stateRef.current = freshState;
    setState(freshState);
    showToast('Demo listings and activity log restored.', 'info');
    return freshState;
  }, [showToast]);

  /**
   * Cancels a "Matched" booking and atomically rolls back both linked listings
   * (lorry -> "Available", load -> "Requested"), while logging activity and toast.
   */
  const cancelBooking = useCallback(
    (bookingRef, reason) => {
      const current = stateRef.current;
      const booking = current.bookings.find((b) => b.bookingRef === bookingRef);

      if (!booking) {
        return { ok: false, error: `Booking ${bookingRef} was not found.` };
      }

      if (booking.status !== 'Matched') {
        return {
          ok: false,
          error: `Booking ${bookingRef} cannot be cancelled because its status is "${booking.status}". Only "Matched" bookings can be cancelled.`,
        };
      }

      const normalizedReason =
        (typeof reason === 'string' ? reason.trim() : reason) ||
        'Cancelled by mediator';
      const timestamp = new Date().toISOString();

      const updatedBooking = {
        ...booking,
        status: 'Cancelled',
        cancellationReason: normalizedReason,
        statusLogs: [
          ...(Array.isArray(booking.statusLogs) ? booking.statusLogs : []),
          {
            status: 'Cancelled',
            reason: normalizedReason,
            timestamp,
          },
        ],
      };

      const activityEntry = createActivityEntry(
        'CANCELLATION',
        `Cancelled booking ${bookingRef} (${booking.lorryId} → Available, ${booking.loadId} → Requested): ${normalizedReason}`,
        timestamp
      );

      const nextState = {
        lorries: current.lorries.map((item) =>
          item.id === booking.lorryId ? { ...item, status: 'Available' } : item
        ),
        loads: current.loads.map((item) =>
          item.id === booking.loadId ? { ...item, status: 'Requested' } : item
        ),
        bookings: current.bookings.map((item) =>
          item.bookingRef === bookingRef ? updatedBooking : item
        ),
        activityLog: [activityEntry, ...(current.activityLog || [])].slice(
          0,
          MAX_ACTIVITY_LOG_ENTRIES
        ),
      };

      stateRef.current = nextState;
      setState(nextState);
      showToast(
        `Booking ${bookingRef} cancelled. ${booking.lorryId} is Available and ${booking.loadId} is Requested.`,
        'info'
      );

      return { ok: true, booking: updatedBooking };
    },
    [showToast]
  );

  return (
    <MediatorContext.Provider
      value={{
        lorries: state.lorries,
        loads: state.loads,
        bookings: state.bookings,
        activityLog: state.activityLog,
        toast,
        matchLorryToLoad,
        cancelBooking,
        advanceTripStatus,
        resetDemoData,
        dismissToast,
      }}
    >
      {children}
    </MediatorContext.Provider>
  );
}

export function useMediator() {
  const ctx = useContext(MediatorContext);
  if (!ctx) {
    throw new Error('useMediator must be used inside a MediatorProvider');
  }
  return ctx;
}
