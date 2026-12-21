import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { UserRole } from '../../types';
import { PinModal } from '../common/PinModal';

interface RoleSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSwitcherModal: React.FC<RoleSwitcherModalProps> = ({ isOpen, onClose }) => {
  const { activeRole, setActiveRole } = useStore();
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  if (!isOpen) return null;

  const terminalProfiles: Array<{
    id: UserRole;
    title: string;
    subtitle: string;
    tag: string;
    requiresPin: boolean;
    isActive: boolean;
  }> = [
    {
      id: 'owner_1',
      title: 'Owner (Executive)',
      subtitle: 'Full access: All reports, margins, recipes, inventory & staff',
      tag: 'PIN 1234',
      requiresPin: true,
      isActive: activeRole === 'owner_1' || activeRole === 'owner_2',
    },
    {
      id: 'manager',
      title: 'Store Manager',
      subtitle: 'Reports, stock levels, staff shifts & operational expenses',
      tag: 'PIN 2222',
      requiresPin: true,
      isActive: activeRole === 'manager',
    },
    {
      id: 'cashier',
      title: 'Cashier Terminal',
      subtitle: 'Front counter POS: Orders, cart, payment & receipts',
      tag: 'Fast Checkout',
      requiresPin: false,
      isActive: activeRole === 'cashier' || activeRole === 'employee',
    },
    {
      id: 'inventory_staff',
      title: 'Inventory & Stock In',
      subtitle: 'Stock counts, raw batch restocks & forecast alerts',
      tag: 'Stock Management',
      requiresPin: false,
      isActive: activeRole === 'inventory_staff',
    },
    {
      id: 'kiosk',
      title: 'Customer Kiosk',
      subtitle: 'Self-service ordering tablet for customers',
      tag: 'Customer Only',
      requiresPin: false,
      isActive: activeRole === 'kiosk',
    },
  ];

  const handleSelectProfile = (profile: typeof terminalProfiles[0]) => {
    if (profile.requiresPin) {
      setIsPinModalOpen(true);
    } else {
      setActiveRole(profile.id);
      onClose();
    }
  };

  const handlePinSuccess = (roleId: UserRole) => {
    setActiveRole(roleId);
    setIsPinModalOpen(false);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-slide-up">
          {/* Modal Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Switch Terminal Profile
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select device mode for this iPad / screen.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800 hover:bg-slate-700 transition"
            >
              <X size={16} />
            </button>
          </div>

          {/* Role Cards */}
          <div className="p-5 space-y-2.5 max-h-[65vh] overflow-y-auto">
            {terminalProfiles.map((profile) => (
              <button
                key={profile.id}
                onClick={() => handleSelectProfile(profile)}
                className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  profile.isActive
                    ? 'bg-orange-500/10 border-orange-500 shadow-sm ring-1 ring-orange-500/40'
                    : 'bg-slate-800/60 border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-sm">
                      {profile.title}
                    </h3>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      profile.requiresPin
                        ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30' 
                        : profile.id === 'kiosk'
                        ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}>
                      {profile.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {profile.subtitle}
                  </p>
                </div>

                {profile.isActive && (
                  <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 ml-3">
                    <Check size={12} className="stroke-[3]" />
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="p-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-end text-xs">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <PinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={handlePinSuccess}
      />
    </>
  );
};
