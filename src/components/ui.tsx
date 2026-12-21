import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost';
  size?: 'md' | 'lg' | 'xl';
};

export function Button({
  variant = 'primary',
  size = 'lg',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${variant === 'primary' ? 'btn-primary' : 'btn-ghost'} btn-${size} ${className}`}
      {...props}
    />
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}) {
  return (
    <header className="mb-4 flex items-start gap-3">
      {onBack && (
        <button
          onClick={onBack}
          aria-label="Volver"
          className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white/70 text-lg dark:border-white/15 dark:bg-white/10"
        >
          ←
        </button>
      )}
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-extrabold leading-tight">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-black/60 dark:text-white/60">{subtitle}</p>
        )}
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
    <p role="alert" className="mt-1 text-sm font-semibold text-rose-500">
      {children}
    </p>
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-md animate-slideIn overflow-y-auto rounded-t-3xl bg-[#fdf6ec] p-5 pb-8 dark:bg-[#111731]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="truncate text-xl font-extrabold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-lg dark:bg-white/10"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
