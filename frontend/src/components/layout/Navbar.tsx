import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu, Search, ShieldCheck, Bell, CheckCircle2, AlertCircle,
  FileText, Briefcase, GraduationCap, Code2, LogOut, User as UserIcon,
  X, Check, Sparkles, Map
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications, NotificationItem } from '../../context/NotificationContext';
import { searchService } from '../../services/api';
import { SearchResultItem } from '../../types';

interface NavbarProps {
  pageTitle?: string;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  pageTitle = 'Dashboard',
  onToggleSidebar,
}) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const navigate = useNavigate();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Panels state
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Refs for click outside
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global ⌘K / Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileContainerRef.current && !profileContainerRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await searchService.search(searchQuery.trim());
        setSearchResults(response.results);
        setSelectedIndex(-1);
      } catch (err) {
        console.error('Search failed', err);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle keyboard navigation in search results
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
        handleSelectResult(searchResults[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };

  const handleSelectResult = (item: SearchResultItem) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate(item.url);
  };

  const getResultTypeIcon = (type: string) => {
    switch (type) {
      case 'career':
        return <Briefcase className="w-3.5 h-3.5 text-brand-600" />;
      case 'skill':
        return <Code2 className="w-3.5 h-3.5 text-tealAccent-600" />;
      case 'resource':
        return <GraduationCap className="w-3.5 h-3.5 text-amber-600" />;
      case 'project':
        return <Sparkles className="w-3.5 h-3.5 text-indigo-600" />;
      case 'milestone':
        return <Map className="w-3.5 h-3.5 text-emerald-600" />;
      default:
        return <Search className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getNotifTypeIcon = (type: string) => {
    switch (type) {
      case 'resume':
        return <FileText className="w-4 h-4 text-brand-600" />;
      case 'roadmap':
        return <Map className="w-4 h-4 text-emerald-600" />;
      case 'skill':
        return <Code2 className="w-4 h-4 text-tealAccent-600" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-600" />;
    }
  };

  const formatRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <header className="h-16 bg-white border-b border-borderSubtle px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={onToggleSidebar}
          className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-textPrimary hover:bg-slate-100 lg:hidden cursor-pointer"
          aria-label="Open sidebar menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <h1 className="text-base sm:text-lg font-bold text-textPrimary tracking-tight">
            {pageTitle}
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-tealAccent-50 text-tealAccent-700 border border-tealAccent-500/20">
            <ShieldCheck className="w-3 h-3 text-tealAccent-500" />
            Verified Sandbox
          </span>
        </div>
      </div>

      {/* Right: Search, Notifications, Profile */}
      <div className="flex items-center gap-3">
        {/* Global Search */}
        <div ref={searchContainerRef} className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search skills, careers, projects..."
            className="w-56 lg:w-72 pl-8 pr-12 py-1.5 text-xs bg-slate-50 border border-borderSubtle rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-textPrimary placeholder:text-slate-400"
          />
          {searchQuery ? (
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchResults([]);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-2xs px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-400 font-mono">
              ⌘K
            </kbd>
          )}

          {/* Search Dropdown Results */}
          {isSearchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white/98 backdrop-blur-md rounded-2xl shadow-[0_12px_36px_-6px_rgba(15,23,42,0.14)] border border-slate-200/90 py-2 z-50 max-h-96 overflow-y-auto">
              {isSearching ? (
                <div className="px-4 py-6 text-center text-xs text-textSecondary flex items-center justify-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                  Searching database...
                </div>
              ) : searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-textSecondary">
                  No matching careers, skills, or resources found.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  <div className="px-3.5 py-1.5 text-3xs font-bold text-slate-400 uppercase tracking-wider">
                    {searchResults.length} {searchResults.length === 1 ? 'Result' : 'Results'} Found
                  </div>
                  {searchResults.map((item, idx) => {
                    const isSelected = selectedIndex === idx;
                    return (
                      <div
                        key={`${item.type}-${item.id}`}
                        onClick={() => handleSelectResult(item)}
                        className={`px-3 py-2.5 cursor-pointer flex items-center justify-between text-xs transition-colors ${
                          isSelected ? 'bg-brand-50 text-brand-900' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          <div className="p-1.5 rounded-md bg-slate-100 shrink-0">
                            {getResultTypeIcon(item.type)}
                          </div>
                          <div className="truncate">
                            <p className="font-semibold text-textPrimary truncate">{item.title}</p>
                            <p className="text-2xs text-textSecondary truncate">{item.subtitle}</p>
                          </div>
                        </div>
                        <span className="text-2xs px-1.5 py-0.5 rounded font-medium bg-slate-100 text-slate-600 shrink-0 capitalize">
                          {item.type}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications Panel */}
        <div ref={notifContainerRef} className="relative">
          <button
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsProfileOpen(false);
            }}
            className="relative p-2 text-slate-500 hover:text-textPrimary hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            title="Notifications"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-1 text-3xs font-bold text-white bg-rose-500 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white/98 backdrop-blur-md rounded-2xl shadow-[0_12px_36px_-6px_rgba(15,23,42,0.14)] border border-slate-200/90 py-2 z-50">
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-textPrimary">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-3xs font-bold bg-brand-50 text-brand-700">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-2xs text-brand-600 hover:text-brand-700 font-semibold cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-textSecondary">
                    No notifications right now.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markAsRead(n.id);
                        if (n.link) {
                          setIsNotifOpen(false);
                          navigate(n.link);
                        }
                      }}
                      className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                        n.read ? 'hover:bg-slate-50 opacity-80' : 'bg-brand-50/30 hover:bg-brand-50/60'
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-slate-100 shrink-0 mt-0.5">
                        {getNotifTypeIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-textPrimary truncate">{n.title}</p>
                          <span className="text-3xs text-textSecondary whitespace-nowrap">
                            {formatRelativeTime(n.timestamp)}
                          </span>
                        </div>
                        <p className="text-2xs text-textSecondary mt-0.5 leading-relaxed line-clamp-2">
                          {n.message}
                        </p>
                      </div>
                      {!n.read && (
                        <div className="w-2 h-2 rounded-full bg-brand-500 shrink-0 self-center" />
                      )}
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between text-2xs text-textSecondary">
                  <span>Logged in notifications</span>
                  <button
                    onClick={clearAll}
                    className="hover:text-rose-600 font-medium transition-colors cursor-pointer"
                  >
                    Clear history
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-borderSubtle hidden sm:block" />

        {/* Profile Menu Dropdown */}
        <div ref={profileContainerRef} className="relative">
          <button
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2 pl-1 cursor-pointer focus:outline-none"
            aria-label="User profile menu"
          >
            <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-textPrimary block leading-none">
                {user?.full_name?.split(' ')[0] || 'Student'}
              </span>
              <span className="text-3xs text-textSecondary uppercase tracking-wider block mt-0.5 font-medium">
                {user?.role || 'Learner'}
              </span>
            </div>
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white/98 backdrop-blur-md rounded-2xl shadow-[0_12px_36px_-6px_rgba(15,23,42,0.14)] border border-slate-200/90 py-2 z-50">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-xs font-bold text-textPrimary truncate">{user?.full_name || 'Student Account'}</p>
                <p className="text-2xs text-textSecondary truncate">{user?.email || 'student@pathfinder.ai'}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-textPrimary hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                  My Profile & Targets
                </button>
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/roadmap');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-textPrimary hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <Map className="w-3.5 h-3.5 text-slate-400" />
                  Learning Roadmap
                </button>
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/skill-gaps');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-textPrimary hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5 text-slate-400" />
                  Skill Gap Audit
                </button>
              </div>

              <div className="pt-1 border-t border-borderSubtle">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer font-medium"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
