import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user
    ? user.role === 'admin'
      ? [
          { label: 'Gallery', to: '/gallery' },
          { label: 'Forum', to: '/forum' },
          { label: 'Admin Portal', to: '/admin' },
        ]
      : [
          { label: 'Gallery', to: '/gallery' },
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Upload', to: '/upload' },
          { label: 'Forum', to: '/forum' },
          { label: 'Profile', to: '/profile' },
        ]
    : [
        { label: 'Gallery', to: '/gallery' },
        { label: 'Forum', to: '/forum' },
        { label: 'How It Works', to: '/#how-it-works' },
        { label: 'Safety', to: '/#child-safety' },
      ];

  async function handleSignOut() {
    await logout();
    showToast('info', 'Signed out', 'You have safely signed out of ArtNest.');
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E6E2EE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <Link
          to="/"
          className="font-display text-2xl font-bold tracking-tight text-[#1C1926] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#5B3FD9] rounded"
        >
          ArtNest
        </Link>

        {/* Zone 2: 4-5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              item.to !== '/#how-it-works' &&
              item.to !== '/#child-safety' &&
              location.pathname === item.to;
            if (item.to.startsWith('/#')) {
              return (
                <a
                  key={item.to}
                  href={item.to}
                  className="text-sm font-medium text-[#59536A] hover:text-[#1C1926] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {item.label}
                </a>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 underline-offset-4 ${
                  isActive
                    ? 'text-[#5B3FD9] underline font-semibold'
                    : 'text-[#59536A] hover:text-[#1C1926] hover:underline'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-semibold text-[#1C1926] bg-[#F4F0FA] hover:bg-[#EAE3F7] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/auth"
              className="hidden md:inline-flex items-center justify-center px-5 py-2 min-h-[40px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Parent Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#E6E2EE] text-[#1C1926]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6E2EE] bg-white px-4 py-4 space-y-2">
          {navItems.map((item) =>
            item.to.startsWith('/#') ? (
              <a
                key={item.to}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-[#1C1926] rounded-xl hover:bg-[#F4F0FA]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-[#1C1926] rounded-xl hover:bg-[#F4F0FA]"
              >
                {item.label}
              </Link>
            )
          )}
          <div className="pt-2 border-t border-[#E6E2EE]">
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#1C1926] bg-[#F4F0FA] rounded-xl"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-white bg-[#5B3FD9] rounded-xl"
              >
                Parent Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
