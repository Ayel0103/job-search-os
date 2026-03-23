import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, X } from 'lucide-react';
import { useStore } from '../store';
import type { JobOffer, JobStatus } from '../types';
import { JOB_STATUS_LABELS } from '../labels';
import { listToEditorText, editorTextToList } from '../utils/text';

interface OfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  offerToEdit?: JobOffer | null;
}

type OfferFormState = Omit<
  JobOffer,
  'id' | 'updatedAt' | 'missions' | 'profile'
> & {
  missionsText: string;
  profileText: string;
};

const STATUS_OPTIONS: JobStatus[] = [
  'New',
  'To Review',
  'Accepted',
  'Rejected',
  'Archived',
];


function createEmptyState(): OfferFormState {
  return {
    title: '',
    company: '',
    location: '',
    source: 'Manuel',
    status: 'New',
    contractType: 'CDI',
    sourceUrl: '',
    addedAt: '',
    publishedAt: '',
    description: '',
    missionsText: '',
    profileText: '',
  };
}

function createFormState(offer: JobOffer): OfferFormState {
  return {
    title: offer.title,
    company: offer.company,
    location: offer.location,
    source: offer.source,
    status: offer.status,
    contractType: offer.contractType ?? 'CDI',
    sourceUrl: offer.sourceUrl ?? '',
    addedAt: offer.addedAt ?? '',
    publishedAt: offer.publishedAt ?? '',
    description: offer.description ?? '',
    missionsText: listToEditorText(offer.missions ?? []),
    profileText: listToEditorText(offer.profile ?? []),
  };
}

export const OfferModal: React.FC<OfferModalProps> = ({
  isOpen,
  onClose,
  offerToEdit,
}) => {
  const { addOffer, deleteOffer, updateOffer } = useStore();
  const [formData, setFormData] = useState<OfferFormState>(() =>
    offerToEdit ? createFormState(offerToEdit) : createEmptyState(),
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

    const payload: Omit<JobOffer, 'id' | 'updatedAt'> = {
      title: formData.title.trim(),
      company: formData.company.trim(),
      location: formData.location.trim(),
      source: formData.source.trim(),
      status: formData.status,
      contractType: formData.contractType?.trim() || undefined,
      sourceUrl: formData.sourceUrl?.trim() || undefined,
      addedAt: formData.addedAt?.trim() || undefined,
      publishedAt: formData.publishedAt?.trim() || undefined,
      description: formData.description?.trim() || undefined,
      missions: editorTextToList(formData.missionsText) || undefined,
      profile: editorTextToList(formData.profileText) || undefined,
    };

    if (offerToEdit) {
      updateOffer(offerToEdit.id, payload);
    } else {
      addOffer(payload);
    }

    onClose();
  };

  const handleDelete = () => {
    if (
      offerToEdit &&
      window.confirm('Supprimer cette offre et sa candidature liee ?')
    ) {
      deleteOffer(offerToEdit.id);
      onClose();
    }
  };

  const handleFieldChange = (field: keyof OfferFormState, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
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
                className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-outline-variant/10 p-6">
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    {offerToEdit ? "Modifier l'offre" : 'Ajouter une offre'}
                  </h2>
                  <button
                    onClick={onClose}
                    aria-label="Fermer"
                    className="rounded-full p-2 transition-colors hover:bg-surface-container"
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
                      Poste
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.title}
                      onChange={(event) =>
                        handleFieldChange('title', event.target.value)
                      }
                      className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="ex: Senior Product Designer"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Entreprise
                      </label>
                      <input
                        required
                        type="text"
                        value={formData.company}
                        onChange={(event) =>
                          handleFieldChange('company', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: Stripe"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Lieu
                      </label>
                      <input
                        required
                        type="text"
                        value={formData.location}
                        onChange={(event) =>
                          handleFieldChange('location', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: Paris / Remote"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Source
                      </label>
                      <input
                        required
                        type="text"
                        value={formData.source}
                        onChange={(event) =>
                          handleFieldChange('source', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: LinkedIn"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Statut offre
                      </label>
                      <select
                        value={formData.status}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            status: event.target.value as JobStatus,
                          })
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {JOB_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Type de contrat
                      </label>
                      <input
                        type="text"
                        value={formData.contractType ?? ''}
                        onChange={(event) =>
                          handleFieldChange('contractType', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: CDI"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Lien source
                      </label>
                      <input
                        type="url"
                        value={formData.sourceUrl ?? ''}
                        onChange={(event) =>
                          handleFieldChange('sourceUrl', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Date d'ajout
                      </label>
                      <input
                        type="text"
                        value={formData.addedAt ?? ''}
                        onChange={(event) =>
                          handleFieldChange('addedAt', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: 22 mars"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Date de publication
                      </label>
                      <input
                        type="text"
                        value={formData.publishedAt ?? ''}
                        onChange={(event) =>
                          handleFieldChange('publishedAt', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ex: 20 mars"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                      Resume
                    </label>
                    <textarea
                      rows={4}
                      value={formData.description ?? ''}
                      onChange={(event) =>
                        handleFieldChange('description', event.target.value)
                      }
                      className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Texte descriptif court de l'offre"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Missions principales
                      </label>
                      <textarea
                        rows={5}
                        value={formData.missionsText}
                        onChange={(event) =>
                          handleFieldChange('missionsText', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="Une mission par ligne"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">
                        Profil recherche
                      </label>
                      <textarea
                        rows={5}
                        value={formData.profileText}
                        onChange={(event) =>
                          handleFieldChange('profileText', event.target.value)
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="Un attendu par ligne"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    {offerToEdit ? (
                      <button
                        type="button"
                        onClick={handleDelete}
                        aria-label="Supprimer l'offre"
                        className="rounded-full p-2 text-error transition-colors hover:bg-error/10"
                        title="Supprimer l'offre"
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
