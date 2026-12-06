import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Filter, Handshake, Send, Sparkles, Users, X } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { matchesApi, skillsApi, swapsApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { MatchScoreBadge } from '../components/MatchScoreBadge';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { SkillChip } from '../components/SkillChip';
import { useToast } from '../context/ToastContext';
import { ExperienceLevel, MatchItem } from '../types';

export function MatchesPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [includeConnected, setIncludeConnected] = useState(false);

  const [activeTarget, setActiveTarget] = useState<MatchItem | null>(null);
  const [introMessage, setIntroMessage] = useState('');

  const { data: skills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsApi.list(),
  });

  const {
    data: matches = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['matches', selectedSkillId, selectedLevel, includeConnected],
    queryFn: () =>
      matchesApi.list({
        skill_id: selectedSkillId ? Number(selectedSkillId) : undefined,
        level: (selectedLevel || undefined) as ExperienceLevel | undefined,
        include_connected: includeConnected,
      }),
  });

  const sendSwapMutation = useMutation({
    mutationFn: swapsApi.create,
    onSuccess: (_swap, vars) => {
      const targetHandle = activeTarget?.candidate.handle || 'peer';
      setActiveTarget(null);
      setIntroMessage('');
      void queryClient.invalidateQueries({ queryKey: ['matches'] });
      void queryClient.invalidateQueries({ queryKey: ['swaps'] });
      if (vars.receiver_id) {
        showToast(`Swap request sent to @${targetHandle}!`, 'success');
      }
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not send swap request'), 'error');
    },
  });

  const openModal = (match: MatchItem) => {
    setActiveTarget(match);
    setIntroMessage(
      `Hi @${match.candidate.handle}! I'd love to learn ${
        match.theyCanTeachYou.map((s) => s.name).slice(0, 2).join(' & ') || 'with you'
      }${
        match.youCanTeachThem.length > 0
          ? ` and share ${match.youCanTeachThem.map((s) => s.name).slice(0, 2).join(' & ')} in return.`
          : '.'
      }`,
    );
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTarget) return;
    sendSwapMutation.mutate({
      receiver_id: activeTarget.candidate.id,
      intro_message: introMessage.trim() || undefined,
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              1-to-1 Peer Matches
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Ranked by complementary skill overlap—two-way mutual exchanges appear first.
            </p>
          </div>
          <Link to="/requests" className="btn-outline text-xs self-start sm:self-auto">
            View Swap Requests
          </Link>
        </div>

        {/* Filters */}
        <section aria-label="Match filters" className="card p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="filter-skill" className="block text-xs font-bold text-slate-700 mb-1">
                <Filter className="h-3.5 w-3.5 inline mr-1" aria-hidden="true" />
                Filter by complementary skill
              </label>
              <select
                id="filter-skill"
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="input-field py-2 text-sm"
              >
                <option value="">All complementary skills</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-level" className="block text-xs font-bold text-slate-700 mb-1">
                Experience level
              </label>
              <select
                id="filter-level"
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="input-field py-2 text-sm"
              >
                <option value="">Any level</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer pb-2">
              <input
                type="checkbox"
                checked={includeConnected}
                onChange={(e) => setIncludeConnected(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              Show peers with pending/active swaps
            </label>
          </div>
        </section>

        {/* Match Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError ? (
          <EmptyState
            icon={Users}
            title="Could not load matches"
            description={extractErrorMessage(error, 'Failed to fetch peer matches.')}
          />
        ) : matches.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching peers found"
            description="Try clearing your skill/level filters or adding more offered and wanted skills on your profile."
            actionLabel="Update My Skills"
            actionTo="/settings/profile"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {matches.map((match) => (
              <article
                key={match.candidate.id}
                className="card-interactive p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      to={`/u/${match.candidate.handle}`}
                      className="flex items-center gap-3 group"
                    >
                      <Avatar
                        handle={match.candidate.handle}
                        avatarUrl={match.candidate.avatar_url}
                        size="lg"
                      />
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900 group-hover:text-primary-700 transition-colors">
                          @{match.candidate.handle}
                        </h2>
                        {match.candidate.experience_level && (
                          <span className="inline-block mt-0.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
                            {match.candidate.experience_level}
                          </span>
                        )}
                      </div>
                    </Link>
                    <MatchScoreBadge score={match.score} isMutual={match.isMutual} />
                  </div>

                  {match.candidate.bio && (
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {match.candidate.bio}
                    </p>
                  )}

                  {/* Complementary Skill Chips */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl bg-secondary-50/60 border border-secondary-100 p-3 space-y-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-secondary-800 block">
                        They can teach you
                      </span>
                      {match.theyCanTeachYou.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {match.theyCanTeachYou.map((s) => (
                            <SkillChip key={s.id} name={s.name} variant="wanted" />
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">One-way mentorship</p>
                      )}
                    </div>

                    <div className="rounded-xl bg-primary-50/60 border border-primary-100 p-3 space-y-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary-800 block">
                        You can teach them
                      </span>
                      {match.youCanTeachThem.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {match.youCanTeachThem.map((s) => (
                            <SkillChip key={s.id} name={s.name} variant="offered" />
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">They offer skills you want</p>
                      )}
                    </div>
                  </div>

                  {/* Why this match */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-primary-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong className="font-bold text-slate-900">Why this match: </strong>
                      {match.explanation}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <Link
                    to={`/u/${match.candidate.handle}`}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    View profile &amp; challenges
                  </Link>

                  {match.existingSwap ? (
                    <Link
                      to={match.existingSwap.status === 'accepted' ? '/inbox' : '/requests'}
                      className="rounded-xl bg-secondary-50 border border-secondary-200 px-3.5 py-2 text-xs font-bold text-secondary-800"
                    >
                      {match.existingSwap.status === 'accepted'
                        ? 'Connected — Open Inbox'
                        : 'Swap Request Pending'}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openModal(match)}
                      className="btn-primary text-xs py-2 px-4"
                    >
                      <Handshake className="h-4 w-4" aria-hidden="true" />
                      Send swap request
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Send Swap Request Modal */}
      {activeTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="swap-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <form
            onSubmit={handleSend}
            className="card max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar
                  handle={activeTarget.candidate.handle}
                  avatarUrl={activeTarget.candidate.avatar_url}
                />
                <div>
                  <h2 id="swap-modal-title" className="text-base font-extrabold text-slate-900">
                    Request swap with @{activeTarget.candidate.handle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Match score: {activeTarget.score}%
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setActiveTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label htmlFor="swap-intro" className="block text-sm font-semibold text-slate-800 mb-1">
                Intro message (optional)
              </label>
              <textarea
                id="swap-intro"
                rows={4}
                maxLength={500}
                value={introMessage}
                onChange={(e) => setIntroMessage(e.target.value)}
                placeholder="Introduce yourself and suggest what you'd like to learn and share..."
                className="input-field"
              />
              <p className="text-xs text-slate-400 mt-1">
                Once accepted, an in-platform 1-to-1 conversation opens automatically.
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={sendSwapMutation.isPending}
                onClick={() => setActiveTarget(null)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendSwapMutation.isPending}
                className="btn-primary"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {sendSwapMutation.isPending ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  );
}
