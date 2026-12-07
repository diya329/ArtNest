import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-[#59536A]" role="status">
      <Loader2 className="w-7 h-7 animate-spin text-[#5B3FD9]" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
