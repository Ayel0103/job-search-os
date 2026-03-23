export type JobStatus = 'New' | 'To Review' | 'Accepted' | 'Rejected' | 'Archived';

export type ApplicationStatus =
  | 'Draft'
  | 'Ready to Send'
  | 'Submitted'
  | 'Follow Up Due'
  | 'Reply Received'
  | 'Interview'
  | 'Rejected'
  | 'Closed';

export type AiDraftKind = 'cover-letter' | 'cv-tailoring';

export interface AiDraft {
  id: string;
  kind: AiDraftKind;
  title: string;
  content: string;
  model: string;
  createdAt: string;
}

export interface JobOffer {
  id: string;
  title: string;
  company: string;
  location: string;
  source: string;
  status: JobStatus;
  updatedAt: string;
  addedAt?: string;
  publishedAt?: string;
  sourceUrl?: string;
  contractType?: string;
  description?: string;
  missions?: string[];
  profile?: string[];
  aiDrafts?: AiDraft[];
}

export interface JobApplication {
  id: string;
  offerId: string;
  dossierId: string;
  status: ApplicationStatus;
  submittedAt?: string;
  nextFollowUp?: string;
  lastActivity: string;
  lastActivityLabel: string;
}

export interface Activity {
  id: string;
  type: 'application' | 'interview' | 'save' | 'update' | 'document';
  title: string;
  timestamp: string;
  details?: string;
  company?: string;
  offerId?: string;
  applicationId?: string;
}

export interface ProfileDocument {
  id: string;
  name: string;
  kind: 'cv' | 'portfolio' | 'other';
  updatedAt: string;
}

export interface ProfileData {
  fullName: string;
  location: string;
  email: string;
  phone: string;
  summary: string;
  skills: string[];
  preferredContract: string;
  salaryExpectation: string;
  mobility: string;
  positiveKeywords: string[];
  negativeKeywords: string[];
  documents: ProfileDocument[];
}

export interface Source {
  id: string;
  name: string;
  type: string;
  url: string;
  status: 'Actif' | 'Inactif';
  lastScan: string;
  result: string;
  icon: 'briefcase' | 'layers' | 'forest' | 'terminal' | 'globe';
  autoScan?: string;
}

export interface GenerateOfferDraftRequest {
  kind: AiDraftKind;
  offer: JobOffer;
  profile: ProfileData;
}

export interface GenerateOfferDraftResult {
  kind: AiDraftKind;
  title: string;
  content: string;
  model: string;
  createdAt: string;
}

export interface ImportedCvFile {
  name: string;
  text: string;
}

export interface ExtractProfileFromCvRequest {
  cvText: string;
}

export type ExtractProfileFromCvResult = Omit<ProfileData, 'documents'>;
