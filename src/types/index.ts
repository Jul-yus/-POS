export type UserRole = 'owner_1' | 'owner_2' | 'manager' | 'cashier' | 'inventory_staff' | 'employee' | 'kiosk';
export type NavTab = 'pos' | 'orders' | 'ingredients' | 'expirations' | 'forecast' | 'expenses' | 'dashboard' | 'settings';
export type ThemeColor = 'orange' | 'emerald' | 'blue' | 'purple' | 'rose' | 'amber';

export interface RoleProfile {
  id: UserRole;
  title: string;
  name: string;
  pin?: string;
  avatar: string;
  badgeColor: string;
  canViewSales: boolean;
  canViewExpenses: boolean;
  canEditInventory: boolean;
  canManageRecipes: boolean;
  canViewForecasting: boolean;
  canRefund: boolean;
  canManageStaff?: boolean;
  allowedTabs: NavTab[];
}

export type UnitType = 'pcs' | 'slices' | 'servings' | 'ml' | 'liters' | 'g' | 'kg' | 'packs' | 'bottles' | 'cans';

export interface IngredientBatch {
  id: string;
  batchNumber: string;
  quantity: number;
  initialQuantity: number;
  costPerUnit: number;
  purchaseDate: string; // YYYY-MM-DD
  expiryDate: string;   // YYYY-MM-DD
  supplier?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: UnitType;
  currentStock: number;
  minStockAlert: number;
  costPerUnit: number; // base reference cost
  category: 'bakery' | 'meat' | 'dairy' | 'sauces' | 'packaging' | 'beverage';
  batches: IngredientBatch[];
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number;
  unit: UnitType;
}

export interface ModifierOption {
  id: string;
  name: string;
  price: number;
  ingredientDeduction?: {
    ingredientId: string;
    quantity: number;
  };
}

export interface Product {
  id: string;
  name: string;
  code: string;
  category: 'Burgers' | 'Hotdogs' | 'Combos & B1T1' | 'Beverages' | 'Sauces & Sides' | 'Add-ons';
  price: number;
  image: string;
  description: string;
  isAvailable: boolean;
  inventoryType: 'simple' | 'composite_recipe';
  
  // For Simple Inventory (Bottled Water, Soda Cans, etc.)
  simpleStock?: number;
  simpleUnitCost?: number;
  simpleMinAlert?: number;
  
  // For Composite Recipe / BOM (Burgers, Hotdogs, etc.)
  recipe?: RecipeItem[];
  
  // Optional add-ons / modifiers
  availableModifiers?: ModifierOption[];
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  selectedModifiers: ModifierOption[];
  notes?: string;
  itemTotal: number;
  itemCostTotal: number;
}

export type PaymentMethod = 'cash' | 'qr_ph' | 'gcash' | 'maya' | 'card';
export type OrderType = 'dine_in' | 'take_out' | 'delivery';
export type OrderStatus = 'completed' | 'preparing' | 'ready' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerName?: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountTendered: number;
  change: number;
  status: OrderStatus;
  createdAt: string; // ISO string
  terminalRole: UserRole;
  cashierName: string;
  totalCogs: number; // Cost of Goods Sold
  grossProfit: number;
}

export type ExpenseCategory = 'inventory_restock' | 'utilities' | 'rent' | 'wages' | 'equipment' | 'marketing' | 'misc';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
  paidBy: string;
  receiptNumber?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'low_stock' | 'expired' | 'forecast_alert' | 'system';
  timestamp: string;
  read: boolean;
  orderId?: string;
  amount?: number;
}

export interface StockForecast {
  ingredientId: string;
  name: string;
  currentStock: number;
  unit: UnitType;
  dailyBurnRate: number;
  daysRemaining: number;
  recommendedReorderQty: number;
  status: 'critical' | 'warning' | 'adequate' | 'excess';
}
