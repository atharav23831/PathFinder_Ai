import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Compass, FileText, Target, BarChart3, Sparkles, FolderGit2,
  Milestone, TrendingUp, User, LogOut, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: Compass },
  { name: 'Resume Analyzer', path: '/resume-analyzer', icon: FileText },
  { name: 'Career Explorer', path: '/careers', icon: Target },
  { name: 'Skill Gap Analysis', path: '/skill-gaps', icon: BarChart3 },
  { name: 'AI Recommendations', path: '/recommendations', icon: Sparkles },
  { name: 'Project Discovery', path: '/projects', icon: FolderGit2 },
  { name: 'Learning Roadmap', path: '/roadmap', icon: Milestone },
  { name: 'Progress Tracker', path: '/progress', icon: TrendingUp },
  { name: 'Profile & Settings', path: '/profile', icon: User },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onClose }) => {
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-borderSubtle flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 shrink-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-borderSubtle">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-base text-textPrimary tracking-tight">PathFinder</span>
              <span className="text-brand-600 font-semibold text-xs px-1.5 py-0.2 bg-brand-50 rounded border border-brand-500/20">
                AI
              </span>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-2xs font-bold text-textSecondary uppercase tracking-wider">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-50 text-brand-600 font-bold shadow-2xs'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-slate-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-brand-500 rounded-r-full" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-brand-500' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span className="flex-1 truncate">{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3.5 border-t border-borderSubtle bg-slate-50/50">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-white border border-borderSubtle mb-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-textPrimary truncate">{user?.full_name || 'Alex Chen'}</p>
              <p className="text-2xs text-textSecondary truncate">{user?.email || 'student@pathfinder.ai'}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50/80 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
