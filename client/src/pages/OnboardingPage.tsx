import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { usersApi } from '../api/services';
import { SkillMultiSelect } from '../components/SkillMultiSelect';
import { Stepper } from '../components/Stepper';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ExperienceLevel } from '../types';

const STEPS = ['Bio & Level', 'Skills I Offer', 'Skills I Want'];

export function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [bio, setBio] = useState(user?.bio || '');
  const [level, setLevel] = useState<ExperienceLevel>(user?.experience_level || 'beginner');
  const [offeredIds, setOfferedIds] = useState<number[]>(
    () => user?.offered_skills.map((s) => s.id) || [],
  );
  const [wantedIds, setWantedIds] = useState<number[]>(
    () => user?.wanted_skills.map((s) => s.id) || [],
  );
  const [stepError, setStepError] = useState<string | null>(null);

  const onboardingMutation = useMutation({
    mutationFn: usersApi.completeOnboarding,
    onSuccess: (updated) => {
      updateUser(updated);
      showToast('Profile complete! Welcome to SkillSwap Africa.', 'success');
      navigate('/dashboard', { replace: true });
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Failed to save onboarding'), 'error');
    },
  });

  const handleNext = () => {
    setStepError(null);
    if (step === 0) {
      if (bio.trim().length < 10) {
        setStepError('Please write at least 10 characters in your bio so peers know your background.');
        return;
      }
      setStep(1);
      return;
    }
    if (step === 1) {
      if (offeredIds.length === 0) {
        setStepError('Select at least one skill you can offer to peers.');
        return;
      }
      setStep(2);
      return;
    }
    if (wantedIds.length === 0) {
      setStepError('Select at least one skill you want to learn.');
      return;
    }
    onboardingMutation.mutate({
      bio: bio.trim(),
      experience_level: level,
      offered_skill_ids: offeredIds,
      wanted_skill_ids: wantedIds,
    });
  };

  return (
    <div className="min-h-screen bg-surface-muted py-10 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
            Welcome, @{user?.handle}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Set up your skill exchange profile
          </h1>
          <p className="text-sm text-slate-600">
            This powers your career path suggestions, learning path, and 1-to-1 peer match scores.
          </p>
        </div>

        <div className="card p-6 sm:p-8 space-y-6">
          <Stepper steps={STEPS} currentStep={step} />

          {stepError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
            >
              {stepError}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="onboard-bio" className="block text-sm font-semibold text-slate-800 mb-1">
                  Short bio
                </label>
                <textarea
                  id="onboard-bio"
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="e.g. Junior graphic designer in Nairobi passionate about clean mobile layouts and eager to learn React & frontend development."
                  className="input-field"
                />
                <p className="mt-1 text-xs text-slate-500">{bio.trim().length}/500 characters</p>
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-2">
                  Overall experience level
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        value: 'beginner',
                        title: 'Beginner',
                        desc: 'Building foundational skills & first projects',
                      },
                      {
                        value: 'intermediate',
                        title: 'Intermediate',
                        desc: 'Comfortable shipping projects & pairing',
                      },
                      {
                        value: 'advanced',
                        title: 'Advanced',
                        desc: 'Production experience & mentoring others',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setLevel(opt.value)}
                      aria-pressed={level === opt.value}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        level === opt.value
                          ? 'border-primary-600 bg-primary-50/70 ring-2 ring-primary-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <SkillMultiSelect
              label="Which skills can you offer or share with others?"
              helperText="Even if you are a beginner in tech, skills like Excel, Technical Writing, HTML, or Graphic Design are valuable to peers!"
              selectedIds={offeredIds}
              onChange={setOfferedIds}
              variant="offered"
              excludeIds={wantedIds}
            />
          )}

          {step === 2 && (
            <SkillMultiSelect
              label="Which skills do you want to learn next?"
              helperText="We will automatically fill in any missing prerequisites in topological order and find peers who offer these skills."
              selectedIds={wantedIds}
              onChange={setWantedIds}
              variant="wanted"
              excludeIds={offeredIds}
            />
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setStepError(null);
                  setStep((s) => s - 1);
                }}
                className="btn-outline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              disabled={onboardingMutation.isPending}
              onClick={handleNext}
              className="btn-primary"
            >
              {step < 2 ? (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              ) : onboardingMutation.isPending ? (
                'Saving profile...'
              ) : (
                <>
                  Finish &amp; Go to Dashboard
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
