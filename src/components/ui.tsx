import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowLeft, Check, Close } from './icons';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'quiet' | 'danger';
  size?: 'md' | 'lg' | 'xl';
};

// Nombres completos: con `btn-${size}` Tailwind no ve las clases y las elimina.
const VARIANT_CLASS = {
  primary: 'btn-primary',
  ghost: 'btn-ghost',
  quiet: 'btn-quiet',
  danger: 'btn-danger',
} as const;

const SIZE_CLASS = {
  md: 'btn-md',
  lg: 'btn-lg',
  xl: 'btn-xl',
} as const;

export function Button({
  variant = 'primary',
  size = 'lg',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${className}`}
      {...props}
    />
  );
}

export function IconButton({
  label,
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line/15 bg-surface text-muted transition active:scale-95 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  meta,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  meta?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 -mx-4 mb-3 border-b border-line/60 bg-paper/85 px-4 pb-3 pt-2 backdrop-blur-md">
      <div className="flex items-center gap-3">
        {onBack && (
          <IconButton label="Volver" onClick={onBack}>
            <ArrowLeft size={22} />
          </IconButton>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[1.35rem] font-extrabold leading-tight">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 text-sm leading-snug text-muted [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">
              {subtitle}
            </p>
          )}
        </div>
        {meta}
      </div>
    </header>
  );
}

export function Screen({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <main className={`app-shell ${className}`}>{children}</main>;
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-[#b3261e] animate-shake">
      <span className="mt-[3px] block h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </p>
  );
}

export function Progress({ value, tone = 'accent' }: { value: number; tone?: 'accent' | 'ok' }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${
          tone === 'ok' ? 'bg-emerald-600' : 'bg-accent'
        }`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Avatar({
  name,
  done = false,
  size = 'md',
}: {
  name: string;
  done?: boolean;
  size?: 'sm' | 'md';
}) {
  const dim = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${dim} ${
        done ? 'bg-emerald-600 text-white' : 'bg-accent-soft text-accent-ink'
      }`}
    >
      {done ? <Check size={18} /> : name.charAt(0).toUpperCase()}
    </span>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#14110f]/55 backdrop-blur-[2px] animate-fadeIn">
      <div
        className="max-h-[92dvh] w-full max-w-md animate-sheetIn overflow-y-auto rounded-t-[1.75rem] border-t border-line/15 bg-surface p-5"
        style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-ink/15" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="truncate text-xl font-extrabold">{title}</h2>
          <IconButton label="Cerrar" onClick={onClose} className="border-transparent bg-ink/5">
            <Close size={20} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}
