import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, X } from 'lucide-react';
import React, { useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { reviewsApi } from '../api/services';
import { useToast } from '../context/ToastContext';

interface ReviewModalProps {
  open: boolean;
  swapRequestId: number;
  peerHandle: string;
  onClose: () => void;
}

export function ReviewModal({ open, swapRequestId, peerHandle, onClose }: ReviewModalProps) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const reviewMutation = useMutation({
    mutationFn: reviewsApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['swaps'] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
      void queryClient.invalidateQueries({ queryKey: ['conversation-thread'] });
      void queryClient.invalidateQueries({ queryKey: ['public-profile', peerHandle] });
      showToast(`Review submitted for @${peerHandle}!`, 'success');
      setComment('');
      setRating(5);
      onClose();
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not submit review'), 'error');
    },
  });

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reviewMutation.mutate({
      swap_request_id: swapRequestId,
      rating,
      comment: comment.trim() || undefined,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <form onSubmit={handleSubmit} className="card max-w-md w-full p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="review-modal-title" className="text-lg font-extrabold text-slate-900">
            Review swap with @{peerHandle}
          </h2>
          <button
            type="button"
            aria-label="Close review modal"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-800 mb-2">Rating (1–5)</span>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Rate ${star} out of 5 stars`}
                aria-pressed={rating === star}
                onClick={() => setRating(star)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-7 w-7 ${
                    star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-sm font-bold text-slate-700">{rating}/5</span>
          </div>
        </div>

        <div>
          <label htmlFor="review-comment" className="block text-sm font-semibold text-slate-800 mb-1">
            Feedback for @{peerHandle}
          </label>
          <textarea
            id="review-comment"
            rows={4}
            maxLength={600}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share what you learned together and how helpful the exchange was..."
            className="input-field"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={reviewMutation.isPending}
            onClick={onClose}
            className="btn-outline"
          >
            Cancel
          </button>
          <button type="submit" disabled={reviewMutation.isPending} className="btn-primary">
            {reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </form>
    </div>
  );
}
