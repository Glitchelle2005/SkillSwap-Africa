import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Calendar,
  Lightbulb,
  MessageSquareQuote,
  Settings,
  Star,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { usersApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { SkillChip } from '../components/SkillChip';
import { useAuth } from '../context/AuthContext';

export function PublicProfilePage() {
  const { handle = '' } = useParams<{ handle: string }>();
  const { user } = useAuth();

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
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary-600" aria-hidden="true" />
                  Real Challenges &amp; How They Were Solved
                </h2>
                <p className="text-xs text-slate-500">
                  Practical lessons @{profile.handle} shares with learning partners
                </p>
              </div>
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
              />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {profile.challenges.map((ch) => (
                  <article key={ch.id} className="card p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900">{ch.title}</h3>
                      {ch.skill && <SkillChip name={ch.skill.name} variant="offered" />}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      <div className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-4 space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                          The Challenge
                        </span>
                        <p className="text-sm text-slate-700 leading-relaxed">{ch.problem}</p>
                      </div>
                      <div className="rounded-xl bg-secondary-50/70 border border-secondary-200/70 p-4 space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-secondary-800">
                          How I Solved It
                        </span>
                        <p className="text-sm text-slate-700 leading-relaxed">{ch.solution}</p>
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
                      <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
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
    </AppLayout>
  );
}
