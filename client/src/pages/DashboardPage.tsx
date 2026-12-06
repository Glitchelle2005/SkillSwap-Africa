import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  ExternalLink,
  Handshake,
  MessageSquare,
  Repeat,
  Settings,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { dashboardApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { MatchScoreBadge } from '../components/MatchScoreBadge';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { SkillChip } from '../components/SkillChip';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.getSummary,
  });

  if (!user) return null;

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Greeting + Profile Completeness Banner */}
        <section className="card p-6 sm:p-8 bg-gradient-to-r from-amber-50/90 via-white to-teal-50/70">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <Avatar handle={user.handle} avatarUrl={user.avatar_url} size="xl" />
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  UN SDG 8 — Decent Work &amp; Peer Growth
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Welcome back, @{user.handle}!
                </h1>
                <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                  {user.bio ||
                    'Add a short bio and skills to unlock stronger peer matches and job-fit scores.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to={`/u/${user.handle}`}
                    className="text-xs font-bold text-primary-700 hover:underline inline-flex items-center gap-1"
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    Public profile &amp; challenges
                  </Link>
                  <Link
                    to="/settings/profile"
                    className="text-xs font-bold text-slate-600 hover:underline inline-flex items-center gap-1"
                  >
                    <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit profile &amp; skills
                  </Link>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-72 rounded-xl bg-white border border-slate-200 p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-slate-700">Profile Completeness</span>
                <span className="text-secondary-700">
                  {data?.profileCompleteness.percent ?? 100}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={data?.profileCompleteness.percent ?? 100}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile completeness"
                className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-secondary-600 transition-all duration-300"
                  style={{ width: `${data?.profileCompleteness.percent ?? 100}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {user.offered_skills.slice(0, 3).map((s) => (
                  <SkillChip key={s.id} name={s.name} variant="offered" />
                ))}
                {user.wanted_skills.slice(0, 2).map((s) => (
                  <SkillChip key={s.id} name={s.name} variant="wanted" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError || !data ? (
          <EmptyState
            icon={Compass}
            title="Could not load dashboard summary"
            description={extractErrorMessage(error, 'Please refresh to try again.')}
          />
        ) : (
          <div className="space-y-8">
            {/* Row 1: Active Swaps + Pending Requests (Received & Sent) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 1. Active Swaps */}
              <section className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Handshake className="h-5 w-5 text-secondary-700" aria-hidden="true" />
                    Active Swaps ({data.activeSwaps.length})
                  </h2>
                  <Link
                    to="/requests"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Manage all
                  </Link>
                </div>

                {data.activeSwaps.length === 0 ? (
                  <EmptyState
                    icon={Handshake}
                    title="No active swaps yet"
                    description="Connect with a matched peer to start 1-to-1 learning inside the platform."
                    actionLabel="Find a Learning Partner"
                    actionTo="/matches"
                  />
                ) : (
                  <div className="space-y-3">
                    {data.activeSwaps.slice(0, 4).map((swap) => {
                      const peer = swap.sender_id === user.id ? swap.receiver : swap.sender;
                      return (
                        <div
                          key={swap.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                        >
                          <Link
                            to={`/u/${peer.handle}`}
                            className="flex items-center gap-3 min-w-0 hover:underline"
                          >
                            <Avatar handle={peer.handle} avatarUrl={peer.avatar_url} size="sm" />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 truncate">
                                @{peer.handle}
                              </p>
                              <p className="text-xs text-slate-500">
                                {swap.match_score}% complementary match
                              </p>
                            </div>
                          </Link>
                          <Link
                            to={
                              swap.conversation_id
                                ? `/inbox?conversation=${swap.conversation_id}`
                                : '/inbox'
                            }
                            className="btn-secondary py-1.5 px-3 text-xs shrink-0"
                          >
                            Message
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 2. Pending Requests (Received & Sent) */}
              <section className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Repeat className="h-5 w-5 text-primary-600" aria-hidden="true" />
                    Pending Requests (
                    {data.pendingRequests.received.length + data.pendingRequests.sent.length})
                  </h2>
                  <Link
                    to="/requests"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Open Requests
                  </Link>
                </div>

                {data.pendingRequests.received.length === 0 &&
                data.pendingRequests.sent.length === 0 ? (
                  <EmptyState
                    icon={Repeat}
                    title="No pending swap requests"
                    description="Incoming and outgoing swap invitations will appear right here."
                    actionLabel="Browse Matches"
                    actionTo="/matches"
                  />
                ) : (
                  <div className="space-y-3">
                    {data.pendingRequests.received.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            handle={req.sender.handle}
                            avatarUrl={req.sender.avatar_url}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              From @{req.sender.handle}
                            </p>
                            <p className="text-xs text-amber-800 font-medium">
                              Awaiting your response ({req.match_score}% match)
                            </p>
                          </div>
                        </div>
                        <Link to="/requests" className="btn-primary py-1.5 px-3 text-xs shrink-0">
                          Respond
                        </Link>
                      </div>
                    ))}

                    {data.pendingRequests.sent.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            handle={req.receiver.handle}
                            avatarUrl={req.receiver.avatar_url}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              Sent to @{req.receiver.handle}
                            </p>
                            <p className="text-xs text-slate-500">Pending acceptance</p>
                          </div>
                        </div>
                        <Link to="/requests" className="btn-outline py-1.5 px-3 text-xs shrink-0">
                          View
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Row 2: Learning Progress + Recent Messages */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 3. Learning Progress */}
              <section className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Compass className="h-5 w-5 text-primary-600" aria-hidden="true" />
                    Learning Path Progress
                  </h2>
                  <Link
                    to="/learning-path"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Full roadmap
                  </Link>
                </div>

                {data.learningProgress.summary.totalSteps === 0 ? (
                  <EmptyState
                    icon={Compass}
                    title="Your learning path is empty"
                    description="Select skills you want to learn so we can order prerequisites and free resources."
                    actionLabel="Pick Wanted Skills"
                    actionTo="/settings/profile"
                  />
                ) : (
                  <div className="space-y-4">
                    {data.learningProgress.topCareerPath && (
                      <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary-800">
                          Top Career Fit ({data.learningProgress.topCareerPath.score}%)
                        </span>
                        <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                          {data.learningProgress.topCareerPath.name}
                        </p>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span>
                          {data.learningProgress.summary.completedSteps} of{' '}
                          {data.learningProgress.summary.totalSteps} steps completed
                        </span>
                        <span>{data.learningProgress.summary.percentComplete}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary-600"
                          style={{ width: `${data.learningProgress.summary.percentComplete}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      {data.learningProgress.nextSteps.map((step) => (
                        <div
                          key={step.skill.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">
                              Step {step.stepNumber}: {step.skill.name}
                            </span>
                            <p className="text-slate-500">{step.reason}</p>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold capitalize text-slate-700">
                            {step.status.replace('_', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* 8. Recent Messages */}
              <section className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-secondary-700" aria-hidden="true" />
                    Recent Messages
                  </h2>
                  <Link
                    to="/inbox"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Open Inbox
                  </Link>
                </div>

                {data.recentConversations.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
                    title="No messages yet"
                    description="Start a conversation after accepting a swap or joining a study group."
                    actionLabel="Go to Inbox"
                    actionTo="/inbox"
                  />
                ) : (
                  <div className="space-y-3">
                    {data.recentConversations.map((conv) => {
                      const peer =
                        conv.kind === 'swap'
                          ? conv.participants.find((p) => p.id !== user.id)
                          : null;
                      const label =
                        conv.kind === 'group' && conv.group
                          ? conv.group.name
                          : peer
                            ? `@${peer.handle}`
                            : 'Conversation';
                      return (
                        <Link
                          key={conv.id}
                          to={`/inbox?conversation=${conv.id}`}
                          className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 hover:bg-slate-50 transition-colors"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-slate-900 truncate">{label}</p>
                              {conv.unread_count > 0 && (
                                <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  {conv.unread_count} unread
                                </span>
                              )}
                            </div>
                            {conv.last_message && (
                              <p className="text-xs text-slate-600 truncate">
                                @{conv.last_message.sender_handle}: {conv.last_message.body}
                              </p>
                            )}
                          </div>
                          <ArrowRight
                            className="h-4 w-4 text-slate-400 shrink-0 mt-1"
                            aria-hidden="true"
                          />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* 4. Top 3 Matches */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary-600" aria-hidden="true" />
                  Top 3 Peer Skill Matches
                </h2>
                <Link
                  to="/matches"
                  className="text-xs font-bold text-primary-700 hover:underline inline-flex items-center gap-1"
                >
                  View all matches
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {data.topMatches.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No new peer matches right now"
                  description="Add more skills you offer or want to learn to discover complementary partners."
                  actionLabel="Update My Skills"
                  actionTo="/settings/profile"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {data.topMatches.map((match) => (
                    <article
                      key={match.candidate.id}
                      className="card-interactive p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/u/${match.candidate.handle}`}
                            className="flex items-center gap-2.5 hover:underline"
                          >
                            <Avatar
                              handle={match.candidate.handle}
                              avatarUrl={match.candidate.avatar_url}
                              size="md"
                            />
                            <div>
                              <h3 className="text-sm font-extrabold text-slate-900">
                                @{match.candidate.handle}
                              </h3>
                              <p className="text-[11px] text-slate-500 capitalize">
                                {match.candidate.experience_level || 'member'}
                              </p>
                            </div>
                          </Link>
                          <MatchScoreBadge score={match.score} isMutual={match.isMutual} />
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {match.explanation}
                        </p>
                      </div>

                      <Link to="/matches" className="btn-outline w-full text-xs py-2">
                        Request Skill Swap
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* 5. Top 3 Recommended Opportunities */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-secondary-700" aria-hidden="true" />
                  Top 3 Recommended Opportunities
                </h2>
                <Link
                  to="/opportunities"
                  className="text-xs font-bold text-primary-700 hover:underline inline-flex items-center gap-1"
                >
                  Explore all opportunities
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {data.topOpportunities.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No opportunities posted yet"
                  description="Share a job, internship, scholarship, or gig with the community."
                  actionLabel="Post an Opportunity"
                  actionTo="/opportunities/new"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {data.topOpportunities.map((opp) => (
                    <article
                      key={opp.id}
                      className="card-interactive p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-secondary-50 border border-secondary-200 px-2.5 py-0.5 text-[11px] font-bold uppercase text-secondary-800">
                            {opp.type}
                          </span>
                          <span className="text-xs font-extrabold text-secondary-700">
                            {opp.fit.fitPercent}% fit
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                          {opp.title}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {opp.company} {opp.location ? `• ${opp.location}` : ''}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {opp.fit.explanation}
                        </p>
                      </div>

                      <a
                        href={opp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full text-xs py-2"
                      >
                        View opportunity
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Row 5: Referrals Received + My Groups */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 6. Referrals Received */}
              <section className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary-600" aria-hidden="true" />
                    Referrals Received ({data.referralsReceived.length})
                  </h2>
                  <Link
                    to="/opportunities"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Opportunities
                  </Link>
                </div>

                {data.referralsReceived.length === 0 ? (
                  <EmptyState
                    icon={Award}
                    title="No peer referrals received yet"
                    description="Complete skill swaps so learning partners can vouch for your skills and refer you to roles."
                    actionLabel="Explore Matches"
                    actionTo="/matches"
                  />
                ) : (
                  <div className="space-y-3">
                    {data.referralsReceived.map((ref) => (
                      <div
                        key={ref.id}
                        className="rounded-xl border border-secondary-200 bg-secondary-50/50 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-secondary-900">
                            Recommended by{' '}
                            <Link
                              to={`/u/${ref.recommender.handle}`}
                              className="underline hover:text-primary-700"
                            >
                              @{ref.recommender.handle}
                            </Link>
                          </span>
                          <a
                            href={ref.opportunity.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-primary-700 hover:underline inline-flex items-center gap-1"
                          >
                            Apply
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                        <p className="text-sm font-bold text-slate-900">
                          {ref.opportunity.title}
                          {ref.opportunity.company ? ` — ${ref.opportunity.company}` : ''}
                        </p>
                        {ref.reason && (
                          <p className="text-xs text-slate-700 italic">&ldquo;{ref.reason}&rdquo;</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 7. My Groups */}
              <section className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Users className="h-5 w-5 text-secondary-700" aria-hidden="true" />
                    My Study Groups ({data.myGroups.length})
                  </h2>
                  <Link
                    to="/groups"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Browse groups
                  </Link>
                </div>

                {data.myGroups.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="You haven't joined a group yet"
                    description="Join or create a study group to share feedback and learn alongside peers."
                    actionLabel="Browse Groups"
                    actionTo="/groups"
                  />
                ) : (
                  <div className="space-y-3">
                    {data.myGroups.map((group) => (
                      <Link
                        key={group.id}
                        to={`/groups/${group.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-3.5 hover:bg-slate-50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{group.name}</p>
                          <p className="text-xs text-slate-500">
                            {group.member_count} members &bull; Created by @{group.creator_handle}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
