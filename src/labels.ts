import type { ApplicationStatus, JobStatus } from './types';

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  New: 'Nouvelle',
  'To Review': 'À valider',
  Accepted: 'Acceptée',
  Rejected: 'Rejetée',
  Archived: 'Archivée',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  Draft: 'Brouillon',
  'Ready to Send': 'Prêt à envoyer',
  Submitted: 'Envoyée',
  'Follow Up Due': 'Relance due',
  'Reply Received': 'Réponse reçue',
  Interview: 'Entretien',
  Rejected: 'Refusée',
  Closed: 'Clôturée',
};
