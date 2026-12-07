import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import type { ToastItem } from '../context/ToastContext';

interface ToastNotificationsProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastNotifications({ toasts, onDismiss }: ToastNotificationsProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
        const iconColor =
          toast.tone === 'success'
            ? 'text-[#15803D]'
            : toast.tone === 'error'
              ? 'text-[#B91C1C]'
              : 'text-[#5B3FD9]';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 bg-white border border-[#E6E2EE] rounded-xl p-4 shadow-md transition-all duration-200"
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#1C1926]">{toast.title}</p>
              {toast.message && <p className="text-xs text-[#59536A] mt-0.5">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 text-[#59536A] hover:text-[#1C1926] rounded-lg focus-visible:outline-2 focus-visible:outline-[#5B3FD9]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
