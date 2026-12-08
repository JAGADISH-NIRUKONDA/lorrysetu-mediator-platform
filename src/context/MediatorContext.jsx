import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { mockLorries, mockLoads } from '../data/mockListings';
import { calculateFreight } from '../utils/fareCalculator';

const MediatorContext = createContext(null);

const BLOCKED_MATCH_STATUSES = new Set(['Matched', 'In-Transit', 'Delivered']);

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
  }));

  const stateRef = useRef(state);
  stateRef.current = state;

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

  return (
    <MediatorContext.Provider
      value={{
        lorries: state.lorries,
        loads: state.loads,
        bookings: state.bookings,
        matchLorryToLoad,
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
