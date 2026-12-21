import React, { useState } from 'react';
import {
  ShoppingBag,
  Trash2,
  User,
  UtensilsCrossed,
  ShoppingBag as TakeoutIcon,
  Percent,
  X
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { OrderType } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface CartDrawerProps {
  onProceedToPay: (customerName: string, orderType: OrderType, discount: number) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onProceedToPay,
  isOpenMobile,
  onCloseMobile,
}) => {
  const {
    cart,
    cartSubtotal,
    cartItemCount,
    removeFromCart,
    updateCartItemQty,
    clearCart,
  } = useStore();

  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [customerName, setCustomerName] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [showDiscountModal, setShowDiscountModal] = useState(false);

  const discountAmount = (cartSubtotal * discountPercent) / 100;
  const finalTotal = Math.max(0, cartSubtotal - discountAmount);

  const handleChargeClick = () => {
    if (cart.length === 0) return;
    onProceedToPay(customerName, orderType, discountAmount);
  };

  return (
    <div
      className={`w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col justify-between h-full select-none ${
        isOpenMobile ? 'block' : 'hidden lg:flex'
      }`}
    >
      {/* Top bar */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="text-emerald-400" size={18} />
          <h2 className="font-bold text-white text-sm">Current Order Ticket</h2>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 font-mono">
            {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-[11px] font-bold text-slate-400 hover:text-rose-400 flex items-center gap-1 transition p-1"
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          )}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Customer Name & Order Type Switcher */}
      <div className="p-3 bg-slate-900/90 border-b border-slate-800/80 space-y-2.5">
        {/* Dine In / Take Out tabs */}
        <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => setOrderType('dine_in')}
            className={`py-1.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 ${
              orderType === 'dine_in'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UtensilsCrossed size={13} />
            <span>Dine In</span>
          </button>

          <button
            type="button"
            onClick={() => setOrderType('take_out')}
            className={`py-1.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 ${
              orderType === 'take_out'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TakeoutIcon size={13} />
            <span>Take Out</span>
          </button>
        </div>

        {/* Customer name input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Customer Name / Table No. (Optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition"
          />
          <User size={13} className="absolute left-2.5 top-2.5 text-slate-500" />
        </div>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <div className="w-16 h-16 rounded-3xl bg-slate-800/40 border border-slate-800 flex items-center justify-center mb-3 text-slate-600">
              <ShoppingBag size={28} />
            </div>
            <h4 className="font-bold text-slate-400 text-sm">Order Ticket is Empty</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
              Tap any burger, hotdog, or drink to add it to the ticket.
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.cartItemId}
              className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col gap-2 animate-slide-up"
            >
              <div className="flex items-start gap-2.5">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-11 h-11 rounded-xl object-cover border border-slate-700/60 shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80';
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white text-xs truncate">
                    {item.product.name}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-mono">
                    {formatCurrency(item.product.price)} each
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-white text-xs font-mono">
                    {formatCurrency(item.itemTotal)}
                  </div>
                </div>
              </div>

              {/* Modifiers breakdown */}
              {item.selectedModifiers.length > 0 && (
                <div className="space-y-0.5 text-[10px] text-slate-400 pl-1 border-l border-slate-700">
                  {item.selectedModifiers.map((mod, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>+ {mod.name}</span>
                      <span className="text-emerald-400 font-mono">+{formatCurrency(mod.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {item.notes && (
                <div className="text-[10px] text-amber-400 italic bg-amber-950/20 px-2 py-0.5 rounded border border-amber-800/30">
                  "{item.notes}"
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-700/40">
                <button
                  onClick={() => removeFromCart(item.cartItemId)}
                  className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-700/60 transition"
                  title="Remove"
                >
                  <Trash2 size={13} />
                </button>

                <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-700/60 rounded-xl p-0.5">
                  <button
                    onClick={() => updateCartItemQty(item.cartItemId, -1)}
                    className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xs flex items-center justify-center transition"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-bold text-white text-xs font-mono">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartItemQty(item.cartItemId, 1)}
                    className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xs flex items-center justify-center transition"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bill Calculation & CHARGE Button */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
        {/* Subtotal & Discount rows */}
        <div className="space-y-1 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Subtotal</span>
            <span className="font-mono font-bold text-white">{formatCurrency(cartSubtotal)}</span>
          </div>

          <div className="flex justify-between items-center text-slate-400">
            <button
              type="button"
              onClick={() => setShowDiscountModal(true)}
              className="text-emerald-400 hover:underline flex items-center gap-1 font-medium"
            >
              <Percent size={11} />
              <span>{discountPercent > 0 ? `Discount (${discountPercent}%)` : 'Add Discount / Senior'}</span>
            </button>
            {discountAmount > 0 && (
              <span className="font-mono font-bold text-rose-400">-{formatCurrency(discountAmount)}</span>
            )}
          </div>
        </div>

        {/* Large Green CHARGE button (matching reference POS UI) */}
        <button
          onClick={handleChargeClick}
          disabled={cart.length === 0}
          className="w-full py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-lg tracking-wide shadow-lg shadow-orange-500/25 transition active:scale-[0.98] flex items-center justify-between px-5"
        >
          <span className="uppercase tracking-wider text-sm font-extrabold">CHARGE</span>
          <span className="font-mono text-xl drop-shadow">{formatCurrency(finalTotal)}</span>
        </button>
      </div>

      {/* Quick Discount Selector Modal */}
      {showDiscountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-xs w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">Apply Store Discount</h3>
              <button
                onClick={() => setShowDiscountModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'None (0%)', val: 0 },
                { label: 'Senior / PWD (20%)', val: 20 },
                { label: 'Crew / Staff (15%)', val: 15 },
                { label: 'Special Promo (10%)', val: 10 },
                { label: 'Owner VIP (30%)', val: 30 },
                { label: 'Custom 50%', val: 50 },
              ].map((disc) => (
                <button
                  key={disc.val}
                  onClick={() => {
                    setDiscountPercent(disc.val);
                    setShowDiscountModal(false);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                    discountPercent === disc.val
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {disc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
