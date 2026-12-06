import { ExperienceLevel, PublicProfile, SelfUser, Skill } from '../types';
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
    const res = await apiClient.get<{ profile: PublicProfile }>(`/users/${encodeURIComponent(clean)}`);
    return res.data.profile;
  },
};
