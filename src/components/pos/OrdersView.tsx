import React, { useState } from 'react';
import {
  Receipt,
  Printer,
  Clock,
  User,
  UtensilsCrossed,
  ShoppingBag as TakeoutIcon,
  Truck,
  Search
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Order } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { ReceiptModal } from './ReceiptModal';

export const OrdersView: React.FC = () => {
  const { orders, isOwner } = useStore();
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);

  const filteredOrders = orders.filter((ord) => {
    const matchType = filterType === 'all' || ord.orderType === filterType;
    const matchSearch =
      ord.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (ord.customerName && ord.customerName.toLowerCase().includes(search.toLowerCase())) ||
      ord.cashierName.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-4 md:p-6 space-y-4">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Receipt className="text-emerald-400" size={22} />
            Live Orders & Kitchen Tickets (KOT)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time feed of all registered customer tickets across all iPad terminals.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search #PB or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition w-44 sm:w-56"
            />
            <Search size={13} className="absolute left-2.5 top-2.5 text-slate-500" />
          </div>

          {/* Type filters */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            {['all', 'dine_in', 'take_out'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${
                  filterType === type
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {type.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredOrders.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-500">
            <Receipt size={32} className="text-slate-600 mb-2" />
            <p className="text-sm font-semibold">No orders found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 flex flex-col justify-between hover:border-slate-600 transition shadow-sm space-y-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-700/60">
                  <div>
                    <span className="font-mono font-black text-orange-500 text-base">
                      {ord.orderNumber}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                      <Clock size={12} />
                      <span>{formatDateTime(ord.createdAt)}</span>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                      ord.orderType === 'dine_in'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : ord.orderType === 'take_out'
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-purple-600 text-white shadow-sm'
                    }`}
                  >
                    {ord.orderType === 'dine_in' && <UtensilsCrossed size={12} />}
                    {ord.orderType === 'take_out' && <TakeoutIcon size={12} />}
                    {ord.orderType === 'delivery' && <Truck size={12} />}
                    <span>{ord.orderType.replace('_', ' ')}</span>
                  </span>
                </div>

                {/* Cashier & Customer */}
                <div className="flex items-center justify-between text-xs text-slate-300 bg-slate-800 px-3.5 py-2 rounded-2xl border border-slate-700/60">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <User size={13} />
                    <span>Customer: <strong className="text-white">{ord.customerName || 'Walk-in'}</strong></span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    By: <span className="text-orange-500 font-semibold">{ord.cashierName}</span>
                  </span>
                </div>

                {/* Items List */}
                <div className="space-y-1.5 py-1 max-h-44 overflow-y-auto divide-y divide-slate-800/40">
                  {ord.items.map((it, idx) => (
                    <div key={idx} className="pt-1.5 first:pt-0">
                      <div className="flex justify-between text-xs font-semibold text-white">
                        <span>
                          {it.quantity}x {it.product.name}
                        </span>
                        <span className="font-mono text-slate-300">{formatCurrency(it.itemTotal)}</span>
                      </div>
                      {it.selectedModifiers.map((m, mIdx) => (
                        <div key={mIdx} className="text-[10px] text-orange-400 pl-3">
                          + {m.name}
                        </div>
                      ))}
                      {it.notes && (
                        <div className="text-[10px] text-amber-400 pl-3 italic">
                          "{it.notes}"
                        </div>
                      )}
                      {it.product.inventoryType === 'composite_recipe' && it.product.recipe && (
                        <div className="text-[9px] text-slate-500 pl-3 pt-0.5 font-mono">
                          ⚡ Auto-deducted: {it.product.recipe.map(r => `${r.quantity * it.quantity} ${r.unit}`).join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Total & Profit & Action */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold font-mono text-white">
                      {formatCurrency(ord.total)}
                    </div>
                    {isOwner && ord.grossProfit !== undefined && (
                      <div className="text-[10px] text-emerald-400 font-mono font-semibold">
                        Profit: +{formatCurrency(ord.grossProfit)}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedOrderForReceipt(ord)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 border border-slate-700"
                  >
                    <Printer size={13} />
                    <span>Receipt</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Printable Receipt Modal */}
      <ReceiptModal
        order={selectedOrderForReceipt}
        isOpen={Boolean(selectedOrderForReceipt)}
        onClose={() => setSelectedOrderForReceipt(null)}
        onNewOrder={() => setSelectedOrderForReceipt(null)}
      />
    </div>
  );
};
