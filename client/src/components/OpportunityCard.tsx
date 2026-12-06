import { Award, Building2, ExternalLink, MapPin, Send, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OpportunityItem } from '../types';
import { SkillChip } from './SkillChip';

const sourceLabels: Record<OpportunityItem['source'], { label: string; style: string }> = {
  seeded: { label: 'Curated Africa/Remote', style: 'bg-slate-100 text-slate-700 border-slate-200' },
  api: { label: 'Remotive Live Feed', style: 'bg-sky-50 text-sky-800 border-sky-200' },
  user: { label: 'Community Posted', style: 'bg-amber-50 text-amber-800 border-amber-200' },
};

const typeBadgeStyles: Record<OpportunityItem['type'], string> = {
  job: 'bg-secondary-50 text-secondary-800 border-secondary-200',
  internship: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  gig: 'bg-primary-50 text-primary-800 border-primary-200',
  scholarship: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  hackathon: 'bg-purple-50 text-purple-800 border-purple-200',
};

export function OpportunityCard({
  opportunity,
  onRecommendClick,
}: {
  opportunity: OpportunityItem;
  onRecommendClick?: (opportunity: OpportunityItem) => void;
}) {
  const { fit } = opportunity;
  const srcInfo = sourceLabels[opportunity.source];
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (fit.fitPercent / 100) * circumference;

  return (
    <article className="card-interactive p-6 flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        {/* Recommended by @handle banner */}
        {opportunity.referrals_for_me.map((ref) => (
          <div
            key={ref.id}
            className="rounded-xl bg-gradient-to-r from-secondary-50 to-amber-50 border border-secondary-200 px-4 py-3 space-y-1"
          >
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-secondary-900">
              <Award className="h-4 w-4 text-secondary-700 shrink-0" aria-hidden="true" />
              <span>
                Recommended for you by{' '}
                <Link
                  to={`/u/${ref.recommender_handle}`}
                  className="underline hover:text-primary-700"
                >
                  @{ref.recommender_handle}
                </Link>
              </span>
            </div>
            {ref.reason && (
              <p className="text-xs text-slate-700 italic">&ldquo;{ref.reason}&rdquo;</p>
            )}
          </div>
        ))}

        {/* Header + Fit Ring */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                  typeBadgeStyles[opportunity.type]
                }`}
              >
                {opportunity.type}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${srcInfo.style}`}
              >
                {srcInfo.label}
              </span>
              {opportunity.posted_by_handle && (
                <Link
                  to={`/u/${opportunity.posted_by_handle}`}
                  className="text-xs font-semibold text-slate-500 hover:text-primary-700"
                >
                  by @{opportunity.posted_by_handle}
                </Link>
              )}
            </div>

            <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
              {opportunity.title}
            </h2>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              {opportunity.company && (
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {opportunity.company}
                </span>
              )}
              {opportunity.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {opportunity.location}
                </span>
              )}
            </div>
          </div>

          {/* SVG Fit % Ring */}
          <div
            aria-label={`${fit.fitPercent}% skill fit`}
            className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center"
          >
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48">
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="4.5"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke={fit.fitPercent >= 70 ? '#0d9488' : fit.fitPercent >= 40 ? '#d97706' : '#64748b'}
                strokeWidth="4.5"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-extrabold text-slate-900">
              {fit.fitPercent}%
            </span>
          </div>
        </div>

        {opportunity.description && (
          <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
            {opportunity.description}
          </p>
        )}

        {/* You Have / You Need Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-secondary-50/50 border border-secondary-100 p-3 space-y-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-secondary-800 block">
              You have ({fit.youHave.length})
            </span>
            {fit.youHave.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {fit.youHave.map((s) => (
                  <SkillChip key={s.id} name={s.name} variant="offered" />
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">None yet</p>
            )}
          </div>

          <div className="rounded-xl bg-amber-50/50 border border-amber-100 p-3 space-y-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 block">
              You need ({fit.youNeed.length})
            </span>
            {fit.youNeed.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {fit.youNeed.map((s) => (
                  <SkillChip key={s.id} name={s.name} variant="wanted" />
                ))}
              </div>
            ) : (
              <p className="text-xs text-secondary-800 font-semibold">All skills covered!</p>
            )}
          </div>
        </div>

        {/* Why this fits you explanation */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
          <Sparkles className="h-4 w-4 text-primary-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="font-bold text-slate-900">Why this fits you: </strong>
            {fit.explanation}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
        {onRecommendClick ? (
          <button
            type="button"
            onClick={() => onRecommendClick(opportunity)}
            className="btn-outline text-xs py-2 px-3.5"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Recommend someone
          </button>
        ) : (
          <div />
        )}

        <a
          href={opportunity.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary text-xs py-2 px-4"
        >
          View opportunity
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
