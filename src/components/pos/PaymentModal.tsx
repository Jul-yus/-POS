import React, { useState, useEffect } from 'react';
import {
  Banknote,
  QrCode,
  CreditCard,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Smartphone
} from 'lucide-react';
import type { PaymentMethod, OrderType, Order } from '../../types';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  orderType: OrderType;
  discount: number;
  onSuccess: (order: Order) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  customerName,
  orderType,
  discount,
  onSuccess,
}) => {
  const { cartSubtotal, checkoutOrder } = useStore();
  const totalPayable = Math.max(0, cartSubtotal - discount);

  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [tenderedStr, setTenderedStr] = useState<string>('');
  const [qrVerified, setQrVerified] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTenderedStr(totalPayable.toString());
      setQrVerified(false);
    }
  }, [isOpen, totalPayable]);

  if (!isOpen) return null;

  const tenderedAmount = parseFloat(tenderedStr) || 0;
  const changeAmount = Math.max(0, tenderedAmount - totalPayable);
  const isExactOrMore = tenderedAmount >= totalPayable;

  const handleSetExact = () => {
    setTenderedStr(totalPayable.toString());
  };

  const handleSetPreset = (preset: number) => {
    setTenderedStr(preset.toString());
  };

  const handleConfirmCheckout = () => {
    if (method === 'cash' && !isExactOrMore) {
      return;
    }

    const order = checkoutOrder({
      customerName,
      orderType,
      paymentMethod: method,
      amountTendered: method === 'cash' ? tenderedAmount : totalPayable,
      discount,
    });

    onSuccess(order);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              Checkout & Payment
            </span>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Total Due: <span className="text-emerald-400 font-extrabold">{formatCurrency(totalPayable)}</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full bg-slate-800 hover:bg-slate-700 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Payment Method Selector */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setMethod('cash')}
              className={`p-3.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                method === 'cash'
                  ? 'bg-emerald-950/40 border-emerald-500 text-white ring-2 ring-emerald-500/30'
                  : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Banknote size={22} className={method === 'cash' ? 'text-emerald-400' : ''} />
              <span className="text-xs font-bold">Cash Bill</span>
            </button>

            <button
              type="button"
              onClick={() => setMethod('qr_ph')}
              className={`p-3.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                method === 'qr_ph'
                  ? 'bg-emerald-950/40 border-emerald-500 text-white ring-2 ring-emerald-500/30'
                  : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <QrCode size={22} className={method === 'qr_ph' ? 'text-emerald-400' : ''} />
              <span className="text-xs font-bold">QR Ph (GCash/Maya)</span>
            </button>

            <button
              type="button"
              onClick={() => setMethod('card')}
              className={`p-3.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                method === 'card'
                  ? 'bg-emerald-950/40 border-emerald-500 text-white ring-2 ring-emerald-500/30'
                  : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <CreditCard size={22} className={method === 'card' ? 'text-emerald-400' : ''} />
              <span className="text-xs font-bold">Card / Debit</span>
            </button>
          </div>

          {/* CASH MODE */}
          {method === 'cash' && (
            <div className="space-y-4 animate-fade-in">
              {/* Input amount tendered */}
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Amount Received / Tendered (₱)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    value={tenderedStr}
                    onChange={(e) => setTenderedStr(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3.5 rounded-2xl bg-slate-800 border-2 border-slate-700 focus:border-emerald-500 text-white font-mono text-2xl font-bold focus:outline-none transition"
                  />
                  <span className="absolute left-3.5 top-3.5 text-xl font-bold text-slate-400">₱</span>
                </div>
              </div>

              {/* Quick Cash Buttons */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Quick Bill Denominations
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  <button
                    type="button"
                    onClick={handleSetExact}
                    className="py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/60 hover:bg-emerald-900/60 text-emerald-300 font-bold text-xs transition active:scale-95"
                  >
                    Exact
                  </button>
                  {[50, 100, 200, 500, 1000].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleSetPreset(val)}
                      className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs transition active:scale-95"
                    >
                      ₱{val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Change Calculation Box */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Customer Change</span>
                  <div className={`text-2xl font-mono font-black ${isExactOrMore ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatCurrency(changeAmount)}
                  </div>
                </div>

                {!isExactOrMore && (
                  <div className="flex items-center gap-1.5 text-rose-400 text-xs font-semibold">
                    <AlertCircle size={15} />
                    <span>Insufficient amount</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* QR PH MODE */}
          {method === 'qr_ph' && (
            <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col items-center text-center space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Smartphone size={16} />
                <span>Philippine Standard QR Ph</span>
              </div>

              {/* Simulated QR Code */}
              <div className="p-4 bg-white rounded-2xl shadow-lg relative border-4 border-emerald-500">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=00020101021226580010PH.PHTERM0112345678952045812530360854060000005802PH5916PAPA+BURGER+PH6006MANILA62110707POS10426304E8A3"
                  alt="QR Ph Payment Code"
                  className="w-40 h-40 object-contain"
                />
                <div className="absolute inset-x-0 bottom-1 text-[8px] font-sans font-bold text-slate-900 bg-emerald-400 py-0.5 rounded uppercase">
                  GCash • Maya • ShopeePay • Any Bank
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-bold text-white">Papa Burger & Hotdog Store</p>
                <p className="text-xs text-slate-400">Merchant Terminal ID: PB-STALL4</p>
                <div className="text-lg font-black text-emerald-400 font-mono">
                  Amount: {formatCurrency(totalPayable)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setQrVerified(true)}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  qrVerified
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700'
                }`}
              >
                <CheckCircle2 size={15} />
                <span>{qrVerified ? 'QR Payment Verified by Cashier' : 'Click to Verify Customer GCash/Maya Transfer'}</span>
              </button>
            </div>
          )}

          {/* CARD MODE */}
          {method === 'card' && (
            <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 text-center space-y-3 animate-fade-in">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <CreditCard size={24} />
              </div>
              <h4 className="text-sm font-bold text-white">Tap, Insert or Swipe Card on POS Terminal</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Ready to accept Visa, Mastercard, BancNet debit/credit cards.
              </p>
              <div className="text-lg font-black text-emerald-400 font-mono">
                Amount: {formatCurrency(totalPayable)}
              </div>
            </div>
          )}
        </div>

        {/* Footer Submit Button */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 shrink-0">
          <button
            onClick={handleConfirmCheckout}
            disabled={method === 'cash' && !isExactOrMore}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-base shadow-xl shadow-emerald-950/70 transition active:scale-98 flex items-center justify-center gap-2"
          >
            <span>Complete Sale & Deduct Stock</span>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
