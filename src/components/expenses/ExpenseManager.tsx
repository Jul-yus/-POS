import React, { useState } from 'react';
import {
  WalletCards,
  Plus,
  Trash2,
  Calendar,
  User,
  X,
  Zap,
  Building,
  Users,
  ShoppingBag,
  Wrench
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { ExpenseCategory } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const ExpenseManager: React.FC = () => {
  const { expenses, addExpense, deleteExpense, activeRoleProfile } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New expense form
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [category, setCategory] = useState<ExpenseCategory>('utilities');
  const [notes, setNotes] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');

  const totalExpenseSum = expenses.reduce((sum, e) => sum + e.amount, 0);

  const filteredExpenses = expenses.filter((e) => {
    return selectedCategory === 'all' || e.category === selectedCategory;
  });

  const handleSaveExpense = () => {
    if (!title || amount <= 0) return;
    addExpense({
      title,
      amount,
      category,
      date: new Date().toISOString().split('T')[0],
      notes: notes || undefined,
      paidBy: activeRoleProfile.name,
      receiptNumber: receiptNumber || undefined,
    });
    setIsAddModalOpen(false);
    setTitle('');
    setAmount(0);
    setNotes('');
    setReceiptNumber('');
  };

  const getCategoryIcon = (cat: ExpenseCategory) => {
    switch (cat) {
      case 'utilities': return <Zap size={14} className="text-amber-400" />;
      case 'rent': return <Building size={14} className="text-blue-400" />;
      case 'wages': return <Users size={14} className="text-emerald-400" />;
      case 'inventory_restock': return <ShoppingBag size={14} className="text-purple-400" />;
      case 'equipment': return <Wrench size={14} className="text-teal-400" />;
      default: return <WalletCards size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
            OPEX & Cost Accounting
          </span>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <WalletCards className="text-rose-400" size={22} />
            Store Operating Expenses
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Log LPG gas, rent, crew wages, restocks, and utilities for automatic net profit computation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-right">
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Recorded</span>
            <span className="text-base font-mono font-black text-rose-400">
              {formatCurrency(totalExpenseSum)}
            </span>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-950/40 transition active:scale-95"
          >
            <Plus size={16} />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['all', 'utilities', 'rent', 'inventory_restock', 'wages', 'equipment', 'marketing', 'misc'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition uppercase tracking-wider ${
              selectedCategory === cat
                ? 'bg-rose-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/60'
            }`}
          >
            {cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Expenses List */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredExpenses.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-500">
            <WalletCards size={36} className="text-slate-600 mb-2" />
            <p className="text-sm font-semibold">No expenses in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 flex flex-col justify-between space-y-3 hover:border-slate-700 transition shadow-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 uppercase tracking-wider inline-flex items-center gap-1">
                      {getCategoryIcon(exp.category)}
                      <span>{exp.category.replace('_', ' ')}</span>
                    </span>
                    <h3 className="text-sm font-bold text-white mt-1">{exp.title}</h3>
                    {exp.notes && (
                      <p className="text-xs text-slate-400 mt-0.5 italic">"{exp.notes}"</p>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-black text-rose-400 text-base">
                      -{formatCurrency(exp.amount)}
                    </span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] flex items-center justify-between text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{formatDate(exp.date)}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <User size={12} />
                    <span>Paid by: <strong className="text-slate-300">{exp.paidBy}</strong></span>
                  </span>
                </div>

                {/* Delete action */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono">
                    {exp.receiptNumber ? `Ref: ${exp.receiptNumber}` : 'Direct Cash Out'}
                  </span>

                  <button
                    onClick={() => deleteExpense(exp.id)}
                    className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                    title="Delete record"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-md w-full space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Record Operating Expense</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Expense Description / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Solane LPG Gas Tank Refill 11kg"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Amount (₱)</label>
                  <input
                    type="number"
                    step="any"
                    value={amount || ''}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="utilities">Utilities (Electricity, Gas, Water)</option>
                    <option value="rent">Store Space Rent</option>
                    <option value="inventory_restock">Ingredients Restock</option>
                    <option value="wages">Crew Wages & Allowance</option>
                    <option value="equipment">Equipment & Maintenance</option>
                    <option value="marketing">Marketing & Signs</option>
                    <option value="misc">Miscellaneous</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Receipt / Official Receipt No. (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. OR-99214"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Notes / Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. For griddle 2 burner tank"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <button
              onClick={handleSaveExpense}
              disabled={!title || amount <= 0}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg transition"
            >
              Save Expense to P&L
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
