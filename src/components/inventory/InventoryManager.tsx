import React, { useState, useRef } from 'react';
import {
  Layers,
  Package,
  Plus,
  Edit,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  X,
  Upload,
  Trash2,
  Calculator
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Ingredient, Product, UnitType, RecipeItem } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { RecipeBuilderModal } from './RecipeBuilderModal';

export const InventoryManager: React.FC = () => {
  const {
    ingredients,
    products,
    adjustIngredientStock,
    addBatchToIngredient,
    addIngredient,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'ingredients' | 'simple_products'>('ingredients');

  // Modals state
  const [selectedProductForRecipe, setSelectedProductForRecipe] = useState<Product | null>(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // Quick adjust stock modal state
  const [adjustTarget, setAdjustTarget] = useState<{ id: string; name: string; currentStock: number; unit: string } | null>(null);
  const [adjustVal, setAdjustVal] = useState<number>(0);

  // Add batch modal state
  const [batchTarget, setBatchTarget] = useState<Ingredient | null>(null);
  const [batchQty, setBatchQty] = useState<number>(50);
  const [batchCost, setBatchCost] = useState<number>(10);
  const [batchExpiry, setBatchExpiry] = useState<string>('');
  const [batchSupplier, setBatchSupplier] = useState<string>('');

  // Add / Edit Product Modal State
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCode, setProdCode] = useState('');
  const [prodCategory, setProdCategory] = useState<Product['category']>('Burgers');
  const [prodPrice, setProdPrice] = useState<number>(0);
  const [prodDesc, setProdDesc] = useState('');
  const [prodType, setProdType] = useState<'simple' | 'composite_recipe'>('composite_recipe');
  const [prodSimpleStock, setProdSimpleStock] = useState<number>(20);
  const [prodSimpleCost, setProdSimpleCost] = useState<number>(10);
  const [prodImage, setProdImage] = useState<string>('');
  const [prodRecipe, setProdRecipe] = useState<RecipeItem[]>([]);

  // Inline recipe builder picker in product modal
  const [tempIngredientId, setTempIngredientId] = useState('');
  const [tempIngredientQty, setTempIngredientQty] = useState<number>(1);

  // Add New Ingredient Modal State
  const [isAddIngredientOpen, setIsAddIngredientOpen] = useState(false);
  const [ingName, setIngName] = useState('');
  const [ingCategory, setIngCategory] = useState<Ingredient['category']>('bakery');
  const [ingUnit, setIngUnit] = useState<UnitType>('pcs');
  const [ingStock, setIngStock] = useState<number>(100);
  const [ingMinAlert, setIngMinAlert] = useState<number>(30);
  const [ingCost, setIngCost] = useState<number>(8);
  const [ingBatchExpiry, setIngBatchExpiry] = useState<string>('');
  const [ingSupplier, setIngSupplier] = useState<string>('');

  // File Upload Reference
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Total inventory valuations
  const totalRawStockValuation = ingredients.reduce((sum, i) => sum + (i.currentStock * i.costPerUnit), 0);
  const totalSimpleStockValuation = products
    .filter(p => p.inventoryType === 'simple')
    .reduce((sum, p) => sum + ((p.simpleStock || 0) * (p.simpleUnitCost || 0)), 0);
  const totalCombinedInventoryValuation = totalRawStockValuation + totalSimpleStockValuation;

  // Stock health counts
  const lowStockIngredients = ingredients.filter(i => i.currentStock <= i.minStockAlert);
  const healthyIngredients = ingredients.filter(i => i.currentStock > i.minStockAlert);

  // Live dynamic calculated recipe cost inside product modal
  const calculatedCostToMake = prodType === 'composite_recipe'
    ? prodRecipe.reduce((sum, item) => {
        const ing = ingredients.find(i => i.id === item.ingredientId);
        return sum + (ing ? ing.costPerUnit * item.quantity : 0);
      }, 0)
    : (prodSimpleCost || 0);

  const calculatedGrossProfit = prodPrice - calculatedCostToMake;
  const calculatedMarginPercent = prodPrice > 0 ? (calculatedGrossProfit / prodPrice) * 100 : 0;

  // Helper to calculate cost of existing product in card
  const getProductCost = (prod: Product) => {
    if (prod.inventoryType === 'simple') return prod.simpleUnitCost || 0;
    if (!prod.recipe) return 0;
    return prod.recipe.reduce((sum, r) => {
      const ing = ingredients.find(i => i.id === r.ingredientId);
      return sum + (ing ? ing.costPerUnit * r.quantity : 0);
    }, 0);
  };

  const handleOpenAdjust = (id: string, name: string, stock: number, unit: string) => {
    setAdjustTarget({ id, name, currentStock: stock, unit });
    setAdjustVal(stock);
  };

  const handleSaveAdjust = () => {
    if (!adjustTarget) return;
    adjustIngredientStock(adjustTarget.id, adjustVal);
    setAdjustTarget(null);
  };

  const handleSaveBatch = () => {
    if (!batchTarget || batchQty <= 0 || !batchExpiry) return;
    addBatchToIngredient(batchTarget.id, {
      batchNumber: `LOT-${batchTarget.name.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      quantity: batchQty,
      initialQuantity: batchQty,
      costPerUnit: batchCost,
      purchaseDate: new Date().toISOString().split('T')[0],
      expiryDate: batchExpiry,
      supplier: batchSupplier || 'Direct Vendor',
    });
    setBatchTarget(null);
  };

  // Image file handler (Converts uploaded image from iPad/PC to base64 Data URL)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProdImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Add ingredient to current product recipe list
  const handleAddIngredientToProduct = () => {
    if (!tempIngredientId || tempIngredientQty <= 0) return;
    const ing = ingredients.find(i => i.id === tempIngredientId);
    if (!ing) return;

    const existingIndex = prodRecipe.findIndex(r => r.ingredientId === tempIngredientId);
    if (existingIndex > -1) {
      setProdRecipe(prev => {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + tempIngredientQty,
        };
        return next;
      });
    } else {
      setProdRecipe(prev => [
        ...prev,
        {
          ingredientId: tempIngredientId,
          quantity: tempIngredientQty,
          unit: ing.unit,
        }
      ]);
    }

    setTempIngredientId('');
    setTempIngredientQty(1);
  };

  const handleRemoveIngredientFromProduct = (ingredientId: string) => {
    setProdRecipe(prev => prev.filter(r => r.ingredientId !== ingredientId));
  };

  // Save Product (Create or Update)
  const handleSaveProduct = () => {
    if (!prodName || prodPrice <= 0) return;

    const defaultImage = prodImage || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80';

    if (editingProduct) {
      updateProduct({
        ...editingProduct,
        name: prodName,
        code: prodCode || editingProduct.code,
        category: prodCategory,
        price: prodPrice,
        description: prodDesc,
        inventoryType: prodType,
        simpleStock: prodType === 'simple' ? prodSimpleStock : undefined,
        simpleUnitCost: prodType === 'simple' ? prodSimpleCost : undefined,
        recipe: prodType === 'composite_recipe' ? prodRecipe : undefined,
        image: defaultImage,
      });
    } else {
      const newProd: Product = {
        id: 'prod_' + Date.now(),
        name: prodName,
        code: prodCode || `PB-${products.length + 1}`,
        category: prodCategory,
        price: prodPrice,
        description: prodDesc || 'Freshly made in store.',
        isAvailable: true,
        inventoryType: prodType,
        simpleStock: prodType === 'simple' ? prodSimpleStock : undefined,
        simpleUnitCost: prodType === 'simple' ? prodSimpleCost : undefined,
        recipe: prodType === 'composite_recipe' ? prodRecipe : undefined,
        image: defaultImage,
      };
      addProduct(newProd);
    }

    setIsAddProductOpen(false);
    setEditingProduct(null);
    setProdName('');
    setProdCode('');
    setProdPrice(0);
    setProdDesc('');
    setProdImage('');
    setProdRecipe([]);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdCode(prod.code);
    setProdCategory(prod.category);
    setProdPrice(prod.price);
    setProdDesc(prod.description);
    setProdType(prod.inventoryType);
    setProdSimpleStock(prod.simpleStock ?? 20);
    setProdSimpleCost(prod.simpleUnitCost ?? 10);
    setProdImage(prod.image);
    setProdRecipe(prod.recipe ? [...prod.recipe] : []);
    setIsAddProductOpen(true);
  };

  // Save Ingredient
  const handleSaveIngredient = () => {
    if (!ingName || ingCost <= 0) return;

    const initialBatch = ingBatchExpiry ? [
      {
        id: 'b_' + Date.now(),
        batchNumber: `LOT-${ingName.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
        quantity: ingStock,
        initialQuantity: ingStock,
        costPerUnit: ingCost,
        purchaseDate: new Date().toISOString().split('T')[0],
        expiryDate: ingBatchExpiry,
        supplier: ingSupplier || 'Direct Vendor',
      }
    ] : [];

    const newIng: Ingredient = {
      id: 'ing_' + Date.now(),
      name: ingName,
      unit: ingUnit,
      currentStock: ingStock,
      minStockAlert: ingMinAlert,
      costPerUnit: ingCost,
      category: ingCategory,
      batches: initialBatch,
    };

    addIngredient(newIng);
    setIsAddIngredientOpen(false);
    setIngName('');
    setIngStock(100);
    setIngMinAlert(30);
    setIngCost(8);
    setIngBatchExpiry('');
    setIngSupplier('');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950/40 p-4 md:p-6 space-y-4">
      {/* Header & Metrics */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-brand uppercase tracking-wider">
            Inventory & Recipe Control
          </span>
          <h2 className="text-xl font-extrabold text-white mt-0.5">
            Stocks & Recipe (BOM) Management
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Auto-deducts exact ingredients upon sale, tracks cost to make & profit margins.
          </p>
        </div>

        {/* Valuation Summary & Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Summary Report Button */}
          <button
            onClick={() => setIsSummaryModalOpen(true)}
            className="px-3.5 py-2 rounded-2xl bg-slate-800 border border-slate-700/60 hover:border-brand text-left transition active:scale-95 group"
          >
            <div className="flex items-center gap-2">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block group-hover:text-brand">
                  Total Asset Valuation
                </span>
                <span className="text-xs font-mono font-black text-brand">
                  {formatCurrency(totalCombinedInventoryValuation)}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-lg bg-brand-soft text-[10px] font-bold">
                View Summary
              </span>
            </div>
          </button>

          <button
            onClick={() => {
              if (activeTab === 'ingredients') {
                setIsAddIngredientOpen(true);
              } else {
                setEditingProduct(null);
                setProdName('');
                setProdCode(`PB-0${products.length + 1}`);
                setProdPrice(0);
                setProdDesc('');
                setProdImage('');
                setProdRecipe([]);
                setIsAddProductOpen(true);
              }
            }}
            className="px-4 py-2.5 rounded-2xl bg-brand text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition active:scale-95"
          >
            <Plus size={15} />
            <span>{activeTab === 'ingredients' ? 'Add Ingredient' : 'Add New Product'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-700/60 pb-2">
        <button
          onClick={() => setActiveTab('ingredients')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'ingredients'
              ? 'bg-brand text-white shadow-md'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Layers size={15} />
          <span>Raw Ingredients & Batches ({ingredients.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('simple_products')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'simple_products'
              ? 'bg-brand text-white shadow-md'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Package size={15} />
          <span>Menu Products & Profitability ({products.length})</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto pr-1">
        {activeTab === 'ingredients' ? (
          /* RAW INGREDIENTS TABLE */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {ingredients.map((ing) => {
              const isLow = ing.currentStock <= ing.minStockAlert;
              return (
                <div
                  key={ing.id}
                  className={`p-5 rounded-3xl border transition flex flex-col justify-between space-y-3.5 shadow-sm bg-slate-900 ${
                    isLow
                      ? 'border-amber-500'
                      : 'border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-slate-300 uppercase tracking-wider">
                        {ing.category}
                      </span>
                      <h3 className="text-base font-bold text-white mt-1.5">{ing.name}</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Base Cost: <strong className="text-slate-200">{formatCurrency(ing.costPerUnit)}</strong> / {ing.unit}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-black font-mono text-white">
                        {ing.currentStock} <span className="text-xs text-slate-400 font-sans font-normal">{ing.unit}</span>
                      </div>
                      {isLow ? (
                        <span className="text-[10px] font-bold text-slate-950 bg-amber-400 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-1 shadow-sm">
                          <AlertTriangle size={11} /> Low Stock (Min {ing.minStockAlert})
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-white bg-emerald-600 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 mt-1 shadow-sm">
                          <CheckCircle2 size={11} /> Normal
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Batches count info */}
                  <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/60 text-xs space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Active Lots/Batches:</span>
                      <span className="font-bold text-white">{ing.batches.length} batch(es)</span>
                    </div>
                    {ing.batches.length > 0 && (
                      <div className="text-[11px] text-slate-400 truncate">
                        Earliest expiry: <strong className="text-brand font-mono font-bold">{formatDate(ing.batches[0].expiryDate)}</strong>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleOpenAdjust(ing.id, ing.name, ing.currentStock, ing.unit)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <Sliders size={12} />
                      <span>Adjust Qty</span>
                    </button>

                    <button
                      onClick={() => {
                        setBatchTarget(ing);
                        setBatchCost(ing.costPerUnit);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-brand hover:opacity-90 text-white text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Plus size={12} />
                      <span>Restock Batch</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* COMPOSITE PRODUCTS & RECIPES */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {products.map((prod) => {
              const isComposite = prod.inventoryType === 'composite_recipe';
              const costToMake = getProductCost(prod);
              const profit = prod.price - costToMake;
              const margin = prod.price > 0 ? (profit / prod.price) * 100 : 0;

              return (
                <div
                  key={prod.id}
                  className="bg-slate-900 border border-slate-700/60 rounded-3xl p-4 flex flex-col justify-between space-y-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 uppercase">
                          {prod.category}
                        </span>
                        <button
                          onClick={() => handleOpenEditProduct(prod)}
                          className="p-1 text-slate-400 hover:text-brand transition"
                          title="Edit Product Details, Photo & Recipe"
                        >
                          <Edit size={13} />
                        </button>
                      </div>
                      <h3 className="font-bold text-white text-sm truncate mt-0.5">
                        {prod.name}
                      </h3>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs font-mono font-bold text-brand">
                          Price: {formatCurrency(prod.price)}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          Profit: +{formatCurrency(profit)} ({margin.toFixed(0)}%)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Financial & BOM Recipe Auto-Deductions Breakdown */}
                  <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/60 text-xs space-y-2">
                    <div className="flex items-center justify-between text-[11px] pb-1.5 border-b border-slate-700/60 font-mono">
                      <span className="text-slate-400">Cost to Make (COGS):</span>
                      <span className="text-amber-400 font-bold">{formatCurrency(costToMake)}</span>
                    </div>

                    {isComposite ? (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span className="font-semibold text-brand">Auto-Deducts {prod.recipe?.length || 0} Ingredients:</span>
                        </div>
                        <div className="text-[10px] text-slate-300 font-medium space-y-0.5 pt-0.5">
                          {prod.recipe && prod.recipe.length > 0 ? prod.recipe.map((r, rIdx) => {
                            const ing = ingredients.find(i => i.id === r.ingredientId);
                            return (
                              <div key={rIdx} className="flex justify-between text-slate-400">
                                <span>• {ing?.name || 'Raw Ingredient'}</span>
                                <span className="font-mono text-brand font-bold">-{r.quantity} {r.unit}</span>
                              </div>
                            );
                          }) : (
                            <span className="text-slate-500 italic">No recipe ingredients assigned yet</span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Direct Simple Stock:</span>
                        <span className="font-mono font-bold text-white text-sm">
                          {prod.simpleStock} {prod.simpleStock === 1 ? 'unit' : 'units'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Recipe Edit Action */}
                  <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditProduct(prod)}
                      className="flex-1 py-2 rounded-xl bg-brand text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                    >
                      <Layers size={13} />
                      <span>{isComposite ? 'Edit Recipe & Ingredients' : 'Convert to Recipe BOM'}</span>
                    </button>
                    <button
                      onClick={() => deleteProduct(prod.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-500 hover:text-rose-400 transition"
                      title="Delete Product"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* COMPLETE INVENTORY SUMMARY & VALUATION REPORT MODAL */}
      {isSummaryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-2xl w-full space-y-5 max-h-[92vh] overflow-y-auto animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-lg">
                  Inventory Valuation & Stock Summary
                </h3>
                <p className="text-xs text-slate-400">
                  Comprehensive store assets, category valuation, and stock health report.
                </p>
              </div>
              <button
                onClick={() => setIsSummaryModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Asset Valuation KPI Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Raw Ingredients</span>
                <span className="text-sm sm:text-base font-mono font-black text-orange-500">
                  {formatCurrency(totalRawStockValuation)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{ingredients.length} items</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Beverages & Units</span>
                <span className="text-sm sm:text-base font-mono font-black text-amber-400">
                  {formatCurrency(totalSimpleStockValuation)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Direct whole goods</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Stock Asset</span>
                <span className="text-sm sm:text-base font-mono font-black text-orange-500">
                  {formatCurrency(totalCombinedInventoryValuation)}
                </span>
                <span className="text-[10px] text-orange-400 font-semibold block mt-0.5">Live On-Hand</span>
              </div>
            </div>

            {/* Stock Health Overview */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400">Healthy Stock Level</span>
                  <p className="text-[10px] text-slate-500">Above minimum reorder threshold</p>
                </div>
                <span className="text-base font-black font-mono text-emerald-400">{healthyIngredients.length} items</span>
              </div>

              <div className={`p-3 rounded-2xl border flex items-center justify-between ${
                lowStockIngredients.length > 0
                  ? 'bg-amber-950/20 border-amber-500/40'
                  : 'bg-slate-950 border-slate-800'
              }`}>
                <div>
                  <span className={`text-xs font-bold ${lowStockIngredients.length > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                    Low Stock Attention
                  </span>
                  <p className="text-[10px] text-slate-500">Items needing re-stocking</p>
                </div>
                <span className={`text-base font-black font-mono ${lowStockIngredients.length > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                  {lowStockIngredients.length} items
                </span>
              </div>
            </div>

            {/* Category Breakdown Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Raw Ingredients by Category
              </h4>
              <div className="rounded-2xl border border-slate-800 overflow-hidden divide-y divide-slate-800/80 bg-slate-950/60">
                {ingredients.map((ing) => {
                  const itemTotalVal = ing.currentStock * ing.costPerUnit;
                  const isLow = ing.currentStock <= ing.minStockAlert;
                  return (
                    <div key={ing.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-900/50">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{ing.name}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 uppercase">
                            {ing.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {ing.currentStock} {ing.unit} @ {formatCurrency(ing.costPerUnit)}/{ing.unit}
                        </span>
                      </div>

                      <div className="text-right">
                        <div className="font-bold font-mono text-white">
                          {formatCurrency(itemTotalVal)}
                        </div>
                        {isLow ? (
                          <span className="text-[10px] font-bold text-amber-400">Re-order Soon</span>
                        ) : (
                          <span className="text-[10px] text-emerald-400">In Stock</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Last Synced: Just now
              </span>
              <button
                onClick={() => setIsSummaryModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recipe Builder Modal */}
      <RecipeBuilderModal
        product={selectedProductForRecipe}
        isOpen={Boolean(selectedProductForRecipe)}
        onClose={() => setSelectedProductForRecipe(null)}
      />

      {/* Quick Adjust Qty Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-xs w-full space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">Adjust Stock Count</h3>
              <button onClick={() => setAdjustTarget(null)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <div>
              <p className="text-xs text-slate-400">{adjustTarget.name}</p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  value={adjustVal}
                  onChange={(e) => setAdjustVal(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-lg font-bold"
                />
                <span className="text-xs font-mono text-slate-400">{adjustTarget.unit}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setAdjustTarget(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAdjust}
                className="flex-1 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restock Batch Modal */}
      {batchTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-sm w-full space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">Restock Batch for {batchTarget.name}</h3>
              <button onClick={() => setBatchTarget(null)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Batch Quantity ({batchTarget.unit})</label>
                <input
                  type="number"
                  value={batchQty}
                  onChange={(e) => setBatchQty(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Unit Cost (₱)</label>
                <input
                  type="number"
                  step="any"
                  value={batchCost}
                  onChange={(e) => setBatchCost(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Expiration Date (YYYY-MM-DD)</label>
                <input
                  type="date"
                  value={batchExpiry}
                  onChange={(e) => setBatchExpiry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Supplier / Lot Source</label>
                <input
                  type="text"
                  placeholder="e.g. Golden Bakery, Prime Meats..."
                  value={batchSupplier}
                  onChange={(e) => setBatchSupplier(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <button
              onClick={handleSaveBatch}
              disabled={!batchExpiry || batchQty <= 0}
              className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-xs transition"
            >
              Add Batch to Stock & Expirations
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal (With Live Financial Smart Dashboard & Ingredients Builder) */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-xl w-full space-y-4 max-h-[92vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">
                  {editingProduct ? 'Edit Menu Product & Recipe' : 'Add New Menu Product'}
                </h3>
                <p className="text-xs text-slate-400">
                  Configure selling price, local photo, and raw ingredients to auto-deduct.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsAddProductOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Local Image Upload Picker */}
            <div>
              <label className="text-slate-400 font-bold block mb-1.5 text-xs">
                Product Image (Upload Photo from iPad / Device)
              </label>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-28 rounded-2xl border-2 border-dashed border-slate-700 hover:border-orange-500 bg-slate-950/60 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition relative group"
              >
                {prodImage ? (
                  <>
                    <img src={prodImage} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition">
                      Click to Change Photo
                    </div>
                  </>
                ) : (
                  <div className="text-center p-3 text-slate-400">
                    <Upload size={20} className="mx-auto text-orange-500 mb-1" />
                    <span className="text-xs font-bold block text-white">Tap to Upload Picture</span>
                    <span className="text-[10px] text-slate-500">Photo from iPad gallery, camera or PC</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Product Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Papa Cheesy Bacon Burger"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Code</label>
                  <input
                    type="text"
                    placeholder="e.g. PB-05"
                    value={prodCode}
                    onChange={(e) => setProdCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Selling Price (₱)</label>
                  <input
                    type="number"
                    step="any"
                    value={prodPrice || ''}
                    onChange={(e) => setProdPrice(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as Product['category'])}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="Burgers">Burgers</option>
                    <option value="Hotdogs">Hotdogs</option>
                    <option value="Combos & B1T1">Combos & B1T1</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Sauces & Sides">Sauces & Sides</option>
                    <option value="Add-ons">Add-ons</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Inventory Management Type</label>
                <select
                  value={prodType}
                  onChange={(e) => setProdType(e.target.value as 'simple' | 'composite_recipe')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-semibold"
                >
                  <option value="composite_recipe">Composite Recipe BOM (Auto-deducts Buns, Patties, Cheese, Sauce)</option>
                  <option value="simple">Direct Whole Unit (Bottled Water, Soda Cans)</option>
                </select>
              </div>

              {/* LIVE SMART FINANCIAL CARDS (COST TO MAKE & PROFIT CALCULATION) */}
              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Calculator size={14} className="text-orange-500" />
                    Live Profit & Cost Calculation
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    calculatedGrossProfit <= 0
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : calculatedMarginPercent >= 45
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {calculatedGrossProfit <= 0
                      ? '🚨 Selling at Loss!'
                      : calculatedMarginPercent >= 45
                      ? '✨ Healthy Margin'
                      : '⚠️ Low Margin'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Selling Price</span>
                    <span className="text-xs sm:text-sm font-mono font-black text-white">
                      {formatCurrency(prodPrice)}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Cost to Make</span>
                    <span className="text-xs sm:text-sm font-mono font-black text-amber-400">
                      {formatCurrency(calculatedCostToMake)}
                    </span>
                  </div>

                  <div className={`p-2.5 rounded-xl border ${
                    calculatedGrossProfit >= 0
                      ? 'bg-emerald-950/30 border-emerald-500/30'
                      : 'bg-rose-950/30 border-rose-500/30'
                  }`}>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Profit per Item</span>
                    <span className={`text-xs sm:text-sm font-mono font-black ${
                      calculatedGrossProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {calculatedGrossProfit >= 0 ? '+' : ''}{formatCurrency(calculatedGrossProfit)}
                      <span className="text-[10px] block font-sans font-semibold">
                        ({calculatedMarginPercent.toFixed(1)}% margin)
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* INTEGRATED RECIPE BUILDER FOR COMPOSITE PRODUCTS */}
              {prodType === 'composite_recipe' && (
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                    <span className="font-bold text-white text-xs flex items-center gap-1.5">
                      <Layers size={14} className="text-orange-500" />
                      Assign Raw Ingredients to Auto-Deduct ({prodRecipe.length} items)
                    </span>
                  </div>

                  {/* Add Ingredient to Recipe Row */}
                  <div className="flex gap-2">
                    <select
                      value={tempIngredientId}
                      onChange={(e) => setTempIngredientId(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    >
                      <option value="">Choose raw ingredient to add...</option>
                      {ingredients.map(ing => (
                        <option key={ing.id} value={ing.id}>
                          {ing.name} ({formatCurrency(ing.costPerUnit)} / {ing.unit})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="0.1"
                      step="any"
                      placeholder="Qty"
                      value={tempIngredientQty}
                      onChange={(e) => setTempIngredientQty(parseFloat(e.target.value) || 1)}
                      className="w-16 px-2 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-center text-xs"
                    />

                    <button
                      type="button"
                      onClick={handleAddIngredientToProduct}
                      disabled={!tempIngredientId}
                      className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white font-bold text-xs"
                    >
                      + Add
                    </button>
                  </div>

                  {/* Current Assigned Ingredients List */}
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {prodRecipe.length === 0 ? (
                      <p className="text-slate-500 text-[11px] italic text-center py-2">
                        No ingredients added yet. Select ingredients above (e.g. Bun, Patty, Cheese).
                      </p>
                    ) : (
                      prodRecipe.map((r) => {
                        const ing = ingredients.find(i => i.id === r.ingredientId);
                        const itemCost = ing ? ing.costPerUnit * r.quantity : 0;
                        return (
                          <div key={r.ingredientId} className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                            <span className="font-semibold text-white">
                              {ing?.name || 'Raw Item'}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-orange-400 font-bold">
                                {r.quantity} {r.unit} ({formatCurrency(itemCost)})
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveIngredientFromProduct(r.ingredientId)}
                                className="p-1 text-slate-500 hover:text-rose-400"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {prodType === 'simple' && (
                <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">Initial Stock Count</label>
                    <input
                      type="number"
                      value={prodSimpleStock}
                      onChange={(e) => setProdSimpleStock(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">Purchase Cost / Unit (₱)</label>
                    <input
                      type="number"
                      step="any"
                      value={prodSimpleCost}
                      onChange={(e) => setProdSimpleCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-slate-400 font-bold block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Short description for menu..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <button
              onClick={handleSaveProduct}
              disabled={!prodName || prodPrice <= 0}
              className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-xs shadow-lg transition"
            >
              {editingProduct ? 'Update Product & Recipe' : 'Create Product & Save Recipe'}
            </button>
          </div>
        </div>
      )}

      {/* Add New Ingredient Modal */}
      {isAddIngredientOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Add New Raw Ingredient</h3>
              <button
                onClick={() => setIsAddIngredientOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Ingredient Name</label>
                <input
                  type="text"
                  placeholder="e.g. Crispy Smoked Bacon Strips"
                  value={ingName}
                  onChange={(e) => setIngName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Category</label>
                  <select
                    value={ingCategory}
                    onChange={(e) => setIngCategory(e.target.value as Ingredient['category'])}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="bakery">Bakery (Buns, Breads)</option>
                    <option value="meat">Meat (Patties, Sausages, Hotdogs)</option>
                    <option value="dairy">Dairy (Cheese, Butter)</option>
                    <option value="sauces">Sauces & Condiments</option>
                    <option value="packaging">Packaging & Boxes</option>
                    <option value="beverage">Beverages Raw</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">Unit of Measure</label>
                  <select
                    value={ingUnit}
                    onChange={(e) => setIngUnit(e.target.value as UnitType)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="pcs">pcs (Pieces)</option>
                    <option value="slices">slices</option>
                    <option value="servings">servings</option>
                    <option value="ml">ml (Milliliters)</option>
                    <option value="liters">liters</option>
                    <option value="g">g (Grams)</option>
                    <option value="kg">kg (Kilograms)</option>
                    <option value="packs">packs</option>
                    <option value="bottles">bottles</option>
                    <option value="cans">cans</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Initial Stock</label>
                  <input
                    type="number"
                    value={ingStock}
                    onChange={(e) => setIngStock(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Min Alert Qty</label>
                  <input
                    type="number"
                    value={ingMinAlert}
                    onChange={(e) => setIngMinAlert(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold block mb-1">Cost / Unit (₱)</label>
                  <input
                    type="number"
                    step="any"
                    value={ingCost}
                    onChange={(e) => setIngCost(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono font-bold"
                  />
                </div>
              </div>

              {/* Initial Batch Information */}
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  First Batch Expiration (Optional)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-500 font-semibold block text-[10px]">Expiry Date</label>
                    <input
                      type="date"
                      value={ingBatchExpiry}
                      onChange={(e) => setIngBatchExpiry(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 font-semibold block text-[10px]">Supplier / Source</label>
                    <input
                      type="text"
                      placeholder="e.g. Local Meat Shop"
                      value={ingSupplier}
                      onChange={(e) => setIngSupplier(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveIngredient}
              disabled={!ingName || ingCost <= 0}
              className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-xs shadow-lg transition"
            >
              Add Raw Ingredient
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
