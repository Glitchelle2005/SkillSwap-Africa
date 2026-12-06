import { useMutation, useQuery } from '@tanstack/react-query';
import { Briefcase, Filter, Plus, Send, X } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { opportunitiesApi, referralsApi, skillsApi } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import { AppLayout } from '../components/Navbar';
import { OpportunityCard } from '../components/OpportunityCard';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../context/ToastContext';
import { OpportunityItem, OpportunityType } from '../types';

export function OpportunitiesPage() {
  const { showToast } = useToast();

  const [typeFilter, setTypeFilter] = useState<string>('');
  const [skillFilter, setSkillFilter] = useState<string>('');
  const [minFitFilter, setMinFitFilter] = useState<string>('0');

  const [referralOpp, setReferralOpp] = useState<OpportunityItem | null>(null);
  const [selectedPeerId, setSelectedPeerId] = useState<string>('');
  const [referralReason, setReferralReason] = useState('');

  const { data: skills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: () => skillsApi.list(),
  });

  const {
    data: opportunities = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['opportunities', typeFilter, skillFilter, minFitFilter],
    queryFn: () =>
      opportunitiesApi.list({
        type: (typeFilter || undefined) as OpportunityType | undefined,
        skill_id: skillFilter ? Number(skillFilter) : undefined,
        min_fit: Number(minFitFilter) || 0,
      }),
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['referral-connections'],
    queryFn: referralsApi.listConnections,
    enabled: Boolean(referralOpp),
  });

  const referMutation = useMutation({
    mutationFn: referralsApi.create,
    onSuccess: () => {
      showToast('Peer referral sent! They will see it on their dashboard and this listing.', 'success');
      setReferralOpp(null);
      setSelectedPeerId('');
      setReferralReason('');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not send referral'), 'error');
    },
  });

  const handleReferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralOpp || !selectedPeerId) return;
    referMutation.mutate({
      opportunity_id: referralOpp.id,
      recommended_id: Number(selectedPeerId),
      reason: referralReason.trim(),
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Matched Career Opportunities
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Jobs, internships, gigs, scholarships, and hackathons across Africa &amp; remote—sorted
              by your exact skill fit.
            </p>
          </div>
          <Link to="/opportunities/new" className="btn-primary text-xs self-start sm:self-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post an Opportunity
          </Link>
        </div>

        {/* Filters */}
        <section aria-label="Opportunity filters" className="card p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="opp-type" className="block text-xs font-bold text-slate-700 mb-1">
                <Filter className="h-3.5 w-3.5 inline mr-1" aria-hidden="true" />
                Opportunity type
              </label>
              <select
                id="opp-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="input-field py-2 text-sm"
              >
                <option value="">All types</option>
                <option value="job">Jobs</option>
                <option value="internship">Internships</option>
                <option value="gig">Contract Gigs</option>
                <option value="scholarship">Scholarships</option>
                <option value="hackathon">Hackathons</option>
              </select>
            </div>

            <div>
              <label htmlFor="opp-skill" className="block text-xs font-bold text-slate-700 mb-1">
                Required skill
              </label>
              <select
                id="opp-skill"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="input-field py-2 text-sm"
              >
                <option value="">All skills</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="opp-minfit" className="block text-xs font-bold text-slate-700 mb-1">
                Minimum skill fit
              </label>
              <select
                id="opp-minfit"
                value={minFitFilter}
                onChange={(e) => setMinFitFilter(e.target.value)}
                className="input-field py-2 text-sm"
              >
                <option value="0">Any fit (0%+)</option>
                <option value="25">25%+ fit</option>
                <option value="50">50%+ fit</option>
                <option value="75">75%+ fit</option>
                <option value="100">100% full fit</option>
              </select>
            </div>
          </div>
        </section>

        {/* Listings */}
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError ? (
          <EmptyState
            icon={Briefcase}
            title="Could not load opportunities"
            description={extractErrorMessage(error, 'Failed to fetch opportunities.')}
          />
        ) : opportunities.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No opportunities match your current filters"
            description="Lower the minimum fit threshold or clear filters to explore more roles."
            actionLabel="Post an Opportunity"
            actionTo="/opportunities/new"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {opportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                onRecommendClick={(target) => {
                  setReferralOpp(target);
                  setSelectedPeerId('');
                  setReferralReason('');
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recommend Someone Modal */}
      {referralOpp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="refer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <form onSubmit={handleReferSubmit} className="card max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="refer-modal-title" className="text-lg font-extrabold text-slate-900">
                  Recommend a Swap Partner
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{referralOpp.title}</p>
              </div>
              <button
                type="button"
                aria-label="Close referral modal"
                onClick={() => setReferralOpp(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {connections.length === 0 ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-2">
                <p className="font-semibold">
                  You don&apos;t have any accepted skill swaps yet.
                </p>
                <p>
                  Referrals are reserved for peers you have connected and learned with through an
                  accepted swap.
                </p>
                <Link to="/matches" className="inline-block font-bold underline">
                  Find a swap partner &rarr;
                </Link>
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="refer-peer"
                    className="block text-sm font-semibold text-slate-800 mb-1"
                  >
                    Choose an accepted swap connection
                  </label>
                  <select
                    id="refer-peer"
                    required
                    value={selectedPeerId}
                    onChange={(e) => setSelectedPeerId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select @handle...</option>
                    {connections.map((c) => (
                      <option key={c.id} value={c.id}>
                        @{c.handle} ({c.experience_level || 'member'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="refer-reason"
                    className="block text-sm font-semibold text-slate-800 mb-1"
                  >
                    Why is this role a great fit for them?
                  </label>
                  <textarea
                    id="refer-reason"
                    required
                    minLength={5}
                    maxLength={400}
                    rows={3}
                    value={referralReason}
                    onChange={(e) => setReferralReason(e.target.value)}
                    placeholder="e.g. Strong React developer—built clean, accessible components during our swap."
                    className="input-field"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={referMutation.isPending}
                    onClick={() => setReferralOpp(null)}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      referMutation.isPending ||
                      !selectedPeerId ||
                      referralReason.trim().length < 5
                    }
                    className="btn-primary"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {referMutation.isPending ? 'Sending...' : 'Send Referral'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </AppLayout>
  );
}
