'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

/**
 * Campo de texto reutilizable con soporte para etiqueta, ayuda, error e iconos.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, rightSlot, id, className = '', ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-800 dark:text-zinc-200"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
          >
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={[
            'h-11 w-full rounded-xl border bg-[#FAFAFA] px-3.5 text-sm font-medium text-[#121316] placeholder:text-slate-400',
            'transition-colors outline-none',
            'focus:bg-white focus:ring-2 focus:ring-[#00D2D3]/25',
            'disabled:cursor-not-allowed disabled:opacity-60',
            'dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900',
            error
              ? 'border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500/60 dark:bg-red-950/20'
              : 'border-slate-200 focus:border-[#0891B2] dark:border-white/[0.1] dark:focus:border-[#00D2D3]',
            leftIcon ? 'pl-10' : '',
            rightSlot ? 'pr-11' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />

        {rightSlot && (
          <span className="absolute top-1/2 right-2.5 -translate-y-1/2">
            {rightSlot}
          </span>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-slate-500 dark:text-zinc-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

