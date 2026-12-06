import { useState } from 'react';

interface AvatarProps {
  handle: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

const palette = [
  'bg-primary-100 text-primary-800 border-primary-200',
  'bg-secondary-100 text-secondary-800 border-secondary-200',
  'bg-amber-100 text-amber-900 border-amber-200',
  'bg-teal-100 text-teal-900 border-teal-200',
  'bg-slate-200 text-slate-800 border-slate-300',
];

function getInitials(handle: string): string {
  const clean = handle.replace(/^@/, '').trim();
  const parts = clean.split(/[_-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase() || 'SS';
}

export function Avatar({ handle, avatarUrl, size = 'md' }: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const colorIdx =
    handle.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % palette.length;

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={`@${handle.replace(/^@/, '')}`}
        onError={() => setImgError(true)}
        className={`${sizeClasses[size]} rounded-full object-cover border border-slate-200 shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={`@${handle.replace(/^@/, '')}`}
      className={`${sizeClasses[size]} ${palette[colorIdx]} inline-flex items-center justify-center rounded-full border font-bold shrink-0 select-none`}
    >
      {getInitials(handle)}
    </div>
  );
}
