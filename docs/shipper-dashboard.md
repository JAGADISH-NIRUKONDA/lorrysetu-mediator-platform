# LorrySetu Shipper Dashboard

## Overview
The Shipper Dashboard is built for the `buyer` role (`Buyer = Shipper`) using React 18, Vite, Tailwind CSS 4, and `lucide-react`.

## Modules & Components (`src/components/shipper/`)
- **Layout & Navigation**: `ShipperLayout.jsx`, `ShipperSidebar.jsx`, `ShipperTopbar.jsx`, `ShipperSkeleton.jsx`
- **Dashboard Overview**: `ShipperDashboardView.jsx`, `KpiCard.jsx`, `ShipmentStatusOverview.jsx`, `RecentLoadsSection.jsx`, `QuickActions.jsx`, `ShipmentActivityChart.jsx`
- **Post New Load**: `PostLoadForm.jsx`, `LoadFormSection.jsx`, `LoadSubmissionSummary.jsx`, `LoadConfirmationModal.jsx`
- **My Loads**: `MyLoadsView.jsx`, `MyLoadsTable.jsx`, `LoadFilters.jsx`, `LoadDetailsModal.jsx`, `LoadStatusBadge.jsx`, `LoadActions.jsx`
- **Shipment Tracking**: `ShipmentTrackingView.jsx`, `ShipmentList.jsx`, `ShipmentTimeline.jsx`, `ShipmentDetailsModal.jsx`, `ShipmentStatusBadge.jsx`, `ShipmentTrackingFilters.jsx`
- **Booking History & Trip Details**: `BookingHistoryView.jsx`, `BookingHistoryList.jsx`, `BookingFilters.jsx`, `BookingDetailsModal.jsx`, `TripDetailsPanel.jsx`, `BookingStatusBadge.jsx`
- **Payments & Transactions**: `ShipperPaymentsView.jsx`, `PaymentOverviewCards.jsx`, `TransactionHistory.jsx`, `TransactionFilters.jsx`, `PaymentDetailsModal.jsx`, `PaymentStatusBadge.jsx`
- **Notifications & Support**: `ShipperNotificationsView.jsx`, `NotificationList.jsx`, `NotificationItem.jsx`, `NotificationFilters.jsx`, `NotificationDropdown.jsx`, `ShipperSupportView.jsx`, `SupportRequestForm.jsx`, `SupportFAQ.jsx`

## Data / API Integration & Demo Limitations
- No live backend endpoints are configured for loads, shipments, bookings, payments, notifications, or support tickets.
- Views use isolated local state / mock-data adapters clearly labeled (`Demo Data`, `Demo Preview Data`, `Mock Adapter Mode (Local State)`, `Gateway Unavailable (Read-Only)`).
- Live GPS tracking is unavailable and explicitly noted in the Shipment Tracking UI.
- Financial summaries use `formatINR` from `src/utils/finance.js` and compute totals strictly from passed transaction records.

## Running & Building
- Development server: `npm run dev`
- Production build: `npm run build`
