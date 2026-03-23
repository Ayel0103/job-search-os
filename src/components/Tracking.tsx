import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CalendarClock, CheckCircle2, Clock3, FolderOpen, MessageSquareMore } from 'lucide-react';
import { useStore, APPLICATION_STATUSES } from '../store';
import type { ApplicationStatus, JobApplication, JobOffer } from '../types';
import { APPLICATION_STATUS_LABELS } from '../labels';

type ApplicationRow = {
  application: JobApplication;
  offer: JobOffer;
};

export const Tracking: React.FC = () => {
  const { activities, applications, offers, searchQuery, updateApplicationStatus } = useStore();

  const orphanedApplications = applications.filter((application) => !offers.some((offer) => offer.id === application.offerId));

  const rows: ApplicationRow[] = applications
    .map((application) => {
      const offer = offers.find((item) => item.id === application.offerId);
      return offer ? { application, offer } : null;
    })
    .filter((item): item is ApplicationRow => Boolean(item));

  const normalizedSearch = searchQuery.toLowerCase();
  const filteredRows = rows.filter(({ application, offer }) => {
    if (!normalizedSearch) {
      return true;
    }

    return (
      offer.title.toLowerCase().includes(normalizedSearch) ||
      offer.company.toLowerCase().includes(normalizedSearch) ||
      offer.location.toLowerCase().includes(normalizedSearch) ||
      application.dossierId.toLowerCase().includes(normalizedSearch) ||
      APPLICATION_STATUS_LABELS[application.status].toLowerCase().includes(normalizedSearch)
    );
  });

  const activeApplications = filteredRows.filter(
    ({ application }) => application.status !== 'Rejected' && application.status !== 'Closed',
  );
  const interviews = filteredRows.filter(({ application }) => application.status === 'Interview').length;
  const followUps = filteredRows.filter(({ application }) => application.status === 'Follow Up Due').length;
  const drafts = filteredRows.filter(({ application }) => application.status === 'Draft').length;
  const timeline = activities.filter((activity) => activity.applicationId || activity.offerId).slice(0, 4);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10 pb-12">
      <section className="relative border-l-[6px] border-primary pl-8">
        <div className="absolute -left-[6px] top-0 bottom-0 w-1.5 rounded-r-full bg-primary" />
        <h2 className="mb-3 font-headline text-[2.5rem] font-bold leading-tight tracking-tight text-primary">Suivi</h2>
        <p className="max-w-2xl text-[1rem] leading-relaxed text-secondary">
          Vue operationnelle des candidatures creees a partir des offres acceptees.
        </p>
      </section>

      {orphanedApplications.length > 0 ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">Des candidatures ne pointent plus vers une offre valide.</p>
              <p className="mt-1 text-sm">
                {orphanedApplications.length} dossier(s) sont masques du tableau principal tant que la liaison n'est pas reparee.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {[
          { label: 'Actives', value: activeApplications.length, icon: FolderOpen },
          { label: 'Entretiens', value: interviews, icon: CalendarClock },
          { label: 'Relances dues', value: followUps, icon: MessageSquareMore },
          { label: 'Brouillons', value: drafts, icon: Clock3 },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">{item.label}</span>
              <div className="rounded-lg bg-primary/5 p-2 text-primary">
                <item.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="font-headline text-4xl font-black text-primary">{String(item.value).padStart(2, '0')}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr,1fr]">
        <section className="overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm">
          <div className="flex items-center justify-between border-b border-outline-variant/10 bg-surface-container-low/50 px-8 py-5">
            <h3 className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Candidatures en cours</h3>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[0.6875rem] font-black text-primary">
              {activeApplications.length} actives
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[760px] w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant/10 bg-surface-container-low/30">
                  <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Poste</th>
                  <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Entreprise</th>
                  <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Statut</th>
                  <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Date d'envoi</th>
                  <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Prochaine relance</th>
                  <th className="px-6 py-4 text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Derniere activite</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {activeApplications.length > 0 ? (
                  activeApplications.map(({ application, offer }) => (
                    <tr key={application.id} className="transition-colors hover:bg-surface-container-low">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-headline text-base font-bold text-on-surface">{offer.title}</p>
                          <p className="mt-1 text-xs text-outline">{application.dossierId}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-secondary">{offer.company}</td>
                      <td className="px-6 py-4">
                        <select
                          value={application.status}
                          onChange={(event) => updateApplicationStatus(application.id, event.target.value as ApplicationStatus)}
                          className="rounded-full border border-outline-variant/20 bg-primary/5 px-3 py-1 text-[0.6875rem] font-bold text-primary outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          {APPLICATION_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {APPLICATION_STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-sm text-secondary">{application.submittedAt ?? 'Non envoyee'}</td>
                      <td className="px-6 py-4 text-sm text-secondary">{application.nextFollowUp ?? 'Aucune'}</td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-on-surface">{application.lastActivityLabel}</p>
                        <p className="mt-1 text-xs text-outline">{application.lastActivity}</p>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-secondary">
                      Aucune candidature active ne correspond aux filtres actuels.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-8">
          <section className="rounded-2xl border border-outline-variant/10 bg-surface-container p-8">
            <h3 className="mb-6 font-headline text-xl font-bold text-on-surface">A faire cette semaine</h3>
            <div className="space-y-4">
              {activeApplications.length > 0 ? (
                activeApplications.slice(0, 3).map(({ application, offer }) => (
                  <div key={application.id} className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4">
                    <p className="text-sm font-bold text-on-surface">{offer.company}</p>
                    <p className="mt-1 text-sm text-secondary">{application.lastActivityLabel}</p>
                    {application.nextFollowUp ? (
                      <p className="mt-3 text-xs font-semibold text-primary">Relance : {application.nextFollowUp}</p>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-secondary">Aucune candidature active pour le moment.</p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <h3 className="font-headline text-xl font-bold text-on-surface">Historique recent</h3>
            </div>
            <div className="space-y-4">
              {timeline.map((item) => (
                <div key={item.id} className="rounded-xl border border-outline-variant/10 p-4 transition-colors hover:bg-surface-container-low">
                  <p className="text-sm font-bold text-on-surface">{item.title}</p>
                  {item.details ? <p className="mt-1 text-sm text-secondary">{item.details}</p> : null}
                  <p className="mt-2 text-xs text-outline">{item.timestamp}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
