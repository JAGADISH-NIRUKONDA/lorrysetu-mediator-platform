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

const MediatorContext = createContext(null);

function getDefaultMediatorState() {
  return {
    lorries: mockLorries.map((l) => ({ ...l })),
    loads: mockLoads.map((l) => ({ ...l })),
    bookings: [],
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

    const lorries = Array.isArray(parsed.lorries)
      ? parsed.lorries
      : mockLorries.map((l) => ({ ...l }));
    const loads = Array.isArray(parsed.loads)
      ? parsed.loads
      : mockLoads.map((l) => ({ ...l }));
    const bookings = Array.isArray(parsed.bookings) ? parsed.bookings : [];

    return { lorries, loads, bookings };
  } catch {
    return getDefaultMediatorState();
  }
}

const BLOCKED_MATCH_STATUSES = new Set(['Matched', 'In-Transit', 'Delivered']);

export const TRIP_STATUS_ORDER = ['Requested', 'Matched', 'In-Transit', 'Delivered'];

export const NEXT_TRIP_STATUS = {
  Requested: 'Matched',
  Matched: 'In-Transit',
  'In-Transit': 'Delivered',
};

export function getNextTripStatus(currentStatus) {
  return NEXT_TRIP_STATUS[currentStatus] || null;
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
  const [state, setState] = useState(loadInitialMediatorState);

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(MEDIATOR_STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [state]);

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
      return { ok: false, error: `Lorry ${lorry.id} is unverified and cannot be matched.` };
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
      (b) => b.lorryId === lorry.id && b.status !== 'Delivered'
    );
    if (hasActiveLorryBooking) {
      return {
        ok: false,
        error: `Lorry ${lorry.id} already has an active booking and cannot be double-booked.`,
      };
    }

    const hasLoadBooking = current.bookings.some((b) => b.loadId === load.id);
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
    };

    stateRef.current = nextState;
    setState(nextState);

    return { ok: true, booking: newBooking };
  }, []);

  /**
   * Restores lorries, loads, and bookings to initial mockListings.js data
   * and clears persisted state under MEDIATOR_STORAGE_KEY.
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
    return freshState;
  }, []);

  /**
   * Advances a booking through the strict forward-only trip lifecycle:
   * Requested -> Matched -> In-Transit -> Delivered
   * Rejects any attempt to skip stages, move backward, or advance past Delivered.
   */
  const advanceTripStatus = useCallback((bookingRef, targetStatus) => {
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
    };

    stateRef.current = nextState;
    setState(nextState);

    return {
      ok: true,
      booking: updatedBooking,
      previousStatus: booking.status,
      nextStatus,
    };
  }, []);

  return (
    <MediatorContext.Provider
      value={{
        lorries: state.lorries,
        loads: state.loads,
        bookings: state.bookings,
        matchLorryToLoad,
        resetDemoData,
        advanceTripStatus,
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
