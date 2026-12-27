import type { HTMLAttributes } from 'react';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral:
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/[0.1] dark:bg-zinc-800 dark:text-zinc-300',
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300',
  warning:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  danger:
    'border-red-200 bg-red-50 text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300',
  info:
    'border-[#00D2D3]/35 bg-[#00D2D3]/10 text-[#0891B2] dark:border-[#00D2D3]/30 dark:bg-[#00D2D3]/15 dark:text-[#5CE8E9]',
};

const dotClasses: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-500 dark:bg-zinc-400',
  success: 'bg-emerald-600 dark:bg-emerald-400',
  warning: 'bg-amber-500 dark:bg-amber-400',
  danger: 'bg-red-600 dark:bg-red-400',
  info: 'bg-[#0891B2] dark:bg-[#00D2D3]',
};

/**
 * Etiqueta compacta para estados de citas, notificaciones o categorías.
 */
export function Badge({
  variant = 'neutral',
  dot = false,
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${dotClasses[variant]}`}
        />
      )}
      {children}
    </span>
  );
}

