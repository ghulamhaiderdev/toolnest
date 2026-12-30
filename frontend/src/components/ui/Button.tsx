import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-on-brand shadow-[0_8px_18px_-8px_rgb(var(--brand)/.8)] hover:-translate-y-0.5 hover:bg-brand-strong hover:shadow-pop active:translate-y-0',
  secondary: 'border border-line bg-surface text-ink shadow-sm hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand-soft hover:text-brand active:translate-y-0',
  ghost: 'text-ink hover:bg-sunken hover:text-brand',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className, type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all duration-200',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...rest}
    />
  );
}
