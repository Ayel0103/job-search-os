import React from 'react';
import { motion } from 'motion/react';
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileEdit,
  FileText,
  FolderOpen,
  LoaderCircle,
  Info,
  Link as LinkIcon,
  Paperclip,
  Sparkles,
  Copy,
} from 'lucide-react';
import { useStore } from '../store';
import type { AiDraftKind, GenerateOfferDraftRequest, JobOffer } from '../types';
import { APPLICATION_STATUS_LABELS, JOB_STATUS_LABELS } from '../labels';

interface OfferDetailProps {
  offer: JobOffer;
  onBack: () => void;
  onOpenTracking: () => void;
}

export const OfferDetail: React.FC<OfferDetailProps> = ({ offer, onBack, onOpenTracking }) => {
  const { acceptOffer, activities, createApplication, getApplicationByOfferId, profile, saveOfferAIDraft, sources, updateOfferStatus } = useStore();
  const [isGenerating, setIsGenerating] = React.useState<AiDraftKind | null>(null);
  const [aiError, setAiError] = React.useState<string | null>(null);
  const [copiedDraftKind, setCopiedDraftKind] = React.useState<AiDraftKind | null>(null);

  const linkedApplication = getApplicationByOfferId(offer.id);
  const linkedSource = sources.find((source) => source.name === offer.source);
  const canAccept = offer.status === 'New' || offer.status === 'To Review';
  const canCreateApplication = offer.status === 'Accepted' && !linkedApplication;
  const detailActivities = activities
    .filter((activity) => activity.offerId === offer.id || (linkedApplication && activity.applicationId === linkedApplication.id))
    .slice(0, 6);
  const visibleDocuments = profile.documents.slice(0, 4);
  const coverLetterDraft = offer.aiDrafts?.find((draft) => draft.kind === 'cover-letter');
  const cvDraft = offer.aiDrafts?.find((draft) => draft.kind === 'cv-tailoring');

  const handleGenerateDraft = async (kind: AiDraftKind) => {
    if (!window.desktop?.generateOfferDraft) {
      setAiError("La generation IA n'est pas disponible dans cet environnement.");
      return;
    }

    setIsGenerating(kind);
    setAiError(null);

    try {
      const payload: GenerateOfferDraftRequest = {
        kind,
        offer,
        profile,
      };

      const result = await window.desktop.generateOfferDraft(payload);
      saveOfferAIDraft(offer.id, result);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "La generation IA a echoue.");
    } finally {
      setIsGenerating(null);
    }
  };

  const handleCopyDraft = async (kind: AiDraftKind, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedDraftKind(kind);
      window.setTimeout(() => setCopiedDraftKind((current) => (current === kind ? null : current)), 2000);
    } catch {
      setAiError('Impossible de copier le brouillon dans le presse-papiers depuis cet environnement.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-7xl mx-auto pb-12">
      <button
        onClick={onBack}
        aria-label="Retour"
        className="group mb-8 flex items-center gap-2 text-sm font-medium text-outline transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Retour aux offres
      </button>

      <section className="relative mb-12 border-l-4 border-primary pl-8">
        <div className="absolute -left-[3px] top-0 bottom-0 w-1.5 rounded-r-full bg-primary" />
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-secondary">
                {offer.contractType ?? 'CDI'} - {offer.location}
              </span>
              <span className="rounded-md bg-secondary-container px-2.5 py-1 text-[10px] font-bold text-on-secondary-container">
                {JOB_STATUS_LABELS[offer.status]}
              </span>
            </div>
            <h2 className="mb-2 font-headline text-4xl font-bold tracking-tight text-on-surface md:text-5xl">{offer.title}</h2>
            <p className="font-headline text-xl italic text-on-surface-variant md:text-2xl">chez {offer.company}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => updateOfferStatus(offer.id, 'Archived')}
              aria-label="Archiver l'offre"
              className="flex items-center gap-2 rounded-full border border-outline-variant/50 px-4 py-2 text-sm font-semibold text-primary transition-all hover:border-primary/30 hover:bg-surface-container-low"
            >
              <Archive className="h-4 w-4" />
              Archiver
            </button>

            {linkedApplication ? (
              <button
                onClick={onOpenTracking}
                className="flex items-center gap-2 rounded-full border border-outline-variant/50 px-4 py-2 text-sm font-semibold text-primary transition-all hover:border-primary/30 hover:bg-surface-container-low"
              >
                <CalendarClock className="h-4 w-4" />
                Voir le suivi ({linkedApplication.dossierId})
              </button>
            ) : canCreateApplication ? (
              <button
                onClick={() => createApplication(offer.id)}
                className="flex items-center gap-2 rounded-full border border-outline-variant/50 px-4 py-2 text-sm font-semibold text-primary transition-all hover:border-primary/30 hover:bg-surface-container-low"
              >
                <FileEdit className="h-4 w-4" />
                Creer une candidature
              </button>
            ) : (
              <button
                className="flex items-center gap-2 rounded-full border border-outline-variant/50 px-4 py-2 text-sm font-semibold text-outline"
                disabled
              >
                <FileEdit className="h-4 w-4" />
                Creer une candidature
              </button>
            )}

            {canAccept ? (
              <button
                onClick={() => acceptOffer(offer.id)}
                className="flex items-center gap-2 rounded-full bg-primary px-6 py-2 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                Accepter l'offre
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-12 items-start gap-8">
        <div className="col-span-12 space-y-12 lg:col-span-8">
          <article className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm md:p-10">
            <h3 className="mb-8 border-b border-outline-variant/10 pb-4 font-headline text-2xl font-bold text-on-surface">
              Description de l'offre
            </h3>
            <div className="space-y-8 text-[0.9375rem] leading-relaxed text-on-surface-variant">
              <p className="text-lg font-medium italic text-on-surface">
                {offer.description ?? "Aucun resume n'est encore renseigne pour cette offre."}
              </p>

              {offer.missions && offer.missions.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="font-headline text-lg font-bold text-on-surface">Missions principales</h4>
                  <ul className="space-y-3 border-l-2 border-primary/20 pl-4">
                    {offer.missions.map((mission, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="font-bold text-primary">-</span>
                        <span>{mission}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {offer.profile && offer.profile.length > 0 ? (
                <div className="space-y-4">
                  <h4 className="font-headline text-lg font-bold text-on-surface">Profil recherche</h4>
                  <ul className="space-y-3 border-l-2 border-primary/20 pl-4">
                    {offer.profile.map((item, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="font-bold text-primary">-</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </article>

          <section className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
            <h3 className="mb-6 font-headline text-xl font-bold text-on-surface">Activite recente</h3>
            <div className="space-y-4">
              {detailActivities.length > 0 ? (
                detailActivities.map((activity) => (
                  <div key={activity.id} className="rounded-xl p-4 transition-colors hover:bg-surface-container-low">
                    <p className="text-sm font-semibold text-on-surface">{activity.title}</p>
                    {activity.details ? <p className="mt-1 text-sm text-secondary">{activity.details}</p> : null}
                    <p className="mt-1 text-xs text-outline">{activity.timestamp}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-xl p-4 text-sm text-secondary">
                  Aucun evenement n'est encore enregistre pour cette offre.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="col-span-12 space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-outline-variant/10 bg-surface-container p-6">
            <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
              <Info className="h-4 w-4" />
              Informations source
            </h4>
            <div className="space-y-5">
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-outline">Source suivie</label>
                <p className="text-sm font-semibold text-on-surface">{linkedSource?.name ?? offer.source}</p>
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-outline">Lien original</label>
                {offer.sourceUrl ? (
                  <a
                    className="flex break-all items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                    href={offer.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {offer.sourceUrl}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <p className="text-sm text-outline">Aucun lien source enregistre.</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-outline">Date d'ajout</label>
                <p className="text-sm font-semibold text-on-surface">{offer.addedAt ?? offer.updatedAt}</p>
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-outline">Publication</label>
                <p className="text-sm font-semibold text-on-surface">{offer.publishedAt ?? 'Non renseignee'}</p>
              </div>
              {linkedSource ? (
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-outline">Dernier scan</label>
                  <p className="text-sm font-semibold text-on-surface">
                    {linkedSource.lastScan} - {linkedSource.result}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/40" />
            <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
              <FolderOpen className="h-4 w-4" />
              Candidature liee
            </h4>
            {linkedApplication ? (
              <div className="space-y-2">
                <p className="font-headline text-base font-bold text-on-surface">Dossier {linkedApplication.dossierId}</p>
                <p className="text-xs font-medium text-outline">
                  Statut : {APPLICATION_STATUS_LABELS[linkedApplication.status]}
                </p>
                <p className="text-xs text-outline">
                  Derniere activite : {linkedApplication.lastActivityLabel}
                </p>
                {linkedApplication.nextFollowUp ? (
                  <p className="text-xs font-medium text-primary">Prochaine relance : {linkedApplication.nextFollowUp}</p>
                ) : null}
                <button
                  onClick={onOpenTracking}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-outline-variant/40 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary/30 hover:bg-surface-container-low"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  Ouvrir le suivi
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-headline text-base font-bold text-on-surface">Aucune candidature</p>
                <p className="text-xs text-outline">
                  Creez une candidature une fois l'offre acceptee pour lier le dossier de preparation.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-6">
            <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
              <Sparkles className="h-4 w-4" />
              Assistant IA
            </h4>
            <div className="space-y-3">
              <button
                onClick={() => handleGenerateDraft('cover-letter')}
                disabled={isGenerating !== null}
                className="flex w-full items-center justify-between rounded-lg border border-outline-variant/20 bg-surface-container-low px-4 py-3 text-left transition-colors hover:border-primary/30 hover:bg-surface-container disabled:cursor-wait disabled:opacity-60"
              >
                <div>
                  <p className="text-sm font-semibold text-on-surface">Generer une lettre de motivation</p>
                  <p className="mt-1 text-xs text-secondary">
                    {coverLetterDraft ? `Derniere generation : ${coverLetterDraft.createdAt}` : "Aucun brouillon pour cette offre."}
                  </p>
                </div>
                {isGenerating === 'cover-letter' ? <LoaderCircle className="h-4 w-4 animate-spin text-primary" /> : <FileEdit className="h-4 w-4 text-primary" />}
              </button>

              <button
                onClick={() => handleGenerateDraft('cv-tailoring')}
                disabled={isGenerating !== null}
                className="flex w-full items-center justify-between rounded-lg border border-outline-variant/20 bg-surface-container-low px-4 py-3 text-left transition-colors hover:border-primary/30 hover:bg-surface-container disabled:cursor-wait disabled:opacity-60"
              >
                <div>
                  <p className="text-sm font-semibold text-on-surface">Adapter le CV a l'offre</p>
                  <p className="mt-1 text-xs text-secondary">
                    {cvDraft ? `Derniere generation : ${cvDraft.createdAt}` : 'Aucune adaptation CV pour cette offre.'}
                  </p>
                </div>
                {isGenerating === 'cv-tailoring' ? <LoaderCircle className="h-4 w-4 animate-spin text-primary" /> : <Sparkles className="h-4 w-4 text-primary" />}
              </button>

              {aiError ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{aiError}</p> : null}
            </div>
          </div>

          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-6">
            <h4 className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
              <Paperclip className="h-4 w-4" />
              Documents
            </h4>
            <div className="mb-4 space-y-3">
              {visibleDocuments.length > 0 ? (
                visibleDocuments.map((document) => (
                  <div
                    key={document.id}
                    className="flex items-center justify-between rounded-lg border border-outline-variant/20 bg-surface-container-low p-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-primary/70">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="block break-all text-sm font-semibold text-on-surface">{document.name}</span>
                        <span className="block text-[0.6875rem] text-outline">
                          {document.kind === 'cv' ? 'Document profil - CV' : document.kind === 'portfolio' ? 'Document profil - Portfolio' : 'Document profil'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[0.6875rem] font-semibold text-outline">{document.updatedAt}</span>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-outline-variant/20 p-4 text-sm text-secondary">
                  Aucun document n'est encore disponible dans le profil local.
                </div>
              )}
            </div>

            <p className="text-xs leading-relaxed text-secondary">
              La gestion des documents de reference est centralisee dans l'ecran Profil. Cette fiche n'affiche que les
              documents reellement presents dans le profil local.
            </p>
          </div>

          <div className="rounded-2xl border border-outline-variant/10 bg-surface-container p-6">
            <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
              <LinkIcon className="h-4 w-4" />
              Cadence locale
            </h4>
            <p className="text-sm text-secondary">
              La fiche utilise uniquement les donnees du store local : offre, source et candidature liee.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-outline">
              <CalendarClock className="h-4 w-4" />
              <span>{linkedSource?.lastScan ?? 'Source non disponible'}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-12 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-xl font-bold text-on-surface">Brouillons IA</h3>
          <p className="text-xs uppercase tracking-widest text-secondary">Generation locale via Electron</p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {[
            {
              kind: 'cover-letter' as const,
              title: 'Lettre de motivation',
              draft: coverLetterDraft,
            },
            {
              kind: 'cv-tailoring' as const,
              title: 'CV adapte',
              draft: cvDraft,
            },
          ].map(({ kind, title, draft }) => (
            <article key={kind} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-headline text-lg font-bold text-on-surface">{title}</h4>
                  <p className="mt-1 text-xs text-secondary">
                    {draft ? `${draft.model} - ${draft.createdAt}` : 'Pas encore genere.'}
                  </p>
                </div>
                {draft ? (
                  <button
                    onClick={() => handleCopyDraft(kind, draft.content)}
                    aria-label="Copier le brouillon"
                    className="inline-flex items-center gap-2 rounded-full border border-outline-variant/30 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary/30 hover:bg-surface-container-low"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedDraftKind === kind ? 'Copie' : 'Copier'}
                  </button>
                ) : null}
              </div>

              {draft ? (
                <div className="max-h-[420px] overflow-y-auto rounded-xl border border-outline-variant/10 bg-surface-container-low p-4 text-sm leading-relaxed text-on-surface whitespace-pre-wrap custom-scrollbar">
                  {draft.content}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-outline-variant/20 p-6 text-sm text-secondary">
                  Utilisez le bouton correspondant pour generer ce brouillon a partir de l'offre et du profil local.
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </motion.div>
  );
};
