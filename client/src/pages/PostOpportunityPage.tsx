import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { opportunitiesApi } from '../api/services';
import { AppLayout } from '../components/Navbar';
import { SkillMultiSelect } from '../components/SkillMultiSelect';
import { useToast } from '../context/ToastContext';
import { OpportunityType } from '../types';

export function PostOpportunityPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [type, setType] = useState<OpportunityType>('job');
  const [location, setLocation] = useState('Nairobi, Kenya / Remote');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [skillIds, setSkillIds] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: opportunitiesApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      showToast('Opportunity published for the community!', 'success');
      navigate('/opportunities');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Failed to post opportunity'), 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.');
      return;
    }
    const cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      setFormError('Original listing URL must start with http:// or https://.');
      return;
    }
    if (skillIds.length === 0) {
      setFormError('Please select at least one required skill so learners see accurate fit scores.');
      return;
    }

    createMutation.mutate({
      title: title.trim(),
      company: company.trim() || undefined,
      type,
      location: location.trim() || undefined,
      url: cleanUrl,
      description: description.trim() || undefined,
      skill_ids: skillIds,
    });
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Opportunities
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Share an Opportunity
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Post a vetted job, internship, gig, scholarship, or hackathon for SkillSwap Africa
              learners.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-8 space-y-5">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="opp-title" className="block text-sm font-semibold text-slate-800 mb-1">
                Role or opportunity title *
              </label>
              <input
                id="opp-title"
                type="text"
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Junior React & TypeScript Engineer"
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="opp-company"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Company or organization
              </label>
              <input
                id="opp-company"
                type="text"
                maxLength={100}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Paystack / iHub Nairobi"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="opp-create-type"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Opportunity type *
              </label>
              <select
                id="opp-create-type"
                value={type}
                onChange={(e) => setType(e.target.value as OpportunityType)}
                className="input-field"
              >
                <option value="job">Job</option>
                <option value="internship">Internship</option>
                <option value="gig">Contract / Freelance Gig</option>
                <option value="scholarship">Scholarship</option>
                <option value="hackathon">Hackathon</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="opp-location"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                Location
              </label>
              <input
                id="opp-location"
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Nairobi, Kenya / Remote Africa"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="opp-url" className="block text-sm font-semibold text-slate-800 mb-1">
              Original listing URL (http/https) *
            </label>
            <input
              id="opp-url"
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://company.com/careers/role"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="opp-desc" className="block text-sm font-semibold text-slate-800 mb-1">
              Short summary
            </label>
            <textarea
              id="opp-desc"
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight what the role involves and why it is great for peers..."
              className="input-field"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <SkillMultiSelect
              label="Required Skills *"
              helperText="Used to compute each member's personalized fit % and explanation"
              selectedIds={skillIds}
              onChange={setSkillIds}
              variant="offered"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Link to="/opportunities" className="btn-outline">
              Cancel
            </Link>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {createMutation.isPending ? 'Publishing...' : 'Publish Opportunity'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
