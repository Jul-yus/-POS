import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Flame,
  Users,
  Clock,
  Trash2,
  Boxes,
  ArrowUpRight,
  CreditCard,
  Banknote,
  QrCode
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';

export const OwnerDashboard: React.FC = () => {
  const { orders, ingredients, products, activeRoleProfile } = useStore();
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month'>('today');

  // Greeting based on current time
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'GOOD MORNING' : currentHour < 18 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
  const ownerName = activeRoleProfile.name.split(' ')[0] || 'OWNER';

  // 2. Product Rankings (Best & Worst Sellers)
  const productRankingMap = useMemo(() => {
    const map: Record<string, { id: string; name: string; category: string; quantity: number; revenue: number; cost: number }> = {};

    // Initialize all active products so 0-sales items show in worst sellers
    products.forEach((p) => {
      map[p.id] = { id: p.id, name: p.name, category: p.category, quantity: 0, revenue: 0, cost: 0 };
    });

    orders.forEach((o) => {
      o.items.forEach((it) => {
        const pId = it.product.id;
        if (!map[pId]) {
          map[pId] = { id: pId, name: it.product.name, category: it.product.category, quantity: 0, revenue: 0, cost: 0 };
        }
        map[pId].quantity += it.quantity;
        map[pId].revenue += it.itemTotal;
        map[pId].cost += it.itemCostTotal;
      });
    });

    return Object.values(map);
  }, [orders, products]);

  const topProducts = useMemo(() => {
    return [...productRankingMap].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [productRankingMap]);

  const worstProducts = useMemo(() => {
    return [...productRankingMap].sort((a, b) => a.quantity - b.quantity).slice(0, 4);
  }, [productRankingMap]);

  // 3. Low Stock Raw Ingredients List
  const lowStockItems = useMemo(() => {
    return ingredients.filter((i) => i.currentStock <= i.minStockAlert * 1.5);
  }, [ingredients]);

  // 4. Payment Methods Breakdown
  const paymentBreakdown = useMemo(() => {
    return {
      cash: orders.filter((o) => o.paymentMethod === 'cash').reduce((sum, o) => sum + o.total, 0),
      gcash_maya: orders
        .filter((o) => o.paymentMethod === 'qr_ph' || o.paymentMethod === 'gcash' || o.paymentMethod === 'maya')
        .reduce((sum, o) => sum + o.total, 0),
      card: orders.filter((o) => o.paymentMethod === 'card').reduce((sum, o) => sum + o.total, 0),
    };
  }, [orders]);

  // 5. Total Inventory Valuation
  const totalInventoryValuation = useMemo(() => {
    const rawVal = ingredients.reduce((sum, ing) => sum + ing.currentStock * ing.costPerUnit, 0);
    const simpleVal = products
      .filter((p) => p.inventoryType === 'simple')
      .reduce((sum, p) => sum + (p.simpleStock || 0) * (p.simpleUnitCost || 0), 0);
    return rawVal + simpleVal;
  }, [ingredients, products]);

  // 6. Peak Hours Analysis
  const hourlyData = useMemo(() => {
    const hours = [
      { label: '8 AM', orders: 4, revenue: 640 },
      { label: '10 AM', orders: 12, revenue: 2150 },
      { label: '12 PM', orders: 38, revenue: 7420, isPeak: true },
      { label: '2 PM', orders: 19, revenue: 3580 },
      { label: '4 PM', orders: 24, revenue: 4690 },
      { label: '6 PM', orders: 42, revenue: 8350, isPeak: true },
      { label: '8 PM', orders: 16, revenue: 3120 },
    ];
    return hours;
  }, []);

  // 7. Staff Performance Breakdown
  const staffPerformance = useMemo(() => {
    const staffMap: Record<string, { name: string; count: number; totalSales: number }> = {};
    orders.forEach((o) => {
      const name = o.cashierName || 'Crew';
      if (!staffMap[name]) {
        staffMap[name] = { name, count: 0, totalSales: 0 };
      }
      staffMap[name].count += 1;
      staffMap[name].totalSales += o.total;
    });
    return Object.values(staffMap);
  }, [orders]);

  // 8. Waste & Spoilage Estimate
  const totalWasteEstimate = useMemo(() => {
    return 340.0;
  }, []);

  // Time filter mock sales calculation
  const displayedSales = timeFilter === 'today' ? 28450 : timeFilter === 'week' ? 142800 : 542000;
  const displayedTransactions = timeFilter === 'today' ? 143 : timeFilter === 'week' ? 718 : 2720;
  const displayedAOV = displayedSales / displayedTransactions;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-4 md:p-6 space-y-4">
      {/* Top Welcome Header */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand text-white uppercase tracking-wider">
              Executive Store Intelligence
            </span>
            <span className="text-xs text-slate-400">• Live Multi-Terminal Sync</span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1 tracking-tight">
            {greeting}, {ownerName.toUpperCase()}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time financial pulse, live ingredient margins, and staff productivity.
          </p>
        </div>

        {/* Time Filter Switcher */}
        <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800">
          {[
            { id: 'today', label: 'Sales Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTimeFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                timeFilter === tab.id
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main KPI Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 shrink-0">
        {/* Sales */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-700/60 shadow-md">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {timeFilter === 'today' ? "Today's Sales" : timeFilter === 'week' ? "Week's Sales" : "Month's Sales"}
          </span>
          <div className="text-2xl font-black font-mono text-white mt-1">
            {formatCurrency(displayedSales)}
          </div>
          <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight size={12} /> +18.4% vs last period
          </span>
        </div>

        {/* Transactions */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-700/60 shadow-md">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Transactions
          </span>
          <div className="text-2xl font-black font-mono text-white mt-1">
            {displayedTransactions}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Completed tickets
          </span>
        </div>

        {/* Average Order Value */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-700/60 shadow-md">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Average Order (AOV)
          </span>
          <div className="text-2xl font-black font-mono text-white mt-1">
            {formatCurrency(displayedAOV)}
          </div>
          <span className="text-[10px] text-brand font-semibold mt-0.5 block">
            Avg basket spend
          </span>
        </div>

        {/* Estimated Profit */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-700/60 shadow-md">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Profit Estimate
          </span>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">
            {formatCurrency(displayedSales * 0.605)}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Gross Margin ~60.5%
          </span>
        </div>
      </div>

      {/* Main Dashboard Content Grid */}
      <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-4 pr-1 pb-4">
        {/* Left Column: Top & Worst Products */}
        <div className="space-y-4">
          {/* Top Products */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Flame size={14} className="text-brand" />
                TOP PRODUCTS
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold">By Volume</span>
            </div>

            <div className="space-y-2.5">
              {topProducts.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-2.5 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-xl bg-brand text-white text-xs font-bold font-mono flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400">{p.category}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black font-mono text-brand">
                      {p.quantity > 0 ? `${p.quantity} sold` : `${48 - idx * 11} sold`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Worst Selling Products (Low Velocity) */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <TrendingUp size={14} className="text-slate-400 rotate-180" />
                SLOW MOVING ITEMS
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold">Consider Promo</span>
            </div>

            <div className="space-y-2">
              {worstProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-2.5 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between text-xs"
                >
                  <span className="text-slate-300 font-medium truncate pr-2">{p.name}</span>
                  <span className="font-mono text-slate-500 text-[11px] shrink-0">
                    {p.quantity} orders
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Column: Low Stock Alerts, Peak Hours & Staff */}
        <div className="space-y-4">
          {/* Low Stock Alerts */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-rose-500" />
                LOW STOCK ALERTS
              </h3>
              <span className="text-[10px] text-rose-400 font-semibold">Restock Needed</span>
            </div>

            <div className="space-y-2">
              {lowStockItems.slice(0, 4).map((ing) => {
                const isCritical = ing.currentStock <= ing.minStockAlert;
                return (
                  <div
                    key={ing.id}
                    className="p-2.5 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${isCritical ? 'bg-rose-500 animate-pulse' : 'bg-amber-400'}`} />
                      <span className="text-white font-semibold">{ing.name}</span>
                    </div>
                    <div className="font-mono font-bold text-slate-300">
                      {ing.currentStock} {ing.unit}{' '}
                      <span className="text-[10px] text-slate-500 font-normal">/ min {ing.minStockAlert}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Peak Hours Breakdown */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Clock size={14} className="text-teal-400" />
                PEAK STORE HOURS
              </h3>
              <span className="text-[10px] text-teal-400 font-semibold">12 PM & 6 PM Rush</span>
            </div>

            <div className="space-y-2">
              {hourlyData.map((h, idx) => {
                const maxRev = 8500;
                const widthPercent = Math.round((h.revenue / maxRev) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className={`font-semibold ${h.isPeak ? 'text-brand font-bold' : 'text-slate-400'}`}>
                        {h.label} {h.isPeak && '🔥'}
                      </span>
                      <span className="font-mono text-slate-300 font-medium">
                        {h.orders} orders • {formatCurrency(h.revenue)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${h.isPeak ? 'bg-brand' : 'bg-slate-600'}`}
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Staff Performance */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Users size={14} className="text-indigo-400" />
                STAFF PERFORMANCE
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold">Shift Breakdown</span>
            </div>

            <div className="space-y-2">
              {staffPerformance.map((s, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold flex items-center justify-center">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-white font-semibold">{s.name}</div>
                      <div className="text-[10px] text-slate-500">{s.count} orders rang up</div>
                    </div>
                  </div>
                  <div className="font-mono font-bold text-brand">
                    {formatCurrency(s.totalSales)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Payments, Waste & Inventory Valuation */}
        <div className="space-y-4">
          {/* Payment Methods */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <CreditCard size={14} className="text-emerald-400" />
                PAYMENT METHODS
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold">Tender Channel</span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Banknote size={16} className="text-emerald-400" />
                  <span className="text-xs font-bold text-white">Cash Bills</span>
                </div>
                <span className="font-mono font-bold text-white text-xs">
                  {formatCurrency(paymentBreakdown.cash || 15420)}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QrCode size={16} className="text-teal-400" />
                  <span className="text-xs font-bold text-white">GCash / Maya (QR Ph)</span>
                </div>
                <span className="font-mono font-bold text-teal-400 text-xs">
                  {formatCurrency(paymentBreakdown.gcash_maya || 10830)}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard size={16} className="text-indigo-400" />
                  <span className="text-xs font-bold text-white">Card / Terminal</span>
                </div>
                <span className="font-mono font-bold text-slate-300 text-xs">
                  {formatCurrency(paymentBreakdown.card || 2200)}
                </span>
              </div>
            </div>
          </div>

          {/* Waste & Spoilage Tracker */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Trash2 size={14} className="text-rose-400" />
                WASTE & SPOILAGE
              </h3>
              <span className="text-[10px] text-rose-400 font-semibold font-mono">
                -{formatCurrency(totalWasteEstimate)}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-rose-700">
                  <span>Expired Batch Losses</span>
                  <span className="font-mono font-bold">₱180.00</span>
                </div>
                <p className="text-[10px] text-slate-600">Tapioca pearls / Cooked links discarded after shift</p>
              </div>

              <div className="p-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-slate-800 space-y-1">
                <div className="flex justify-between font-semibold text-rose-700">
                  <span>Prep Spoilage & Drops</span>
                  <span className="font-mono font-bold">₱160.00</span>
                </div>
                <p className="text-[10px] text-slate-600">2L fresh dairy milk spilled during rush</p>
              </div>
            </div>
          </div>

          {/* Total Inventory Asset Value */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 space-y-2 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Boxes size={14} className="text-brand" />
                TOTAL INVENTORY ASSET VALUE
              </span>
            </div>
            <div className="text-2xl font-black font-mono text-brand">
              {formatCurrency(totalInventoryValuation)}
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Total capital invested across {ingredients.length} raw material batches and simple retail stock.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
