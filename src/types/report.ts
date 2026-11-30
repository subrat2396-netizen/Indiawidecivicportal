export type ProblemCategory =
  | 'roads'
  | 'streetlights'
  | 'garbage'
  | 'drainage'
  | 'water_supply'
  | 'sanitation'
  | 'public_infrastructure'
  | 'other';

export type ReportSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ReportStatus =
  | 'submitted'
  | 'under_review'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'reopened'
  | 'rejected'
  | 'closed';

export interface ReportLocation {
  lat: number;
  lng: number;
  address: string;
  landmark?: string;
  locality: string;
  ward: string;
  city: string;
  district?: string;
  state: string;
  pincode?: string;
}

export interface TimelineEntry {
  id: string;
  status: ReportStatus;
  title: string;
  description: string;
  timestamp: string;
  actorRole: string;
  actorName: string;
  isPublic: boolean;
}

export interface ResolutionProof {
  beforeImages: string[];
  afterImages: string[];
  workerNotes?: string;
  materialsUsed?: string;
  completedAt?: string;
  verifiedByOfficer?: string;
}

export interface WorkerFeedback {
  id: string;
  reportId: string;
  citizenId: string;
  workerId: string;
  quality: number; // 1-5
  timeliness: number; // 1-5
  professionalism: number; // 1-5
  satisfaction: number; // 1-5
  comment?: string;
  submittedAt: string;
  moderationStatus: 'approved' | 'under_review' | 'flagged';
}

export interface CivicReport {
  id: string;
  ticketNumber: string; // e.g. "BLR-2026-89421"
  title: string;
  description: string;
  category: ProblemCategory;
  severity: ReportSeverity;
  status: ReportStatus;
  location: ReportLocation;
  mediaUrls: string[];
  approxPeopleAffected?: number;
  reporterId: string;
  reporterNameMasked: string; // "A**** K****" to protect citizen privacy
  isReporterAnonymous: boolean;
  department: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  assignedWorkerTrade?: string;
  assignedAt?: string;
  upvotesCount: number;
  hasUserUpvoted?: boolean;
  createdAt: string;
  updatedAt: string;
  expectedResolutionDate?: string;
  timeline: TimelineEntry[];
  resolutionProof?: ResolutionProof;
  feedback?: WorkerFeedback;
  reopenReason?: string;
  reopenedCount?: number;
  isEscalated?: boolean;
  adminNotes?: string;
}

export interface DuplicateReportCandidate {
  report: CivicReport;
  similarityScore: number; // 0 - 100%
  distanceInMeters: number;
  matchingCriteria: string[]; // e.g. ["Category: Roads", "Proximity: 45m", "Keyword: Pothole"]
}

export interface ReportFilterOptions {
  city?: string;
  category?: ProblemCategory | 'all';
  status?: ReportStatus | 'all';
  severity?: ReportSeverity | 'all';
  locality?: string;
  ward?: string;
  searchQuery?: string;
  sortBy?: 'newest' | 'upvotes' | 'severity' | 'pending';
  onlyMyReports?: boolean;
  onlyUpvoted?: boolean;
  radiusKm?: number;
  lat?: number;
  lng?: number;
}
