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
