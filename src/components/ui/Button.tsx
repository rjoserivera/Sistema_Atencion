'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#121316] text-white border border-[#121316] hover:bg-[#1E2228] dark:bg-zinc-100 dark:text-[#121316] dark:border-zinc-100 dark:hover:bg-white',
  secondary:
    'bg-[#00D2D3] text-[#121316] border border-[#00D2D3] hover:bg-[#0891B2] hover:border-[#0891B2] hover:text-white dark:bg-[#00D2D3] dark:text-[#121316] dark:border-[#00D2D3] dark:hover:bg-[#3CE0E1]',
  outline:
    'bg-white text-[#121316] border border-slate-200 hover:bg-[#FAFAFA] hover:border-slate-300 dark:bg-[#111113] dark:text-zinc-100 dark:border-white/[0.12] dark:hover:bg-zinc-800',
  ghost:
    'bg-transparent text-slate-700 border border-transparent hover:bg-slate-100 hover:text-[#121316] dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100',
  danger:
    'bg-red-600 text-white border border-red-600 hover:bg-red-700 dark:bg-red-500 dark:text-white dark:border-red-500 dark:hover:bg-red-400',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-5 text-sm rounded-xl gap-2',
};

/**
 * Botón reutilizable del sistema AgendaSimple.
 * Soporta variantes de color, tamaños, estado de carga e iconos.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-semibold transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2D3] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#09090B]',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}

