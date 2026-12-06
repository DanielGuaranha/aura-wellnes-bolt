import { type ReactNode } from 'react';
import { Link } from '@/lib/router';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: { to: string; label: string };
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, backTo, actions }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {backTo && (
            <Link
              to={backTo.to}
              className="shrink-0 inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-primary-700 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5m0 0l7 7m-7-7l7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden sm:inline">{backTo.label}</span>
            </Link>
          )}
          <div className="min-w-0">
            <h1 className="font-display font-semibold text-lg text-neutral-900 truncate">{title}</h1>
            {subtitle && <p className="text-xs text-neutral-500 truncate">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="shrink-0 flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
