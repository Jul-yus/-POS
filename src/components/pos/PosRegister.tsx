import React, { useState, useMemo } from 'react';
import { Search, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product, ModifierOption, OrderType, Order } from '../../types';
import { ProductCard } from './ProductCard';
import { ModifierModal } from './ModifierModal';
import { CartDrawer } from './CartDrawer';
import { PaymentModal } from './PaymentModal';
import { ReceiptModal } from './ReceiptModal';

export const PosRegister: React.FC = () => {
  const { products, addToCart, cartItemCount } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Modals state
  const [activeModifierProduct, setActiveModifierProduct] = useState<Product | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState<{
    customerName: string;
    orderType: OrderType;
    discount: number;
  }>({
    customerName: '',
    orderType: 'dine_in',
    discount: 0,
  });

  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Mobile cart sheet toggle
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  // Category list
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleModifierConfirm = (
    product: Product,
    quantity: number,
    selectedMods: ModifierOption[],
    notes: string
  ) => {
    addToCart(product, quantity, selectedMods, notes);
    setActiveModifierProduct(null);
  };

  const handleProceedToPay = (customerName: string, orderType: OrderType, discount: number) => {
    setPaymentData({ customerName, orderType, discount });
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (order: Order) => {
    setIsPaymentModalOpen(false);
    setIsMobileCartOpen(false);
    setCompletedOrder(order);
    setIsReceiptModalOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden relative">
      {/* Main Catalog View */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Control Bar: Search & Categories */}
        <div className="p-3 md:p-4 bg-slate-900/60 border-b border-slate-800 space-y-3 shrink-0">
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search burgers, hotdogs, drinks, or code (e.g. PB-01)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500 text-white placeholder-slate-500 text-xs md:text-sm focus:outline-none transition shadow-inner"
              />
              <Search size={16} className="absolute left-3 top-3 text-slate-500" />
            </div>

            {/* Quick Mobile Cart Trigger */}
            <button
              onClick={() => setIsMobileCartOpen(true)}
              className="lg:hidden px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950/40"
            >
              <ShoppingBag size={15} />
              <span>{cartItemCount}</span>
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-orange-500 text-white shadow-md scale-105'
                      : 'bg-slate-800 text-slate-400 hover:text-orange-500 border border-slate-700/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4">
          {filteredProducts.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500">
              <p className="text-sm font-semibold">No menu items found</p>
              <p className="text-xs text-slate-600 mt-1">Try searching with a different keyword</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 pb-20 lg:pb-4">
              {filteredProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onAddToCart={(p) => addToCart(p)}
                  onOpenModifier={(p) => setActiveModifierProduct(p)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Drawer (Side panel on desktop/iPad landscape, modal on mobile) */}
      <CartDrawer
        onProceedToPay={handleProceedToPay}
        isOpenMobile={isMobileCartOpen}
        onCloseMobile={() => setIsMobileCartOpen(false)}
      />

      {/* Modifier Customizer Modal */}
      <ModifierModal
        product={activeModifierProduct}
        isOpen={Boolean(activeModifierProduct)}
        onClose={() => setActiveModifierProduct(null)}
        onConfirm={handleModifierConfirm}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        customerName={paymentData.customerName}
        orderType={paymentData.orderType}
        discount={paymentData.discount}
        onSuccess={handlePaymentSuccess}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        order={completedOrder}
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        onNewOrder={() => {
          setIsReceiptModalOpen(false);
          setCompletedOrder(null);
        }}
      />
    </div>
  );
};
