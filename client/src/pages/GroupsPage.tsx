import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Plus, Users, X } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { groupsApi } from '../api/services';
import { EmptyState } from '../components/EmptyState';
import { AppLayout } from '../components/Navbar';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../context/ToastContext';

export function GroupsPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const {
    data: groups = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['groups'],
    queryFn: groupsApi.list,
  });

  const createMutation = useMutation({
    mutationFn: groupsApi.create,
    onSuccess: (created) => {
      setCreateOpen(false);
      setName('');
      setDescription('');
      void queryClient.invalidateQueries({ queryKey: ['groups'] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      showToast(`Group "${created.name}" created!`, 'success');
      navigate(`/groups/${created.id}`);
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not create group'), 'error'),
  });

  const joinMutation = useMutation({
    mutationFn: groupsApi.join,
    onSuccess: (joined) => {
      void queryClient.invalidateQueries({ queryKey: ['groups'] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      showToast(`Joined "${joined.name}"!`, 'success');
      navigate(`/groups/${joined.id}`);
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not join group'), 'error'),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setFormError('Group name must be at least 3 characters.');
      return;
    }
    setFormError(null);
    createMutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Peer Study &amp; Feedback Groups
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Collaborate with fellow learners, critique projects, and share resources inside shared
              group discussions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-primary text-xs self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Group
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError ? (
          <EmptyState
            icon={Users}
            title="Could not load groups"
            description={extractErrorMessage(error, 'Failed to fetch peer groups.')}
          />
        ) : groups.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No peer study groups yet"
            description="Start the first study circle for your city or skill track!"
            actionLabel="Create Group"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups.map((group) => (
              <article
                key={group.id}
                className="card-interactive p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-50 text-secondary-700 border border-secondary-200">
                        <Users className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-900">{group.name}</h2>
                        <p className="text-xs text-slate-500">
                          Created by @{group.creator_handle} &bull; {group.member_count}{' '}
                          {group.member_count === 1 ? 'member' : 'members'}
                        </p>
                      </div>
                    </div>

                    {group.is_member && (
                      <span className="rounded-full bg-secondary-50 border border-secondary-200 px-2.5 py-0.5 text-[11px] font-bold text-secondary-800">
                        Joined
                      </span>
                    )}
                  </div>

                  {group.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">{group.description}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <Link
                    to={`/groups/${group.id}`}
                    className="text-xs font-bold text-slate-700 hover:text-primary-700 inline-flex items-center gap-1"
                  >
                    View members &amp; details
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {group.is_member ? (
                    <Link to={`/groups/${group.id}`} className="btn-secondary text-xs py-2 px-3.5">
                      Open Discussion
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={joinMutation.isPending}
                      onClick={() => joinMutation.mutate(group.id)}
                      className="btn-primary text-xs py-2 px-4"
                    >
                      Join Group
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-group-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <form onSubmit={handleCreate} className="card max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="create-group-title" className="text-lg font-extrabold text-slate-900">
                Create a Peer Group
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setCreateOpen(false)}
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
              <label htmlFor="grp-name" className="block text-sm font-semibold text-slate-800 mb-1">
                Group name *
              </label>
              <input
                id="grp-name"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kigali & East Africa UI/UX Critique Circle"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="grp-desc" className="block text-sm font-semibold text-slate-800 mb-1">
                Description
              </label>
              <textarea
                id="grp-desc"
                rows={3}
                maxLength={600}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will members build, discuss, or review together?"
                className="input-field"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={createMutation.isPending}
                onClick={() => setCreateOpen(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={createMutation.isPending} className="btn-primary">
                {createMutation.isPending ? 'Creating...' : 'Create Group'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  );
}
