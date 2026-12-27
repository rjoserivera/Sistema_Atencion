import type { HTMLAttributes, ReactNode } from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant;
  title?: ReactNode;
  icon?: ReactNode;
}

const variantClasses: Record<AlertVariant, string> = {
  info:
    'border-[#00D2D3]/35 bg-[#00D2D3]/10 text-[#121316] dark:border-[#00D2D3]/25 dark:bg-[#00D2D3]/10 dark:text-[#CCF4F5]',
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200',
  warning:
    'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200',
  danger:
    'border-red-200 bg-red-50 text-red-800 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300',
};

/**
 * Mensaje destacado de retroalimentación (información, éxito, advertencia o error).
 */
export function Alert({
  variant = 'info',
  title,
  icon,
  role,
  className = '',
  children,
  ...props
}: AlertProps) {
  const computedRole = role ?? (variant === 'danger' ? 'alert' : 'status');

  return (
    <div
      role={computedRole}
      className={[
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed',
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'opacity-90' : ''}>{children}</div>
      </div>
    </div>
  );
}

