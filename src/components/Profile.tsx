import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  Loader2,
  Paperclip,
  PencilLine,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../store';
import type {
  ExtractProfileFromCvResult,
  ProfileData,
  ProfileDocument,
} from '../types';
import { listToEditorText, editorTextToList } from '../utils/text';

type ProfileFormState = Omit<
  ProfileData,
  'skills' | 'positiveKeywords' | 'negativeKeywords' | 'documents'
> & {
  skillsText: string;
  positiveKeywordsText: string;
  negativeKeywordsText: string;
};

const DOCUMENT_KIND_LABELS: Record<ProfileDocument['kind'], string> = {
  cv: 'CV',
  portfolio: 'Portfolio',
  other: 'Document',
};


function createFormState(profile: ProfileData): ProfileFormState {
  return {
    fullName: profile.fullName,
    location: profile.location,
    email: profile.email,
    phone: profile.phone,
    summary: profile.summary,
    preferredContract: profile.preferredContract,
    salaryExpectation: profile.salaryExpectation,
    mobility: profile.mobility,
    skillsText: listToEditorText(profile.skills, ', '),
    positiveKeywordsText: listToEditorText(profile.positiveKeywords, ', '),
    negativeKeywordsText: listToEditorText(profile.negativeKeywords, ', '),
  };
}

function mergeProfileText(existingValue: string, nextValue: string) {
  const trimmed = nextValue.trim();
  return trimmed.length > 0 ? trimmed : existingValue;
}

function mergeProfileList(existingValues: string[], nextValues: string[]) {
  return nextValues.length > 0 ? nextValues : existingValues;
}

function buildProfileUpdateFromCv(
  profile: ProfileData,
  parsedProfile: ExtractProfileFromCvResult,
): Partial<ProfileData> {
  return {
    fullName: mergeProfileText(profile.fullName, parsedProfile.fullName),
    location: mergeProfileText(profile.location, parsedProfile.location),
    email: mergeProfileText(profile.email, parsedProfile.email),
    phone: mergeProfileText(profile.phone, parsedProfile.phone),
    summary: mergeProfileText(profile.summary, parsedProfile.summary),
    preferredContract: mergeProfileText(
      profile.preferredContract,
      parsedProfile.preferredContract,
    ),
    salaryExpectation: mergeProfileText(
      profile.salaryExpectation,
      parsedProfile.salaryExpectation,
    ),
    mobility: mergeProfileText(profile.mobility, parsedProfile.mobility),
    skills: mergeProfileList(profile.skills, parsedProfile.skills),
    positiveKeywords: mergeProfileList(
      profile.positiveKeywords,
      parsedProfile.positiveKeywords,
    ),
    negativeKeywords: mergeProfileList(
      profile.negativeKeywords,
      parsedProfile.negativeKeywords,
    ),
  };
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Une erreur inconnue est survenue.';
}

export const Profile: React.FC = () => {
  const { addProfileDocument, profile, removeProfileDocument, updateProfile } =
    useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<ProfileFormState>(() =>
    createFormState(profile),
  );
  const [newDocumentName, setNewDocumentName] = useState('');
  const [newDocumentKind, setNewDocumentKind] =
    useState<ProfileDocument['kind']>('other');
  const [isCvImportOpen, setIsCvImportOpen] = useState(false);
  const [cvImportFileName, setCvImportFileName] = useState('');
  const [cvImportText, setCvImportText] = useState('');
  const [cvImportError, setCvImportError] = useState<string | null>(null);
  const [isPickingCv, setIsPickingCv] = useState(false);
  const [isAnalyzingCv, setIsAnalyzingCv] = useState(false);

  React.useEffect(() => {
    if (!isCvImportOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCvImportOpen]);

  const handleChange = (field: keyof ProfileFormState, value: string) => {
    setFormState((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleStartEditing = () => {
    setFormState(createFormState(profile));
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setFormState(createFormState(profile));
    setIsEditing(false);
  };

  const handleSave = () => {
    updateProfile({
      fullName: formState.fullName.trim(),
      location: formState.location.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      summary: formState.summary.trim(),
      preferredContract: formState.preferredContract.trim(),
      salaryExpectation: formState.salaryExpectation.trim(),
      mobility: formState.mobility.trim(),
      skills: editorTextToList(formState.skillsText, ', '),
      positiveKeywords: editorTextToList(formState.positiveKeywordsText, ', '),
      negativeKeywords: editorTextToList(formState.negativeKeywordsText, ', '),
    });
    setIsEditing(false);
  };

  const handleAddDocument = () => {
    const trimmedName = newDocumentName.trim();

    if (!trimmedName) {
      return;
    }

    addProfileDocument(trimmedName, newDocumentKind);
    setNewDocumentName('');
    setNewDocumentKind('other');
  };

  const resetCvImportState = () => {
    setCvImportFileName('');
    setCvImportText('');
    setCvImportError(null);
    setIsPickingCv(false);
    setIsAnalyzingCv(false);
  };

  const openCvImport = () => {
    resetCvImportState();
    setIsCvImportOpen(true);
  };

  const closeCvImport = () => {
    if (isPickingCv || isAnalyzingCv) {
      return;
    }

    setIsCvImportOpen(false);
    resetCvImportState();
  };

  const handlePickCvFile = async () => {
    setCvImportError(null);

    if (typeof window.desktop?.pickCvFile !== 'function') {
      setCvImportError(
        "Cette action n'est disponible que dans l'application desktop.",
      );
      return;
    }

    setIsPickingCv(true);

    try {
      const pickedFile = await window.desktop.pickCvFile();

      if (!pickedFile) {
        return;
      }

      setCvImportFileName(pickedFile.name);
      setCvImportText(pickedFile.text);
    } catch (error) {
      setCvImportError(getErrorMessage(error));
    } finally {
      setIsPickingCv(false);
    }
  };

  const handleAnalyzeCv = async () => {
    const trimmedCvText = cvImportText.trim();

    if (!trimmedCvText) {
      setCvImportError(
        'Ajoutez un CV ou collez son contenu avant de lancer l analyse IA.',
      );
      return;
    }

    if (typeof window.desktop?.extractProfileFromCv !== 'function') {
      setCvImportError(
        "L'analyse IA n'est disponible que dans l'application desktop.",
      );
      return;
    }

    setCvImportError(null);
    setIsAnalyzingCv(true);

    try {
      const parsedProfile = await window.desktop.extractProfileFromCv({
        cvText: trimmedCvText,
      });
      const profileUpdate = buildProfileUpdateFromCv(profile, parsedProfile);
      const nextProfile = {
        ...profile,
        ...profileUpdate,
      };

      updateProfile(profileUpdate);
      setFormState(createFormState(nextProfile));
      setIsEditing(false);

      if (
        cvImportFileName &&
        !profile.documents.some(
          (document) =>
            document.name.toLowerCase() === cvImportFileName.toLowerCase(),
        )
      ) {
        addProfileDocument(cvImportFileName, 'cv');
      }

      setIsCvImportOpen(false);
      resetCvImportState();
    } catch (error) {
      setCvImportError(getErrorMessage(error));
    } finally {
      setIsAnalyzingCv(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto pb-12"
      >
        <section className="relative mb-16 border-l-[6px] border-primary pl-8">
          <div className="absolute -left-[6px] top-0 bottom-0 w-1.5 rounded-r-full bg-primary" />
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="mb-3 font-headline text-[2.5rem] font-bold leading-tight tracking-tight text-primary">
                Profil et preferences
              </h2>
              <p className="max-w-2xl text-[1rem] leading-relaxed text-secondary">
                Dossier de reference personnel. Cette page sert de base pour les
                documents, le scope de recherche et les preferences de travail.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={openCvImport}
                className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary/30 hover:bg-primary/10"
              >
                <Sparkles className="h-4 w-4" />
                Remplir depuis un CV
              </button>

              {isEditing ? (
                <>
                  <button
                    onClick={handleCancelEditing}
                    className="flex items-center gap-2 rounded-full border border-outline-variant/30 px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-surface-container-low"
                  >
                    <X className="h-4 w-4" />
                    Annuler
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    Enregistrer
                  </button>
                </>
              ) : (
                <button
                  onClick={handleStartEditing}
                  className="flex items-center gap-2 rounded-full border border-outline-variant/30 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary/30 hover:bg-surface-container-low"
                >
                  <PencilLine className="h-4 w-4" />
                  Modifier le profil
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-12 space-y-10 lg:col-span-8">
            <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm transition-colors hover:border-primary/30 md:p-10">
              <div className="mb-8 border-b border-outline-variant/10 pb-4">
                <h3 className="font-headline text-2xl font-bold text-on-surface">
                  Informations personnelles
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
                {[
                  ['fullName', 'Nom complet'],
                  ['location', 'Localisation'],
                  ['email', 'Email'],
                  ['phone', 'Telephone'],
                ].map(([field, label]) => (
                  <div key={field}>
                    <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                      {label}
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={
                          formState[field as keyof ProfileFormState] as string
                        }
                        onChange={(event) =>
                          handleChange(
                            field as keyof ProfileFormState,
                            event.target.value,
                          )
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm font-medium text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    ) : (
                      <p className="text-base font-semibold text-on-surface">
                        {profile[field as keyof ProfileData] as string}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm transition-colors hover:border-primary/30 md:p-10">
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/60" />
              <h3 className="mb-6 font-headline text-2xl font-bold text-on-surface">
                Resume professionnel
              </h3>
              {isEditing ? (
                <textarea
                  rows={6}
                  value={formState.summary}
                  onChange={(event) =>
                    handleChange('summary', event.target.value)
                  }
                  className="w-full rounded-2xl border border-outline-variant/30 bg-surface-container-low px-4 py-4 text-[0.9375rem] leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              ) : (
                <p className="text-[0.9375rem] font-medium leading-relaxed text-on-surface-variant">
                  {profile.summary}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
              <h3 className="mb-6 font-headline text-2xl font-bold text-on-surface">
                Competences principales
              </h3>
              {isEditing ? (
                <textarea
                  rows={4}
                  value={formState.skillsText}
                  onChange={(event) =>
                    handleChange('skillsText', event.target.value)
                  }
                  className="w-full rounded-2xl border border-outline-variant/30 bg-surface-container-low px-4 py-4 text-sm leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="Separez les competences par des virgules ou des retours a la ligne"
                />
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="cursor-default rounded-lg bg-secondary-container px-4 py-2 text-[0.8125rem] font-semibold text-on-secondary-container shadow-sm transition-shadow hover:shadow-md"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
              <h3 className="mb-6 font-headline text-2xl font-bold text-on-surface">
                Mots-cles de tri
              </h3>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl bg-primary/5 p-6">
                  <p className="mb-4 text-[0.6875rem] font-bold uppercase tracking-widest text-primary">
                    Positifs
                  </p>
                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={formState.positiveKeywordsText}
                      onChange={(event) =>
                        handleChange('positiveKeywordsText', event.target.value)
                      }
                      className="w-full rounded-xl border border-outline-variant/20 bg-surface-container-lowest px-4 py-3 text-sm text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Design systems, Desktop, React..."
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profile.positiveKeywords.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-primary/20 bg-surface-container-lowest px-3 py-1 text-[0.75rem] font-medium text-primary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-red-50 p-6">
                  <p className="mb-4 text-[0.6875rem] font-bold uppercase tracking-widest text-red-700">
                    Negatifs
                  </p>
                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={formState.negativeKeywordsText}
                      onChange={(event) =>
                        handleChange('negativeKeywordsText', event.target.value)
                      }
                      className="w-full rounded-xl border border-red-100 bg-surface-container-lowest px-4 py-3 text-sm text-on-surface outline-none transition-all focus:border-red-300 focus:ring-2 focus:ring-red-100"
                      placeholder="Stage, Alternance, Web3..."
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profile.negativeKeywords.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-red-200 bg-surface-container-lowest px-3 py-1 text-[0.75rem] font-medium text-red-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 space-y-8 lg:col-span-4">
            <div className="rounded-2xl border border-outline-variant/10 bg-surface-container p-8">
              <h3 className="mb-6 font-headline text-xl font-bold text-on-surface">
                Documents de base
              </h3>
              <div className="space-y-3">
                {profile.documents.map((document) => (
                  <div
                    key={document.id}
                    className="group flex items-center justify-between rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-3.5 transition-all hover:border-primary/40 hover:bg-surface-container-low hover:shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-primary/70 transition-colors group-hover:text-primary">
                        {document.kind === 'cv' ? (
                          <FileText className="h-4 w-4" />
                        ) : (
                          <Paperclip className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <span className="block break-words text-[0.875rem] font-semibold text-on-surface">
                          {document.name}
                        </span>
                        <span className="block text-[0.6875rem] text-outline">
                          {DOCUMENT_KIND_LABELS[document.kind]} - maj{' '}
                          {document.updatedAt}
                        </span>
                      </div>
                    </div>
                    {isEditing ? (
                      <button
                        onClick={() => removeProfileDocument(document.id)}
                        aria-label="Supprimer le document"
                        className="rounded-full p-2 text-outline transition-colors hover:bg-error/10 hover:text-error"
                        title="Retirer le document"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              {isEditing ? (
                <div className="mt-6 space-y-3 rounded-2xl border border-dashed border-outline-variant/30 p-4">
                  <input
                    type="text"
                    value={newDocumentName}
                    onChange={(event) => setNewDocumentName(event.target.value)}
                    className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    placeholder="Nom du document"
                  />
                  <div className="flex gap-3">
                    <select
                      value={newDocumentKind}
                      onChange={(event) =>
                        setNewDocumentKind(
                          event.target.value as ProfileDocument['kind'],
                        )
                      }
                      className="flex-1 rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="cv">CV</option>
                      <option value="portfolio">Portfolio</option>
                      <option value="other">Autre</option>
                    </select>
                    <button
                      onClick={handleAddDocument}
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90"
                    >
                      <Plus className="h-4 w-4" />
                      Ajouter
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
              <h3 className="mb-6 font-headline text-xl font-bold text-on-surface">
                Preferences
              </h3>
              <div className="space-y-5">
                {[
                  ['preferredContract', 'Type de contrat'],
                  ['salaryExpectation', 'Salaire minimum'],
                  ['mobility', 'Mobilite'],
                ].map(([field, label]) => (
                  <div
                    key={field}
                    className="border-b border-outline-variant/10 pb-4 last:border-0 last:pb-0"
                  >
                    <span className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                      {label}
                    </span>
                    {isEditing ? (
                      <input
                        type="text"
                        value={
                          formState[field as keyof ProfileFormState] as string
                        }
                        onChange={(event) =>
                          handleChange(
                            field as keyof ProfileFormState,
                            event.target.value,
                          )
                        }
                        className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm font-medium text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    ) : (
                      <span className="text-[0.875rem] font-bold text-primary">
                        {profile[field as keyof ProfileData] as string}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {isCvImportOpen ? (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-[rgba(20,24,20,0.45)] px-4 py-4 md:px-6 md:py-8">
          <div className="flex min-h-full items-start justify-center md:items-center">
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="my-4 flex w-full max-w-4xl max-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-[2rem] border border-outline-variant/20 bg-surface-container-lowest shadow-2xl md:my-0"
            >
              <div className="sticky top-0 z-10 flex flex-col gap-4 border-b border-outline-variant/10 bg-surface-container-lowest px-6 py-6 sm:flex-row sm:items-start sm:justify-between md:px-8">
                <div>
                  <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary/5 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-widest text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    Assistant CV
                  </p>
                  <h3 className="font-headline text-3xl font-bold text-on-surface">
                    Remplir le profil depuis un CV
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
                    Ajoute un fichier CV ou colle son contenu. L IA extrait les
                    informations utiles et remplit automatiquement le profil
                    sans inventer de details.
                  </p>
                </div>

                <button
                  onClick={closeCvImport}
                  aria-label="Fermer"
                  className="self-start rounded-full border border-outline-variant/20 p-2 text-outline transition-colors hover:bg-surface-container-low hover:text-on-surface"
                  disabled={isPickingCv || isAnalyzingCv}
                  title="Fermer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[calc(100vh-10rem)] overflow-y-auto px-6 py-6 custom-scrollbar md:px-8">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-outline-variant/20 bg-surface-container p-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={handlePickCvFile}
                          disabled={isPickingCv || isAnalyzingCv}
                          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
                        >
                          {isPickingCv ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                          {isPickingCv
                            ? 'Lecture du fichier...'
                            : 'Choisir un fichier CV'}
                        </button>
                        <span className="text-sm text-secondary">
                          PDF, DOCX, TXT ou MD
                        </span>
                      </div>

                      <div className="mt-4 rounded-2xl border border-dashed border-outline-variant/20 bg-surface-container-lowest px-4 py-3">
                        <p className="text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                          Fichier charge
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-on-surface">
                          {cvImportFileName ||
                            'Aucun fichier selectionne pour le moment'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-outline">
                        Contenu du CV
                      </label>
                      <textarea
                        rows={12}
                        value={cvImportText}
                        onChange={(event) =>
                          setCvImportText(event.target.value)
                        }
                        className="custom-scrollbar max-h-[42vh] min-h-[18rem] w-full resize-y rounded-[1.5rem] border border-outline-variant/20 bg-surface-container-low px-5 py-4 text-sm leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="Colle ici le texte du CV si tu ne veux pas passer par un fichier."
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-primary/10 bg-primary/5 p-5">
                      <h4 className="font-headline text-xl font-bold text-primary">
                        Ce qui sera rempli
                      </h4>
                      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-secondary">
                        <li>Nom, localisation, email, telephone</li>
                        <li>Resume professionnel</li>
                        <li>Competences principales</li>
                        <li>Mots-cles positifs</li>
                        <li>Preferences explicites du CV</li>
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-outline-variant/20 bg-surface-container p-5">
                      <h4 className="font-headline text-xl font-bold text-on-surface">
                        Regles IA
                      </h4>
                      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-secondary">
                        <li>
                          Le contenu est base uniquement sur le CV fourni.
                        </li>
                        <li>Les champs absents ne sont pas inventes.</li>
                        <li>
                          Les donnees existantes sont conservees si le CV ne les
                          contient pas.
                        </li>
                      </ul>
                    </div>

                    {cvImportError ? (
                      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                        {cvImportError}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t border-outline-variant/10 bg-surface-container-lowest px-6 py-5 md:px-8">
                <button
                  onClick={closeCvImport}
                  disabled={isPickingCv || isAnalyzingCv}
                  className="rounded-full border border-outline-variant/20 px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-70"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAnalyzeCv}
                  disabled={isPickingCv || isAnalyzingCv}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
                >
                  {isAnalyzingCv ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {isAnalyzingCv
                    ? 'Analyse en cours...'
                    : 'Remplir automatiquement le profil'}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      ) : null}
    </>
  );
};
