import React, { useEffect, useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyTopbar from './CompanyTopbar';

export default function CompanyLayout({
  activeNav,
  onNavChange,
  currentUser,
  onLogout,
  lang,
  onLangChange,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#1E293B]">
      <CompanySidebar
        activeNav={activeNav}
        onNavChange={onNavChange}
        currentUser={currentUser}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <CompanyTopbar
          activeNav={activeNav}
          onOpenMobileMenu={() => setMobileOpen(true)}
          currentUser={currentUser}
          onLogout={onLogout}
          lang={lang}
          onLangChange={onLangChange}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 shipper-animate-in">
          {children}
        </main>
      </div>
    </div>
  );
}
