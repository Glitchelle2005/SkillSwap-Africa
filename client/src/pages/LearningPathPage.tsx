import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Sparkles,
  Users,
} from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { learningApi } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { SkillChip } from '../components/SkillChip';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LearningStatus } from '../types';

export function LearningPathPage() {
  const { updateUser } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const stepsTopRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['learning-path'],
    queryFn: learningApi.getPath,
  });

  const progressMutation = useMutation({
    mutationFn: ({ skillId, status }: { skillId: number; status: LearningStatus }) =>
      learningApi.updateProgress(skillId, status),
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({ queryKey: ['learning-path'] });
      if (vars.status === 'done') {
        showToast('Marked as Done! You can now move this skill into Skills Offered.', 'success');
      }
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not update progress'), 'error');
    },
  });

  const promoteMutation = useMutation({
    mutationFn: (skillId: number) => learningApi.promoteToOffered(skillId),
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      void queryClient.invalidateQueries({ queryKey: ['learning-path'] });
      void queryClient.invalidateQueries({ queryKey: ['matches'] });
      showToast('Skill moved into your Skills Offered!', 'success');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not move skill to Offered'), 'error');
    },
  });

  const handleSoloOption = () => {
    stepsTopRef.current?.scrollIntoView({ behavior: 'smooth' });
    showToast(
      'Self-paced mode active: open any free resource link and track each step from Not started to Done!',
      'info',
    );
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Career &amp; Prerequisite Learning Path
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Suggested career tracks and a cycle-safe, prerequisite-first roadmap tailored to your
              skills.
            </p>
          </div>
          <Link to="/settings/profile" className="btn-outline text-xs self-start sm:self-auto">
            Edit Wanted Skills
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError || !data ? (
          <EmptyState
            icon={Compass}
            title="Could not build learning path"
            description={extractErrorMessage(error, 'Failed to load career and learning path.')}
          />
        ) : (
          <>
            {/* Top 1-3 Suggested Career Paths */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary-600" aria-hidden="true" />
                <h2 className="text-lg font-extrabold text-slate-900">
                  Suggested Career Paths
                </h2>
              </div>

              {data.careerPaths.length === 0 ? (
                <EmptyState
                  icon={Award}
                  title="No career path suggestions yet"
                  description="Add offered or wanted skills to see career tracks aligned with your goals."
                  actionLabel="Pick Skills"
                  actionTo="/settings/profile"
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {data.careerPaths.map((cp, index) => (
                    <article
                      key={cp.id}
                      className={`card p-5 flex flex-col justify-between space-y-4 ${
                        index === 0 ? 'ring-2 ring-primary-500/30 border-primary-300' : ''
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">{cp.name}</h3>
                          <span className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-extrabold text-primary-800 shrink-0">
                            {cp.score}% fit
                          </span>
                        </div>
                        {cp.description && (
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {cp.description}
                          </p>
                        )}
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200/70 p-3 text-xs text-slate-800 leading-relaxed">
                          <strong className="font-bold text-primary-900">Why this path: </strong>
                          {cp.reason}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                        {cp.matchedOffered.map((s) => (
                          <SkillChip key={s.id} name={s.name} variant="offered" />
                        ))}
                        {cp.matchedWanted.map((s) => (
                          <SkillChip key={s.id} name={s.name} variant="wanted" />
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Ordered Learning Path + Progress Bar */}
            <section ref={stepsTopRef} className="space-y-5">
              <div className="card p-6 bg-gradient-to-r from-secondary-50/80 via-white to-amber-50/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Your Ordered Learning Path
                    </h2>
                    <p className="text-xs text-slate-600">
                      Missing prerequisites are automatically placed first; skills you already offer
                      are skipped.
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-secondary-800">
                    {data.learningPath.summary.completedSteps} of{' '}
                    {data.learningPath.summary.totalSteps} steps done (
                    {data.learningPath.summary.percentComplete}%)
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={data.learningPath.summary.percentComplete}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Learning path completion"
                  className="h-3 w-full rounded-full bg-slate-200 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-secondary-600 transition-all duration-300"
                    style={{ width: `${data.learningPath.summary.percentComplete}%` }}
                  />
                </div>
              </div>

              {data.learningPath.steps.length === 0 ? (
                <EmptyState
                  icon={Compass}
                  title="Your learning path is all caught up!"
                  description="Add new skills to your Wanted list whenever you're ready to tackle your next milestone."
                  actionLabel="Add Wanted Skills"
                  actionTo="/settings/profile"
                />
              ) : (
                <ol className="space-y-4">
                  {data.learningPath.steps.map((step) => (
                    <li key={step.skill.id} className="card p-6 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <span
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                              step.status === 'done'
                                ? 'bg-secondary-600 text-white'
                                : step.status === 'learning'
                                  ? 'bg-primary-600 text-white'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {step.stepNumber}
                          </span>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-extrabold text-slate-900">
                                {step.skill.name}
                              </h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                                  step.isPrerequisiteOnly
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-secondary-50 text-secondary-800 border-secondary-200'
                                }`}
                              >
                                {step.isPrerequisiteOnly ? 'Prerequisite' : 'Wanted Goal'}
                              </span>
                              {step.skill.category && (
                                <span className="text-xs text-slate-400">
                                  &bull; {step.skill.category}
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-medium text-slate-600">{step.reason}</p>
                          </div>
                        </div>

                        {/* Status Selector */}
                        <div
                          role="group"
                          aria-label={`Progress for ${step.skill.name}`}
                          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-start md:self-auto"
                        >
                          {(
                            [
                              { value: 'not_started', label: 'Not started' },
                              { value: 'learning', label: 'Learning' },
                              { value: 'done', label: 'Done' },
                            ] as const
                          ).map((opt) => {
                            const active = step.status === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={progressMutation.isPending}
                                aria-pressed={active}
                                onClick={() =>
                                  progressMutation.mutate({
                                    skillId: step.skill.id,
                                    status: opt.value,
                                  })
                                }
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                                  active
                                    ? opt.value === 'done'
                                      ? 'bg-secondary-700 text-white shadow-xs'
                                      : opt.value === 'learning'
                                        ? 'bg-primary-600 text-white shadow-xs'
                                        : 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Curated Free Resources */}
                      {step.resources.length > 0 && (
                        <div className="pl-0 md:pl-12 space-y-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            Free Learning Resources
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {step.resources.map((res) => (
                              <a
                                key={res.id}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-800 transition-colors"
                              >
                                {res.title}
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Promote to Skills Offered Callout when Done */}
                      {step.status === 'done' && (
                        <div className="ml-0 md:ml-12 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-secondary-50 border border-secondary-200 px-4 py-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-secondary-900">
                            <CheckCircle2
                              className="h-4 w-4 text-secondary-700 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              Completed <strong>{step.skill.name}</strong>! Ready to mentor others
                              and boost your job-fit scores?
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={promoteMutation.isPending}
                            onClick={() => promoteMutation.mutate(step.skill.id)}
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Move to Skills Offered
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* Two Clear Learning Options (Option A vs Option B) */}
            <section aria-label="Choose how you want to learn" className="space-y-3 pt-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                Choose How You Want to Learn
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card p-6 flex flex-col justify-between space-y-4 border-slate-200">
                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-slate-100 px-3 py-0.5 text-xs font-extrabold text-slate-700">
                      Option A — Solo Self-Paced
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Follow the path on my own
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Work through the prerequisite-ordered steps above at your own pace using the
                      curated free courses and tutorials, marking each skill as Done as you go.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSoloOption}
                    className="btn-outline w-full justify-center"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Follow the path on my own
                  </button>
                </div>

                <div className="card p-6 flex flex-col justify-between space-y-4 bg-gradient-to-br from-primary-50/80 via-white to-secondary-50/60 border-primary-200">
                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-primary-100 px-3 py-0.5 text-xs font-extrabold text-primary-800">
                      Option B — 1-to-1 Peer Mentorship
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Match me with a real person
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Learn directly from peers who already use these skills in real projects—hear
                      the challenges they faced, how they solved them, and swap what you know!
                    </p>
                  </div>
                  <Link to="/matches" className="btn-primary w-full justify-center">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    Match me with a real person
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}
