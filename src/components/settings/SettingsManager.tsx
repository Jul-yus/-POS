import React from 'react';
import {
  Palette,
  Sun,
  Moon,
  Check,
  Printer
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { ThemeColor } from '../../types';

interface SettingsManagerProps {
  isLightMode: boolean;
  onToggleTheme: () => void;
  currentThemeColor: ThemeColor;
  onChangeThemeColor: (color: ThemeColor) => void;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  isLightMode,
  onToggleTheme,
  currentThemeColor,
  onChangeThemeColor,
}) => {
  const { activeRoleProfile } = useStore();

  const colorThemes: Array<{
    id: ThemeColor;
    name: string;
    description: string;
    bgHex: string;
    borderHex: string;
  }> = [
    {
      id: 'orange',
      name: 'Sunset Orange (Default)',
      description: 'Warm & energetic, classic food stall & café vibe',
      bgHex: '#f97316',
      borderHex: '#ea580c',
    },
    {
      id: 'emerald',
      name: 'Fresh Mint & Emerald',
      description: 'Crisp green for healthy food & beverage bars',
      bgHex: '#10b981',
      borderHex: '#059669',
    },
    {
      id: 'blue',
      name: 'Modern Ocean Blue',
      description: 'Clean high-tech corporate & fast food theme',
      bgHex: '#3b82f6',
      borderHex: '#2563eb',
    },
    {
      id: 'purple',
      name: 'Royal Purple & Taro',
      description: 'Trendy aesthetic for modern milk tea & dessert shops',
      bgHex: '#8b5cf6',
      borderHex: '#7c3aed',
    },
    {
      id: 'rose',
      name: 'Berry Rose & Velvet',
      description: 'Elegant berry red for bakeries and dining',
      bgHex: '#f43f5e',
      borderHex: '#e11d48',
    },
    {
      id: 'amber',
      name: 'Golden Amber & Cheese',
      description: 'Rich warm golden yellow for burger & snack joints',
      bgHex: '#f59e0b',
      borderHex: '#d97706',
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-orange-500 uppercase tracking-wider">
            System Preferences
          </span>
          <h2 className="text-xl font-extrabold text-white mt-0.5 flex items-center gap-2">
            <Palette className="text-orange-500" size={22} />
            Store Appearance & Theme Settings
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Customize accent colors, interface lighting mode, and visual brand identity for all terminals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-2xl bg-slate-800 text-slate-300 text-xs font-bold border border-slate-700/60">
            Role: {activeRoleProfile.title}
          </span>
        </div>
      </div>

      {/* Main Settings Body */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-5">
        {/* 1. Appearance / Light Mode Toggle */}
        <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-4 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sun size={16} className="text-amber-400" />
              Interface Lighting Mode
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose between ultra-clean Minimalist White (solid high-contrast cards) or Deep Dark Mode.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
            {/* Light Option */}
            <button
              onClick={() => {
                if (!isLightMode) onToggleTheme();
              }}
              className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                isLightMode
                  ? 'bg-orange-500/10 border-orange-500 ring-2 ring-orange-500/30 shadow-sm'
                  : 'bg-slate-800 border-slate-700 hover:bg-slate-750'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-900 flex items-center justify-center shadow-sm">
                  <Sun size={20} className="text-amber-500" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Clean Light Mode</h4>
                  <p className="text-xs text-slate-400">Pure solid white cards, no opacity</p>
                </div>
              </div>
              {isLightMode && (
                <span className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center">
                  <Check size={14} className="stroke-[3]" />
                </span>
              )}
            </button>

            {/* Dark Option */}
            <button
              onClick={() => {
                if (isLightMode) onToggleTheme();
              }}
              className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                !isLightMode
                  ? 'bg-orange-500/10 border-orange-500 ring-2 ring-orange-500/30 shadow-sm'
                  : 'bg-slate-800 border-slate-700 hover:bg-slate-750'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 text-white flex items-center justify-center shadow-sm">
                  <Moon size={20} className="text-indigo-400" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Deep Dark Mode</h4>
                  <p className="text-xs text-slate-400">Sleek obsidian night contrast</p>
                </div>
              </div>
              {!isLightMode && (
                <span className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center">
                  <Check size={14} className="stroke-[3]" />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 2. Color Theme Palette Selection */}
        <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-4 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Palette size={16} className="text-orange-500" />
              Store Accent Color Theme
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select your brand highlight color for buttons, active tabs, checkout charge buttons, and indicators.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {colorThemes.map((theme) => {
              const isSelected = currentThemeColor === theme.id;
              return (
                <button
                  key={theme.id}
                  onClick={() => onChangeThemeColor(theme.id)}
                  className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-slate-800 border-orange-500 ring-2 ring-orange-500/40 shadow-md'
                      : 'bg-slate-800/80 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-7 h-7 rounded-xl shadow-md border-2 border-white/40 shrink-0"
                        style={{ backgroundColor: theme.bgHex }}
                      />
                      <div>
                        <h4 className="font-bold text-sm text-white">{theme.name}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{theme.description}</p>
                      </div>
                    </div>

                    {isSelected && (
                      <span
                        className="w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0 ml-2"
                        style={{ backgroundColor: theme.bgHex }}
                      >
                        <Check size={12} className="stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Preview Tag */}
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-700/40">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white uppercase tracking-wider"
                      style={{ backgroundColor: theme.bgHex }}
                    >
                      Active Sample
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {theme.bgHex.toUpperCase()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. System Hardware & Receipt Defaults */}
        <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-4 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Printer size={16} className="text-teal-400" />
              Thermal Printer & Hardware Settings
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Standard configurations for Bluetooth ESC/POS receipt printing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Paper Size</span>
                <span className="text-slate-400 text-[11px]">58mm / 80mm ESC/POS Roll</span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono font-bold">80 mm</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Auto Chime</span>
                <span className="text-slate-400 text-[11px]">Play audio on new orders</span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-bold">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
