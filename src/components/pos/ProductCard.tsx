import React from 'react';
import { Plus, SlidersHorizontal, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { useStore } from '../../context/StoreContext';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onOpenModifier?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onOpenModifier,
}) => {
  const { getAvailableServings, activeRole, addToCart } = useStore();

  const isKiosk = activeRole === 'kiosk';
  const availableCount = getAvailableServings(product);
  const isOutOfStock = availableCount === 0;
  const isLowStock = availableCount > 0 && availableCount <= 5;

  const handleAction = () => {
    if (isOutOfStock) return;
    if (product.availableModifiers && product.availableModifiers.length > 0) {
      onOpenModifier ? onOpenModifier(product) : null;
    } else {
      if (onAddToCart) {
        onAddToCart(product);
      } else {
        addToCart(product);
      }
    }
  };

  return (
    <div
      onClick={handleAction}
      className={`group relative rounded-3xl border transition-all duration-200 overflow-hidden flex flex-col justify-between cursor-pointer select-none ${
        isOutOfStock
          ? 'opacity-50 grayscale cursor-not-allowed bg-slate-900/40 border-slate-800'
          : 'bg-slate-900 border-slate-700/60 hover:border-orange-400 hover:shadow-lg active:scale-[0.98]'
      }`}
    >
      {/* Product Image Section */}
      <div className="relative w-full h-36 sm:h-40 overflow-hidden bg-slate-950">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80';
          }}
        />

        {/* Category Pill */}
        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-white uppercase tracking-wider shadow-sm">
          {product.category}
        </span>

        {/* Stock Badge (Hidden for Customer Kiosk) */}
        {!isKiosk && (
          <div className="absolute top-2.5 right-2.5">
            {isOutOfStock ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white flex items-center gap-1 shadow-sm">
                <AlertCircle size={10} /> Sold Out
              </span>
            ) : isLowStock ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 flex items-center gap-1 shadow-sm">
                <AlertCircle size={10} /> {availableCount} left
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white flex items-center gap-1 shadow-sm">
                <CheckCircle2 size={10} /> {availableCount} in stock
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Info & Pricing Body */}
      <div className="p-3.5 flex flex-col justify-between flex-1 gap-2 bg-slate-900">
        <div>
          <div className="flex items-start justify-between gap-1.5">
            <h3 className="font-bold text-slate-100 text-xs sm:text-sm line-clamp-1 group-hover:text-orange-500 transition">
              {product.name}
            </h3>
          </div>

          {/* Price & BOM Indicator - Highly Visible */}
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-base sm:text-lg font-black text-orange-500 font-mono tracking-tight">
              {formatCurrency(product.price)}
            </span>

            {product.inventoryType === 'composite_recipe' && !isKiosk && (
              <span className="text-[9px] text-slate-400 font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
                BOM Recipe
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Bottom Bar: Code & Add / Customize Button */}
        <div className="pt-2 flex items-center justify-between border-t border-slate-800">
          <span className="text-[10px] text-slate-400 font-mono font-medium">
            {product.code}
          </span>

          {product.availableModifiers && product.availableModifiers.length > 0 ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenModifier) onOpenModifier(product);
              }}
              disabled={isOutOfStock}
              className="px-3 py-1.5 rounded-xl bg-brand hover:opacity-90 text-white text-[11px] font-bold transition flex items-center gap-1.5 active:scale-95 shadow-sm"
            >
              <SlidersHorizontal size={11} />
              <span>Customize</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (isOutOfStock) return;
                if (onAddToCart) {
                  onAddToCart(product);
                } else {
                  addToCart(product);
                }
              }}
              disabled={isOutOfStock}
              className="px-3 py-1.5 rounded-xl bg-brand hover:opacity-90 text-white text-xs font-bold flex items-center gap-1 transition active:scale-95 shadow-sm"
            >
              <Plus size={13} className="stroke-[3]" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
