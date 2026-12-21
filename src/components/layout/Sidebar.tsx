import React, { useState } from 'react';
import {
  ShoppingBag,
  Receipt,
  Layers,
  CalendarClock,
  TrendingUp,
  WalletCards,
  BarChart3,
  Lock,
  Settings
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { NavTab } from '../../types';
import { PinModal } from '../common/PinModal';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const { activeRoleProfile, expiringBatches, setActiveRole } = useStore();
  const isOwner = activeRoleProfile.canViewSales;

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [targetTabPending, setTargetTabPending] = useState<NavTab | null>(null);

  // Expiring soon count badge
  const warningCount = expiringBatches.filter(b => b.status === 'warning' || b.status === 'expired').length;

  const allNavItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Sales & P&L Profit',
      icon: BarChart3,
      ownerOnly: true,
    },
    {
      id: 'pos' as NavTab,
      label: 'POS Register',
      icon: ShoppingBag,
      ownerOnly: false,
    },
    {
      id: 'orders' as NavTab,
      label: 'Live Orders & KOT',
      icon: Receipt,
      ownerOnly: false,
    },
    {
      id: 'ingredients' as NavTab,
      label: 'Ingredients & BOM',
      icon: Layers,
      ownerOnly: true,
    },
    {
      id: 'expirations' as NavTab,
      label: 'Batch Expirations',
      icon: CalendarClock,
      badge: warningCount > 0 ? warningCount : undefined,
      ownerOnly: true,
    },
    {
      id: 'forecast' as NavTab,
      label: 'Stock Forecast',
      icon: TrendingUp,
      ownerOnly: true,
    },
    {
      id: 'expenses' as NavTab,
      label: 'Store Expenses',
      icon: WalletCards,
      ownerOnly: true,
    },
    {
      id: 'settings' as NavTab,
      label: 'Store Settings',
      icon: Settings,
      ownerOnly: true,
    },
  ];

  // Filter items accessible by this role
  const navItems = allNavItems.filter(item => {
    if (activeRoleProfile.allowedTabs && activeRoleProfile.allowedTabs.length > 0) {
      return activeRoleProfile.allowedTabs.includes(item.id);
    }
    return true;
  });

  const handleTabClick = (item: typeof allNavItems[0]) => {
    if (item.ownerOnly && !isOwner) {
      // Trigger PIN modal to switch to Owner
      setTargetTabPending(item.id);
      setIsPinModalOpen(true);
      return;
    }
    onSelectTab(item.id);
  };

  const handlePinSuccess = () => {
    // Switch to Owner 1 upon unlocking
    setActiveRole('owner_1');
    setIsPinModalOpen(false);
    if (targetTabPending) {
      onSelectTab(targetTabPending);
      setTargetTabPending(null);
    }
  };

  return (
    <>
      <aside className="w-16 md:w-60 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none">
        {/* Navigation list */}
        <div className="p-2 md:p-3 space-y-1.5">
          <div className="hidden md:block px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {isOwner ? '👑 Store Management' : '🛒 Cashier Terminal'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isLocked = item.ownerOnly && !isOwner;

            return (
              <button
                key={item.id}
                data-active={isActive}
                onClick={() => handleTabClick(item)}
                className={`w-full flex items-center justify-between p-3 md:px-3.5 md:py-2.5 rounded-2xl font-semibold text-xs md:text-sm transition-all group ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-orange-500 hover:bg-orange-500/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={19}
                    className={`shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : isLocked ? 'text-slate-400' : 'text-orange-500'
                    }`}
                  />
                  <span className="hidden md:inline truncate">{item.label}</span>
                </div>

                <div className="hidden md:flex items-center gap-1.5">
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white animate-pulse">
                      {item.badge}
                    </span>
                  )}
                  {isLocked && (
                    <span className="p-1 text-slate-500 group-hover:text-amber-400 transition" title="Owner PIN required">
                      <Lock size={13} />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

      </aside>

      <PinModal
        isOpen={isPinModalOpen}
        onClose={() => {
          setIsPinModalOpen(false);
          setTargetTabPending(null);
        }}
        onSuccess={handlePinSuccess}
      />
    </>
  );
};
