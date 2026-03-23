import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Trash2, X } from 'lucide-react';
import { useStore } from '../store';
import type { Source } from '../types';

interface SourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceToEdit?: Source | null;
}

type SourceFormData = Omit<Source, 'id' | 'lastScan' | 'result'>;

const ICON_OPTIONS: Source['icon'][] = [
  'briefcase',
  'layers',
  'forest',
  'terminal',
  'globe',
];

function createEmptySourceForm(): SourceFormData {
  return {
    name: '',
    type: 'Job Board',
    url: '',
    status: 'Actif',
    icon: 'globe',
    autoScan: 'Toutes les 6 h',
  };
}

function createSourceForm(source: Source): SourceFormData {
  return {
    name: source.name,
    type: source.type,
    url: source.url,
    status: source.status,
    icon: source.icon,
    autoScan: source.autoScan ?? '',
  };
}

export const SourceModal: React.FC<SourceModalProps> = ({
  isOpen,
  onClose,
  sourceToEdit,
}) => {
  const { addSource, deleteSource, updateSource } = useStore();
  const [formData, setFormData] = useState<SourceFormData>(() =>
    sourceToEdit ? createSourceForm(sourceToEdit) : createEmptySourceForm(),
  );

  React.useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (sourceToEdit) {
      updateSource(sourceToEdit.id, formData);
    } else {
      addSource(formData);
    }

    onClose();
  };

  const handleDelete = () => {
    if (sourceToEdit && window.confirm('Supprimer cette source locale ?')) {
      deleteSource(sourceToEdit.id);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[70] overflow-y-auto px-4 py-6 md:px-6 md:py-8">
            <div className="flex min-h-full items-start justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-outline-variant/10 p-6">
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    {sourceToEdit ? 'Modifier la source' : 'Ajouter une source'}
                  </h2>
                  <button
                    onClick={onClose}
                    className="rounded-full p-2 transition-colors hover:bg-surface-container"
                    aria-label="Fermer"
                  >
                    <X className="h-5 w-5 text-outline" />
                  </button>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="max-h-[calc(100vh-8rem)] space-y-5 overflow-y-auto p-6 custom-scrollbar"
                >
                  <div>
                    <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Nom
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(event) =>
                        setFormData({ ...formData, name: event.target.value })
                      }
                      className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="ex: LinkedIn"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Type
                      </label>
                      <input
                        required
                        type="text"
                        value={formData.type}
                        onChange={(event) =>
                          setFormData({ ...formData, type: event.target.value })
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: Job Board"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Statut
                      </label>
                      <select
                        value={formData.status}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            status: event.target.value as Source['status'],
                          })
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="Actif">Actif</option>
                        <option value="Inactif">Inactif</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      URL
                    </label>
                    <input
                      required
                      type="url"
                      value={formData.url}
                      onChange={(event) =>
                        setFormData({ ...formData, url: event.target.value })
                      }
                      className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Icone
                      </label>
                      <select
                        value={formData.icon}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            icon: event.target.value as Source['icon'],
                          })
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        {ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Frequence
                      </label>
                      <input
                        type="text"
                        value={formData.autoScan ?? ''}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            autoScan: event.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: Toutes les 6 h"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    {sourceToEdit ? (
                      <button
                        type="button"
                        onClick={handleDelete}
                        className="rounded-full p-2 text-error transition-colors hover:bg-error/10"
                        title="Supprimer la source"
                        aria-label="Supprimer la source"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    ) : (
                      <div />
                    )}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full px-5 py-2.5 text-sm font-bold text-secondary transition-colors hover:bg-surface-container"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        </>
      ) : null}
    </AnimatePresence>
  );
};
