import { createContext, useContext } from 'react';
import type { Category, Product, StoreSettings } from '../types/database';

export interface StoreContextValue {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  loading: boolean;
  error: string | null;
  isProvisional: boolean;
  refreshStoreData: () => Promise<void>;
}

export const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore deve ser usado dentro de StoreProvider.');
  return ctx;
}
