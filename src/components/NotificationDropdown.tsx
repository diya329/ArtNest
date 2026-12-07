import { useEffect, useRef, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { NotificationItem } from '../types/artnest';

interface NotificationDropdownProps {
  notifications: NotificationItem[];
  onMarkedRead: () => void;
}

export function NotificationDropdown({ notifications, onMarkedRead }: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  async function handleMarkAllRead() {
    await apiRequest('/api/notifications/read', { method: 'PUT' });
    onMarkedRead();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        className="relative p-2.5 rounded-xl border border-[#E6E2EE] bg-white text-[#1C1926] hover:bg-[#F4F0FA] transition-colors"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B3FD9] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E6E2EE] rounded-2xl shadow-lg z-40 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E6E2EE] flex items-center justify-between">
            <span className="text-sm font-semibold text-[#1C1926]">Activity Updates</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-medium text-[#5B3FD9] hover:underline flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Mark read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E6E2EE]">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-xs text-center text-[#59536A]">No recent updates yet.</p>
            ) : (
              notifications.map((item) => (
                <div key={item.id} className={`px-4 py-3 ${item.isRead ? 'bg-white' : 'bg-[#F8F6FC]'}`}>
                  <p className="text-xs font-semibold text-[#1C1926]">{item.title}</p>
                  <p className="text-xs text-[#59536A] mt-0.5 leading-relaxed">{item.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
