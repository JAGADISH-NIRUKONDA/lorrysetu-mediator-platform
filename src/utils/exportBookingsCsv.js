/**
 * CSV Export utility for LorrySetu bookings.
 * Converts bookings into an RFC-4180 compliant CSV string and triggers a browser download.
 */

export const BOOKINGS_CSV_HEADERS = [
  'BookingRef',
  'RouteFrom',
  'RouteTo',
  'TruckType',
  'CapacityTons',
  'BaseFreight',
  'MediatorFee',
  'NetPayable',
  'Status',
  'LastUpdated',
];

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getTodayDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLastUpdatedTimestamp(booking) {
  if (!booking || typeof booking !== 'object') return '';
  if (Array.isArray(booking.statusLogs) && booking.statusLogs.length > 0) {
    const lastEntry = booking.statusLogs[booking.statusLogs.length - 1];
    if (lastEntry?.timestamp) return lastEntry.timestamp;
  }
  return booking.updatedAt || '';
}

/**
 * Builds a clean CSV string from an array of booking objects.
 * Safe to call with empty or invalid inputs.
 *
 * @param {Array<Object>} bookings
 * @returns {string}
 */
export function buildBookingsCsv(bookings = []) {
  const headerLine = BOOKINGS_CSV_HEADERS.join(',');
  if (!Array.isArray(bookings) || bookings.length === 0) {
    return headerLine;
  }

  const rows = bookings
    .filter((booking) => booking && typeof booking === 'object')
    .map((booking) => {
      const fareObj =
        booking.fareEstimate && typeof booking.fareEstimate === 'object'
          ? booking.fareEstimate
          : null;
      const numericFare =
        typeof booking.fareEstimate === 'number' && Number.isFinite(booking.fareEstimate)
          ? booking.fareEstimate
          : 0;

      const cells = [
        booking.bookingRef ?? '',
        booking.routeFrom ?? '',
        booking.routeTo ?? '',
        booking.truckType ?? '',
        booking.capacityTons ?? '',
        fareObj ? fareObj.baseFreight ?? 0 : 0,
        fareObj ? fareObj.mediatorFee ?? 0 : 0,
        fareObj ? fareObj.netPayable ?? 0 : numericFare,
        booking.status ?? '',
        getLastUpdatedTimestamp(booking),
      ];

      return cells.map(escapeCsvCell).join(',');
    });

  return [headerLine, ...rows].join('\r\n');
}

/**
 * Converts bookings to CSV and triggers a browser file download named
 * `lorrysetu-bookings-YYYY-MM-DD.csv`. Handles empty arrays safely without crashing.
 *
 * @param {Array<Object>} bookings
 * @returns {{ ok: boolean, downloaded: boolean, rowCount: number, filename: string, message?: string }}
 */
export function downloadBookingsCsv(bookings = []) {
  if (!Array.isArray(bookings) || bookings.length === 0) {
    return {
      ok: false,
      downloaded: false,
      rowCount: 0,
      filename: '',
      message: 'No bookings available to export.',
    };
  }

  const filename = `lorrysetu-bookings-${getTodayDateString()}.csv`;
  const csvContent = buildBookingsCsv(bookings);

  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return {
      ok: false,
      downloaded: false,
      rowCount: bookings.length,
      filename,
      message: 'Browser download APIs are unavailable in this environment.',
    };
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return {
      ok: true,
      downloaded: true,
      rowCount: bookings.length,
      filename,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
