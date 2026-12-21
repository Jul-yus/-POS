import React from 'react';
import {
  TrendingUp,
  AlertOctagon,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const StockForecasting: React.FC = () => {
  const { stockForecasts } = useStore();

  const criticalItems = stockForecasts.filter(f => f.status === 'critical');
  const warningItems = stockForecasts.filter(f => f.status === 'warning');

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider">
            Predictive AI & Run-Rate Engine
          </span>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="text-teal-400" size={22} />
            Inventory Burn-Rate & Reorder Forecast
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Estimates how many days of stock remain based on sales velocity and suggests purchase quantities.
          </p>
        </div>

        {/* Status Counts */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Need Restock</span>
            <span className="text-base font-mono font-black text-rose-400">
              {criticalItems.length + warningItems.length} items
            </span>
          </div>
        </div>
      </div>

      {/* Forecast Table */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-4 px-4">Ingredient</th>
                <th className="py-4 px-4">Current Stock</th>
                <th className="py-4 px-4">Daily Burn Rate</th>
                <th className="py-4 px-4">Days Remaining</th>
                <th className="py-4 px-4">Status Alert</th>
                <th className="py-4 px-4 text-right">Suggested Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {stockForecasts.map((f) => {
                const isCritical = f.status === 'critical';
                const isWarning = f.status === 'warning';
                const isExcess = f.status === 'excess';

                return (
                  <tr key={f.ingredientId} className="hover:bg-slate-800/40 transition">
                    <td className="py-4 px-4 font-bold text-white">
                      {f.name}
                    </td>

                    <td className="py-4 px-4 font-mono text-slate-300">
                      {f.currentStock} <span className="text-[10px] text-slate-500 font-sans">{f.unit}</span>
                    </td>

                    <td className="py-4 px-4 font-mono text-teal-400">
                      ~{f.dailyBurnRate} {f.unit}/day
                    </td>

                    <td className="py-4 px-4 font-mono font-black text-sm">
                      <span className={isCritical ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'}>
                        {f.daysRemaining} days
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {isCritical ? (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-rose-600 text-white shadow-sm inline-flex items-center gap-1">
                          <AlertOctagon size={11} /> Stock-out Imminent
                        </span>
                      ) : isWarning ? (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 shadow-sm inline-flex items-center gap-1">
                          <Zap size={11} /> Low Coverage (&lt;3d)
                        </span>
                      ) : isExcess ? (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-sm">
                          Overstocked (&gt;14d)
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-sm inline-flex items-center gap-1">
                          <CheckCircle2 size={11} /> Optimal
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right">
                      {f.recommendedReorderQty > 0 ? (
                        <span className="font-mono font-bold text-slate-900 bg-amber-300 px-3 py-1 rounded-xl shadow-sm text-xs">
                          +{f.recommendedReorderQty} {f.unit}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs font-semibold">Adequate</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
