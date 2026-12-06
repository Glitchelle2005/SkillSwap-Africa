import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, MessageSquare, Repeat, Star, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { swapsApi } from '../api/services';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { MatchScoreBadge } from '../components/MatchScoreBadge';
import { AppLayout } from '../components/Navbar';
import { ReviewModal } from '../components/ReviewModal';
import { CardSkeleton } from '../components/Skeleton';
import { useToast } from '../context/ToastContext';
import { SwapRequestItem, SwapStatus } from '../types';

const statusBadgeStyles: Record<SwapStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  accepted: 'bg-secondary-50 text-secondary-800 border-secondary-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function SwapRequestsPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const [confirmTarget, setConfirmTarget] = useState<{
    swap: SwapRequestItem;
    action: 'reject' | 'cancel';
  } | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    swapId: number;
    peerHandle: string;
  } | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['swaps'],
    queryFn: () => swapsApi.list(),
  });

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['swaps'] });
    void queryClient.invalidateQueries({ queryKey: ['matches'] });
    void queryClient.invalidateQueries({ queryKey: ['conversations'] });
  };

  const acceptMutation = useMutation({
    mutationFn: swapsApi.accept,
    onSuccess: (swap) => {
      invalidateAll();
      showToast(
        `Swap with @${swap.sender.handle} accepted! Messaging is now unlocked.`,
        'success',
      );
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not accept swap'), 'error'),
  });

  const rejectMutation = useMutation({
    mutationFn: swapsApi.reject,
    onSuccess: () => {
      setConfirmTarget(null);
      invalidateAll();
      showToast('Swap request declined', 'info');
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not reject swap'), 'error'),
  });

  const cancelMutation = useMutation({
    mutationFn: swapsApi.cancel,
    onSuccess: () => {
      setConfirmTarget(null);
      invalidateAll();
      showToast('Swap request cancelled', 'info');
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not cancel swap'), 'error'),
  });

  const received = data?.received ?? [];
  const sent = data?.sent ?? [];
  const list = tab === 'received' ? received : sent;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Swap Requests</h1>
            <p className="text-sm text-slate-600 mt-1">
              Accepting a request unlocks a private 1-to-1 conversation in your Inbox.
            </p>
          </div>
          <Link to="/matches" className="btn-primary text-xs self-start sm:self-auto">
            Find More Matches
          </Link>
        </div>

        {/* Tabs */}
        <div role="tablist" aria-label="Swap request tabs" className="flex gap-2 border-b border-slate-200 pb-px">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'received'}
            onClick={() => setTab('received')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === 'received'
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Received ({received.length})
            {(data?.pendingReceivedCount ?? 0) > 0 && (
              <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[11px] font-bold text-white">
                {data!.pendingReceivedCount} new
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sent'}
            onClick={() => setTab('sent')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === 'sent'
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Sent ({sent.length})
          </button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : isError ? (
          <EmptyState
            icon={Repeat}
            title="Could not load swap requests"
            description={extractErrorMessage(error, 'Failed to fetch swap requests.')}
          />
        ) : list.length === 0 ? (
          <EmptyState
            icon={Repeat}
            title={tab === 'received' ? 'No received swap requests yet' : 'No sent swap requests yet'}
            description="Browse complementary skill matches to start a 1-to-1 peer learning exchange."
            actionLabel="Browse Matches"
            actionTo="/matches"
          />
        ) : (
          <div className="space-y-4">
            {list.map((swap) => {
              const peer = tab === 'received' ? swap.sender : swap.receiver;
              return (
                <article key={swap.id} className="card p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <Link to={`/u/${peer.handle}`} className="flex items-center gap-3 group">
                      <Avatar handle={peer.handle} avatarUrl={peer.avatar_url} size="md" />
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900 group-hover:text-primary-700">
                          @{peer.handle}
                        </h2>
                        <p className="text-xs text-slate-500 capitalize">
                          {peer.experience_level || 'Member'} &bull;{' '}
                          {new Date(swap.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </Link>

                    <div className="flex items-center gap-2">
                      <MatchScoreBadge score={swap.match_score} />
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${
                          statusBadgeStyles[swap.status]
                        }`}
                      >
                        {swap.status}
                      </span>
                    </div>
                  </div>

                  {swap.intro_message && (
                    <blockquote className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-sm text-slate-700 italic">
                      &ldquo;{swap.intro_message}&rdquo;
                    </blockquote>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <Link
                      to={`/u/${peer.handle}`}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      View @{peer.handle}&apos;s profile
                    </Link>

                    <div className="flex items-center gap-2">
                      {tab === 'received' && swap.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={acceptMutation.isPending}
                            onClick={() => acceptMutation.mutate(swap.id)}
                            className="btn-secondary text-xs py-2 px-3.5"
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmTarget({ swap, action: 'reject' })}
                            className="btn-outline text-xs py-2 px-3.5 text-red-600 hover:bg-red-50 border-red-200"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Decline
                          </button>
                        </>
                      )}

                      {tab === 'sent' && swap.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => setConfirmTarget({ swap, action: 'cancel' })}
                          className="btn-outline text-xs py-2 px-3.5"
                        >
                          Cancel Request
                        </button>
                      )}

                      {swap.status === 'accepted' && (
                        <>
                          {!swap.has_reviewed && (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewTarget({ swapId: swap.id, peerHandle: peer.handle })
                              }
                              className="btn-outline text-xs py-2 px-3.5"
                            >
                              <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                              Leave Review
                            </button>
                          )}
                          <Link
                            to={
                              swap.conversation_id
                                ? `/inbox?conversation=${swap.conversation_id}`
                                : '/inbox'
                            }
                            className="btn-primary text-xs py-2 px-3.5"
                          >
                            <MessageSquare className="h-4 w-4" aria-hidden="true" />
                            Open Conversation
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.action === 'reject' ? 'Decline swap request?' : 'Cancel swap request?'
        }
        description={
          confirmTarget?.action === 'reject'
            ? `Are you sure you want to decline @${confirmTarget.swap.sender.handle}'s swap request?`
            : `Are you sure you want to cancel your pending swap request to @${confirmTarget?.swap.receiver.handle}?`
        }
        confirmLabel={confirmTarget?.action === 'reject' ? 'Decline' : 'Cancel request'}
        danger
        isPending={rejectMutation.isPending || cancelMutation.isPending}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (!confirmTarget) return;
          if (confirmTarget.action === 'reject') {
            rejectMutation.mutate(confirmTarget.swap.id);
          } else {
            cancelMutation.mutate(confirmTarget.swap.id);
          }
        }}
      />

      {reviewTarget && (
        <ReviewModal
          open={Boolean(reviewTarget)}
          swapRequestId={reviewTarget.swapId}
          peerHandle={reviewTarget.peerHandle}
          onClose={() => setReviewTarget(null)}
        />
      )}
    </AppLayout>
  );
}
