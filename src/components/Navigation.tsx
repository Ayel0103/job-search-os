import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  Database,
  FolderOpen,
  HardDrive,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../store';

type NavTab = 'dashboard' | 'sources' | 'offres' | 'profil' | 'suivi';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
}) => {
  const navItems: Array<{ id: NavTab; label: string; icon: typeof HardDrive }> =
    [
      { id: 'dashboard', label: 'Tableau de bord', icon: HardDrive },
      { id: 'sources', label: 'Sources', icon: Database },
      { id: 'offres', label: 'Offres', icon: Briefcase },
      { id: 'profil', label: 'Profil', icon: User },
      { id: 'suivi', label: 'Suivi', icon: FolderOpen },
    ];

  return (
    <>
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
            onClick={onClose}
          />
        ) : null}
      </AnimatePresence>

      <nav
        className={`fixed left-0 top-0 z-50 flex h-full w-72 flex-col overflow-y-auto border-r border-outline-variant/20 bg-surface-container-lowest px-5 py-8 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] transition-transform duration-300 custom-scrollbar ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-6 p-2 text-outline transition-colors hover:text-primary md:hidden"
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-12 px-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-headline text-xl font-black tracking-tight text-on-surface">
                Job Search OS
              </h1>
              <p className="mt-1 text-[0.625rem] font-bold uppercase tracking-widest text-primary">
                Espace local
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex w-full items-center gap-3.5 overflow-hidden rounded-xl px-4 py-3 transition-all duration-300 ${
                  isActive
                    ? 'bg-primary/5 font-bold text-primary ring-1 ring-primary/20'
                    : 'font-medium text-secondary hover:bg-surface-container-low hover:text-on-surface'
                }`}
              >
                {isActive ? (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full bg-primary"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                ) : null}
                <item.icon
                  className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-outline transition-colors group-hover:text-primary'}`}
                />
                <span className="text-[0.9375rem]">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto border-t border-outline-variant/20 pt-6">
          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-low/50 px-4 py-4">
            <p className="text-[0.75rem] font-bold uppercase tracking-widest text-primary">
              Mode local
            </p>
            <p className="mt-2 text-sm text-secondary">
              Donnees de travail stockees sur cet appareil pour un usage local
              et prive.
            </p>
          </div>
        </div>
      </nav>
    </>
  );
};

export const TopBar: React.FC<{
  title: string;
  onMenuClick: () => void;
  searchEnabled?: boolean;
  searchPlaceholder?: string;
}> = ({
  title,
  onMenuClick,
  searchEnabled = false,
  searchPlaceholder = 'Rechercher',
}) => {
  const { searchQuery, setSearchQuery } = useStore();

  return (
    <header className="fixed top-0 z-30 flex h-16 w-full items-center justify-between border-b border-outline-variant/10 bg-background/80 px-4 shadow-[0_4px_24px_-12px_rgba(0,0,0,0.05)] backdrop-blur-xl md:h-20 md:pl-80 md:pr-10">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="-ml-2 p-2 text-outline transition-colors hover:text-primary md:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="hidden rounded-md bg-surface-container p-1.5 md:block">
          <HardDrive className="h-4 w-4 text-primary" />
        </div>
        <span className="text-[0.9375rem] font-bold text-on-surface">
          {title}
        </span>
      </div>

      {searchEnabled ? (
        <div className="relative hidden sm:block">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-48 rounded-full border border-outline-variant/20 bg-surface-container-lowest py-2 pl-11 pr-4 text-sm font-medium outline-none transition-all placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 md:w-72"
          />
        </div>
      ) : null}
    </header>
  );
};
