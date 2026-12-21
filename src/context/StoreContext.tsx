import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type {
  UserRole,
  RoleProfile,
  Ingredient,
  Product,
  Order,
  Expense,
  CartItem,
  NotificationItem,
  StockForecast,
  PaymentMethod,
  OrderType,
  ModifierOption,
  IngredientBatch
} from '../types';
import {
  INITIAL_ROLES,
  INITIAL_INGREDIENTS,
  INITIAL_PRODUCTS,
  INITIAL_EXPENSES,
  INITIAL_RECENT_ORDERS
} from '../data/mockData';
import { soundManager } from '../utils/audio';

interface StoreContextType {
  // Roles & Security
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeRoleProfile: RoleProfile;
  isOwner: boolean;
  roles: Record<string, RoleProfile>;
  isRoleUnlocked: (role: UserRole, enteredPin: string) => boolean;

  // Products & Menu
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  getProductCost: (product: Product) => number;
  getAvailableServings: (product: Product) => number;

  // Ingredients & Batches (BOM)
  ingredients: Ingredient[];
  addIngredient: (ingredient: Ingredient) => void;
  updateIngredient: (ingredient: Ingredient) => void;
  adjustIngredientStock: (ingredientId: string, newStock: number, reason?: string) => void;
  addBatchToIngredient: (ingredientId: string, batch: Omit<IngredientBatch, 'id'>) => void;
  deleteBatch: (ingredientId: string, batchId: string) => void;

  // Orders & POS
  orders: Order[];
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedModifiers?: ModifierOption[], notes?: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemQty: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartItemCount: number;
  checkoutOrder: (params: {
    customerName?: string;
    orderType: OrderType;
    paymentMethod: PaymentMethod;
    amountTendered: number;
    discount?: number;
  }) => Order;

  // Expenses
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (expenseId: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  latestLiveToast: NotificationItem | null;
  dismissLiveToast: () => void;

  // Forecast & Alerts
  stockForecasts: StockForecast[];
  expiringBatches: Array<{
    ingredient: Ingredient;
    batch: IngredientBatch;
    daysRemaining: number;
    status: 'expired' | 'warning' | 'soon' | 'ok';
  }>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const SYNC_CHANNEL_NAME = 'papa_pos_live_sync_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state from LocalStorage or defaults
  const [activeRole, setActiveRoleState] = useState<UserRole>(() => {
    return (localStorage.getItem('papa_pos_role') as UserRole) || 'employee';
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('papa_pos_products_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_PRODUCTS;
      }
    }
    return INITIAL_PRODUCTS;
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('papa_pos_ingredients');
    return saved ? JSON.parse(saved) : INITIAL_INGREDIENTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('papa_pos_orders');
    return saved ? JSON.parse(saved) : INITIAL_RECENT_ORDERS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('papa_pos_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('papa_pos_notifications');
    return saved ? JSON.parse(saved) : [
      {
        id: 'notif_welcome',
        title: 'System Ready',
        message: 'Papa Burger & Hotdog POS is active with live cloud & tablet synchronization.',
        type: 'system',
        timestamp: new Date().toISOString(),
        read: false,
      }
    ];
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [latestLiveToast, setLatestLiveToast] = useState<NotificationItem | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('papa_pos_role', activeRole);
  }, [activeRole]);

  useEffect(() => {
    localStorage.setItem('papa_pos_products_v3', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('papa_pos_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('papa_pos_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('papa_pos_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('papa_pos_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Real-time BroadcastChannel for cross-tab & multi-iPad synchronization
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);

    channel.onmessage = (event) => {
      const { type, payload } = event.data;
      if (type === 'NEW_ORDER') {
        const newOrder = payload.order as Order;
        const newNotif = payload.notification as NotificationItem;

        setOrders(prev => [newOrder, ...prev]);
        setProducts(payload.products);
        setIngredients(payload.ingredients);
        setNotifications(prev => [newNotif, ...prev]);
        setLatestLiveToast(newNotif);

        // Sound chime for owner & other terminals
        soundManager.playOrderChime();
      } else if (type === 'SYNC_ALL') {
        if (payload.products) setProducts(payload.products);
        if (payload.ingredients) setIngredients(payload.ingredients);
        if (payload.orders) setOrders(payload.orders);
        if (payload.expenses) setExpenses(payload.expenses);
      }
    };

    return () => {
      channel.close();
    };
  }, []);

  const broadcastSync = (type: string, payload: any) => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.postMessage({ type, payload, senderRole: activeRole });
        channel.close();
      } catch (e) {
        console.warn('BroadcastChannel error:', e);
      }
    }
  };

  const activeRoleProfile = INITIAL_ROLES[activeRole] || INITIAL_ROLES.employee;
  const isOwner = activeRole === 'owner_1' || activeRole === 'owner_2';

  const isRoleUnlocked = (role: UserRole, enteredPin: string): boolean => {
    const profile = INITIAL_ROLES[role];
    return profile ? profile.pin === enteredPin : false;
  };

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
  };

  // Helper: Product cost calculation from BOM or simple cost
  const getProductCost = useCallback((product: Product): number => {
    if (product.inventoryType === 'simple') {
      return product.simpleUnitCost || 0;
    }
    if (!product.recipe || product.recipe.length === 0) return 0;
    
    return product.recipe.reduce((total, item) => {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      if (!ing) return total;
      return total + (ing.costPerUnit * item.quantity);
    }, 0);
  }, [ingredients]);

  // Helper: Get available servings based on raw ingredients or simple stock
  const getAvailableServings = useCallback((product: Product): number => {
    if (product.inventoryType === 'simple') {
      return product.simpleStock ?? 0;
    }
    if (!product.recipe || product.recipe.length === 0) return 999;

    let minServings = Infinity;
    for (const item of product.recipe) {
      const ing = ingredients.find(i => i.id === item.ingredientId);
      if (!ing || item.quantity <= 0) continue;
      const servings = Math.floor(ing.currentStock / item.quantity);
      if (servings < minServings) {
        minServings = servings;
      }
    }
    return minServings === Infinity ? 0 : minServings;
  }, [ingredients]);

  // Cart operations
  const addToCart = (product: Product, quantity = 1, selectedModifiers: ModifierOption[] = [], notes = '') => {
    soundManager.playTapSound();
    const modifierTotal = selectedModifiers.reduce((sum, mod) => sum + mod.price, 0);
    const unitPrice = product.price + modifierTotal;
    const unitCost = getProductCost(product) + selectedModifiers.reduce((sum, mod) => {
      if (mod.ingredientDeduction) {
        const ing = ingredients.find(i => i.id === mod.ingredientDeduction?.ingredientId);
        return sum + (ing ? ing.costPerUnit * mod.ingredientDeduction.quantity : 0);
      }
      return sum;
    }, 0);

    const modKey = selectedModifiers.map(m => m.id).sort().join('_');
    const existingIndex = cart.findIndex(c => c.product.id === product.id && c.selectedModifiers.map(m => m.id).sort().join('_') === modKey && c.notes === notes);

    if (existingIndex > -1) {
      setCart(prev => {
        const updated = [...prev];
        const item = updated[existingIndex];
        const newQty = item.quantity + quantity;
        updated[existingIndex] = {
          ...item,
          quantity: newQty,
          itemTotal: newQty * unitPrice,
          itemCostTotal: newQty * unitCost,
        };
        return updated;
      });
    } else {
      const newCartItem: CartItem = {
        cartItemId: 'cart_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        product,
        quantity,
        selectedModifiers,
        notes,
        itemTotal: quantity * unitPrice,
        itemCostTotal: quantity * unitCost,
      };
      setCart(prev => [...prev, newCartItem]);
    }
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateCartItemQty = (cartItemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.cartItemId !== cartItemId) return item;
        const newQty = item.quantity + delta;
        if (newQty <= 0) return null as any;
        const unitPrice = item.itemTotal / item.quantity;
        const unitCost = item.itemCostTotal / item.quantity;
        return {
          ...item,
          quantity: newQty,
          itemTotal: newQty * unitPrice,
          itemCostTotal: newQty * unitCost,
        };
      }).filter(Boolean);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.itemTotal, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  // Checkout & Auto Inventory / BOM Deduction
  const checkoutOrder = (params: {
    customerName?: string;
    orderType: OrderType;
    paymentMethod: PaymentMethod;
    amountTendered: number;
    discount?: number;
  }): Order => {
    const { customerName, orderType, paymentMethod, amountTendered, discount = 0 } = params;
    const subtotal = cartSubtotal;
    const total = Math.max(0, subtotal - discount);
    const change = Math.max(0, amountTendered - total);
    const totalCogs = cart.reduce((sum, item) => sum + item.itemCostTotal, 0);
    const grossProfit = total - totalCogs;

    const orderNumStr = `#PB-${1040 + orders.length + 1}`;

    const newOrder: Order = {
      id: 'ord_' + Date.now(),
      orderNumber: orderNumStr,
      customerName: customerName?.trim() || 'Walk-in Customer',
      orderType,
      items: [...cart],
      subtotal,
      discount,
      total,
      paymentMethod,
      amountTendered,
      change,
      status: 'completed',
      createdAt: new Date().toISOString(),
      terminalRole: activeRole,
      cashierName: activeRoleProfile.name,
      totalCogs,
      grossProfit,
    };

    // 1. DEDUCT INVENTORY
    let updatedProducts = [...products];
    let updatedIngredients = [...ingredients];

    cart.forEach(cartItem => {
      const { product, quantity, selectedModifiers } = cartItem;

      if (product.inventoryType === 'simple') {
        // Simple product deduction
        updatedProducts = updatedProducts.map(p => {
          if (p.id === product.id) {
            return {
              ...p,
              simpleStock: Math.max(0, (p.simpleStock ?? 0) - quantity),
            };
          }
          return p;
        });
      } else if (product.inventoryType === 'composite_recipe' && product.recipe) {
        // Recipe BOM deduction
        product.recipe.forEach(recipeItem => {
          const totalDeduct = recipeItem.quantity * quantity;
          updatedIngredients = updatedIngredients.map(ing => {
            if (ing.id === recipeItem.ingredientId) {
              const newCurrentStock = Math.max(0, ing.currentStock - totalDeduct);
              
              // FIFO batch deduction
              let remainingToDeduct = totalDeduct;
              const newBatches = ing.batches.map(b => {
                if (remainingToDeduct <= 0 || b.quantity <= 0) return b;
                const deduct = Math.min(b.quantity, remainingToDeduct);
                remainingToDeduct -= deduct;
                return { ...b, quantity: b.quantity - deduct };
              });

              return {
                ...ing,
                currentStock: newCurrentStock,
                batches: newBatches,
              };
            }
            return ing;
          });
        });
      }

      // Deduct any modifier ingredients (extra cheese, extra patty, etc.)
      selectedModifiers.forEach(mod => {
        if (mod.ingredientDeduction) {
          const modDeduct = mod.ingredientDeduction.quantity * quantity;
          updatedIngredients = updatedIngredients.map(ing => {
            if (ing.id === mod.ingredientDeduction?.ingredientId) {
              return {
                ...ing,
                currentStock: Math.max(0, ing.currentStock - modDeduct),
              };
            }
            return ing;
          });
        }
      });
    });

    // 2. DISPATCH NOTIFICATION
    const newNotif: NotificationItem = {
      id: 'notif_' + Date.now(),
      title: `New Sale ${newOrder.orderNumber}`,
      message: `${activeRoleProfile.name} received ₱${total.toFixed(2)} (${newOrder.items.length} items)`,
      type: 'order',
      timestamp: new Date().toISOString(),
      read: false,
      orderId: newOrder.id,
      amount: total,
    };

    // Update States
    setOrders(prev => [newOrder, ...prev]);
    setProducts(updatedProducts);
    setIngredients(updatedIngredients);
    setNotifications(prev => [newNotif, ...prev]);
    setLatestLiveToast(newNotif);
    clearCart();

    // Play register cash sound
    soundManager.playSuccessRegister();

    // Broadcast to other iPad devices/tabs
    broadcastSync('NEW_ORDER', {
      order: newOrder,
      notification: newNotif,
      products: updatedProducts,
      ingredients: updatedIngredients,
    });

    return newOrder;
  };

  // Product CRUD
  const addProduct = (newProduct: Product) => {
    setProducts(prev => {
      const next = [...prev, newProduct];
      broadcastSync('SYNC_ALL', { products: next });
      return next;
    });
  };

  const updateProduct = (updated: Product) => {
    setProducts(prev => {
      const next = prev.map(p => p.id === updated.id ? updated : p);
      broadcastSync('SYNC_ALL', { products: next });
      return next;
    });
  };

  const deleteProduct = (productId: string) => {
    setProducts(prev => {
      const next = prev.filter(p => p.id !== productId);
      broadcastSync('SYNC_ALL', { products: next });
      return next;
    });
  };

  // Ingredients CRUD
  const addIngredient = (ing: Ingredient) => {
    setIngredients(prev => {
      const next = [...prev, ing];
      broadcastSync('SYNC_ALL', { ingredients: next });
      return next;
    });
  };

  const updateIngredient = (updated: Ingredient) => {
    setIngredients(prev => {
      const next = prev.map(i => i.id === updated.id ? updated : i);
      broadcastSync('SYNC_ALL', { ingredients: next });
      return next;
    });
  };

  const adjustIngredientStock = (ingredientId: string, newStock: number) => {
    setIngredients(prev => {
      const next = prev.map(i => {
        if (i.id === ingredientId) {
          return { ...i, currentStock: newStock };
        }
        return i;
      });
      broadcastSync('SYNC_ALL', { ingredients: next });
      return next;
    });
  };

  const addBatchToIngredient = (ingredientId: string, batch: Omit<IngredientBatch, 'id'>) => {
    const newBatch: IngredientBatch = {
      ...batch,
      id: 'batch_' + Date.now(),
    };
    setIngredients(prev => {
      const next = prev.map(i => {
        if (i.id === ingredientId) {
          const updatedBatches = [...i.batches, newBatch];
          const newTotalStock = i.currentStock + newBatch.quantity;
          return {
            ...i,
            currentStock: newTotalStock,
            batches: updatedBatches,
          };
        }
        return i;
      });
      broadcastSync('SYNC_ALL', { ingredients: next });
      return next;
    });
  };

  const deleteBatch = (ingredientId: string, batchId: string) => {
    setIngredients(prev => {
      const next = prev.map(i => {
        if (i.id === ingredientId) {
          const targetBatch = i.batches.find(b => b.id === batchId);
          const deductQty = targetBatch ? targetBatch.quantity : 0;
          return {
            ...i,
            currentStock: Math.max(0, i.currentStock - deductQty),
            batches: i.batches.filter(b => b.id !== batchId),
          };
        }
        return i;
      });
      broadcastSync('SYNC_ALL', { ingredients: next });
      return next;
    });
  };

  // Expenses CRUD
  const addExpense = (exp: Omit<Expense, 'id'>) => {
    const newExp: Expense = {
      ...exp,
      id: 'exp_' + Date.now(),
    };
    setExpenses(prev => {
      const next = [newExp, ...prev];
      broadcastSync('SYNC_ALL', { expenses: next });
      return next;
    });
  };

  const deleteExpense = (expenseId: string) => {
    setExpenses(prev => {
      const next = prev.filter(e => e.id !== expenseId);
      broadcastSync('SYNC_ALL', { expenses: next });
      return next;
    });
  };

  // Notifications
  const unreadNotificationCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const dismissLiveToast = () => {
    setLatestLiveToast(null);
  };

  // Forecast computation
  const stockForecasts: StockForecast[] = useMemo(() => {
    // Calculate average burn rate per ingredient based on recent order history
    const burnMap: Record<string, number> = {};
    ingredients.forEach(i => { burnMap[i.id] = 0; });

    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.product.recipe) {
          item.product.recipe.forEach(r => {
            burnMap[r.ingredientId] = (burnMap[r.ingredientId] || 0) + (r.quantity * item.quantity);
          });
        }
        item.selectedModifiers.forEach(m => {
          if (m.ingredientDeduction) {
            burnMap[m.ingredientDeduction.ingredientId] = (burnMap[m.ingredientDeduction.ingredientId] || 0) + (m.ingredientDeduction.quantity * item.quantity);
          }
        });
      });
    });

    return ingredients.map(ing => {
      const recentUsage = burnMap[ing.id] || 0;
      // Simulated daily burn rate based on usage + min safety factor
      const dailyBurnRate = Math.max(1, Math.round((recentUsage / 2) * 10) / 10);
      const daysRemaining = Math.max(0, Math.round((ing.currentStock / dailyBurnRate) * 10) / 10);

      let status: 'critical' | 'warning' | 'adequate' | 'excess' = 'adequate';
      if (ing.currentStock <= ing.minStockAlert * 0.5 || daysRemaining < 1.5) {
        status = 'critical';
      } else if (ing.currentStock <= ing.minStockAlert || daysRemaining < 3) {
        status = 'warning';
      } else if (daysRemaining > 14) {
        status = 'excess';
      }

      const recommendedReorderQty = Math.max(0, Math.ceil((ing.minStockAlert * 2.5) - ing.currentStock));

      return {
        ingredientId: ing.id,
        name: ing.name,
        currentStock: ing.currentStock,
        unit: ing.unit,
        dailyBurnRate,
        daysRemaining,
        recommendedReorderQty,
        status,
      };
    });
  }, [ingredients, orders]);

  // Expiration tracking calculation
  const expiringBatches = useMemo(() => {
    const results: Array<{
      ingredient: Ingredient;
      batch: IngredientBatch;
      daysRemaining: number;
      status: 'expired' | 'warning' | 'soon' | 'ok';
    }> = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    ingredients.forEach(ing => {
      ing.batches.forEach(b => {
        if (b.quantity <= 0) return;
        const expDate = new Date(b.expiryDate);
        expDate.setHours(0, 0, 0, 0);
        const diffMs = expDate.getTime() - today.getTime();
        const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        let status: 'expired' | 'warning' | 'soon' | 'ok' = 'ok';
        if (days < 0) {
          status = 'expired';
        } else if (days <= 2) {
          status = 'warning';
        } else if (days <= 5) {
          status = 'soon';
        }

        results.push({
          ingredient: ing,
          batch: b,
          daysRemaining: days,
          status,
        });
      });
    });

    return results.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [ingredients]);

  return (
    <StoreContext.Provider
      value={{
        activeRole,
        setActiveRole,
        activeRoleProfile,
        isOwner,
        roles: INITIAL_ROLES,
        isRoleUnlocked,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        getProductCost,
        getAvailableServings,
        ingredients,
        addIngredient,
        updateIngredient,
        adjustIngredientStock,
        addBatchToIngredient,
        deleteBatch,
        orders,
        cart,
        addToCart,
        removeFromCart,
        updateCartItemQty,
        clearCart,
        cartSubtotal,
        cartItemCount,
        checkoutOrder,
        expenses,
        addExpense,
        deleteExpense,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        clearAllNotifications,
        latestLiveToast,
        dismissLiveToast,
        stockForecasts,
        expiringBatches,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
