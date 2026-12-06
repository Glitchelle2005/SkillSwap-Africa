import { LucideIcon } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  children?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-3">
      <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600 border border-primary-100">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <div className="pt-1">
          <Link to={actionTo} className="btn-primary text-xs">
            {actionLabel}
          </Link>
        </div>
      )}
      {actionLabel && onAction && !actionTo && (
        <div className="pt-1">
          <button type="button" onClick={onAction} className="btn-primary text-xs">
            {actionLabel}
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
