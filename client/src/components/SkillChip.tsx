import { X } from 'lucide-react';

interface SkillChipProps {
  name: string;
  variant?: 'offered' | 'wanted' | 'neutral';
  onRemove?: () => void;
}

const variantClasses: Record<NonNullable<SkillChipProps['variant']>, string> = {
  offered: 'bg-primary-50 text-primary-800 border-primary-200',
  wanted: 'bg-secondary-50 text-secondary-800 border-secondary-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function SkillChip({ name, variant = 'neutral', onRemove }: SkillChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${variantClasses[variant]}`}
    >
      {name}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="rounded-full p-0.5 hover:bg-black/10 transition-colors"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
