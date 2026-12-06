import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Calendar,
  Lightbulb,
  MessageSquareQuote,
  Pencil,
  Plus,
  Settings,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { challengesApi, skillsApi, usersApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { SkillChip } from '../components/SkillChip';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ChallengeItem } from '../types';

export function PublicProfilePage() {
  const { handle = '' } = useParams<{ handle: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<ChallengeItem | null>(null);
  const [title, setTitle] = useState('');
  const [skillId, setSkillId] = useState<string>('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ChallengeItem | null>(null);

  const {
    data: profile,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['public-profile', handle],
    queryFn: () => usersApi.getPublicProfile(handle),
    enabled: Boolean(handle),
  });

  const isOwnProfile =
    Boolean(user && profile) && user!.handle.toLowerCase() === profile!.handle.toLowerCase();

  const { data: skills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsApi.list(),
    enabled: modalOpen,
  });

  const openCreateModal = () => {
    setEditingChallenge(null);
    setTitle('');
    setSkillId('');
    setProblem('');
    setSolution('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (ch: ChallengeItem) => {
    setEditingChallenge(ch);
    setTitle(ch.title);
    setSkillId(ch.skill ? String(ch.skill.id) : '');
    setProblem(ch.problem);
    setSolution(ch.solution);
    setFormError(null);
    setModalOpen(true);
  };

  const saveChallengeMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        skill_id: skillId ? Number(skillId) : null,
        problem: problem.trim(),
        solution: solution.trim(),
      };
      if (editingChallenge) {
        return challengesApi.update(editingChallenge.id, payload);
      }
      return challengesApi.create(payload);
    },
    onSuccess: () => {
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['public-profile', handle] });
      showToast(editingChallenge ? 'Challenge updated!' : 'Challenge shared!', 'success');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not save challenge'), 'error');
    },
  });

  const deleteChallengeMutation = useMutation({
    mutationFn: (id: number) => challengesApi.remove(id),
    onSuccess: () => {
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['public-profile', handle] });
      showToast('Challenge deleted', 'info');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not delete challenge'), 'error');
    },
  });

  const handleChallengeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.');
      return;
    }
    if (problem.trim().length < 10) {
      setFormError('Please describe the challenge (at least 10 characters).');
      return;
    }
    if (solution.trim().length < 10) {
      setFormError('Please describe how you solved it (at least 10 characters).');
      return;
    }
    setFormError(null);
    saveChallengeMutation.mutate();
  };

  return (
    <AppLayout>
      {isLoading ? (
        <div className="space-y-6 max-w-4xl mx-auto">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : isError || !profile ? (
        <div className="max-w-xl mx-auto py-8">
          <EmptyState
            icon={AlertCircle}
            title="Profile not found"
            description={extractErrorMessage(error, `Could not find @${handle.replace(/^@/, '')}.`)}
            actionLabel="Back to Dashboard"
            actionTo="/dashboard"
          />
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Profile Header Card */}
          <section className="card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <Avatar handle={profile.handle} avatarUrl={profile.avatar_url} size="xl" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-extrabold text-slate-900">@{profile.handle}</h1>
                    {profile.experience_level && (
                      <span className="rounded-full bg-secondary-50 border border-secondary-200 px-3 py-0.5 text-xs font-bold capitalize text-secondary-800">
                        {profile.experience_level}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    {profile.stats.average_rating !== null ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                        {profile.stats.average_rating.toFixed(1)} ({profile.stats.review_count}{' '}
                        {profile.stats.review_count === 1 ? 'review' : 'reviews'})
                      </span>
                    ) : (
                      <span>No reviews yet</span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Joined {new Date(profile.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {isOwnProfile && (
                <Link to="/settings/profile" className="btn-outline text-xs self-start">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Edit Profile
                </Link>
              )}
            </div>

            {profile.bio && (
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{profile.bio}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Skills Offered ({profile.offered_skills.length})
                </h2>
                {profile.offered_skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.offered_skills.map((s) => (
                      <SkillChip key={s.id} name={s.name} variant="offered" />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No skills offered yet.</p>
                )}
              </div>

              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Skills Wanted ({profile.wanted_skills.length})
                </h2>
                {profile.wanted_skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.wanted_skills.map((s) => (
                      <SkillChip key={s.id} name={s.name} variant="wanted" />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No wanted skills listed yet.</p>
                )}
              </div>
            </div>
          </section>

          {/* Challenges & Solutions */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary-600" aria-hidden="true" />
                  Challenges &amp; Solutions ({profile.challenges.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Real problems faced and how @{profile.handle} solved them
                </p>
              </div>

              {isOwnProfile && (
                <button type="button" onClick={openCreateModal} className="btn-primary text-xs">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Challenge
                </button>
              )}
            </div>

            {profile.challenges.length === 0 ? (
              <EmptyState
                icon={Lightbulb}
                title="No challenges shared yet"
                description={
                  isOwnProfile
                    ? 'Document real bugs, design hurdles, or data problems you solved so peers can learn from your experience.'
                    : `@${profile.handle} has not posted any challenges and solutions yet.`
                }
                actionLabel={isOwnProfile ? 'Share Your First Challenge' : undefined}
                onAction={isOwnProfile ? openCreateModal : undefined}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {profile.challenges.map((ch) => (
                  <article key={ch.id} className="card p-6 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{ch.title}</h3>
                        {ch.skill && <SkillChip name={ch.skill.name} variant="offered" />}
                      </div>

                      {isOwnProfile && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Edit ${ch.title}`}
                            onClick={() => openEditModal(ch)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${ch.title}`}
                            onClick={() => setDeleteTarget(ch)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      <div className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-4 space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                          The Challenge
                        </span>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {ch.problem}
                        </p>
                      </div>
                      <div className="rounded-xl bg-secondary-50/70 border border-secondary-200/70 p-4 space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-secondary-800">
                          How I Solved It
                        </span>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {ch.solution}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Reviews Received */}
          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MessageSquareQuote className="h-5 w-5 text-secondary-700" aria-hidden="true" />
              Peer Swap Reviews ({profile.reviews.length})
            </h2>

            {profile.reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareQuote}
                title="No swap reviews yet"
                description="Reviews appear here after completing 1-to-1 skill swaps."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.reviews.map((rev) => (
                  <article key={rev.id} className="card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <Link
                        to={`/u/${rev.reviewer.handle}`}
                        className="flex items-center gap-2.5 hover:underline"
                      >
                        <Avatar
                          handle={rev.reviewer.handle}
                          avatarUrl={rev.reviewer.avatar_url}
                          size="sm"
                        />
                        <span className="text-sm font-bold text-slate-900">
                          @{rev.reviewer.handle}
                        </span>
                      </Link>
                      <div
                        className="flex items-center gap-0.5 text-amber-500"
                        aria-label={`${rev.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-sm text-slate-700 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    )}
                    <p className="text-xs text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Create / Edit Challenge Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="challenge-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
        >
          <form onSubmit={handleChallengeSubmit} className="card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="challenge-modal-title" className="text-lg font-extrabold text-slate-900">
                {editingChallenge ? 'Edit Challenge & Solution' : 'Share a Challenge & Solution'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="ch-title" className="block text-sm font-semibold text-slate-800 mb-1">
                Title *
              </label>
              <input
                id="ch-title"
                type="text"
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Fixing slow SQL queries on mobile connection logs"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="ch-skill" className="block text-sm font-semibold text-slate-800 mb-1">
                Related skill (optional)
              </label>
              <select
                id="ch-skill"
                value={skillId}
                onChange={(e) => setSkillId(e.target.value)}
                className="input-field"
              >
                <option value="">None / General</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ch-problem"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                The challenge *
              </label>
              <textarea
                id="ch-problem"
                rows={3}
                maxLength={2000}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="What broke, felt confusing, or slowed your project down?"
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="ch-solution"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                How I solved it *
              </label>
              <textarea
                id="ch-solution"
                rows={3}
                maxLength={2000}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                placeholder="Explain the concrete fix or mental model that worked..."
                className="input-field"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={saveChallengeMutation.isPending}
                onClick={() => setModalOpen(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveChallengeMutation.isPending}
                className="btn-primary"
              >
                {saveChallengeMutation.isPending ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete challenge entry?"
        description={`Remove "${deleteTarget?.title}" from your public profile?`}
        confirmLabel="Delete"
        danger
        isPending={deleteChallengeMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteChallengeMutation.mutate(deleteTarget.id);
        }}
      />
    </AppLayout>
  );
}
