interface StatusBadgeProps {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger';
}

export default function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  const dotColors = {
    neutral: 'bg-zinc-400',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
  };

  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200">
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[tone]}`} />
      {label}
    </span>
  );
}
