import { createContext, useContext } from 'react';
import type { CartItem, Coupon, Product, SelectedCustomization } from '../types/database';

export interface CartContextValue {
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

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider.');
  return ctx;
}
