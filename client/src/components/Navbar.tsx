import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeftRight,
  Briefcase,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Repeat,
  Settings,
  User,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { messagingApi, swapsApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from './Avatar';

interface NavBadges {
  pendingRequests?: number;
  unreadMessages?: number;
}

export function Navbar({ badges = {} }: { badges?: NavBadges }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: swapsSummary } = useQuery({
    queryKey: ['swaps'],
    queryFn: () => swapsApi.list(),
    enabled: Boolean(user && user.onboarding_completed),
    refetchInterval: 15_000,
  });

  const { data: unreadData } = useQuery({
    queryKey: ['unread-counts'],
    queryFn: () => messagingApi.getUnreadCounts(),
    enabled: Boolean(user && user.onboarding_completed),
    refetchInterval: 5_000,
  });

  const pendingRequests = badges.pendingRequests ?? swapsSummary?.pendingReceivedCount ?? 0;
  const unreadMessages = badges.unreadMessages ?? unreadData?.unread_messages ?? 0;

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast('Signed out cleanly', 'info');
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/learning-path', label: 'Learning Path', icon: Compass },
    { to: '/matches', label: 'Matches', icon: Users },
    {
      to: '/requests',
      label: 'Swaps',
      icon: Repeat,
      badge: pendingRequests,
    },
    {
      to: '/inbox',
      label: 'Inbox',
      icon: MessageSquare,
      badge: unreadMessages,
    },
    { to: '/opportunities', label: 'Opportunities', icon: Briefcase },
    { to: '/groups', label: 'Groups', icon: Users },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
            <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            SkillSwap <span className="text-primary-600">Africa</span>
          </span>
        </Link>

        {user ? (
          <>
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        aria-label={`${item.badge} unread`}
                        className="ml-0.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-primary-600 px-1.5 py-0.5 text-[11px] font-bold text-white"
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="hidden lg:flex items-center gap-2.5">
              <Link
                to={`/u/${user.handle}`}
                className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-slate-100 transition-colors"
              >
                <Avatar handle={user.handle} avatarUrl={user.avatar_url} size="sm" />
                <span className="text-sm font-semibold text-slate-800">@{user.handle}</span>
              </Link>
              <Link
                to="/settings/profile"
                aria-label="Edit profile"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="rounded-xl p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden rounded-xl p-2 text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link to="/login" className="btn-outline py-2 px-3.5 text-xs sm:text-sm">
              Log in
            </Link>
            <Link to="/register" className="btn-primary py-2 px-3.5 text-xs sm:text-sm">
              Join Free
            </Link>
          </div>
        )}
      </div>

      {user && mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          <div className="flex items-center gap-3 pb-3 mb-2 border-b border-slate-100">
            <Avatar handle={user.handle} avatarUrl={user.avatar_url} size="md" />
            <div>
              <p className="text-sm font-bold text-slate-900">@{user.handle}</p>
              <p className="text-xs text-slate-500 capitalize">
                {user.experience_level || 'Member'}
              </p>
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="rounded-full bg-primary-600 px-2 py-0.5 text-xs font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-2 mt-2 border-t border-slate-100 flex flex-col gap-1">
            <Link
              to={`/u/${user.handle}`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              Public Profile
            </Link>
            <Link
              to="/settings/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Edit Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 text-left"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-muted">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
