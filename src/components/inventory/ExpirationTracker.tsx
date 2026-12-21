import React from 'react';
import {
  CalendarClock,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Clock,
  ShieldAlert,
  Flame
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDate, formatCurrency } from '../../utils/formatters';

export const ExpirationTracker: React.FC = () => {
  const { expiringBatches, deleteBatch } = useStore();

  const expiredCount = expiringBatches.filter(b => b.status === 'expired').length;
  const warningCount = expiringBatches.filter(b => b.status === 'warning').length;
  const soonCount = expiringBatches.filter(b => b.status === 'soon').length;
  const safeCount = expiringBatches.filter(b => b.status === 'ok').length;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-orange-500 uppercase tracking-wider">
            Quality Assurance & Freshness
          </span>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2 mt-0.5">
            <CalendarClock className="text-orange-500" size={22} />
            Ingredient Batch Expirations
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor freshness of burger buns, patties, cheeses, and signature Papa sauce batches.
          </p>
        </div>

        {/* Status Counts */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3.5 py-1.5 rounded-2xl bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <ShieldAlert size={14} />
            <span>{expiredCount} Expired</span>
          </div>

          <div className="px-3.5 py-1.5 rounded-2xl bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <AlertTriangle size={14} />
            <span>{warningCount} In 48h</span>
          </div>

          <div className="px-3.5 py-1.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <CheckCircle2 size={14} />
            <span>{safeCount + soonCount} Fresh</span>
          </div>
        </div>
      </div>

      {/* Batches Table & Cards */}
      <div className="flex-1 overflow-y-auto pr-1">
        {expiringBatches.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-500 bg-slate-900 rounded-3xl border border-slate-700/60 p-6">
            <CheckCircle2 size={36} className="text-emerald-500 mb-2" />
            <p className="text-sm font-semibold text-white">All ingredient batches are fresh!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {expiringBatches.map(({ ingredient, batch, daysRemaining, status }) => {
              const isExpired = status === 'expired';
              const isCritical = status === 'warning';
              const isSoon = status === 'soon';

              return (
                <div
                  key={batch.id}
                  className={`p-5 rounded-3xl border transition flex flex-col justify-between space-y-3.5 shadow-sm bg-slate-900 ${
                    isExpired
                      ? 'border-rose-400/80'
                      : isCritical
                      ? 'border-amber-400/80'
                      : isSoon
                      ? 'border-yellow-400/80'
                      : 'border-slate-700/60'
                  }`}
                >
                  {/* Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 font-bold uppercase">
                        {batch.batchNumber}
                      </span>
                      <h3 className="text-base font-bold text-white mt-0.5">{ingredient.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Supplier: <strong className="text-slate-300">{batch.supplier || 'Standard'}</strong>
                      </p>
                    </div>

                    {/* Expiry Pill */}
                    <div className="shrink-0">
                      {isExpired ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-600 text-white uppercase tracking-wider flex items-center gap-1 shadow-sm">
                          <ShieldAlert size={11} /> Expired ({Math.abs(daysRemaining)}d ago)
                        </span>
                      ) : isCritical ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 uppercase tracking-wider flex items-center gap-1 shadow-sm">
                          <Flame size={11} /> {daysRemaining === 0 ? 'Expires Today' : `Expires in ${daysRemaining} day`}
                        </span>
                      ) : isSoon ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                          <Clock size={11} /> {daysRemaining} days left
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 size={11} /> Fresh ({daysRemaining}d)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity & Value */}
                  <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/60 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Batch Quantity</span>
                      <span className="font-mono font-bold text-white text-base">
                        {batch.quantity} <span className="text-xs font-sans text-slate-400 font-normal">{ingredient.unit}</span>
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Expiry Date</span>
                      <span className={`font-mono font-bold text-sm ${isExpired ? 'text-rose-400' : 'text-orange-500'}`}>
                        {formatDate(batch.expiryDate)}
                      </span>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      Batch Value: <strong className="text-white font-mono font-bold">{formatCurrency(batch.quantity * batch.costPerUnit)}</strong>
                    </span>

                    <button
                      onClick={() => deleteBatch(ingredient.id, batch.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600 hover:text-white text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition active:scale-95"
                      title="Discard / Write-off batch"
                    >
                      <Trash2 size={13} />
                      <span>Discard</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
