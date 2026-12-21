import type { RoleProfile, Ingredient, Product, Expense, Order } from '../types';

export const INITIAL_ROLES: Record<string, RoleProfile> = {
  owner_1: {
    id: 'owner_1',
    title: 'Owner (Executive)',
    name: 'Boss Mark (Owner 1)',
    pin: '1234',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-emerald-600',
    canViewSales: true,
    canViewExpenses: true,
    canEditInventory: true,
    canManageRecipes: true,
    canViewForecasting: true,
    canRefund: true,
    canManageStaff: true,
    allowedTabs: ['dashboard', 'pos', 'orders', 'ingredients', 'expirations', 'forecast', 'expenses', 'settings']
  },
  owner_2: {
    id: 'owner_2',
    title: 'Managing Partner',
    name: 'Boss Sarah (Owner 2)',
    pin: '5678',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-teal-600',
    canViewSales: true,
    canViewExpenses: true,
    canEditInventory: true,
    canManageRecipes: true,
    canViewForecasting: true,
    canRefund: true,
    canManageStaff: true,
    allowedTabs: ['dashboard', 'pos', 'orders', 'ingredients', 'expirations', 'forecast', 'expenses', 'settings']
  },
  manager: {
    id: 'manager',
    title: 'Store Manager',
    name: 'Manager Dave',
    pin: '2222',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-indigo-600',
    canViewSales: true,
    canViewExpenses: true,
    canEditInventory: true,
    canManageRecipes: false,
    canViewForecasting: true,
    canRefund: true,
    canManageStaff: true,
    allowedTabs: ['dashboard', 'pos', 'orders', 'ingredients', 'expirations', 'forecast', 'expenses', 'settings']
  },
  cashier: {
    id: 'cashier',
    title: 'Cashier Terminal',
    name: 'Cashier Bea',
    pin: '0000',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-amber-600',
    canViewSales: false,
    canViewExpenses: false,
    canEditInventory: false,
    canManageRecipes: false,
    canViewForecasting: false,
    canRefund: false,
    allowedTabs: ['pos', 'orders']
  },
  inventory_staff: {
    id: 'inventory_staff',
    title: 'Inventory & Stock In',
    name: 'Stock Clerk Roy',
    pin: '5555',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-emerald-700',
    canViewSales: false,
    canViewExpenses: false,
    canEditInventory: true,
    canManageRecipes: false,
    canViewForecasting: true,
    canRefund: false,
    allowedTabs: ['ingredients', 'expirations', 'forecast']
  },
  employee: {
    id: 'employee',
    title: 'Staff Register',
    name: 'Crew Jayson',
    pin: '0000',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-amber-600',
    canViewSales: false,
    canViewExpenses: false,
    canEditInventory: false,
    canManageRecipes: false,
    canViewForecasting: false,
    canRefund: false,
    allowedTabs: ['pos', 'orders']
  },
  kiosk: {
    id: 'kiosk',
    title: 'Self-Service Customer Kiosk',
    name: 'Customer iPad Terminal',
    pin: '9999',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    badgeColor: 'bg-indigo-600',
    canViewSales: false,
    canViewExpenses: false,
    canEditInventory: false,
    canManageRecipes: false,
    canViewForecasting: false,
    canRefund: false,
    allowedTabs: ['pos']
  }
};

export const INITIAL_INGREDIENTS: Ingredient[] = [
  {
    id: 'ing_bun_burger',
    name: 'Toasted Burger Buns',
    unit: 'pcs',
    currentStock: 140,
    minStockAlert: 40,
    costPerUnit: 7.50,
    category: 'bakery',
    batches: [
      { id: 'b_bun_1', batchNumber: 'LOT-BUN-260815', quantity: 60, initialQuantity: 100, costPerUnit: 7.50, purchaseDate: '2026-08-15', expiryDate: '2026-08-19', supplier: 'Golden Bakery Co.' },
      { id: 'b_bun_2', batchNumber: 'LOT-BUN-260817', quantity: 80, initialQuantity: 80, costPerUnit: 7.50, purchaseDate: '2026-08-17', expiryDate: '2026-08-22', supplier: 'Golden Bakery Co.' }
    ]
  },
  {
    id: 'ing_bun_hotdog',
    name: 'Jumbo Hotdog Buns',
    unit: 'pcs',
    currentStock: 95,
    minStockAlert: 30,
    costPerUnit: 8.00,
    category: 'bakery',
    batches: [
      { id: 'b_hbun_1', batchNumber: 'LOT-HBUN-260814', quantity: 35, initialQuantity: 80, costPerUnit: 8.00, purchaseDate: '2026-08-14', expiryDate: '2026-08-18', supplier: 'Golden Bakery Co.' },
      { id: 'b_hbun_2', batchNumber: 'LOT-HBUN-260817', quantity: 60, initialQuantity: 60, costPerUnit: 8.00, purchaseDate: '2026-08-17', expiryDate: '2026-08-23', supplier: 'Golden Bakery Co.' }
    ]
  },
  {
    id: 'ing_patty_beef',
    name: 'Papa 100% Pure Beef Patty',
    unit: 'pcs',
    currentStock: 120,
    minStockAlert: 35,
    costPerUnit: 18.00,
    category: 'meat',
    batches: [
      { id: 'b_patty_1', batchNumber: 'LOT-PATTY-260810', quantity: 120, initialQuantity: 200, costPerUnit: 18.00, purchaseDate: '2026-08-10', expiryDate: '2026-09-10', supplier: 'Prime Meats PH' }
    ]
  },
  {
    id: 'ing_hotdog_jumbo',
    name: 'Papa Cheesy Hotdog Link',
    unit: 'pcs',
    currentStock: 80,
    minStockAlert: 25,
    costPerUnit: 14.50,
    category: 'meat',
    batches: [
      { id: 'b_hdog_1', batchNumber: 'LOT-HDOG-260812', quantity: 80, initialQuantity: 150, costPerUnit: 14.50, purchaseDate: '2026-08-12', expiryDate: '2026-09-02', supplier: 'San Miguel Foods' }
    ]
  },
  {
    id: 'ing_hungarian_sausage',
    name: 'Papa Hungarian Smoked Sausage',
    unit: 'pcs',
    currentStock: 45,
    minStockAlert: 15,
    costPerUnit: 26.00,
    category: 'meat',
    batches: [
      { id: 'b_hung_1', batchNumber: 'LOT-HUNG-260811', quantity: 45, initialQuantity: 70, costPerUnit: 26.00, purchaseDate: '2026-08-11', expiryDate: '2026-09-05', supplier: 'Deli Craft PH' }
    ]
  },
  {
    id: 'ing_footlong_hotdog',
    name: 'Papa Footlong Hotdog',
    unit: 'pcs',
    currentStock: 38,
    minStockAlert: 15,
    costPerUnit: 22.00,
    category: 'meat',
    batches: [
      { id: 'b_foot_1', batchNumber: 'LOT-FOOT-260813', quantity: 38, initialQuantity: 60, costPerUnit: 22.00, purchaseDate: '2026-08-13', expiryDate: '2026-09-08', supplier: 'San Miguel Foods' }
    ]
  },
  {
    id: 'ing_cheese_slice',
    name: 'Cheddar Melt Cheese Slice',
    unit: 'slices',
    currentStock: 180,
    minStockAlert: 50,
    costPerUnit: 4.50,
    category: 'dairy',
    batches: [
      { id: 'b_chs_1', batchNumber: 'LOT-CHS-260805', quantity: 180, initialQuantity: 250, costPerUnit: 4.50, purchaseDate: '2026-08-05', expiryDate: '2026-09-25', supplier: 'Anchor Dairy' }
    ]
  },
  {
    id: 'ing_papa_sauce',
    name: 'Signature Papa Cheese Sauce (ml)',
    unit: 'ml',
    currentStock: 2800,
    minStockAlert: 800,
    costPerUnit: 0.15,
    category: 'sauces',
    batches: [
      { id: 'b_sauce_1', batchNumber: 'LOT-SAUCE-260816', quantity: 2800, initialQuantity: 4000, costPerUnit: 0.15, purchaseDate: '2026-08-16', expiryDate: '2026-08-23', supplier: 'In-House Secret Batch' }
    ]
  },
  {
    id: 'ing_mayo_dressing',
    name: 'Papa Special Burger Mayo (ml)',
    unit: 'ml',
    currentStock: 3500,
    minStockAlert: 1000,
    costPerUnit: 0.10,
    category: 'sauces',
    batches: [
      { id: 'b_mayo_1', batchNumber: 'LOT-MAYO-260810', quantity: 3500, initialQuantity: 5000, costPerUnit: 0.10, purchaseDate: '2026-08-10', expiryDate: '2026-09-15', supplier: 'Lady\'s Choice' }
    ]
  },
  {
    id: 'ing_box_burger',
    name: 'Papa Burger Clamshell Box',
    unit: 'pcs',
    currentStock: 240,
    minStockAlert: 60,
    costPerUnit: 2.20,
    category: 'packaging',
    batches: [
      { id: 'b_box_1', batchNumber: 'LOT-PK-260801', quantity: 240, initialQuantity: 500, costPerUnit: 2.20, purchaseDate: '2026-08-01', expiryDate: '2027-08-01', supplier: 'Eco Packaging' }
    ]
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  // --- BURGERS (Recipe BOM) ---
  {
    id: 'prod_papa_cheesy_burger',
    name: 'Papa Cheesy Burger',
    code: 'PB-01',
    category: 'Burgers',
    price: 69.00,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80',
    description: 'Juicy 100% beef patty with signature Papa cheese sauce, cheddar slice, and toasted sesame bun.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_bun_burger', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_patty_beef', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_cheese_slice', quantity: 1, unit: 'slices' },
      { ingredientId: 'ing_papa_sauce', quantity: 25, unit: 'ml' },
      { ingredientId: 'ing_box_burger', quantity: 1, unit: 'pcs' }
    ],
    availableModifiers: [
      { id: 'mod_extra_cheese', name: 'Extra Melted Cheese', price: 15, ingredientDeduction: { ingredientId: 'ing_cheese_slice', quantity: 1 } },
      { id: 'mod_extra_patty', name: 'Extra Beef Patty', price: 35, ingredientDeduction: { ingredientId: 'ing_patty_beef', quantity: 1 } },
      { id: 'mod_extra_sauce', name: 'Extra Papa Sauce Dip', price: 10, ingredientDeduction: { ingredientId: 'ing_papa_sauce', quantity: 30 } }
    ]
  },
  {
    id: 'prod_papa_double_burger',
    name: 'Papa Double Cheesy Overload',
    code: 'PB-02',
    category: 'Burgers',
    price: 115.00,
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=500&auto=format&fit=crop&q=80',
    description: 'Double beef patties, double melted cheese, topped with extra signature Papa sauce.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_bun_burger', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_patty_beef', quantity: 2, unit: 'pcs' },
      { ingredientId: 'ing_cheese_slice', quantity: 2, unit: 'slices' },
      { ingredientId: 'ing_papa_sauce', quantity: 40, unit: 'ml' },
      { ingredientId: 'ing_box_burger', quantity: 1, unit: 'pcs' }
    ]
  },

  // --- HOTDOGS & COMBOS (Recipe BOM) ---
  {
    id: 'prod_papa_hotdog_b1t1',
    name: 'Papa Cheesy Hotdog (Buy 1 Take 1)',
    code: 'HD-01',
    category: 'Combos & B1T1',
    price: 79.00,
    image: 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?w=500&auto=format&fit=crop&q=80',
    description: 'Special Buy 1 Take 1 jumbo hotdogs with creamy melted cheese and Papa sauce zig-zag.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_bun_hotdog', quantity: 2, unit: 'pcs' },
      { ingredientId: 'ing_hotdog_jumbo', quantity: 2, unit: 'pcs' },
      { ingredientId: 'ing_papa_sauce', quantity: 40, unit: 'ml' }
    ],
    availableModifiers: [
      { id: 'mod_extra_cheese_h', name: 'Extra Cheese Topping', price: 15, ingredientDeduction: { ingredientId: 'ing_cheese_slice', quantity: 1 } }
    ]
  },
  {
    id: 'prod_papa_footlong',
    name: 'Papa Cheesy Footlong',
    code: 'HD-02',
    category: 'Hotdogs',
    price: 85.00,
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=500&auto=format&fit=crop&q=80',
    description: '12-inch giant tender hotdog loaded with melted cheddar and rich savory toppings.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_bun_hotdog', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_footlong_hotdog', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_cheese_slice', quantity: 1, unit: 'slices' },
      { ingredientId: 'ing_papa_sauce', quantity: 30, unit: 'ml' }
    ]
  },
  {
    id: 'prod_papa_hungarian',
    name: 'Papa Cheesy Hungarian Sausage',
    code: 'HD-03',
    category: 'Hotdogs',
    price: 99.00,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80',
    description: 'Authentic spiced smoked Hungarian sausage with garlic dressing and cheddar glaze.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_bun_hotdog', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_hungarian_sausage', quantity: 1, unit: 'pcs' },
      { ingredientId: 'ing_cheese_slice', quantity: 1, unit: 'slices' },
      { ingredientId: 'ing_papa_sauce', quantity: 25, unit: 'ml' }
    ]
  },

  // --- SIDES & SAUCES ---
  {
    id: 'prod_papa_sauce_cup',
    name: 'Papa Special Sauce Cup (50ml)',
    code: 'SC-01',
    category: 'Sauces & Sides',
    price: 20.00,
    image: 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=500&auto=format&fit=crop&q=80',
    description: 'Extra cup of warm signature Papa cheese sauce.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_papa_sauce', quantity: 50, unit: 'ml' }
    ]
  },
  {
    id: 'prod_extra_patty_ala',
    name: 'Papa Beef Patty (Ala Carte)',
    code: 'SC-02',
    category: 'Add-ons',
    price: 35.00,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&auto=format&fit=crop&q=80',
    description: 'Single grilled pure beef patty.',
    isAvailable: true,
    inventoryType: 'composite_recipe',
    recipe: [
      { ingredientId: 'ing_patty_beef', quantity: 1, unit: 'pcs' }
    ]
  },

  // --- BEVERAGES (SIMPLE INVENTORY: Real Philippine Sodas & Drinks) ---
  {
    id: 'prod_bottled_water',
    name: 'Bottled Mineral Water 500ml',
    code: 'BV-01',
    category: 'Beverages',
    price: 20.00,
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=500&auto=format&fit=crop&q=80',
    description: 'Pure refreshing cold bottled mineral water.',
    isAvailable: true,
    inventoryType: 'simple',
    simpleStock: 48,
    simpleUnitCost: 8.00,
    simpleMinAlert: 15
  },
  {
    id: 'prod_royal_can',
    name: 'Royal Tru-Orange 330ml Can',
    code: 'BV-02',
    category: 'Beverages',
    price: 35.00,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop&q=80',
    description: 'Cold fizzy Philippine Royal orange soda with ice.',
    isAvailable: true,
    inventoryType: 'simple',
    simpleStock: 36,
    simpleUnitCost: 21.00,
    simpleMinAlert: 12
  },
  {
    id: 'prod_sprite_can',
    name: 'Sprite Lemon-Lime 330ml Can',
    code: 'BV-03',
    category: 'Beverages',
    price: 35.00,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=80',
    description: 'Crisp refreshing lemon-lime Sprite soda in can.',
    isAvailable: true,
    inventoryType: 'simple',
    simpleStock: 30,
    simpleUnitCost: 21.00,
    simpleMinAlert: 10
  },
  {
    id: 'prod_c2_tea',
    name: 'C2 Green Tea Apple 355ml',
    code: 'BV-04',
    category: 'Beverages',
    price: 28.00,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&auto=format&fit=crop&q=80',
    description: 'Brewed real green tea with crisp apple flavor.',
    isAvailable: true,
    inventoryType: 'simple',
    simpleStock: 25,
    simpleUnitCost: 16.00,
    simpleMinAlert: 8
  },
  {
    id: 'prod_royal_15l',
    name: 'Royal Tru-Orange 1.5L Bottle',
    code: 'BV-05',
    category: 'Beverages',
    price: 75.00,
    image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=500&auto=format&fit=crop&q=80',
    description: 'Sharing size 1.5 Liter chilled Royal orange soda.',
    isAvailable: true,
    inventoryType: 'simple',
    simpleStock: 14,
    simpleUnitCost: 52.00,
    simpleMinAlert: 5
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_01',
    title: 'LPG Gas Tank Refill (Solane 11kg)',
    amount: 1050.00,
    category: 'utilities',
    date: '2026-08-16',
    paidBy: 'Boss Mark',
    notes: 'For griddle burner',
    receiptNumber: 'OR-89211'
  },
  {
    id: 'exp_02',
    title: 'Weekly Store Stall Rental (Pro-rated)',
    amount: 3500.00,
    category: 'rent',
    date: '2026-08-15',
    paidBy: 'Boss Sarah',
    notes: 'Commercial space stall #4',
    receiptNumber: 'RENT-AUG-WK3'
  },
  {
    id: 'exp_03',
    title: 'Bakery Restock - 100x Buns',
    amount: 750.00,
    category: 'inventory_restock',
    date: '2026-08-15',
    paidBy: 'Boss Mark',
    notes: 'Fresh buns from Golden Bakery',
    receiptNumber: 'INV-2026-11'
  },
  {
    id: 'exp_04',
    title: 'San Miguel Foods Sausage Restock',
    amount: 2200.00,
    category: 'inventory_restock',
    date: '2026-08-14',
    paidBy: 'Boss Mark',
    notes: 'Jumbo Hotdogs & Hungarian Links',
    receiptNumber: 'INV-2026-09'
  },
  {
    id: 'exp_05',
    title: 'Plastic Cups, Straws & Clamshell Packaging',
    amount: 680.00,
    category: 'misc',
    date: '2026-08-13',
    paidBy: 'Boss Sarah',
    notes: 'Eco food boxes & wrappers',
    receiptNumber: 'SUP-4412'
  }
];

export const INITIAL_RECENT_ORDERS: Order[] = [
  {
    id: 'ord_1001',
    orderNumber: '#PB-1040',
    customerName: 'Juan Dela Cruz',
    orderType: 'dine_in',
    items: [
      {
        cartItemId: 'item_1',
        product: INITIAL_PRODUCTS[0], // Papa Cheesy Burger
        quantity: 2,
        selectedModifiers: [
          { id: 'mod_extra_cheese', name: 'Extra Melted Cheese', price: 15 }
        ],
        itemTotal: 168.00,
        itemCostTotal: 73.40
      },
      {
        cartItemId: 'item_2',
        product: INITIAL_PRODUCTS[7], // Bottled Water
        quantity: 2,
        selectedModifiers: [],
        itemTotal: 40.00,
        itemCostTotal: 16.00
      }
    ],
    subtotal: 208.00,
    discount: 0,
    total: 208.00,
    paymentMethod: 'cash',
    amountTendered: 500.00,
    change: 292.00,
    status: 'completed',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    terminalRole: 'employee',
    cashierName: 'Crew Jayson',
    totalCogs: 89.40,
    grossProfit: 118.60
  },
  {
    id: 'ord_1002',
    orderNumber: '#PB-1039',
    customerName: 'Maria Santos',
    orderType: 'take_out',
    items: [
      {
        cartItemId: 'item_3',
        product: INITIAL_PRODUCTS[1], // Papa Double Burger
        quantity: 1,
        selectedModifiers: [],
        itemTotal: 115.00,
        itemCostTotal: 60.70
      },
      {
        cartItemId: 'item_4',
        product: INITIAL_PRODUCTS[8], // Royal Can
        quantity: 1,
        selectedModifiers: [],
        itemTotal: 35.00,
        itemCostTotal: 21.00
      }
    ],
    subtotal: 150.00,
    discount: 0,
    total: 150.00,
    paymentMethod: 'gcash',
    amountTendered: 150.00,
    change: 0.00,
    status: 'completed',
    createdAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
    terminalRole: 'employee',
    cashierName: 'Crew Jayson',
    totalCogs: 81.70,
    grossProfit: 68.30
  }
];
