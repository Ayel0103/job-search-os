import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock3, FolderOpen, Inbox, ListTodo, RefreshCcw } from 'lucide-react';
import { useStore } from '../store';
import type { JobStatus } from '../types';
import { APPLICATION_STATUS_LABELS, JOB_STATUS_LABELS } from '../labels';

export const Dashboard: React.FC<{
  onOpenOffer: (offerId: string) => void;
  onOpenOffers: (tab?: 'All' | JobStatus) => void;
  onOpenTracking: () => void;
}> = ({ onOpenOffer, onOpenOffers, onOpenTracking }) => {
  const { activities, applications, getApplicationByOfferId, offers } = useStore();

  const newOffersCount = offers.filter((offer) => offer.status === 'New').length;
  const toReviewCount = offers.filter((offer) => offer.status === 'To Review').length;
  const acceptedCount = offers.filter((offer) => offer.status === 'Accepted').length;
  const activeApplicationsCount = applications.filter(
    (application) => application.status !== 'Rejected' && application.status !== 'Closed',
  ).length;

  const priorities = offers.filter((offer) => offer.status === 'New' || offer.status === 'To Review').slice(0, 3);
  const followUps = applications
    .filter((application) => application.nextFollowUp)
    .slice(0, 3)
    .map((application) => ({
      application,
      offer: offers.find((offer) => offer.id === application.offerId),
    }))
    .filter((item): item is { application: (typeof item)['application']; offer: NonNullable<typeof item.offer> } =>
      Boolean(item.offer),
    );
  const recentActivities = activities.slice(0, 4);

  const kpis = [
    { label: 'Nouvelles offres', value: newOffersCount, icon: Inbox, onClick: () => onOpenOffers('New') },
    { label: 'À valider', value: toReviewCount, icon: ListTodo, onClick: () => onOpenOffers('To Review') },
    { label: 'Offres acceptées', value: acceptedCount, icon: CheckCircle2, onClick: () => onOpenOffers('Accepted') },
    { label: 'Candidatures actives', value: activeApplicationsCount, icon: FolderOpen, onClick: onOpenTracking },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-10 pb-12">
      <section className="relative border-l-[6px] border-primary pl-8">
        <div className="absolute -left-[6px] top-0 bottom-0 w-1.5 rounded-r-full bg-primary" />
        <h2 className="mb-3 font-headline text-[2.5rem] font-bold leading-tight tracking-tight text-primary">Tableau de bord</h2>
        <p className="max-w-2xl text-[1rem] leading-relaxed text-secondary">
          Vue de pilotage locale pour suivre vos offres, vos candidatures et les prochaines actions à prendre.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, index) => (
          <motion.button
            key={kpi.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            onClick={kpi.onClick}
            className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-6 text-left shadow-sm transition-colors hover:border-primary/30 hover:bg-surface-container-low"
          >
            <div className="mb-6 flex items-start justify-between">
              <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">{kpi.label}</span>
              <div className="rounded-lg bg-primary/5 p-2">
                <kpi.icon className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="font-headline text-5xl font-black text-primary">{String(kpi.value).padStart(2, '0')}</p>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-headline text-2xl font-bold text-on-surface">Priorites du moment</h3>
            <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Offres a traiter</span>
          </div>

          <div className="space-y-4">
            {priorities.length > 0 ? (
              priorities.map((offer) => {
                const linkedApplication = getApplicationByOfferId(offer.id);

                return (
                  <button
                    key={offer.id}
                    onClick={() => onOpenOffer(offer.id)}
                    className="flex items-center justify-between gap-4 rounded-xl border border-outline-variant/20 p-5 transition-all hover:border-primary/30 hover:bg-surface-container-low"
                  >
                    <div>
                      <p className="font-headline text-lg font-bold text-on-surface">{offer.title}</p>
                      <p className="mt-1 text-sm text-secondary">
                        {offer.company} - {offer.location}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[0.6875rem] font-bold uppercase tracking-widest text-primary">
                        {JOB_STATUS_LABELS[offer.status]}
                      </p>
                      <p className="mt-1 text-xs text-outline">
                        {linkedApplication ? `Dossier ${linkedApplication.dossierId}` : 'Sans candidature'}
                      </p>
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="text-sm text-secondary">Aucune offre en attente immediate.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-outline-variant/10 bg-surface-container p-8">
          <div className="mb-6 flex items-center gap-3">
            <RefreshCcw className="h-5 w-5 text-primary" />
            <h3 className="font-headline text-xl font-bold text-on-surface">Relances a faire</h3>
          </div>
          <div className="space-y-4">
            {followUps.length > 0 ? (
              followUps.map(({ application, offer }) => (
                <button
                  key={application.id}
                  onClick={onOpenTracking}
                  className="w-full rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4 text-left transition-colors hover:border-primary/30 hover:bg-surface-container-low"
                >
                  <p className="font-headline text-base font-bold text-on-surface">{offer.company}</p>
                  <p className="mt-1 text-sm text-secondary">{offer.title}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">{application.nextFollowUp}</span>
                    <span className="text-outline">{APPLICATION_STATUS_LABELS[application.status]}</span>
                  </div>
                </button>
              ))
            ) : (
              <p className="text-sm text-secondary">Aucune relance planifiee pour le moment.</p>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock3 className="h-5 w-5 text-primary" />
            <h3 className="font-headline text-2xl font-bold text-on-surface">Activites recentes</h3>
          </div>
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-secondary">Historique local</span>
        </div>

        <div className="space-y-4">
          {recentActivities.map((activity) => (
            <button
              key={activity.id}
              onClick={() => {
                if (activity.offerId) {
                  onOpenOffer(activity.offerId);
                  return;
                }

                if (activity.applicationId) {
                  onOpenTracking();
                }
              }}
              disabled={!activity.offerId && !activity.applicationId}
              className="flex items-start justify-between gap-4 rounded-xl border border-outline-variant/10 p-4 text-left transition-colors hover:bg-surface-container-low disabled:cursor-default disabled:hover:bg-transparent"
            >
              <div>
                <p className="text-sm font-bold text-on-surface">{activity.title}</p>
                {activity.details ? <p className="mt-1 text-sm text-secondary">{activity.details}</p> : null}
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap text-xs text-outline">
                <span>{activity.timestamp}</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </motion.div>
  );
};
