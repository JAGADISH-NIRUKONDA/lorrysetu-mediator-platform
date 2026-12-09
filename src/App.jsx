import React, { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import AuthPage from './components/AuthPage';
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
import { useAuth } from './context/AuthContext';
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

function defaultTabForRole(role) {
  if (role === 'seller') return 'seller_listings';
  if (role === 'mediator') return 'admin';
  if (role === 'company') return 'overview';
  return 'dashboard';
}

export default function App() {
  const { currentUser, logout } = useAuth();
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState(() =>
    defaultTabForRole(currentUser?.role)
  );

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

  // Reset active tab and close modals whenever logged-in user changes
  useEffect(() => {
    setActiveTab(defaultTabForRole(currentUser?.role));
    setDetailTruck(null);
    setOfferTruck(null);
    setYardTruck(null);
  }, [currentUser?.id, currentUser?.role]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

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

  if (!currentUser) {
    return <AuthPage lang={lang} onLangChange={setLang} />;
  }

  const activeNegCount = negotiations.filter((n) => n.status !== 'Deal Locked').length;
  const isMediatorReadOnly = currentUser.role === 'mediator';
  const isShipper = currentUser.role === 'buyer';
  const isCompany = currentUser.role === 'company';

  if (isCompany) {
    return (
      <>
        <CompanyLayout
          activeNav={activeTab}
          onNavChange={setActiveTab}
          currentUser={currentUser}
          onLogout={logout}
          lang={lang}
          onLangChange={setLang}
        >
          <CompanyDashboardView
            activeNav={activeTab}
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
    );
  }

  if (isShipper) {
    return (
      <>
        <ShipperLayout
          activeNav={activeTab}
          onNavChange={setActiveTab}
          currentUser={currentUser}
          onLogout={logout}
          lang={lang}
          onLangChange={setLang}
        >
          <ShipperDashboardView
            activeNav={activeTab}
            onNavChange={setActiveTab}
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
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]">
      <Header
        currentUser={currentUser}
        onLogout={logout}
        activeTab={activeTab}
        onTabChange={setActiveTab}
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
        {currentUser.role === 'buyer' && activeTab === 'marketplace' && (
          <Marketplace
            trucks={trucks}
            lang={lang}
            onViewReport={(truck) => setDetailTruck(truck)}
            onMakeOffer={(truck) => setOfferTruck(truck)}
          />
        )}

        {currentUser.role === 'buyer' && activeTab === 'buyer_activity' && (
          <BuyerActivity
            lang={lang}
            offers={buyerOffers}
            yardVisits={buyerVisits}
            onBrowseMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {/* Seller Tabs */}
        {currentUser.role === 'seller' && activeTab === 'seller_listings' && (
          <SellerListings
            lang={lang}
            publishedTrucks={sellerPublishedTrucks}
            pendingTrucks={sellerPendingTrucks}
            receivedOffers={sellerReceivedOffers}
            onAddNewLorry={() => setActiveTab('sell')}
          />
        )}

        {currentUser.role === 'seller' && activeTab === 'sell' && (
          <SellerListingForm
            lang={lang}
            currentUser={currentUser}
            onSubmitPendingLorry={handleSubmitPendingLorry}
            onViewMyListings={() => setActiveTab('seller_listings')}
          />
        )}

        {/* Mediator Admin Tabs */}
        {currentUser.role === 'mediator' && activeTab === 'admin' && (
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

        {currentUser.role === 'mediator' && activeTab === 'marketplace' && (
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
}
