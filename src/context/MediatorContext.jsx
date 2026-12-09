import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { mockLorries, mockLoads } from '../data/mockListings';
import { calculateFreight } from '../utils/fareCalculator';

export const MAX_ACTIVITY_LOG_ENTRIES = 25;
export const TOAST_DURATION_MS = 3500;

const MediatorContext = createContext(null);

function createActivityEntry(type, message, timestamp = new Date().toISOString()) {
  const suffix = Math.floor(100 + Math.random() * 900);
  return {
    id: `ACT-${Date.now()}-${suffix}`,
    type,
    message,
    timestamp,
  };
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

export function MediatorProvider({ children }) {
  const [state, setState] = useState(() => ({
    lorries: mockLorries,
    loads: mockLoads,
    bookings: [],
    activityLog: [],
  }));
  const [toast, setToast] = useState(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  const toastTimerRef = useRef(null);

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
  const matchLorryToLoad = useCallback((lorryId, loadId, distanceKm) => {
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
      return { ok: false, error: `Lorry ${lorry.id} must be verified before matching.` };
    }
    if (lorry.status !== 'Available') {
      return { ok: false, error: `Lorry ${lorry.id} is not Available (current: ${lorry.status}).` };
    }
    if (load.status !== 'Requested') {
      return { ok: false, error: `Load ${load.id} must have status "Requested" (current: ${load.status}).` };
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

    const nextState = {
      ...current,
      lorries: current.lorries.map((item) =>
        item.id === lorry.id ? { ...item, status: 'Matched' } : item
      ),
      loads: current.loads.map((item) =>
        item.id === load.id
          ? { ...item, status: 'Matched', fareEstimate }
          : item
      ),
      bookings: [newBooking, ...current.bookings],
    };

    stateRef.current = nextState;
    setState(nextState);

    return { ok: true, booking: newBooking };
  }, []);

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
