import React from 'react';
import { Printer, CheckCircle, RotateCcw, X } from 'lucide-react';
import type { Order } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

interface ReceiptModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onNewOrder: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  isOpen,
  onClose,
  onNewOrder,
}) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[95vh]">
        {/* Header bar */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <CheckCircle size={18} />
            <span>Order Completed Successfully</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800 transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Printable Thermal Receipt Card */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-950/40">
          <div
            id="printable-receipt"
            className="bg-white text-slate-900 rounded-2xl p-6 shadow-xl font-mono text-xs max-w-sm mx-auto border border-slate-200"
          >
            {/* Store Branding */}
            <div className="text-center pb-4 border-b border-dashed border-slate-400 space-y-1">
              <h2 className="text-base font-black tracking-tight text-black uppercase">
                PAPA BURGER & HOTDOGS
              </h2>
              <p className="text-[11px] text-slate-600">Fresh Griddled Burgers & Hotdogs</p>
              <p className="text-[10px] text-slate-500">Stall #4, Food Park Plaza, PH</p>
              <p className="text-[10px] text-slate-500">Tel: (02) 8123-4567 • VAT Exempt</p>
            </div>

            {/* Order Meta */}
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="font-bold text-black">Order No:</span>
                <span className="font-black text-black text-sm">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Date/Time:</span>
                <span>{formatDateTime(order.createdAt)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Cashier:</span>
                <span>{order.cashierName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Customer:</span>
                <span>{order.customerName || 'Walk-in'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Type:</span>
                <span className="font-bold uppercase text-black">{order.orderType.replace('_', ' ')}</span>
              </div>
            </div>

            {/* Itemized list */}
            <div className="py-3 border-b border-dashed border-slate-400 space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span className="truncate pr-2">
                      {item.quantity}x {item.product.name}
                    </span>
                    <span>{formatCurrency(item.itemTotal)}</span>
                  </div>
                  {item.selectedModifiers.map((mod, mIdx) => (
                    <div key={mIdx} className="flex justify-between text-[10px] text-slate-600 pl-3 italic">
                      <span>+ {mod.name}</span>
                      <span>+{formatCurrency(mod.price * item.quantity)}</span>
                    </div>
                  ))}
                  {item.notes && (
                    <div className="text-[10px] text-slate-500 pl-3 italic">
                      Note: "{item.notes}"
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1 text-[11px]">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Discount:</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-black pt-1 border-t border-slate-300">
                <span>TOTAL AMOUNT:</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>

            {/* Payment info */}
            <div className="py-3 border-b border-dashed border-slate-400 space-y-1 text-[11px]">
              <div className="flex justify-between text-slate-600">
                <span>Payment Method:</span>
                <span className="font-bold uppercase text-black">{order.paymentMethod.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Amount Tendered:</span>
                <span>{formatCurrency(order.amountTendered)}</span>
              </div>
              <div className="flex justify-between font-bold text-black">
                <span>Change:</span>
                <span>{formatCurrency(order.change)}</span>
              </div>
            </div>

            {/* Footer QR / Thank You */}
            <div className="text-center pt-4 space-y-1">
              <p className="font-bold text-[11px] text-black">THANK YOU FOR YOUR ORDER!</p>
              <p className="text-[10px] text-slate-500">Please enjoy your meal and come again!</p>
              <p className="text-[9px] text-slate-400 font-sans mt-2">Powered by Papa POS System</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex gap-3 shrink-0">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition active:scale-98"
          >
            <Printer size={16} />
            <span>Print Receipt</span>
          </button>
          <button
            onClick={onNewOrder}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition active:scale-98"
          >
            <RotateCcw size={16} />
            <span>New Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};
