import { type ReactNode } from 'react';
import { initialsOf } from '@/lib/format';

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const dims = SIZES[size];
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${dims} rounded-full object-cover ring-2 ring-white ${className}`}
      />
    );
  }
  return (
    <div
      className={`${dims} rounded-full bg-primary-100 text-primary-800 font-semibold flex items-center justify-center ring-2 ring-white ${className}`}
      aria-hidden
    >
      {initialsOf(name)}
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  tone?: 'primary' | 'warning' | 'error' | 'accent' | 'neutral' | 'success';
  className?: string;
}

const TONES = {
  primary: 'bg-primary-100 text-primary-800',
  warning: 'bg-warning-50 text-warning-700 border border-warning-500/30',
  error: 'bg-error-50 text-error-700 border border-error-500/30',
  accent: 'bg-accent-100 text-accent-800',
  neutral: 'bg-neutral-100 text-neutral-700',
  success: 'bg-success-50 text-success-700 border border-success-500/30',
};

export function Badge({ children, tone = 'primary', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Carregando"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
      <div className="h-14 w-14 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400">
        {icon}
      </div>
      <div>
        <p className="font-semibold text-neutral-800">{title}</p>
        <p className="text-sm text-neutral-500 mt-1 max-w-sm">{description}</p>
      </div>
      {action}
    </div>
  );
}
