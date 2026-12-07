import type { ReactNode } from 'react';
import { Palette } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="bg-white border border-[#E6E2EE] rounded-2xl p-10 text-center max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-xl bg-[#F4F0FA] text-[#5B3FD9] flex items-center justify-center mx-auto mb-4">
        {icon || <Palette className="w-6 h-6" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-xl font-semibold text-[#1C1926]">{title}</h3>
      <p className="text-sm text-[#59536A] mt-2 leading-relaxed">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
