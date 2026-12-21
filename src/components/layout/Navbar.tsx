import React, { useState } from 'react';
import {
  Bell,
  Volume2,
  ChevronDown,
  X,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sun,
  Moon
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { soundManager } from '../../utils/audio';
import { formatDateTime } from '../../utils/formatters';

interface NavbarProps {
  onOpenRoleSwitcher: () => void;
  onOpenDrawer?: () => void;
  isLightMode?: boolean;
  onToggleTheme?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenRoleSwitcher, isLightMode, onToggleTheme }) => {
  const {
    activeRoleProfile,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    clearAllNotifications,
  } = useStore();

  const [showNotifications, setShowNotifications] = useState(false);

  const handleTestChime = () => {
    soundManager.playOrderChime();
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 md:px-6 flex items-center justify-between shadow-md">
      {/* Brand & Store Status */}
      <div className="flex items-center gap-3">
        <h1 className="font-black text-white text-xl tracking-wider uppercase">
          {activeRoleProfile.id === 'kiosk' ? 'MENU' : 'POS'}
        </h1>
      </div>

      {/* Right Controls: Theme toggle, Role Badge, Chime, Notifications */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Theme Toggle Button */}
        {onToggleTheme && (
          <button
            onClick={onToggleTheme}
            title={isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition active:scale-95"
          >
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        )}

        {/* Audio Test Chime */}
        <button
          onClick={handleTestChime}
          title="Test Order Chime Sound"
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-emerald-400 border border-slate-700/60 transition active:scale-95"
        >
          <Volume2 size={18} />
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition active:scale-95"
          >
            <Bell size={18} />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce shadow-md">
                {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Notifications Popover */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden z-50 animate-slide-up">
              <div className="p-4 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-emerald-400" />
                  <span className="text-sm font-bold text-white">Live Store Alerts</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={clearAllNotifications}
                    title="Clear All"
                    className="p-1 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 text-xs flex items-center gap-1 transition"
                  >
                    <Trash2 size={13} />
                  </button>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 p-2">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-xs">
                    No new alerts or orders yet
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3 rounded-2xl transition cursor-pointer flex items-start gap-3 my-1 ${
                        n.read
                          ? 'bg-slate-900/40 text-slate-400'
                          : 'bg-slate-800/80 text-white border border-emerald-500/20 shadow-sm'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                        {n.type === 'order' ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <AlertTriangle size={16} className="text-amber-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold truncate text-slate-200">{n.title}</h4>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {formatDateTime(n.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Current Active Role Badge */}
        <button
          onClick={onOpenRoleSwitcher}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition active:scale-95 shadow-sm text-xs font-semibold"
        >
          <div className="text-left">
            <span className="text-xs font-bold text-orange-500">{activeRoleProfile.title}</span>
          </div>
          <ChevronDown size={14} className="text-slate-400 ml-0.5" />
        </button>
      </div>
    </header>
  );
};
