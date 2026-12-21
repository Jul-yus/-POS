import React, { useState } from 'react';
import { Plus, Trash2, X, Check } from 'lucide-react';
import type { Product, RecipeItem } from '../../types';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';

interface RecipeBuilderModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RecipeBuilderModal: React.FC<RecipeBuilderModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { ingredients, updateProduct } = useStore();
  const [recipe, setRecipe] = useState<RecipeItem[]>([]);
  const [selectedIngredientId, setSelectedIngredientId] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);

  React.useEffect(() => {
    if (product) {
      setRecipe(product.recipe ? [...product.recipe] : []);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  // Calculate live recipe cost
  const totalBOMCost = recipe.reduce((sum, item) => {
    const ing = ingredients.find(i => i.id === item.ingredientId);
    return sum + (ing ? ing.costPerUnit * item.quantity : 0);
  }, 0);

  const grossProfit = product.price - totalBOMCost;
  const marginPercent = product.price > 0 ? (grossProfit / product.price) * 100 : 0;

  const handleAddIngredientToRecipe = () => {
    if (!selectedIngredientId || selectedQty <= 0) return;
    const ing = ingredients.find(i => i.id === selectedIngredientId);
    if (!ing) return;

    const existingIndex = recipe.findIndex(r => r.ingredientId === selectedIngredientId);
    if (existingIndex > -1) {
      setRecipe(prev => {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + selectedQty,
        };
        return updated;
      });
    } else {
      setRecipe(prev => [
        ...prev,
        {
          ingredientId: selectedIngredientId,
          quantity: selectedQty,
          unit: ing.unit,
        },
      ]);
    }

    setSelectedIngredientId('');
    setSelectedQty(1);
  };

  const handleRemoveRecipeItem = (ingredientId: string) => {
    setRecipe(prev => prev.filter(r => r.ingredientId !== ingredientId));
  };

  const handleSaveRecipe = () => {
    updateProduct({
      ...product,
      inventoryType: 'composite_recipe',
      recipe,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Recipe Bill of Materials (BOM)
              </h2>
              <p className="text-xs text-slate-400">
                Configure raw ingredients auto-deducted for <strong className="text-emerald-400">{product.name}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800 hover:bg-slate-700 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Cost & Margin Metrics Banner */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 grid grid-cols-3 gap-3">
          <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Selling Price</span>
            <div className="font-mono font-black text-white text-sm mt-0.5">
              {formatCurrency(product.price)}
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Ingredient Cost</span>
            <div className="font-mono font-black text-amber-400 text-sm mt-0.5">
              {formatCurrency(totalBOMCost)}
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center">
            <span className="text-[10px] font-bold text-emerald-400 uppercase">Gross Margin</span>
            <div className="font-mono font-black text-emerald-300 text-sm mt-0.5">
              {marginPercent.toFixed(1)}% ({formatCurrency(grossProfit)})
            </div>
          </div>
        </div>

        {/* Ingredients Form & List */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Add ingredient picker */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Add Raw Ingredient to Recipe
            </label>
            <div className="flex gap-2">
              <select
                value={selectedIngredientId}
                onChange={(e) => setSelectedIngredientId(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select ingredient...</option>
                {ingredients.map((ing) => (
                  <option key={ing.id} value={ing.id}>
                    {ing.name} ({formatCurrency(ing.costPerUnit)} / {ing.unit})
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="0.1"
                step="any"
                value={selectedQty}
                onChange={(e) => setSelectedQty(parseFloat(e.target.value) || 1)}
                className="w-20 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono text-center focus:outline-none focus:border-emerald-500"
                placeholder="Qty"
              />

              <button
                type="button"
                onClick={handleAddIngredientToRecipe}
                disabled={!selectedIngredientId}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1 transition"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Current Recipe Ingredients */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Current Recipe Composition ({recipe.length} items)
            </label>

            {recipe.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs rounded-2xl border border-dashed border-slate-800">
                No ingredients added yet. Add raw buns, patties, cheese, or sauce above.
              </div>
            ) : (
              recipe.map((item) => {
                const ing = ingredients.find(i => i.id === item.ingredientId);
                const itemCost = ing ? ing.costPerUnit * item.quantity : 0;

                return (
                  <div
                    key={item.ingredientId}
                    className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <div>
                        <span className="font-bold text-white text-xs">
                          {ing?.name || 'Unknown Item'}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {item.quantity} {item.unit} • ({formatCurrency(ing?.costPerUnit || 0)} / {item.unit})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-amber-400 text-xs">
                        {formatCurrency(itemCost)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRecipeItem(item.ingredientId)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-700 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveRecipe}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 transition flex items-center gap-1.5"
          >
            <Check size={16} />
            <span>Save Recipe & COGS</span>
          </button>
        </div>
      </div>
    </div>
  );
};
