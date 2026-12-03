import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  fetchOrdersAdmin,
  getCurrentAdminProfile,
  signOutAdmin,
} from '../../services/api';
import type { AdminProfile, Order } from '../../types/database';
import { CouponsTab } from './CouponsTab';
import { MenuAdminTab } from './MenuAdminTab';
import { OrdersTab } from './OrdersTab';
import { OverviewTab } from './OverviewTab';
import { SettingsTab } from './SettingsTab';

type AdminTab = 'overview' | 'orders' | 'menu' | 'coupons' | 'settings';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [newOrderAlert, setNewOrderAlert] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrdersAdmin();
      setOrders(data);
    } catch {
      // Erro silencioso tratado na UI
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const p = await getCurrentAdminProfile();
      if (!mounted) return;
      if (!p) {
        navigate('/admin', { replace: true });
        return;
      }
      setProfile(p);
      setCheckingAuth(false);
      await loadOrders();
    })();

    const authSubscription = supabase?.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' || !session) {
        setProfile(null);
        navigate('/admin', { replace: true });
        return;
      }
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        getCurrentAdminProfile().then((p) => {
          if (!mounted) return;
          if (!p) {
            setProfile(null);
            navigate('/admin', { replace: true });
          } else {
            setProfile(p);
          }
        });
      }
    });

    return () => {
      mounted = false;
      authSubscription?.data.subscription.unsubscribe();
    };
  }, [navigate, loadOrders]);

  // Supabase Realtime para novos pedidos em tempo real
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !profile) return;

    const channel = supabase
      .channel('admin-orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        () => {
          setNewOrderAlert(true);
          loadOrders();
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        () => {
          loadOrders();
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [profile, loadOrders]);

  const handleLogout = async () => {
    setProfile(null);
    await signOutAdmin();
    navigate('/admin', { replace: true });
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#f5821f]" />
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Pedidos', icon: ClipboardList, badge: pendingCount },
    { id: 'menu', label: 'Cardápio & Destaques', icon: UtensilsCrossed },
    { id: 'coupons', label: 'Cupons', icon: Tag },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col lg:flex-row">
      {/* Sidebar Desktop / Topbar Mobile */}
      <aside className="lg:w-72 border-b lg:border-b-0 lg:border-r border-zinc-800 bg-[#0d0d10] p-4 lg:p-6 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <BrandLogo variant="navbar" />
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:text-white"
              aria-label="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'orders') setNewOrderAlert(false);
                  }}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#f5821f] text-black shadow-lg shadow-orange-600/15'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge != null && item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active ? 'bg-black text-[#f5821f]' : 'bg-red-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block space-y-3 border-t border-zinc-800 pt-4">
          <div className="text-xs">
            <p className="font-semibold text-white">{profile?.full_name}</p>
            <p className="text-zinc-500">{profile?.email}</p>
          </div>
          <Link
            to="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-[#f5821f]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Ver Site Público
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-400 hover:border-red-500/40 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" /> Sair do Painel
          </button>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        {newOrderAlert && (
          <div className="flex items-center justify-between rounded-2xl border border-orange-500 bg-orange-500/15 px-5 py-3.5 text-sm font-semibold text-orange-200 animate-pulse">
            <div className="flex items-center gap-2.5">
              <Bell className="h-5 w-5 text-[#f5821f]" />
              <span>Novo pedido recebido em tempo real!</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                setNewOrderAlert(false);
              }}
              className="rounded-lg bg-[#f5821f] px-3 py-1.5 text-xs font-bold text-black"
            >
              Ver Pedidos
            </button>
          </div>
        )}

        {activeTab === 'overview' && <OverviewTab orders={orders} />}
        {activeTab === 'orders' && <OrdersTab orders={orders} onRefresh={loadOrders} />}
        {activeTab === 'menu' && <MenuAdminTab />}
        {activeTab === 'coupons' && <CouponsTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>
    </div>
  );
}
