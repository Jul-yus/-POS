import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import type { NavTab } from './types';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { RoleSwitcherModal } from './components/layout/RoleSwitcherModal';
import { NotificationToast } from './components/common/NotificationToast';
import { PosRegister } from './components/pos/PosRegister';
import { OrdersView } from './components/pos/OrdersView';
import { InventoryManager } from './components/inventory/InventoryManager';
import { ExpirationTracker } from './components/inventory/ExpirationTracker';
import { StockForecasting } from './components/inventory/StockForecasting';
import { ExpenseManager } from './components/expenses/ExpenseManager';
import { OwnerDashboard } from './components/reports/OwnerDashboard';
import { SettingsManager } from './components/settings/SettingsManager';
import type { ThemeColor } from './types';

const MainLayout: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('pos');
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const { activeRoleProfile } = useStore();
  
  // Theme Color (Sunset Orange, Mint Emerald, Ocean Blue, Royal Purple, Berry Rose, Golden Amber)
  const [themeColor, setThemeColor] = useState<ThemeColor>(() => {
    const saved = localStorage.getItem('papa_pos_theme_color');
    return (saved as ThemeColor) || 'orange';
  });

  // Default to Light Mode (White and Orange)
  const [isLightMode, setIsLightMode] = useState(() => {
    const saved = localStorage.getItem('papa_pos_light_mode');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('papa_pos_light_mode', JSON.stringify(isLightMode));
    if (isLightMode) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [isLightMode]);

  useEffect(() => {
    localStorage.setItem('papa_pos_theme_color', themeColor);
    // Remove previous theme classes
    document.body.classList.remove(
      'theme-orange',
      'theme-emerald',
      'theme-blue',
      'theme-purple',
      'theme-rose',
      'theme-amber'
    );
    document.body.classList.add(`theme-${themeColor}`);
  }, [themeColor]);

  const isKiosk = activeRoleProfile.id === 'kiosk';

  // When role changes, if currentTab is not allowed, switch to first allowed tab
  useEffect(() => {
    if (activeRoleProfile.allowedTabs && !activeRoleProfile.allowedTabs.includes(currentTab)) {
      setCurrentTab(activeRoleProfile.allowedTabs[0] || 'pos');
    }
  }, [activeRoleProfile, currentTab]);

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden font-sans select-none transition-colors duration-150 ${
      isLightMode ? 'bg-[#f8fafc] text-slate-900' : 'bg-[#0b0f19] text-slate-100'
    }`}>
      {/* Top Navigation */}
      <Navbar 
        onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)} 
        isLightMode={isLightMode}
        onToggleTheme={() => setIsLightMode(!isLightMode)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar (hidden for kiosk) */}
        {!isKiosk && (
          <Sidebar
            currentTab={currentTab}
            onSelectTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {/* Dynamic Screen View */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {currentTab === 'pos' && <PosRegister />}
          {currentTab === 'orders' && <OrdersView />}
          {currentTab === 'ingredients' && <InventoryManager />}
          {currentTab === 'expirations' && <ExpirationTracker />}
          {currentTab === 'forecast' && <StockForecasting />}
          {currentTab === 'expenses' && <ExpenseManager />}
          {currentTab === 'dashboard' && <OwnerDashboard />}
          {currentTab === 'settings' && (
            <SettingsManager
              isLightMode={isLightMode}
              onToggleTheme={() => setIsLightMode(!isLightMode)}
              currentThemeColor={themeColor}
              onChangeThemeColor={setThemeColor}
            />
          )}
        </main>
      </div>

      {/* Role Switcher Modal (Switching between Owner 1, Owner 2, Cashier, Kiosk) */}
      <RoleSwitcherModal
        isOpen={isRoleSwitcherOpen}
        onClose={() => setIsRoleSwitcherOpen(false)}
      />

      {/* Real-time Order Arrival Toast */}
      <NotificationToast />
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <MainLayout />
    </StoreProvider>
  );
}

export default App;
