import { Sparkles } from 'lucide-react';

interface MatchScoreBadgeProps {
  score: number;
  isMutual?: boolean;
}

export function MatchScoreBadge({ score, isMutual }: MatchScoreBadgeProps) {
  const tone =
    score >= 80
      ? 'bg-secondary-50 text-secondary-800 border-secondary-300'
      : score >= 58
        ? 'bg-primary-50 text-primary-800 border-primary-300'
        : 'bg-slate-100 text-slate-700 border-slate-300';

  return (
    <span
      title={isMutual ? 'Two-way mutual skill exchange' : 'One-way skill match'}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${tone}`}
    >
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      {score}% Match
    </span>
  );
}
