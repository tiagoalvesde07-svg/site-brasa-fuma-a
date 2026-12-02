import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Coupon, Product, SelectedCustomization } from '../types/database';

const CART_STORAGE_KEY = 'brasa_fumaca_cart_v1';

interface CartContextValue {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  appliedCoupon: Coupon | null;
  setAppliedCoupon: (coupon: Coupon | null) => void;
  addItem: (params: {
    product: Product;
    quantity: number;
    customizations: SelectedCustomization[];
    notes: string;
  }) => void;
  updateItemQuantity: (cartItemId: string, quantity: number) => void;
  updateItemCustomizations: (
    cartItemId: string,
    quantity: number,
    customizations: SelectedCustomization[],
    notes: string
  ) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  calculateDiscount: (currentSubtotal: number) => number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function computeUnitPrice(product: Product, customizations: SelectedCustomization[]): number {
  const basePrice =
    product.promo_price != null && product.promo_price > 0 ? product.promo_price : product.price;
  const optionsDelta = customizations.reduce((sum, opt) => sum + opt.priceDelta, 0);
  return Math.max(0, basePrice + optionsDelta);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora erro de quota no storage
    }
  }, [items]);

  const addItem = ({
    product,
    quantity,
    customizations,
    notes,
  }: {
    product: Product;
    quantity: number;
    customizations: SelectedCustomization[];
    notes: string;
  }) => {
    const unitPrice = computeUnitPrice(product, customizations);
    const totalPrice = unitPrice * quantity;
    const cartItemId = `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    setItems((prev) => [
      ...prev,
      {
        cartItemId,
        product,
        quantity,
        customizations,
        notes,
        unitPrice,
        totalPrice,
      },
    ]);
    setIsCartOpen(true);
  };

  const updateItemQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? {
              ...item,
              quantity,
              totalPrice: item.unitPrice * quantity,
            }
          : item
      )
    );
  };

  const updateItemCustomizations = (
    cartItemId: string,
    quantity: number,
    customizations: SelectedCustomization[],
    notes: string
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item;
        const unitPrice = computeUnitPrice(item.product, customizations);
        return {
          ...item,
          quantity,
          customizations,
          notes,
          unitPrice,
          totalPrice: unitPrice * quantity,
        };
      })
    );
  };

  const removeItem = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const totalItemsCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.totalPrice, 0),
    [items]
  );

  const calculateDiscount = (currentSubtotal: number) => {
    if (!appliedCoupon) return 0;
    if (currentSubtotal < appliedCoupon.min_order_value) return 0;
    if (appliedCoupon.discount_type === 'percent') {
      return Math.min(currentSubtotal, (currentSubtotal * appliedCoupon.discount_value) / 100);
    }
    return Math.min(currentSubtotal, appliedCoupon.discount_value);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        appliedCoupon,
        setAppliedCoupon,
        addItem,
        updateItemQuantity,
        updateItemCustomizations,
        removeItem,
        clearCart,
        totalItemsCount,
        subtotal,
        calculateDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider.');
  return ctx;
}
