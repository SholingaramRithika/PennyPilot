// Shared class strings so every form control and surface looks the same.
export const inputClass =
  'w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-fg placeholder:text-fg-muted/70 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-50';

export const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-fg-muted';

export const panelClass =
  'rounded-2xl border border-line bg-surface shadow-card backdrop-blur-xl';

export const iconButtonClass =
  'inline-flex h-9 w-9 items-center justify-center rounded-xl text-fg-muted transition hover:bg-line/60 hover:text-fg focus-visible:outline-accent';

// Dropdowns that size to their content (inputClass forces full width).
export const selectClass = inputClass.replace('w-full ', '');
