import React, { useState } from 'react';
import Header from './components/Header';
import Marketplace from './components/Marketplace';
import LorryDetailModal from './components/LorryDetailModal';
import OfferModal from './components/OfferModal';
import YardVisitModal from './components/YardVisitModal';
import SellerListingForm from './components/SellerListingForm';
import MediatorAdmin from './components/MediatorAdmin';
import {
  INITIAL_TRUCKS,
  INITIAL_PENDING_INSPECTIONS,
  INITIAL_NEGOTIATIONS,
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

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('marketplace');

  const [trucks, setTrucks] = useState(INITIAL_TRUCKS);
  const [pendingInspections, setPendingInspections] = useState(
    INITIAL_PENDING_INSPECTIONS
  );
  const [negotiations, setNegotiations] = useState(INITIAL_NEGOTIATIONS);
  const [closedDeals, setClosedDeals] = useState(INITIAL_CLOSED_DEALS);

  const [detailTruck, setDetailTruck] = useState(null);
  const [offerTruck, setOfferTruck] = useState(null);
  const [yardTruck, setYardTruck] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleSubmitOffer = ({ truck, buyerName, buyerPhone, offerPriceLakhs }) => {
    const newNeg = {
      id: `NEG-${Date.now().toString().slice(-4)}`,
      truckId: truck.id,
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

  const handleSubmitPendingLorry = (submission) => {
    const newPending = {
      id: `PEND-${Date.now().toString().slice(-4)}`,
      ...submission,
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

  const activeNegCount = negotiations.filter((n) => n.status !== 'Deal Locked').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        lang={lang}
        onLangChange={setLang}
        pendingCount={pendingInspections.length}
        negotiationCount={activeNegCount}
      />

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed top-28 right-4 z-50 max-w-sm bg-[#1E293B] text-white px-4 py-3 rounded-xl shadow-xl border-l-4 border-[#16A34A] text-sm font-bold">
          {toastMessage}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'marketplace' && (
          <Marketplace
            trucks={trucks}
            lang={lang}
            onViewReport={(truck) => setDetailTruck(truck)}
            onMakeOffer={(truck) => setOfferTruck(truck)}
          />
        )}

        {activeTab === 'sell' && (
          <SellerListingForm
            lang={lang}
            onSubmitPendingLorry={handleSubmitPendingLorry}
            onGoToAdmin={() => setActiveTab('admin')}
          />
        )}

        {activeTab === 'admin' && (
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

      {offerTruck && (
        <OfferModal
          truck={offerTruck}
          lang={lang}
          onClose={() => setOfferTruck(null)}
          onSubmitOffer={handleSubmitOffer}
        />
      )}

      {yardTruck && (
        <YardVisitModal
          truck={yardTruck}
          lang={lang}
          onClose={() => setYardTruck(null)}
        />
      )}
    </div>
  );
}
