import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { usersApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { AppLayout } from '../components/Navbar';
import { SkillMultiSelect } from '../components/SkillMultiSelect';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ExperienceLevel } from '../types';

export function EditProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [bio, setBio] = useState(user?.bio || '');
  const [level, setLevel] = useState<ExperienceLevel>(user?.experience_level || 'beginner');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [offeredIds, setOfferedIds] = useState<number[]>(
    () => user?.offered_skills.map((s) => s.id) || [],
  );
  const [wantedIds, setWantedIds] = useState<number[]>(
    () => user?.wanted_skills.map((s) => s.id) || [],
  );

  const mutation = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: (updated) => {
      updateUser(updated);
      void queryClient.invalidateQueries({ queryKey: ['public-profile', updated.handle] });
      showToast('Profile and skills saved!', 'success');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not update profile'), 'error');
    },
  });

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      bio: bio.trim(),
      experience_level: level,
      avatar_url: avatarUrl.trim() ? avatarUrl.trim() : null,
      offered_skill_ids: offeredIds,
      wanted_skill_ids: wantedIds,
    });
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Edit Profile &amp; Skills</h1>
            <p className="text-sm text-slate-600">
              Update your bio, experience level, avatar, or offered/wanted skills.
            </p>
          </div>
          <Link to={`/u/${user.handle}`} className="btn-outline text-xs">
            View Public Profile
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Avatar handle={user.handle} avatarUrl={avatarUrl || null} size="lg" />
            <div className="flex-1">
              <label htmlFor="avatar-url" className="block text-sm font-semibold text-slate-800 mb-1">
                Avatar image URL (optional)
              </label>
              <input
                id="avatar-url"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.jpg (leave blank for @handle initials)"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-bio" className="block text-sm font-semibold text-slate-800 mb-1">
              Bio
            </label>
            <textarea
              id="edit-bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              className="input-field"
            />
            <p className="mt-1 text-xs text-slate-500">{bio.length}/500 characters</p>
          </div>

          <div>
            <label htmlFor="edit-level" className="block text-sm font-semibold text-slate-800 mb-1">
              Experience level
            </label>
            <select
              id="edit-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
              className="input-field"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <SkillMultiSelect
              label="Skills I Offer"
              helperText="Skills you can teach or mentor peers in"
              selectedIds={offeredIds}
              onChange={setOfferedIds}
              variant="offered"
              excludeIds={wantedIds}
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <SkillMultiSelect
              label="Skills I Want to Learn"
              helperText="Skills you want in your learning path and peer matches"
              selectedIds={wantedIds}
              onChange={setWantedIds}
              variant="wanted"
              excludeIds={offeredIds}
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              <Save className="h-4 w-4" aria-hidden="true" />
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
