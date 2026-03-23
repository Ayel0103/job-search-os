/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar, TopBar } from './components/Navigation';
import { StoreProvider, useStore } from './store';
import type { JobStatus } from './types';

const Dashboard = lazy(() =>
  import('./components/Dashboard').then((module) => ({
    default: module.Dashboard,
  })),
);
const Offers = lazy(() =>
  import('./components/Offers').then((module) => ({ default: module.Offers })),
);
const Sources = lazy(() =>
  import('./components/Sources').then((module) => ({
    default: module.Sources,
  })),
);
const OfferDetail = lazy(() =>
  import('./components/OfferDetail').then((module) => ({
    default: module.OfferDetail,
  })),
);
const Profile = lazy(() =>
  import('./components/Profile').then((module) => ({
    default: module.Profile,
  })),
);
const Tracking = lazy(() =>
  import('./components/Tracking').then((module) => ({
    default: module.Tracking,
  })),
);

type AppTab = 'dashboard' | 'offres' | 'sources' | 'profil' | 'suivi';
type OffersFilterTab = 'All' | JobStatus;

function parseHash(hash: string): { tab: AppTab; offerId: string | null } {
  const normalized = hash.replace(/^#/, '').trim();

  if (!normalized) {
    return { tab: 'dashboard', offerId: null };
  }

  const segments = normalized.split('/').filter(Boolean);
  const firstSegment = segments[0];

  if (firstSegment === 'offres' && segments[1]) {
    try {
      return { tab: 'offres', offerId: decodeURIComponent(segments[1]) };
    } catch {
      return { tab: 'offres', offerId: segments[1] };
    }
  }

  if (
    firstSegment === 'offres' ||
    firstSegment === 'dashboard' ||
    firstSegment === 'sources' ||
    firstSegment === 'profil' ||
    firstSegment === 'suivi'
  ) {
    return { tab: firstSegment, offerId: null };
  }

  return { tab: 'dashboard', offerId: null };
}

function createHash(tab: AppTab, offerId: string | null) {
  if (offerId) {
    return `#/offres/${encodeURIComponent(offerId)}`;
  }

  return `#/${tab}`;
}

function AppContent() {
  const initialRoute = parseHash(
    typeof window !== 'undefined' ? window.location.hash : '',
  );
  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(
    initialRoute.offerId,
  );
  const [offersRequestedTab, setOffersRequestedTab] =
    useState<OffersFilterTab>('All');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const previousTabRef = React.useRef<AppTab>(initialRoute.tab);
  const { isHydrated, offers, setSearchQuery } = useStore();

  const selectedOffer = selectedOfferId
    ? offers.find((offer) => offer.id === selectedOfferId)
    : null;

  React.useEffect(() => {
    const syncFromHash = () => {
      const route = parseHash(window.location.hash);
      setActiveTab(route.tab);
      setSelectedOfferId(route.offerId);
    };

    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  React.useEffect(() => {
    const nextHash = createHash(activeTab, selectedOfferId);

    if (window.location.hash !== nextHash.replace(/^#/, '#')) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeTab, selectedOfferId]);

  React.useEffect(() => {
    if (previousTabRef.current === activeTab) {
      return;
    }

    previousTabRef.current = activeTab;
    setSearchQuery('');
  }, [activeTab, setSearchQuery]);

  const openOffers = React.useCallback((tab: OffersFilterTab = 'All') => {
    setOffersRequestedTab(tab);
    setSelectedOfferId(null);
    setActiveTab('offres');
  }, []);

  const renderContent = () => {
    if (selectedOffer) {
      return (
        <OfferDetail
          offer={selectedOffer}
          onBack={() => setSelectedOfferId(null)}
          onOpenTracking={() => {
            setSelectedOfferId(null);
            setActiveTab('suivi');
          }}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            onOpenOffer={(id) => setSelectedOfferId(id)}
            onOpenOffers={openOffers}
            onOpenTracking={() => setActiveTab('suivi')}
          />
        );
      case 'offres':
        return (
          <Offers
            onSelectOffer={(id) => setSelectedOfferId(id)}
            requestedTab={offersRequestedTab}
          />
        );
      case 'sources':
        return <Sources />;
      case 'profil':
        return <Profile />;
      case 'suivi':
        return <Tracking />;
      default:
        return (
          <Dashboard
            onOpenOffer={(id) => setSelectedOfferId(id)}
            onOpenOffers={openOffers}
            onOpenTracking={() => setActiveTab('suivi')}
          />
        );
    }
  };

  const getTitle = () => {
    if (selectedOffer) return "Details de l'offre";

    switch (activeTab) {
      case 'dashboard':
        return 'Tableau de bord';
      case 'offres':
        return 'Offres';
      case 'sources':
        return 'Sources';
      case 'profil':
        return 'Profil';
      case 'suivi':
        return 'Suivi';
      default:
        return 'Job Search OS';
    }
  };

  const searchEnabled =
    !selectedOffer &&
    (activeTab === 'offres' ||
      activeTab === 'sources' ||
      activeTab === 'suivi');
  const searchPlaceholder =
    activeTab === 'sources'
      ? 'Rechercher une source'
      : activeTab === 'suivi'
        ? 'Rechercher une candidature'
        : 'Rechercher une offre';

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest px-6 py-5 text-center shadow-sm">
          <p className="font-headline text-2xl font-bold text-primary">
            Job Search OS
          </p>
          <p className="mt-2 text-sm text-secondary">
            Chargement de l'espace local...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab: AppTab) => {
          setActiveTab(tab);
          setSelectedOfferId(null);
          if (tab === 'offres') {
            setOffersRequestedTab('All');
          }
          setIsMobileMenuOpen(false);
        }}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          title={getTitle()}
          onMenuClick={() => setIsMobileMenuOpen(true)}
          searchEnabled={searchEnabled}
          searchPlaceholder={searchPlaceholder}
        />

        <main className="flex-1 pt-24 md:pt-28 pb-16 px-4 md:px-10 md:ml-72 overflow-y-auto custom-scrollbar">
          <ErrorBoundary>
            <Suspense
              fallback={
                <div className="py-10 text-sm text-secondary">
                  Chargement de l'écran...
                </div>
              }
            >
              {renderContent()}
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
