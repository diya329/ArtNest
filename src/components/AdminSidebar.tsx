import { BarChart3, CheckSquare, Flag, LayoutGrid, MessageSquareWarning, Users } from 'lucide-react';

export type AdminTab = 'overview' | 'moderation' | 'users' | 'reports' | 'discussions' | 'analytics';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingCount: number;
  openReportsCount: number;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  pendingCount,
  openReportsCount,
}: AdminSidebarProps) {
  const items: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'moderation', label: 'Artwork Queue', icon: CheckSquare, count: pendingCount },
    { id: 'users', label: 'Parent Accounts', icon: Users },
    { id: 'reports', label: 'Safety Reports', icon: Flag, count: openReportsCount },
    { id: 'discussions', label: 'Forum Moderation', icon: MessageSquareWarning },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-white border border-[#E6E2EE] rounded-2xl p-3 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#F4F0FA] text-[#5B3FD9] font-semibold'
                  : 'text-[#59536A] hover:text-[#1C1926] hover:bg-[#FAF9F7]'
              }`}
            >
              <span className="flex items-center gap-3 whitespace-nowrap">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="text-xs font-semibold tabular-nums text-[#D96B43]">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
