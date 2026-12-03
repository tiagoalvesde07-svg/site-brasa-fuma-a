import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { getCurrentAdminProfile, signInAdmin } from '../../services/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let mounted = true;

    (async () => {
      const profile = await getCurrentAdminProfile();
      if (!mounted) return;
      if (profile) {
        navigate('/admin/painel', { replace: true });
        return;
      }
      setCheckingSession(false);
    })();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_IN' && session) {
        getCurrentAdminProfile().then((profile) => {
          if (mounted && profile) {
            navigate('/admin/painel', { replace: true });
          }
        });
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signInAdmin(email.trim(), password);
      navigate('/admin/painel', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-charcoal-texture flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#f5821f]" />
        <p className="text-xs font-medium text-zinc-400">Verificando sessão...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal-texture flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-zinc-800 bg-[#121215]/95 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo variant="badge" />
          <div className="space-y-1 pt-2">
            <h1 className="font-display text-2xl font-bold uppercase text-white">
              Painel Administrativo
            </h1>
            <p className="text-xs text-zinc-400">
              Acesso restrito ao proprietário e equipe autorizada.
            </p>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200 space-y-1">
            <p className="font-bold">Supabase não configurado neste ambiente</p>
            <p>
              Crie o arquivo <code className="text-white">.env</code> com{' '}
              <code className="text-white">VITE_SUPABASE_URL</code> e{' '}
              <code className="text-white">VITE_SUPABASE_ANON_KEY</code> e execute{' '}
              <code className="text-white">supabase/schema.sql</code> para habilitar a autenticação
              real.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
              E-mail administrativo
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@brasaefumaca.com"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Senha
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isSupabaseConfigured}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-5 py-3 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Autenticando...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Entrar no Painel
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-zinc-800/80">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-[#f5821f]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para o site público
          </Link>
        </div>
      </div>
    </div>
  );
}
