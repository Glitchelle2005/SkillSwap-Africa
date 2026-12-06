import {
  AcceptedConnectionPeer,
  ChallengeItem,
  ConversationSummary,
  DashboardSummary,
  ExperienceLevel,
  GroupDetail,
  GroupSummary,
  LearningPathData,
  LearningStatus,
  MatchItem,
  MessageItem,
  OpportunityItem,
  OpportunityType,
  PublicProfile,
  ReceivedReferralItem,
  SelfUser,
  Skill,
  SwapRequestItem,
  SwapStatus,
} from '../types';
import { apiClient } from './client';

export interface AuthResponse {
  token: string;
  user: SelfUser;
}

export const authApi = {
  async register(data: { handle: string; email: string; password: string }): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/register', data);
    return res.data;
  },

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async me(): Promise<SelfUser> {
    const res = await apiClient.get<{ user: SelfUser }>('/auth/me');
    return res.data.user;
  },

  async forgotPassword(email: string): Promise<{
    message: string;
    reset_link?: string;
    reset_token?: string;
  }> {
    const res = await apiClient.post<{
      message: string;
      reset_link?: string;
      reset_token?: string;
    }>('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(data: { token: string; password: string }): Promise<{ message: string }> {
    const res = await apiClient.post<{ message: string }>('/auth/reset-password', data);
    return res.data;
  },
};

export const skillsApi = {
  async list(params?: { search?: string; category?: string }): Promise<Skill[]> {
    const res = await apiClient.get<{ skills: Skill[] }>('/skills', { params });
    return res.data.skills;
  },

  async create(data: { name: string; category?: string }): Promise<Skill> {
    const res = await apiClient.post<{ skill: Skill }>('/skills', data);
    return res.data.skill;
  },
};

export const usersApi = {
  async completeOnboarding(data: {
    bio: string;
    experience_level: ExperienceLevel;
    avatar_url?: string | null;
    offered_skill_ids: number[];
    wanted_skill_ids: number[];
  }): Promise<SelfUser> {
    const res = await apiClient.put<{ user: SelfUser }>('/users/me/onboarding', data);
    return res.data.user;
  },

  async updateProfile(data: {
    bio?: string;
    experience_level?: ExperienceLevel;
    avatar_url?: string | null;
    offered_skill_ids?: number[];
    wanted_skill_ids?: number[];
  }): Promise<SelfUser> {
    const res = await apiClient.patch<{ user: SelfUser }>('/users/me', data);
    return res.data.user;
  },

  async getPublicProfile(handle: string): Promise<PublicProfile> {
    const clean = handle.startsWith('@') ? handle.slice(1) : handle;
    const res = await apiClient.get<{ profile: PublicProfile }>(
      `/users/${encodeURIComponent(clean)}`,
    );
    return res.data.profile;
  },
};

export const matchesApi = {
  async list(params?: {
    skill_id?: number;
    level?: ExperienceLevel;
    include_connected?: boolean;
  }): Promise<MatchItem[]> {
    const res = await apiClient.get<{ matches: MatchItem[] }>('/matches', {
      params: {
        ...(params?.skill_id ? { skill_id: params.skill_id } : {}),
        ...(params?.level ? { level: params.level } : {}),
        ...(params?.include_connected ? { include_connected: 'true' } : {}),
      },
    });
    return res.data.matches;
  },
};

export const swapsApi = {
  async list(status?: SwapStatus): Promise<{
    received: SwapRequestItem[];
    sent: SwapRequestItem[];
    pendingReceivedCount: number;
  }> {
    const res = await apiClient.get<{
      received: SwapRequestItem[];
      sent: SwapRequestItem[];
      pendingReceivedCount: number;
    }>('/swaps', {
      params: status ? { status } : undefined,
    });
    return res.data;
  },

  async create(data: { receiver_id: number; intro_message?: string }): Promise<SwapRequestItem> {
    const res = await apiClient.post<{ swap: SwapRequestItem }>('/swaps', data);
    return res.data.swap;
  },

  async accept(swapId: number): Promise<SwapRequestItem> {
    const res = await apiClient.post<{ swap: SwapRequestItem }>(`/swaps/${swapId}/accept`);
    return res.data.swap;
  },

  async reject(swapId: number): Promise<SwapRequestItem> {
    const res = await apiClient.post<{ swap: SwapRequestItem }>(`/swaps/${swapId}/reject`);
    return res.data.swap;
  },

  async cancel(swapId: number): Promise<SwapRequestItem> {
    const res = await apiClient.post<{ swap: SwapRequestItem }>(`/swaps/${swapId}/cancel`);
    return res.data.swap;
  },
};

export const messagingApi = {
  async listConversations(): Promise<ConversationSummary[]> {
    const res = await apiClient.get<{ conversations: ConversationSummary[] }>('/conversations');
    return res.data.conversations;
  },

  async getUnreadCounts(): Promise<{ unread_conversations: number; unread_messages: number }> {
    const res = await apiClient.get<{ unread_conversations: number; unread_messages: number }>(
      '/conversations/unread-count',
    );
    return res.data;
  },

  async getThread(
    conversationId: number,
  ): Promise<{ conversation: ConversationSummary; messages: MessageItem[] }> {
    const res = await apiClient.get<{
      conversation: ConversationSummary;
      messages: MessageItem[];
    }>(`/conversations/${conversationId}`);
    return res.data;
  },

  async sendMessage(conversationId: number, body: string): Promise<MessageItem> {
    const res = await apiClient.post<{ message: MessageItem }>(
      `/conversations/${conversationId}/messages`,
      { body },
    );
    return res.data.message;
  },
};

export const reviewsApi = {
  async create(data: {
    swap_request_id: number;
    rating: number;
    comment?: string;
  }): Promise<void> {
    await apiClient.post('/reviews', data);
  },
};

export const learningApi = {
  async getPath(): Promise<LearningPathData> {
    const res = await apiClient.get<LearningPathData>('/learning-path');
    return res.data;
  },

  async updateProgress(skillId: number, status: LearningStatus): Promise<void> {
    await apiClient.put(`/learning-path/progress/${skillId}`, { status });
  },

  async promoteToOffered(skillId: number): Promise<SelfUser> {
    const res = await apiClient.post<{ user: SelfUser }>(`/learning-path/promote/${skillId}`);
    return res.data.user;
  },
};

export const opportunitiesApi = {
  async list(params?: {
    type?: OpportunityType;
    skill_id?: number;
    min_fit?: number;
  }): Promise<OpportunityItem[]> {
    const res = await apiClient.get<{ opportunities: OpportunityItem[] }>('/opportunities', {
      params: {
        ...(params?.type ? { type: params.type } : {}),
        ...(params?.skill_id ? { skill_id: params.skill_id } : {}),
        ...(params?.min_fit !== undefined ? { min_fit: params.min_fit } : {}),
      },
    });
    return res.data.opportunities;
  },

  async create(data: {
    title: string;
    company?: string;
    type: OpportunityType;
    description?: string;
    url: string;
    location?: string;
    skill_ids: number[];
  }): Promise<OpportunityItem> {
    const res = await apiClient.post<{ opportunity: OpportunityItem }>('/opportunities', data);
    return res.data.opportunity;
  },
};

export const referralsApi = {
  async listConnections(): Promise<AcceptedConnectionPeer[]> {
    const res = await apiClient.get<{ connections: AcceptedConnectionPeer[] }>(
      '/referrals/connections',
    );
    return res.data.connections;
  },

  async listReceived(): Promise<ReceivedReferralItem[]> {
    const res = await apiClient.get<{ referrals: ReceivedReferralItem[] }>('/referrals/received');
    return res.data.referrals;
  },

  async create(data: {
    opportunity_id: number;
    recommended_id: number;
    reason: string;
  }): Promise<void> {
    await apiClient.post('/referrals', data);
  },
};

export const challengesApi = {
  async create(data: {
    title: string;
    skill_id?: number | null;
    problem: string;
    solution: string;
  }): Promise<ChallengeItem> {
    const res = await apiClient.post<{ challenge: ChallengeItem }>('/challenges', data);
    return res.data.challenge;
  },

  async update(
    id: number,
    data: {
      title?: string;
      skill_id?: number | null;
      problem?: string;
      solution?: string;
    },
  ): Promise<ChallengeItem> {
    const res = await apiClient.patch<{ challenge: ChallengeItem }>(`/challenges/${id}`, data);
    return res.data.challenge;
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/challenges/${id}`);
  },
};

export const groupsApi = {
  async list(): Promise<GroupSummary[]> {
    const res = await apiClient.get<{ groups: GroupSummary[] }>('/groups');
    return res.data.groups;
  },

  async getById(groupId: number): Promise<GroupDetail> {
    const res = await apiClient.get<{ group: GroupDetail }>(`/groups/${groupId}`);
    return res.data.group;
  },

  async create(data: { name: string; description?: string }): Promise<GroupDetail> {
    const res = await apiClient.post<{ group: GroupDetail }>('/groups', data);
    return res.data.group;
  },

  async join(groupId: number): Promise<GroupDetail> {
    const res = await apiClient.post<{ group: GroupDetail }>(`/groups/${groupId}/join`);
    return res.data.group;
  },

  async leave(groupId: number): Promise<GroupDetail> {
    const res = await apiClient.post<{ group: GroupDetail }>(`/groups/${groupId}/leave`);
    return res.data.group;
  },

  async removeMember(groupId: number, userId: number): Promise<GroupDetail> {
    const res = await apiClient.delete<{ group: GroupDetail }>(
      `/groups/${groupId}/members/${userId}`,
    );
    return res.data.group;
  },
};

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const res = await apiClient.get<DashboardSummary>('/dashboard');
    return res.data;
  },
};
