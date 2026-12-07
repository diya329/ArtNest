import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Upload, Image, MessageSquare, UserCog } from 'lucide-react';

const PARENT_LINKS = [
  { label: 'Parent Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Upload Artwork', to: '/upload', icon: Upload },
  { label: 'Artwork Gallery', to: '/gallery', icon: Image },
  { label: 'Parent Forum', to: '/forum', icon: MessageSquare },
  { label: 'Profile & Children', to: '/profile', icon: UserCog },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-white border border-[#E6E2EE] rounded-2xl p-3 space-y-1">
        {PARENT_LINKS.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#F4F0FA] text-[#5B3FD9] font-semibold'
                  : 'text-[#59536A] hover:text-[#1C1926] hover:bg-[#FAF9F7]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
