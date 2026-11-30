export type IdeaCategory =
  | 'transport_mobility'
  | 'clean_energy'
  | 'waste_reduction'
  | 'accessibility'
  | 'parks_public_spaces'
  | 'public_safety'
  | 'resource_reuse'
  | 'other';

export type IdeaStatus =
  | 'submitted'
  | 'under_review'
  | 'feasibility_check'
  | 'approved'
  | 'in_progress'
  | 'implemented'
  | 'rejected';

export type IdeaType = 'improvement' | 'resource_reuse' | 'facility_upgrade';

export interface GovernmentResourceDetail {
  id?: string;
  ideaId?: string;
  resourceName: string;
  resourceType: string;
  currentCondition: string;
  appearsUnused: boolean;
  currentApparentUse?: string;
  proposedAlternativeUse: string;
  expectedCommunityBenefit: string;
  verificationStatus: 'pending_verification' | 'ownership_verified' | 'under_feasibility_check' | 'verified_for_reuse' | 'rejected';
  verifiedOwnership?: string;
  verifiedCondition?: string;
  legalRestrictions?: string;
  feasibilityAssessment?: string;
  verifiedByUserId?: string;
  verifiedAt?: string;
  verificationNotes?: string;
}

export interface IdeaComment {
  id: string;
  ideaId: string;
  userId: string;
  authorName: string;
  authorRole: string;
  authorRoleLabel?: string;
  comment: string;
  commentType: 'discussion' | 'feasibility_insight' | 'official_response' | 'suggestion' | 'concern';
  parentId?: string | null;
  isOfficialResponse: boolean;
  isEdited?: boolean;
  isReported?: boolean;
  createdAt: string;
  replies?: IdeaComment[];
}

export interface IdeaStatusHistory {
  id: string;
  ideaId: string;
  status: IdeaStatus;
  title: string;
  description: string;
  actorRole: string;
  actorName: string;
  actorUserId?: string;
  reviewNotes?: string;
  timestamp: string;
}

export interface CommunityIdea {
  id: string;
  ideaNumber: string;
  title: string;
  description: string;
  category: IdeaCategory;
  ideaType: IdeaType;
  status: IdeaStatus;
  city: string;
  cityId?: string;
  district?: string;
  locality: string;
  address?: string;
  lat?: number;
  lng?: number;
  problemAddressed?: string;
  proposedSolution?: string;
  expectedBenefits?: string;
  estimatedPeopleBenefited?: number;
  authorNameMasked: string;
  authorRole: string;
  authorId?: string;
  upvotesCount: number;
  commentsCount: number;
  savesCount: number;
  hasUpvoted?: boolean;
  hasSaved?: boolean;
  departmentName?: string;
  officialReviewNotes?: string;
  rejectionReason?: string;
  estimatedCost?: number;
  targetCompletionDate?: string;
  implementedAt?: string;
  implementationNotes?: string;
  beforeImagesJson?: string;
  afterImagesJson?: string;
  hasResourceReuse?: boolean;
  resourceDetails?: GovernmentResourceDetail;
  mediaUrls: string[];
  comments?: IdeaComment[];
  timeline?: IdeaStatusHistory[];
  linkedProblem?: {
    id: string;
    ticketNumber: string;
    title: string;
    status: string;
    severity: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SimilarIdeaMatch {
  idea: {
    id: string;
    ideaNumber: string;
    title: string;
    description: string;
    category: string;
    ideaType: string;
    status: string;
    locality: string;
    upvotesCount: number;
    commentsCount: number;
    mediaUrls: string[];
    createdAt: string;
  };
  similarityScore: number;
  reasons: string[];
}
