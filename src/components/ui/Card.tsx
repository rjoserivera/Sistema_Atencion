import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

/**
 * Contenedor visual base con bordes sutiles, compatible con modo claro y oscuro.
 */
export function Card({ padded = true, className = '', children, ...props }: CardProps) {
  return (
    <div
      className={[
        'rounded-2xl border border-slate-200/90 bg-white shadow-sm',
        'dark:border-white/[0.08] dark:bg-[#111113]',
        padded ? 'p-6' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export function CardHeader({
  title,
  description,
  action,
  className = '',
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={['flex items-start justify-between gap-4', className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      <div className="space-y-1">
        <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-zinc-50">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-slate-500 dark:text-zinc-400">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardContent({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={['mt-4', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={[
        'mt-5 flex items-center justify-end gap-2 border-t border-slate-200/80 pt-4 dark:border-white/[0.07]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

