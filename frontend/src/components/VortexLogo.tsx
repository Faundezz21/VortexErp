interface VortexLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

export default function VortexLogo({ size = 'md', showSubtitle = false }: VortexLogoProps) {
  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-[15px]',
    lg: 'text-lg',
  };

  return (
    <div className="flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSizes[size]} shrink-0`}
      >
        <rect
          width="64"
          height="64"
          rx="14"
          className="fill-zinc-950 dark:fill-white"
        />
        <path
          d="M16 18L32 48L48 18H40.5L32 34.5L23.5 18H16Z"
          className="fill-white dark:fill-zinc-950"
        />
        <path
          d="M27.5 18L32 26.5L36.5 18H27.5Z"
          className="fill-zinc-400 dark:fill-zinc-500"
        />
      </svg>
      <div className="leading-tight">
        <div
          className={`font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 ${titleSizes[size]}`}
        >
          Vortex<span className="font-normal text-zinc-500 dark:text-zinc-400">ERP</span>
        </div>
        {showSubtitle && (
          <div className="text-[11px] font-medium text-zinc-400">
            Logística & Distribución
          </div>
        )}
      </div>
    </div>
  );
}
