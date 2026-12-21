import React, { useState } from 'react';
import { X, Plus, Check } from 'lucide-react';
import type { Product, ModifierOption } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface ModifierModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (product: Product, quantity: number, selectedModifiers: ModifierOption[], notes: string) => void;
}

export const ModifierModal: React.FC<ModifierModalProps> = ({
  product,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedMods, setSelectedMods] = useState<ModifierOption[]>([]);
  const [notes, setNotes] = useState('');

  if (!isOpen || !product) return null;

  const toggleModifier = (mod: ModifierOption) => {
    setSelectedMods(prev => {
      const exists = prev.some(m => m.id === mod.id);
      if (exists) {
        return prev.filter(m => m.id !== mod.id);
      } else {
        return [...prev, mod];
      }
    });
  };

  const modsTotal = selectedMods.reduce((sum, m) => sum + m.price, 0);
  const unitPrice = product.price + modsTotal;
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    onConfirm(product, quantity, selectedMods, notes);
    onClose();
    // Reset state
    setQuantity(1);
    setSelectedMods([]);
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[90vh]">
        {/* Header with image */}
        <div className="relative h-44 bg-slate-950 shrink-0">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-2 text-slate-300 hover:text-white rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/80 transition"
          >
            <X size={18} />
          </button>
          <div className="absolute bottom-3 left-4 right-4">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
              {product.category}
            </span>
            <h3 className="text-lg font-bold text-white mt-1 leading-snug">{product.name}</h3>
            <p className="text-emerald-400 font-extrabold text-sm">{formatCurrency(product.price)} base price</p>
          </div>
        </div>

        {/* Body content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Add-on Modifiers */}
          {product.availableModifiers && product.availableModifiers.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5">
                Customize Add-ons & Extra Toppings
              </label>
              <div className="space-y-2">
                {product.availableModifiers.map((mod) => {
                  const isSelected = selectedMods.some(m => m.id === mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModifier(mod)}
                      className={`w-full p-3 rounded-2xl border flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-emerald-950/40 border-emerald-500/80 text-white shadow-md'
                          : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-lg flex items-center justify-center border transition ${
                            isSelected
                              ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                              : 'border-slate-600 bg-slate-800'
                          }`}
                        >
                          {isSelected && <Check size={13} className="stroke-[3]" />}
                        </div>
                        <span className="font-semibold text-sm">{mod.name}</span>
                      </div>
                      <span className="text-emerald-400 font-bold text-xs">
                        +{formatCurrency(mod.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Kitchen Notes */}
          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
              Special Kitchen Instructions
            </label>
            <input
              type="text"
              placeholder="e.g. Less mayo, Extra toasted bun, Sauce on side..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Quantity selector */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Order Quantity</span>
            <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700 rounded-2xl p-1">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-9 h-9 rounded-xl bg-slate-700 hover:bg-slate-600 active:scale-95 text-white font-bold flex items-center justify-center transition"
              >
                -
              </button>
              <span className="w-8 text-center font-bold text-white text-base font-mono">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-9 h-9 rounded-xl bg-slate-700 hover:bg-slate-600 active:scale-95 text-white font-bold flex items-center justify-center transition"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 shrink-0">
          <button
            onClick={handleAdd}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition active:scale-98 flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            <span>Add to Order • {formatCurrency(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
