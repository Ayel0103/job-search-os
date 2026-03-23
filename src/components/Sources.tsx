import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Edit2,
  Layers3,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Terminal,
  Trees,
} from 'lucide-react';
import { useStore } from '../store';
import type { Source } from '../types';
import { SourceModal } from './SourceModal';

function getSourceIcon(iconName: Source['icon']) {
  switch (iconName) {
    case 'briefcase':
      return <Briefcase className="h-5 w-5" />;
    case 'layers':
      return <Layers3 className="h-5 w-5" />;
    case 'forest':
      return <Trees className="h-5 w-5" />;
    case 'terminal':
      return <Terminal className="h-5 w-5" />;
    default:
      return <Search className="h-5 w-5" />;
  }
}

function parseDetectedCount(result: string) {
  const match = result.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export const Sources: React.FC = () => {
  const {
    runAllSourceScans,
    runSourceScan,
    searchQuery,
    sources,
    toggleSourceStatus,
  } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sourceToEdit, setSourceToEdit] = useState<Source | null>(null);

  const filteredSources = useMemo(
    () =>
      sources.filter((source) => {
        const normalizedSearch = searchQuery.toLowerCase();
        return (
          source.name.toLowerCase().includes(normalizedSearch) ||
          source.type.toLowerCase().includes(normalizedSearch) ||
          source.url.toLowerCase().includes(normalizedSearch)
        );
      }),
    [searchQuery, sources],
  );

  const activeSources = sources.filter(
    (source) => source.status === 'Actif',
  ).length;
  const pausedSources = sources.filter(
    (source) => source.status === 'Inactif',
  ).length;
  const detectedOffers = sources.reduce(
    (sum, source) => sum + parseDetectedCount(source.result),
    0,
  );

  const openCreateModal = () => {
    setSourceToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (source: Source) => {
    setSourceToEdit(source);
    setIsModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-12"
    >
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h2 className="mb-4 font-headline text-4xl font-bold tracking-tight text-primary">
            Sources locales
          </h2>
          <p className="max-w-lg leading-relaxed text-secondary">
            Vue de gestion des collecteurs relies au store local. Chaque ligne
            represente une source suivie pour l'import d'offres.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={runAllSourceScans}
            className="group flex items-center gap-2 rounded-full border border-outline-variant/30 bg-surface-container-lowest px-5 py-2.5 font-semibold text-primary shadow-sm transition-all duration-200 hover:border-primary/30 hover:bg-surface-container-low"
          >
            <RefreshCw className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
            <span className="text-sm">Scanner les sources actives</span>
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm">Ajouter une source</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm">
          <div className="absolute left-0 top-0 h-full w-1.5 bg-primary" />
          <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-widest text-secondary">
            Sources actives
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-4xl font-black text-primary">
              {String(activeSources).padStart(2, '0')}
            </span>
            <span className="text-sm font-medium text-on-surface-variant">
              sur {sources.length} configurees
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm">
          <div className="absolute left-0 top-0 h-full w-1.5 bg-secondary" />
          <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-widest text-secondary">
            Sources en pause
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-4xl font-black text-primary">
              {String(pausedSources).padStart(2, '0')}
            </span>
            <span className="text-sm font-medium text-on-surface-variant">
              a reactiver si besoin
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm">
          <div className="absolute left-0 top-0 h-full w-1.5 bg-emerald-500" />
          <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-widest text-secondary">
            Offres detectees
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-4xl font-black text-primary">
              +{detectedOffers}
            </span>
            <span className="text-sm font-medium text-on-surface-variant">
              sur le dernier cycle
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm">
        {filteredSources.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-[920px] w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline-variant/10 bg-surface-container-low/50">
                    <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Nom
                    </th>
                    <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Type
                    </th>
                    <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      URL
                    </th>
                    <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Statut
                    </th>
                    <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Dernier scan
                    </th>
                    <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Resultat
                    </th>
                    <th className="px-6 py-4 text-right text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {filteredSources.map((source) => (
                    <tr
                      key={source.id}
                      className="transition-colors hover:bg-surface-container-low"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5 text-primary shadow-sm">
                            {getSourceIcon(source.icon)}
                          </div>
                          <div>
                            <p className="font-headline text-lg font-bold text-on-surface">
                              {source.name}
                            </p>
                            <p className="text-xs text-outline">
                              {source.autoScan ?? 'Non renseigne'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="inline-flex items-center rounded-md bg-secondary-container px-2.5 py-1 text-[0.6875rem] font-semibold text-on-secondary-container">
                          {source.type}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span className="inline-block max-w-[18rem] break-all rounded-md bg-surface-container px-2 py-1 font-mono text-xs text-outline">
                          {source.url}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-2 w-2 rounded-full ${source.status === 'Actif' ? 'bg-emerald-500' : 'bg-stone-300'}`}
                          />
                          <span
                            className={`text-[0.75rem] font-semibold ${source.status === 'Actif' ? 'text-on-surface' : 'text-outline'}`}
                          >
                            {source.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-xs font-medium text-secondary">
                        {source.lastScan}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-md px-2 py-1 text-xs font-bold ${
                            source.result.includes('+')
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-surface-container text-outline'
                          }`}
                        >
                          {source.result}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => runSourceScan(source.id)}
                            className="rounded-md p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                            title="Scanner"
                            aria-label="Scanner les offres"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => toggleSourceStatus(source.id)}
                            className="rounded-md p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                            title={
                              source.status === 'Actif'
                                ? 'Mettre en pause'
                                : 'Reactiver'
                            }
                            aria-label="Activer / désactiver la source"
                          >
                            {source.status === 'Actif' ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => openEditModal(source)}
                            className="rounded-md p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-primary"
                            title="Modifier"
                            aria-label="Modifier la source"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-2 border-t border-outline-variant/10 bg-surface-container-low/30 p-5 md:flex-row md:items-center md:justify-between">
              <span className="text-[0.6875rem] font-medium uppercase tracking-widest text-secondary">
                {filteredSources.length} source(s) visible(s) dans le store
                local
              </span>
              <span className="text-[0.6875rem] font-medium text-outline">
                Les actions de scan et de mise en pause mettent a jour l'espace
                local de travail.
              </span>
            </div>
          </>
        ) : (
          <div className="p-10 text-center">
            <p className="font-headline text-2xl font-bold text-on-surface">
              Aucune source visible
            </p>
            <p className="mt-2 text-sm text-secondary">
              Ajoutez une source locale ou videz la recherche pour retrouver
              toutes les lignes.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
            >
              <Plus className="h-4 w-4" />
              Ajouter une source
            </button>
          </div>
        )}
      </div>

      <SourceModal
        key={`${sourceToEdit?.id ?? 'new'}-${isModalOpen ? 'open' : 'closed'}`}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sourceToEdit={sourceToEdit}
      />
    </motion.div>
  );
};
