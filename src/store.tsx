import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  Activity,
  AiDraft,
  ApplicationStatus,
  GenerateOfferDraftResult,
  JobApplication,
  JobOffer,
  JobStatus,
  ProfileData,
  ProfileDocument,
  Source,
} from './types';
import {
  MOCK_ACTIVITIES,
  MOCK_APPLICATIONS,
  MOCK_OFFERS,
  MOCK_PROFILE,
  MOCK_SOURCES,
} from './constants';
import { APPLICATION_STATUS_LABELS, JOB_STATUS_LABELS } from './labels';

interface StoreContextType {
  offers: JobOffer[];
  applications: JobApplication[];
  activities: Activity[];
  sources: Source[];
  profile: ProfileData;
  isHydrated: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  addOffer: (offer: Omit<JobOffer, 'id' | 'updatedAt'>) => void;
  updateOffer: (
    id: string,
    updatedOffer: Partial<Omit<JobOffer, 'id' | 'updatedAt'>>,
  ) => void;
  deleteOffer: (id: string) => void;
  updateOfferStatus: (id: string, status: JobStatus) => void;
  reorderOffersWithinStatus: (
    status: JobStatus,
    orderedVisibleOfferIds: string[],
  ) => void;
  acceptOffer: (id: string) => void;
  createApplication: (offerId: string) => JobApplication;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void;
  getApplicationByOfferId: (offerId: string) => JobApplication | undefined;
  addSource: (source: Omit<Source, 'id' | 'lastScan' | 'result'>) => void;
  updateSource: (id: string, source: Partial<Omit<Source, 'id'>>) => void;
  deleteSource: (id: string) => void;
  runSourceScan: (id: string) => void;
  runAllSourceScans: () => void;
  toggleSourceStatus: (id: string) => void;
  updateProfile: (profileUpdate: Partial<ProfileData>) => void;
  addProfileDocument: (
    documentName: string,
    kind?: ProfileDocument['kind'],
  ) => void;
  removeProfileDocument: (id: string) => void;
  saveOfferAIDraft: (offerId: string, draft: GenerateOfferDraftResult) => void;
}

type DesktopSnapshot = {
  offers: JobOffer[];
  applications: JobApplication[];
  activities: Activity[];
  sources: Source[];
  profile: ProfileData;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const JOB_STATUSES: JobStatus[] = [
  'New',
  'To Review',
  'Accepted',
  'Rejected',
  'Archived',
];
// eslint-disable-next-line react-refresh/only-export-components
export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Draft',
  'Ready to Send',
  'Submitted',
  'Follow Up Due',
  'Reply Received',
  'Interview',
  'Rejected',
  'Closed',
];
const DESKTOP_IO_TIMEOUT_MS = 3000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOptionalString(value: unknown): value is string | undefined {
  return typeof value === 'string' || typeof value === 'undefined';
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === 'string' && JOB_STATUSES.includes(value as JobStatus);
}

function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return (
    typeof value === 'string' &&
    APPLICATION_STATUSES.includes(value as ApplicationStatus)
  );
}

function isSourceStatus(value: unknown): value is Source['status'] {
  return value === 'Actif' || value === 'Inactif';
}

function isSourceIcon(value: unknown): value is Source['icon'] {
  return (
    value === 'briefcase' ||
    value === 'layers' ||
    value === 'forest' ||
    value === 'terminal' ||
    value === 'globe'
  );
}

function isActivityType(value: unknown): value is Activity['type'] {
  return (
    value === 'application' ||
    value === 'interview' ||
    value === 'save' ||
    value === 'update' ||
    value === 'document'
  );
}

function isJobOffer(value: unknown): value is JobOffer {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.company === 'string' &&
    typeof value.location === 'string' &&
    typeof value.source === 'string' &&
    typeof value.updatedAt === 'string' &&
    isJobStatus(value.status) &&
    isOptionalString(value.addedAt) &&
    isOptionalString(value.publishedAt) &&
    isOptionalString(value.sourceUrl) &&
    isOptionalString(value.contractType) &&
    isOptionalString(value.description) &&
    (typeof value.missions === 'undefined' || isStringArray(value.missions)) &&
    (typeof value.profile === 'undefined' || isStringArray(value.profile)) &&
    (typeof value.aiDrafts === 'undefined' || isAiDraftArray(value.aiDrafts))
  );
}

function isAiDraft(value: unknown): value is AiDraft {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    (value.kind === 'cover-letter' || value.kind === 'cv-tailoring') &&
    typeof value.title === 'string' &&
    typeof value.content === 'string' &&
    typeof value.model === 'string' &&
    typeof value.createdAt === 'string'
  );
}

function isAiDraftArray(value: unknown): value is AiDraft[] {
  return Array.isArray(value) && value.every(isAiDraft);
}

function isJobApplication(value: unknown): value is JobApplication {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.offerId === 'string' &&
    typeof value.dossierId === 'string' &&
    typeof value.lastActivity === 'string' &&
    typeof value.lastActivityLabel === 'string' &&
    isApplicationStatus(value.status) &&
    isOptionalString(value.submittedAt) &&
    isOptionalString(value.nextFollowUp)
  );
}

function isActivity(value: unknown): value is Activity {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.timestamp === 'string' &&
    isActivityType(value.type) &&
    isOptionalString(value.details) &&
    isOptionalString(value.company) &&
    isOptionalString(value.offerId) &&
    isOptionalString(value.applicationId)
  );
}

function isSource(value: unknown): value is Source {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.type === 'string' &&
    typeof value.url === 'string' &&
    typeof value.lastScan === 'string' &&
    typeof value.result === 'string' &&
    isSourceStatus(value.status) &&
    isSourceIcon(value.icon) &&
    isOptionalString(value.autoScan)
  );
}

function isProfileDocument(value: unknown): value is ProfileDocument {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.updatedAt === 'string' &&
    (value.kind === 'cv' ||
      value.kind === 'portfolio' ||
      value.kind === 'other')
  );
}

function isProfileData(value: unknown): value is ProfileData {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.fullName === 'string' &&
    typeof value.location === 'string' &&
    typeof value.email === 'string' &&
    typeof value.phone === 'string' &&
    typeof value.summary === 'string' &&
    typeof value.preferredContract === 'string' &&
    typeof value.salaryExpectation === 'string' &&
    typeof value.mobility === 'string' &&
    isStringArray(value.skills) &&
    isStringArray(value.positiveKeywords) &&
    isStringArray(value.negativeKeywords) &&
    Array.isArray(value.documents) &&
    value.documents.every(isProfileDocument)
  );
}

function isDesktopSnapshot(value: unknown): value is DesktopSnapshot {
  return (
    isRecord(value) &&
    Array.isArray(value.offers) &&
    value.offers.every(isJobOffer) &&
    Array.isArray(value.applications) &&
    value.applications.every(isJobApplication) &&
    Array.isArray(value.activities) &&
    value.activities.every(isActivity) &&
    Array.isArray(value.sources) &&
    value.sources.every(isSource) &&
    isProfileData(value.profile)
  );
}

function createId(prefix: string) {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function readStoredArray<T>(
  key: string,
  fallback: T[],
  isItem: (value: unknown) => value is T,
): T[] {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) {
      return fallback;
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed) || !parsed.every(isItem)) {
      return fallback;
    }

    return parsed;
  } catch {
    return fallback;
  }
}

function readStoredProfile() {
  try {
    const saved = localStorage.getItem('jobos_profile');

    if (!saved) {
      return MOCK_PROFILE;
    }

    const parsed = JSON.parse(saved);
    return isProfileData(parsed) ? parsed : MOCK_PROFILE;
  } catch {
    return MOCK_PROFILE;
  }
}

function createDateLabel() {
  return new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
}

function createTimestampLabel() {
  return new Date().toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createNextDossierId(applications: JobApplication[]) {
  const highestId = applications.reduce((max, application) => {
    const parsed = Number.parseInt(application.dossierId.replace('#', ''), 10);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 441);

  return `#${highestId + 1}`;
}

function isDesktopPersistenceAvailable() {
  return (
    typeof window !== 'undefined' &&
    typeof window.desktop?.loadState === 'function' &&
    typeof window.desktop?.saveState === 'function'
  );
}

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string,
) {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error(message)),
      timeoutMs,
    );

    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        window.clearTimeout(timer);
        reject(error);
      });
  });
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [offers, setOffers] = useState<JobOffer[]>(() =>
    readStoredArray('jobos_offers', MOCK_OFFERS, isJobOffer),
  );
  const [applications, setApplications] = useState<JobApplication[]>(() =>
    readStoredArray('jobos_applications', MOCK_APPLICATIONS, isJobApplication),
  );
  const [sources, setSources] = useState<Source[]>(() =>
    readStoredArray('jobos_sources', MOCK_SOURCES, isSource),
  );
  const [activities, setActivities] = useState<Activity[]>(() =>
    readStoredArray('jobos_activities', MOCK_ACTIVITIES, isActivity),
  );
  const [profile, setProfile] = useState<ProfileData>(() =>
    readStoredProfile(),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isHydrated, setIsHydrated] = useState(
    !isDesktopPersistenceAvailable(),
  );

  useEffect(() => {
    if (!isDesktopPersistenceAvailable()) {
      return;
    }

    let isCancelled = false;

    const hydrate = async () => {
      try {
        const snapshot = await withTimeout(
          window.desktop?.loadState?.() ?? Promise.resolve(null),
          DESKTOP_IO_TIMEOUT_MS,
          'Le chargement du store desktop a expire.',
        );

        if (isCancelled || !snapshot || !isDesktopSnapshot(snapshot)) {
          return;
        }

        setOffers(snapshot.offers);
        setApplications(snapshot.applications);
        setActivities(snapshot.activities);
        setSources(snapshot.sources);
        setProfile(snapshot.profile);
      } catch (error) {
        console.error('Impossible de charger l etat desktop local.', error);
      } finally {
        if (!isCancelled) {
          setIsHydrated(true);
        }
      }
    };

    void hydrate();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const snapshot: DesktopSnapshot = {
      offers,
      applications,
      activities,
      sources,
      profile,
    };

    if (isDesktopPersistenceAvailable()) {
      void withTimeout(
        window.desktop?.saveState?.(snapshot) ?? Promise.resolve(),
        DESKTOP_IO_TIMEOUT_MS,
        'La sauvegarde du store desktop a expire.',
      ).catch((error) => {
        console.error('Impossible de sauvegarder l etat desktop local.', error);
      });
      return;
    }

    localStorage.setItem('jobos_offers', JSON.stringify(offers));
    localStorage.setItem('jobos_applications', JSON.stringify(applications));
    localStorage.setItem('jobos_sources', JSON.stringify(sources));
    localStorage.setItem('jobos_activities', JSON.stringify(activities));
    localStorage.setItem('jobos_profile', JSON.stringify(profile));
  }, [activities, applications, isHydrated, offers, profile, sources]);

  const recordActivity = (
    entry: Omit<Activity, 'id' | 'timestamp'> & { timestamp?: string },
  ) => {
    setActivities((previous) => [
      {
        id: createId('activity'),
        timestamp: entry.timestamp ?? createTimestampLabel(),
        ...entry,
      },
      ...previous,
    ]);
  };

  const addOffer = (offerData: Omit<JobOffer, 'id' | 'updatedAt'>) => {
    const newOffer: JobOffer = {
      ...offerData,
      id: createId('offer'),
      updatedAt: createDateLabel(),
    };

    setOffers((previous) => [newOffer, ...previous]);
    recordActivity({
      type: 'save',
      title: `Offre ajoutée : ${newOffer.title}`,
      details: `${newOffer.company} - ${newOffer.source}`,
      company: newOffer.company,
      offerId: newOffer.id,
    });
  };

  const updateOffer = (
    id: string,
    updatedOffer: Partial<Omit<JobOffer, 'id' | 'updatedAt'>>,
  ) => {
    const existingOffer = offers.find((offer) => offer.id === id);

    setOffers((previous) =>
      previous.map((offer) =>
        offer.id === id
          ? {
              ...offer,
              ...updatedOffer,
              updatedAt: createDateLabel(),
            }
          : offer,
      ),
    );

    if (existingOffer) {
      recordActivity({
        type: 'update',
        title: `Offre mise à jour : ${existingOffer.title}`,
        details: 'Les informations de la fiche offre ont été modifiées.',
        company: existingOffer.company,
        offerId: existingOffer.id,
      });
    }
  };

  const updateOfferStatus = (id: string, status: JobStatus) => {
    const existingOffer = offers.find((offer) => offer.id === id);

    setOffers((previous) =>
      previous.map((offer) =>
        offer.id === id
          ? {
              ...offer,
              status,
              updatedAt: createDateLabel(),
            }
          : offer,
      ),
    );

    if (existingOffer && existingOffer.status !== status) {
      recordActivity({
        type: 'update',
        title: `Statut offre : ${existingOffer.title}`,
        details: `Passée à ${JOB_STATUS_LABELS[status].toLowerCase()}.`,
        company: existingOffer.company,
        offerId: existingOffer.id,
      });
    }
  };

  const reorderOffersWithinStatus = (
    status: JobStatus,
    orderedVisibleOfferIds: string[],
  ) => {
    if (orderedVisibleOfferIds.length < 2) {
      return;
    }

    setOffers((previous) => {
      const statusOffers = previous.filter((offer) => offer.status === status);
      const visibleIds = new Set(orderedVisibleOfferIds);
      const visibleOffersById = new Map(
        statusOffers
          .filter((offer) => visibleIds.has(offer.id))
          .map((offer) => [offer.id, offer]),
      );
      const reorderedVisibleOffers = orderedVisibleOfferIds
        .map((offerId) => visibleOffersById.get(offerId))
        .filter((offer): offer is JobOffer => Boolean(offer));

      if (reorderedVisibleOffers.length !== orderedVisibleOfferIds.length) {
        return previous;
      }

      const remainingStatusOffers = statusOffers.filter(
        (offer) => !visibleIds.has(offer.id),
      );
      const nextStatusOffers = [
        ...reorderedVisibleOffers,
        ...remainingStatusOffers,
      ];
      let nextStatusIndex = 0;

      return previous.map((offer) => {
        if (offer.status !== status) {
          return offer;
        }

        const nextOffer = nextStatusOffers[nextStatusIndex];
        nextStatusIndex += 1;
        return nextOffer;
      });
    });
  };

  const acceptOffer = (id: string) => {
    updateOfferStatus(id, 'Accepted');
  };

  const createApplication = (offerId: string) => {
    const existing = applications.find(
      (application) => application.offerId === offerId,
    );

    if (existing) {
      return existing;
    }

    const newApplication: JobApplication = {
      id: createId('application'),
      offerId,
      dossierId: createNextDossierId(applications),
      status: 'Draft',
      lastActivity: createDateLabel(),
      lastActivityLabel: 'Dossier créé depuis la fiche offre.',
    };

    setApplications((previous) => [newApplication, ...previous]);
    updateOfferStatus(offerId, 'Accepted');
    recordActivity({
      type: 'application',
      title: `Candidature créée : ${newApplication.dossierId}`,
      details: 'Le dossier est maintenant relié à cette offre.',
      offerId,
      applicationId: newApplication.id,
    });

    return newApplication;
  };

  const updateApplicationStatus = (id: string, status: ApplicationStatus) => {
    const existingApplication = applications.find(
      (application) => application.id === id,
    );
    const linkedOffer = existingApplication
      ? offers.find((offer) => offer.id === existingApplication.offerId)
      : undefined;

    setApplications((previous) =>
      previous.map((application) =>
        application.id === id
          ? {
              ...application,
              status,
              submittedAt:
                status === 'Submitted'
                  ? (application.submittedAt ?? createDateLabel())
                  : application.submittedAt,
              nextFollowUp:
                status === 'Follow Up Due'
                  ? (application.nextFollowUp ?? createDateLabel())
                  : status === 'Rejected' || status === 'Closed'
                    ? undefined
                    : application.nextFollowUp,
              lastActivity: createDateLabel(),
              lastActivityLabel: `Statut passé à ${APPLICATION_STATUS_LABELS[status].toLowerCase()}.`,
            }
          : application,
      ),
    );

    if (existingApplication && existingApplication.status !== status) {
      recordActivity({
        type: status === 'Interview' ? 'interview' : 'application',
        title: `Candidature ${existingApplication.dossierId}`,
        details: `Statut passé à ${APPLICATION_STATUS_LABELS[status].toLowerCase()}.`,
        company: linkedOffer?.company,
        offerId: existingApplication.offerId,
        applicationId: existingApplication.id,
      });
    }
  };

  const deleteOffer = (id: string) => {
    const existingOffer = offers.find((offer) => offer.id === id);

    setOffers((previous) => previous.filter((offer) => offer.id !== id));
    setApplications((previous) =>
      previous.filter((application) => application.offerId !== id),
    );

    if (existingOffer) {
      recordActivity({
        type: 'update',
        title: `Offre retirée : ${existingOffer.title}`,
        details:
          "L'offre et sa candidature eventuelle ont ete retirees de l'espace local.",
        company: existingOffer.company,
      });
    }
  };

  const updateSource = (
    id: string,
    sourceUpdate: Partial<Omit<Source, 'id'>>,
  ) => {
    const existingSource = sources.find((source) => source.id === id);

    setSources((previous) =>
      previous.map((source) =>
        source.id === id
          ? {
              ...source,
              ...sourceUpdate,
            }
          : source,
      ),
    );

    if (
      existingSource &&
      sourceUpdate.name &&
      sourceUpdate.name !== existingSource.name
    ) {
      setOffers((previous) =>
        previous.map((offer) =>
          offer.source === existingSource.name
            ? {
                ...offer,
                source: sourceUpdate.name as string,
                updatedAt: createDateLabel(),
              }
            : offer,
        ),
      );
    }

    if (existingSource) {
      recordActivity({
        type: 'update',
        title: `Source mise à jour : ${existingSource.name}`,
        details: 'Les parametres de cette source ont été modifiés.',
        company: existingSource.name,
      });
    }
  };

  const addSource = (
    sourceData: Omit<Source, 'id' | 'lastScan' | 'result'>,
  ) => {
    const newSource: Source = {
      ...sourceData,
      id: createId('source'),
      lastScan: 'Jamais scannee',
      result: 'Aucun scan',
    };

    setSources((previous) => [newSource, ...previous]);
    recordActivity({
      type: 'save',
      title: `Source ajoutée : ${newSource.name}`,
      details: `${newSource.type} - ${newSource.url}`,
      company: newSource.name,
    });
  };

  const deleteSource = (id: string) => {
    const existingSource = sources.find((source) => source.id === id);
    setSources((previous) => previous.filter((source) => source.id !== id));

    if (existingSource) {
      recordActivity({
        type: 'update',
        title: `Source retiree : ${existingSource.name}`,
        details: 'La source a ete retiree du suivi local.',
        company: existingSource.name,
      });
    }
  };

  const runSourceScan = (id: string) => {
    const source = sources.find((item) => item.id === id);

    if (!source) {
      return;
    }

    const detectedOffers = Math.max(
      0,
      (source.name.length % 5) + (source.status === 'Actif' ? 1 : 0),
    );
    const nextResult =
      detectedOffers > 0 ? `+${detectedOffers} offres` : '0 offre';
    const nextLastScan = createTimestampLabel();

    setSources((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              lastScan: nextLastScan,
              result: nextResult,
            }
          : item,
      ),
    );

    recordActivity({
      type: 'save',
      title: `Scan source : ${source.name}`,
      details: `Dernier resultat : ${nextResult}.`,
      company: source.name,
    });
  };

  const runAllSourceScans = () => {
    const activeSources = sources.filter((source) => source.status === 'Actif');
    activeSources.forEach((source) => runSourceScan(source.id));
  };

  const toggleSourceStatus = (id: string) => {
    const source = sources.find((item) => item.id === id);

    if (!source) {
      return;
    }

    const nextStatus: Source['status'] =
      source.status === 'Actif' ? 'Inactif' : 'Actif';

    setSources((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              status: nextStatus,
            }
          : item,
      ),
    );

    recordActivity({
      type: 'update',
      title: `Source ${nextStatus === 'Actif' ? 'reactivee' : 'mise en pause'} : ${source.name}`,
      details: `La source est maintenant ${nextStatus.toLowerCase()}.`,
      company: source.name,
    });
  };

  const updateProfile = (profileUpdate: Partial<ProfileData>) => {
    setProfile((previous) => ({
      ...previous,
      ...profileUpdate,
    }));

    recordActivity({
      type: 'document',
      title: 'Profil mis à jour',
      details:
        'Les preferences et informations de reference ont été enregistrées.',
    });
  };

  const addProfileDocument = (
    documentName: string,
    kind: ProfileDocument['kind'] = 'other',
  ) => {
    const trimmedName = documentName.trim();

    if (!trimmedName) {
      return;
    }

    const nextDocument: ProfileDocument = {
      id: createId('profile-document'),
      name: trimmedName,
      kind,
      updatedAt: createDateLabel(),
    };

    setProfile((previous) => ({
      ...previous,
      documents: [nextDocument, ...previous.documents],
    }));

    recordActivity({
      type: 'document',
      title: `Document ajouté : ${trimmedName}`,
      details: 'Le document de reference a ete ajoute au profil local.',
    });
  };

  const removeProfileDocument = (id: string) => {
    const document = profile.documents.find((item) => item.id === id);
    setProfile((previous) => ({
      ...previous,
      documents: previous.documents.filter((item) => item.id !== id),
    }));

    if (document) {
      recordActivity({
        type: 'document',
        title: `Document retiré : ${document.name}`,
        details: 'Le document de reference a ete retire du profil local.',
      });
    }
  };

  const saveOfferAIDraft = (
    offerId: string,
    draft: GenerateOfferDraftResult,
  ) => {
    const nextDraft: AiDraft = {
      id: createId('draft'),
      ...draft,
    };

    const linkedOffer = offers.find((offer) => offer.id === offerId);

    setOffers((previous) =>
      previous.map((offer) =>
        offer.id === offerId
          ? {
              ...offer,
              aiDrafts: [
                nextDraft,
                ...(offer.aiDrafts ?? []).filter(
                  (item) => item.kind !== draft.kind,
                ),
              ],
              updatedAt: createDateLabel(),
            }
          : offer,
      ),
    );

    if (linkedOffer) {
      recordActivity({
        type: 'document',
        title:
          draft.kind === 'cover-letter'
            ? 'Lettre de motivation générée'
            : 'Adaptation CV générée',
        details: `${draft.title} via ${draft.model}.`,
        company: linkedOffer.company,
        offerId,
      });
    }
  };

  const getApplicationByOfferId = useMemo(
    () => (offerId: string) =>
      applications.find((application) => application.offerId === offerId),
    [applications],
  );

  return (
    <StoreContext.Provider
      value={{
        offers,
        applications,
        activities,
        sources,
        profile,
        isHydrated,
        searchQuery,
        setSearchQuery,
        addOffer,
        updateOffer,
        deleteOffer,
        updateOfferStatus,
        reorderOffersWithinStatus,
        acceptOffer,
        createApplication,
        updateApplicationStatus,
        getApplicationByOfferId,
        addSource,
        updateSource,
        deleteSource,
        runSourceScan,
        runAllSourceScans,
        toggleSourceStatus,
        updateProfile,
        addProfileDocument,
        removeProfileDocument,
        saveOfferAIDraft,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }

  return context;
};
