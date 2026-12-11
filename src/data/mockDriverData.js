/**
 * Demo driver operations data for LorrySetu Driver Dashboard.
 * Clearly scoped as local state / demo preview data.
 */

export const INITIAL_DRIVER_TRIPS = [
  {
    id: 'TRP-8401',
    lrNumber: 'LR-AP16-9042',
    origin: 'Vijayawada',
    destination: 'Chennai',
    cargo: '22T Steel Coils',
    vehicleReg: 'AP 16 TZ 4825',
    distanceKm: 452,
    completedKm: 310,
    payoutINR: 18500,
    status: 'In Transit',
    nextCheckpoint: 'Nellore Toll Plaza (ETA 2h 15m)',
    scheduledDate: 'Today, 06:30 AM',
  },
  {
    id: 'TRP-8405',
    lrNumber: 'LR-TS09-3118',
    origin: 'Guntur',
    destination: 'Hyderabad',
    cargo: '18T Chilli & Agri Bags',
    vehicleReg: 'AP 16 TZ 4825',
    distanceKm: 285,
    completedKm: 0,
    payoutINR: 12400,
    status: 'Assigned',
    nextCheckpoint: 'Guntur Mirchi Yard Gate 2',
    scheduledDate: 'Tomorrow, 07:00 AM',
  },
  {
    id: 'TRP-8392',
    lrNumber: 'LR-KA01-7720',
    origin: 'Hyderabad',
    destination: 'Bengaluru',
    cargo: '24T Pharma & FMCG',
    vehicleReg: 'AP 16 TZ 4825',
    distanceKm: 575,
    completedKm: 575,
    payoutINR: 24200,
    status: 'Delivered',
    nextCheckpoint: 'POD Verified at Peenya Hub',
    scheduledDate: '2 days ago',
  },
];

export const INITIAL_FUEL_LOGS = [
  {
    id: 'FUEL-101',
    tripId: 'TRP-8401',
    station: 'IOCL Highway Plaza, Ongole',
    liters: 120,
    amountINR: 11280,
    odometerKm: 142380,
    loggedAt: 'Today, 10:15 AM',
  },
  {
    id: 'FUEL-098',
    tripId: 'TRP-8392',
    station: 'HPCL Freight Pump, Kurnool',
    liters: 145,
    amountINR: 13630,
    odometerKm: 141810,
    loggedAt: '2 days ago',
  },
];

export const INITIAL_DRIVER_DOCUMENTS = [
  {
    id: 'DOC-DL',
    title: 'Heavy Motor Vehicle Driving License',
    docNumber: 'AP16 20180049281',
    category: 'Driver',
    daysRemaining: 420,
    expiryLabel: 'Feb 2028',
  },
  {
    id: 'DOC-RC',
    title: 'Vehicle Registration Certificate (RC)',
    docNumber: 'AP 16 TZ 4825',
    category: 'Vehicle',
    daysRemaining: 810,
    expiryLabel: 'Mar 2029',
  },
  {
    id: 'DOC-INS',
    title: 'Commercial Goods Carrier Insurance',
    docNumber: 'NIA-2026-88412',
    category: 'Vehicle',
    daysRemaining: 19,
    expiryLabel: '28 Dec 2026',
  },
  {
    id: 'DOC-PUC',
    title: 'Pollution Under Control (PUC)',
    docNumber: 'PUC-AP-99301',
    category: 'Compliance',
    daysRemaining: -4,
    expiryLabel: 'Expired 4 days ago',
  },
  {
    id: 'DOC-FIT',
    title: 'Fitness Certificate (Form 38)',
    docNumber: 'FC-VJA-7712',
    category: 'Vehicle',
    daysRemaining: 145,
    expiryLabel: 'May 2027',
  },
];
