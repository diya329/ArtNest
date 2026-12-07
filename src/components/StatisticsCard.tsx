import type { ReactNode } from 'react';

interface StatisticsCardProps {
  label: string;
  value: number | string;
  subtitle?: string;
  icon: ReactNode;
  tint?: 'lavender' | 'mint' | 'peach' | 'cream';
}

export function StatisticsCard({
  label,
  value,
  subtitle,
  icon,
  tint = 'lavender',
}: StatisticsCardProps) {
  const iconBg =
    tint === 'mint'
      ? 'bg-[#EFF8F4] text-[#226B4F]'
      : tint === 'peach'
        ? 'bg-[#FDF3EE] text-[#B84F2A]'
        : tint === 'cream'
          ? 'bg-[#FEF9EC] text-[#9A6B16]'
          : 'bg-[#F4F0FA] text-[#5B3FD9]';

  return (
    <div className="bg-white border border-[#E6E2EE] rounded-2xl p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-[#59536A]">{label}</p>
        <p className="font-display text-3xl font-semibold text-[#1C1926] mt-1.5 tabular-nums">
          {value}
        </p>
        {subtitle && <p className="text-xs text-[#59536A] mt-1">{subtitle}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
    </div>
  );
}
