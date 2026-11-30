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

export interface ReportMediaItem {
  id?: string;
  url: string;
  mediaType: string;
  filename?: string;
  sizeBytes?: number;
  isLiveCapture?: boolean;
  capturedAt?: string;
  capturedLat?: number;
  capturedLng?: number;
  capturedAccuracy?: number;
  sha256Hash?: string;
  aiFraudScore?: number;
  verificationStatus?: 'verified' | 'unverified' | 'needs_review' | 'suspicious';
  aiAssessment?: AiFraudAssessment;
}

export interface AiFraudAssessment {
  fraudRiskScore: number;
  isSuspicious: boolean;
  confidence: number;
  resolutionScore: number;
  verdict: 'VERIFIED' | 'NEEDS_MANUAL_REVIEW';
  riskFactors: string[];
  positiveIndicators: string[];
  summary: string;
  metadataAnalysis: {
    hasValidTimestamp: boolean;
    isRecentCapture: boolean;
    timeDeltaMinutes?: number;
    gpsDistanceMeters?: number;
    gpsMatch: boolean;
    sha256Hash: string;
  };
  challengeVerification?: {
    codeProvided?: string;
    codeMatched: boolean;
    notes?: string;
  };
}

export interface LiveEvidenceChallenge {
  id: string;
  problemId: string;
  workerId: string;
  challengeCode: string;
  challengePrompt: string;
  stage: 'before' | 'after';
  expiresAt: string;
  isCompleted: boolean;
}

export interface ResolutionProof {
  id?: string;
  beforeImages: string[];
  afterImages: string[];
  beforeProofType?: 'live_camera' | 'gallery';
  afterProofType?: 'live_camera' | 'gallery';
  beforeCapturedAt?: string;
  afterCapturedAt?: string;
  beforeLat?: number;
  beforeLng?: number;
  afterLat?: number;
  afterLng?: number;
  beforeSha256?: string;
  afterSha256?: string;
  verificationStatus?: 'pending' | 'verified' | 'needs_review' | 'rejected';
  verificationNotes?: string;
  aiResolutionScore?: number;
  aiFraudScore?: number;
  aiFraudAssessment?: AiFraudAssessment;
  challengePrompt?: string;
  challengePassed?: boolean;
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

export interface ComplaintEscalationItem {
  id: string;
  fromDesignation?: string;
  toDesignation?: string;
  escalationLevel: number;
  reason: string;
  escalatedAt: string;
}

export interface ExtensionRequestItem {
  id: string;
  problemId?: string;
  ticketNumber?: string;
  requestedHours: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewNotes?: string;
  workerName?: string;
  reviewedByName?: string;
  createdAt: string;
  reviewedAt?: string;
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
  mediaItems?: ReportMediaItem[];
  approxPeopleAffected?: number;
  reporterId: string;
  reporterNameMasked: string; // "A**** K****" to protect citizen privacy
  isReporterAnonymous: boolean;
  department: string;
  departmentId?: string;
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  assignedWorkerTrade?: string;
  assignedWorker?: {
    id: string;
    name: string;
    phone?: string;
    roleLabel?: string;
    designation?: string;
    supervisorName?: string;
  };
  escalatedToUser?: {
    id: string;
    name: string;
    roleLabel: string;
    designation?: string;
  };
  slaResolutionDeadline?: string;
  slaNextEscalationDeadline?: string;
  currentEscalationLevel?: number;
  isSlaPaused?: boolean;
  slaPauseReason?: string;
  totalPausedMinutes?: number;
  escalations?: ComplaintEscalationItem[];
  extensionRequests?: ExtensionRequestItem[];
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
