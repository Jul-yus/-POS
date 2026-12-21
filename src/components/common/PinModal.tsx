import React, { useState } from 'react';
import { X, AlertCircle, Delete } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { UserRole } from '../../types';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (roleId: UserRole) => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const { roles } = useStore();

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        // Find if matching any role PIN
        const matchedRoleEntry = Object.entries(roles).find(
          ([_, profile]) => profile.pin === nextPin
        );

        if (matchedRoleEntry) {
          const matchedKey = matchedRoleEntry[0] as UserRole;
          setTimeout(() => {
            setPin('');
            onSuccess(matchedKey);
          }, 150);
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
          }, 600);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    setPin('');
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="p-6 text-center border-b border-slate-800 relative bg-slate-950/60">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800 hover:bg-slate-700 transition"
          >
            <X size={18} />
          </button>
          
          <h3 className="text-xl font-bold text-white">Owner Security PIN</h3>
          <p className="text-xs text-slate-400 mt-1">
            Enter 4-digit PIN to access Owner Mode
          </p>
        </div>

        {/* PIN Dots display */}
        <div className="py-6 flex justify-center items-center gap-4">
          {[0, 1, 2, 3].map(idx => {
            const filled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  error
                    ? 'bg-rose-500 scale-125 animate-bounce'
                    : filled
                    ? 'bg-orange-500 scale-110 shadow-lg shadow-orange-500/50'
                    : 'bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <div className="flex items-center justify-center gap-1.5 text-rose-400 text-xs pb-3 font-medium">
            <AlertCircle size={14} />
            <span>Incorrect PIN. Please try again.</span>
          </div>
        )}

        {/* Numeric Keypad */}
        <div className="p-6 pt-0 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              onClick={() => handleDigit(num)}
              className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white text-xl font-bold transition flex items-center justify-center border border-slate-700/60 shadow"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="h-14 rounded-2xl bg-slate-800/40 hover:bg-slate-800 active:scale-95 text-slate-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition flex items-center justify-center"
          >
            Clear
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white text-xl font-bold transition flex items-center justify-center border border-slate-700/60 shadow"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-slate-800/40 hover:bg-slate-800 active:scale-95 text-slate-400 hover:text-white transition flex items-center justify-center"
          >
            <Delete size={20} />
          </button>
        </div>

        <div className="p-3.5 text-center bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-500">
          Owner 1 PIN (<code>1234</code>) • Owner 2 PIN (<code>5678</code>)
        </div>
      </div>
    </div>
  );
};
