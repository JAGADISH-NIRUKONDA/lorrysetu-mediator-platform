# LorrySetu Transport Company Dashboard (Module G)

## Architecture & Navigation
The Transport Company Dashboard (`role === 'company'`) uses `CompanyLayout.jsx`, `CompanySidebar.jsx`, and `CompanyTopbar.jsx` with 9 navigation items:
1. `overview` — `CompanyDashboardView.jsx`
2. `fleet` — `FleetManagementView.jsx`
3. `drivers` — `DriverManagementView.jsx`
4. `staff` — `StaffManagementView.jsx`
5. `bookings` — `CompanyBookingManagementView.jsx`
6. `allocation` — `BulkAllocationView.jsx`
7. `earnings` — `CompanyEarningsView.jsx`
8. `reports` — `CompanyReportsView.jsx`
9. `settings` — Company Settings placeholder

## Data & API Integration
- No backend API endpoints exist yet; all company modules manage company-scoped records in local React state and reuse `formatINR` from `src/utils/finance.js`.
- All views filter records by `currentUser?.id`.

## Running & Building
- Development server: `npm run dev`
- Production build: `npm run build`
