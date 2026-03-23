import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Edit2, FolderOpen, LayoutGrid, LayoutList, Plus, SlidersHorizontal } from 'lucide-react';
import { OfferModal } from './OfferModal';
import { KanbanBoard } from './KanbanBoard';
import { useStore } from '../store';
import type { JobOffer, JobStatus } from '../types';
import { APPLICATION_STATUS_LABELS, JOB_STATUS_LABELS } from '../labels';

const TAB_ITEMS: Array<{ label: string; value: 'All' | JobStatus }> = [
  { label: 'Toutes', value: 'All' },
  { label: 'Nouvelles', value: 'New' },
  { label: 'À valider', value: 'To Review' },
  { label: 'Acceptées', value: 'Accepted' },
  { label: 'Rejetées', value: 'Rejected' },
  { label: 'Archivées', value: 'Archived' },
];

const PAGE_SIZE = 5;

export const Offers: React.FC<{ onSelectOffer: (id: string) => void; requestedTab?: 'All' | JobStatus }> = ({
  onSelectOffer,
  requestedTab = 'All',
}) => {
  const { applications, getApplicationByOfferId, offers, searchQuery } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [offerToEdit, setOfferToEdit] = useState<JobOffer | null>(null);
  const [activeTab, setActiveTab] = useState<'All' | JobStatus>('All');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [selectedSource, setSelectedSource] = useState('Toutes');
  const [onlyLinkedApplications, setOnlyLinkedApplications] = useState(false);
  const [page, setPage] = useState(1);

  const availableSources = useMemo(
    () => ['Toutes', ...new Set(offers.map((offer) => offer.source).sort((a, b) => a.localeCompare(b, 'fr')))],
    [offers],
  );

  React.useEffect(() => {
    if (requestedTab === activeTab) {
      return;
    }

    setActiveTab(requestedTab);
    setPage(1);
  }, [activeTab, requestedTab]);

  const filteredOffers = useMemo(
    () =>
      offers.filter((offer) => {
        const normalizedSearch = searchQuery.toLowerCase();
        const matchesSearch =
          offer.title.toLowerCase().includes(normalizedSearch) ||
          offer.company.toLowerCase().includes(normalizedSearch) ||
          offer.location.toLowerCase().includes(normalizedSearch) ||
          offer.source.toLowerCase().includes(normalizedSearch);
        const matchesTab = activeTab === 'All' || offer.status === activeTab;
        const matchesSource = selectedSource === 'Toutes' || offer.source === selectedSource;
        const linkedApplication = getApplicationByOfferId(offer.id);
        const matchesLinkedFilter = !onlyLinkedApplications || Boolean(linkedApplication);

        return matchesSearch && matchesTab && matchesSource && matchesLinkedFilter;
      }),
    [activeTab, getApplicationByOfferId, offers, onlyLinkedApplications, searchQuery, selectedSource],
  );

  const totalPages = Math.max(1, Math.ceil(filteredOffers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedOffers = useMemo(
    () => filteredOffers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [currentPage, filteredOffers],
  );

  const activeApplicationsCount = applications.filter(
    (application) => application.status !== 'Rejected' && application.status !== 'Closed',
  ).length;
  const toReviewCount = offers.filter((offer) => offer.status === 'To Review').length;
  const latestApplication = applications[0];
  const latestApplicationOffer = latestApplication
    ? offers.find((offer) => offer.id === latestApplication.offerId)
    : undefined;

  const handleAddClick = () => {
    setOfferToEdit(null);
    setIsModalOpen(true);
  };

  const handleTabChange = (value: 'All' | JobStatus) => {
    setActiveTab(value);
    setPage(1);
  };

  const handleViewModeChange = (nextViewMode: 'list' | 'kanban') => {
    setViewMode(nextViewMode);
    setPage(1);
  };

  const handleSourceChange = (value: string) => {
    setSelectedSource(value);
    setPage(1);
  };

  const handleLinkedApplicationsToggle = () => {
    setOnlyLinkedApplications((previous) => !previous);
    setPage(1);
  };

  const handleEditClick = (event: React.MouseEvent, offer: JobOffer) => {
    event.stopPropagation();
    setOfferToEdit(offer);
    setIsModalOpen(true);
  };

  const handleOpenDetail = (event: React.MouseEvent, offerId: string) => {
    event.stopPropagation();
    onSelectOffer(offerId);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
      <header className="mb-10 max-w-5xl">
        <h2 className="mb-2 font-headline text-4xl font-bold tracking-tight text-primary">Offres</h2>
        <p className="max-w-2xl text-[0.875rem] leading-relaxed text-secondary">
          Table principale de tri des opportunites. Une offre garde son propre cycle de vie, et une candidature ne
          nait qu'une fois l'offre acceptee.
        </p>
      </header>

      <div className="mb-8 flex flex-col gap-6">
        <div className="flex flex-col gap-4 border-b border-outline-variant/30 pb-2">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-6 overflow-x-auto custom-scrollbar">
              {TAB_ITEMS.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => handleTabChange(tab.value)}
                  className={`relative whitespace-nowrap pb-3 text-[0.875rem] transition-colors ${
                    activeTab === tab.value ? 'font-semibold text-primary' : 'font-medium text-outline hover:text-primary'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.value ? (
                    <motion.div layoutId="activeOffersTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  ) : null}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-outline-variant/20 bg-surface-container-low p-1">
                <button
                  onClick={() => handleViewModeChange('list')}
                  className={`rounded-md p-1.5 transition-colors ${viewMode === 'list' ? 'bg-surface-container-high text-primary shadow-sm' : 'text-secondary hover:text-on-surface'}`}
                  aria-label="Vue liste"
                >
                  <LayoutList className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleViewModeChange('kanban')}
                  className={`rounded-md p-1.5 transition-colors ${viewMode === 'kanban' ? 'bg-surface-container-high text-primary shadow-sm' : 'text-secondary hover:text-on-surface'}`}
                  aria-label="Vue kanban"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={handleAddClick}
                className="flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
              >
                <Plus className="h-4 w-4" />
                Ajouter une offre
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 pb-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                <SlidersHorizontal className="h-4 w-4" />
                Filtres actifs
              </label>
              <select
                value={selectedSource}
                onChange={(event) => handleSourceChange(event.target.value)}
                className="rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-2.5 text-sm font-medium text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {availableSources.map((source) => (
                  <option key={source} value={source}>
                    {source === 'Toutes' ? 'Toutes les sources' : source}
                  </option>
                ))}
              </select>
              <button
                onClick={handleLinkedApplicationsToggle}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  onlyLinkedApplications
                    ? 'border-primary/30 bg-primary/5 text-primary'
                    : 'border-outline-variant/30 bg-surface-container-low text-secondary hover:text-on-surface'
                }`}
              >
                {onlyLinkedApplications ? 'Filtre : avec candidature' : 'Filtre : toutes les offres'}
              </button>
            </div>

            <p className="text-[0.75rem] text-outline">
              {filteredOffers.length} offre(s) visibles apres filtres
            </p>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-[840px] w-full border-collapse text-left">
              <thead className="bg-surface-container-low/50">
                <tr>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Titre
                  </th>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Entreprise
                  </th>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Lieu
                  </th>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Source
                  </th>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Statut offre
                  </th>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Candidature liee
                  </th>
                  <th className="border-b border-outline-variant/20 px-6 py-4 text-right text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {paginatedOffers.length > 0 ? (
                  paginatedOffers.map((offer) => {
                    const linkedApplication = getApplicationByOfferId(offer.id);

                    return (
                      <tr
                        key={offer.id}
                        onClick={() => onSelectOffer(offer.id)}
                        className="group cursor-pointer transition-colors duration-150 hover:bg-surface-container-low"
                      >
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-headline text-base font-semibold text-on-surface transition-colors group-hover:text-primary">
                              {offer.title}
                            </span>
                            <span className="text-[0.6875rem] text-outline">Mise a jour {offer.updatedAt}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container-high text-xs font-bold text-secondary shadow-sm">
                              {offer.company[0]}
                            </div>
                            <span className="text-sm font-medium text-on-surface">{offer.company}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-secondary">{offer.location}</td>
                        <td className="px-6 py-4">
                          <span className="rounded-md bg-secondary-container px-2.5 py-1 text-[0.6875rem] font-medium text-on-secondary-container">
                            {offer.source}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-primary/5 px-3 py-1 text-[0.6875rem] font-bold text-primary">
                            {JOB_STATUS_LABELS[offer.status]}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {linkedApplication ? (
                            <div>
                              <p className="font-mono text-[0.6875rem] font-bold text-primary">{linkedApplication.dossierId}</p>
                              <p className="mt-1 text-[0.6875rem] text-outline">
                                {APPLICATION_STATUS_LABELS[linkedApplication.status]}
                              </p>
                            </div>
                          ) : (
                            <span className="text-[0.6875rem] text-outline">Aucune</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              onClick={(event) => handleOpenDetail(event, offer.id)}
                              className="rounded-md p-1.5 text-outline transition-all hover:bg-surface-container hover:text-primary"
                              title="Ouvrir la fiche"
                              aria-label="Ouvrir la fiche"
                            >
                              <FolderOpen className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(event) => handleEditClick(event, offer)}
                              className="rounded-md p-1.5 text-outline transition-all hover:bg-surface-container hover:text-primary"
                              title="Modifier"
                              aria-label="Modifier l'offre"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-secondary">
                      Aucune offre ne correspond aux filtres actuels.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-outline-variant/10 bg-surface-container-low/30 px-6 py-4">
            <p className="text-[0.6875rem] font-medium text-outline">
              Page {currentPage} sur {totalPages} - {filteredOffers.length} offre(s) filtrees sur {offers.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                className="rounded-md border border-outline-variant/30 p-1.5 transition-colors hover:bg-surface-container disabled:opacity-30"
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage((previous) => Math.min(totalPages, previous + 1))}
                className="rounded-md border border-outline-variant/30 p-1.5 transition-colors hover:bg-surface-container disabled:opacity-30"
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <KanbanBoard filteredOffers={filteredOffers} onSelectOffer={onSelectOffer} onEditOffer={handleEditClick} />
      )}

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Candidatures en cours</span>
          </div>
          <p className="font-headline text-4xl font-black text-primary">{String(activeApplicationsCount).padStart(2, '0')}</p>
          <p className="mt-2 text-sm text-secondary">
            {latestApplication && latestApplicationOffer
              ? `Derniere activite sur ${latestApplicationOffer.company} (${latestApplication.dossierId}).`
              : "Aucune candidature n'est encore reliee a une offre acceptee."}
          </p>
        </div>

        <div className="rounded-2xl border border-outline-variant/10 bg-surface-container p-8">
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">A valider</span>
          <p className="mt-4 font-headline text-4xl font-black text-primary">{String(toReviewCount).padStart(2, '0')}</p>
          <p className="mt-2 text-sm text-secondary">
            Offres encore en qualification avant acceptation ou archivage.
          </p>
        </div>
      </div>

      <OfferModal
        key={`${offerToEdit?.id ?? 'new'}-${isModalOpen ? 'open' : 'closed'}`}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        offerToEdit={offerToEdit}
      />
    </motion.div>
  );
};
