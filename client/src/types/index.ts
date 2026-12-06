export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Skill {
  id: number;
  name: string;
  category: string | null;
  resources?: Array<{ id: number; title: string; url: string }>;
}

export interface SelfUser {
  id: number;
  handle: string;
  email: string;
  bio: string | null;
  experience_level: ExperienceLevel | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  created_at: string;
  offered_skills: Skill[];
  wanted_skills: Skill[];
}

export interface PublicProfileReview {
  id: number;
  swap_request_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer: {
    id: number;
    handle: string;
    avatar_url: string | null;
  };
}

export interface ChallengeItem {
  id: number;
  title: string;
  problem: string;
  solution: string;
  created_at: string;
  skill: Skill | null;
}

export interface PublicProfile {
  id: number;
  handle: string;
  bio: string | null;
  experience_level: ExperienceLevel | null;
  avatar_url: string | null;
  created_at: string;
  offered_skills: Skill[];
  wanted_skills: Skill[];
  stats: {
    average_rating: number | null;
    review_count: number;
  };
  reviews: PublicProfileReview[];
  challenges: ChallengeItem[];
}

export interface MatchItem {
  candidate: {
    id: number;
    handle: string;
    bio: string | null;
    experience_level: ExperienceLevel | null;
    avatar_url: string | null;
  };
  score: number;
  isMutual: boolean;
  theyCanTeachYou: Skill[];
  youCanTeachThem: Skill[];
  explanation: string;
  existingSwap: {
    id: number;
    status: 'pending' | 'accepted';
  } | null;
}

export type SwapStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface SwapPeer {
  id: number;
  handle: string;
  avatar_url: string | null;
  experience_level: ExperienceLevel | null;
}

export interface SwapRequestItem {
  id: number;
  sender_id: number;
  receiver_id: number;
  match_score: number;
  intro_message: string | null;
  status: SwapStatus;
  created_at: string;
  conversation_id: number | null;
  has_reviewed: boolean;
  sender: SwapPeer;
  receiver: SwapPeer;
}

export interface ConversationParticipant {
  id: number;
  handle: string;
  avatar_url: string | null;
}

export interface ConversationSummary {
  id: number;
  kind: 'swap' | 'group';
  swap_request_id: number | null;
  swap_status: SwapStatus | null;
  has_reviewed: boolean;
  group: { id: number; name: string } | null;
  participants: ConversationParticipant[];
  last_message: {
    id: number;
    sender_id: number;
    sender_handle: string;
    body: string;
    created_at: string;
  } | null;
  unread_count: number;
  created_at: string;
}

export interface MessageItem {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender_handle: string;
  sender_avatar_url: string | null;
  body: string;
  created_at: string;
}

export type LearningStatus = 'not_started' | 'learning' | 'done';

export interface ScoredCareerPath {
  id: number;
  name: string;
  description: string | null;
  score: number;
  matchedOffered: Skill[];
  matchedWanted: Skill[];
  missingSkills: Skill[];
  totalSkills: number;
  reason: string;
}

export interface LearningPathStep {
  stepNumber: number;
  skill: Skill;
  isTargetSkill: boolean;
  isPrerequisiteOnly: boolean;
  reason: string;
  status: LearningStatus;
  resources: Array<{ id: number; title: string; url: string }>;
}

export interface LearningPathData {
  careerPaths: ScoredCareerPath[];
  learningPath: {
    steps: LearningPathStep[];
    summary: {
      totalSteps: number;
      completedSteps: number;
      learningSteps: number;
      notStartedSteps: number;
      percentComplete: number;
    };
  };
}

export type OpportunityType = 'job' | 'internship' | 'gig' | 'scholarship' | 'hackathon';

export interface OpportunityReferralBanner {
  id: number;
  recommender_id: number;
  recommender_handle: string;
  reason: string | null;
  created_at: string;
}

export interface OpportunityItem {
  id: number;
  title: string;
  company: string | null;
  description: string | null;
  url: string;
  type: OpportunityType;
  location: string | null;
  source: 'api' | 'seeded' | 'user';
  posted_by_handle: string | null;
  created_at: string;
  required_skills: Skill[];
  referrals_for_me: OpportunityReferralBanner[];
  fit: {
    fitPercent: number;
    youHave: Skill[];
    youNeed: Skill[];
    onLearningPath: Skill[];
    explanation: string;
  };
}

export interface AcceptedConnectionPeer {
  id: number;
  handle: string;
  avatar_url: string | null;
  experience_level: ExperienceLevel | null;
}

export interface ReceivedReferralItem {
  id: number;
  reason: string | null;
  created_at: string;
  recommender: {
    id: number;
    handle: string;
    avatar_url: string | null;
  };
  opportunity: {
    id: number;
    title: string;
    company: string | null;
    type: OpportunityType;
    location: string | null;
    url: string;
  };
}

export interface GroupSummary {
  id: number;
  name: string;
  description: string | null;
  created_by: number;
  creator_handle: string;
  created_at: string;
  member_count: number;
  is_member: boolean;
  conversation_id: number | null;
}

export interface GroupMemberItem {
  id: number;
  handle: string;
  avatar_url: string | null;
  experience_level: ExperienceLevel | null;
}

export interface GroupDetail extends GroupSummary {
  members: GroupMemberItem[];
}

export interface DashboardSummary {
  profileCompleteness: {
    percent: number;
    checks: Array<{ key: string; label: string; done: boolean }>;
  };
  activeSwaps: SwapRequestItem[];
  pendingRequests: {
    received: SwapRequestItem[];
    sent: SwapRequestItem[];
  };
  learningProgress: {
    topCareerPath: ScoredCareerPath | null;
    summary: LearningPathData['learningPath']['summary'];
    nextSteps: LearningPathStep[];
  };
  topMatches: Array<Omit<MatchItem, 'existingSwap'>>;
  topOpportunities: OpportunityItem[];
  referralsReceived: ReceivedReferralItem[];
  myGroups: GroupSummary[];
  recentConversations: ConversationSummary[];
}
