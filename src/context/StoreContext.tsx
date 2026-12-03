import React, { useCallback, useEffect, useState } from 'react';
import { PROVISIONAL_SETTINGS } from '../data/fallbackData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { fetchStoreData } from '../services/api';
import type { Category, Product, StoreSettings } from '../types/database';
import { StoreContext } from './storeHooks';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(PROVISIONAL_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProvisional, setIsProvisional] = useState(!isSupabaseConfigured);

  const refreshStoreData = useCallback(async () => {
    try {
      const data = await fetchStoreData();
      setError(null);
      setSettings(data.settings);
      setCategories(data.categories);
      setProducts(data.products);
      setIsProvisional(data.isProvisional);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar dados do estabelecimento.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetchStoreData();
        if (!active) return;
        setError(null);
        setSettings(data.settings);
        setCategories(data.categories);
        setProducts(data.products);
        setIsProvisional(data.isProvisional);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Erro ao carregar dados do estabelecimento.'
        );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Atualização em tempo real via Supabase Realtime para publicação automática
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('public-store-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => refreshStoreData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => refreshStoreData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_settings' },
        () => refreshStoreData()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'product_options' },
        () => refreshStoreData()
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [refreshStoreData]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        products,
        loading,
        error,
        isProvisional,
        refreshStoreData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
