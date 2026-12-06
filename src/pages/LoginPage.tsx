import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { navigateTo } from '@/lib/router';
import { Spinner } from '@/components/ui';
import { Lock, Mail, ShieldCheck } from 'lucide-react';

export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsAdmin(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(Boolean(session));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return isAdmin;
}

export function LoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: err } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signUp({ email: email.trim(), password });
    setBusy(false);
    if (err) {
      setError(
        mode === 'signin'
          ? 'E-mail ou senha incorretos. Tente novamente.'
          : 'Não foi possível criar o acesso. A senha precisa de pelo menos 6 caracteres.',
      );
      return;
    }
    navigateTo('/admin');
  };

  return (
    <div className="min-h-screen bg-primary-950 flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <img src="https://images.pexels.com/photos/37719540/pexels-photo-37719540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="relative w-full max-w-sm animate-fade-up">
        <div className="text-center mb-8">
          <div className="h-16 w-16 rounded-2xl bg-accent-500 text-white flex items-center justify-center mx-auto shadow-lift">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-white mt-4">Painel de controle</h1>
          <p className="text-primary-200 text-sm mt-1">Acesso restrito ao administrador</p>
        </div>

        <form onSubmit={submit} className="rounded-3xl bg-white p-6 sm:p-8 shadow-lift">
          <label className="block">
            <span className="text-sm font-medium text-neutral-700">E-mail</span>
            <div className="relative mt-1.5">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="voce@email.com"
                autoComplete="email"
              />
            </div>
          </label>
          <label className="block mt-4">
            <span className="text-sm font-medium text-neutral-700">Senha</span>
            <div className="relative mt-1.5">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="••••••••"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
            </div>
          </label>

          {error && (
            <p className="mt-4 rounded-xl bg-error-50 border border-error-500/30 px-4 py-3 text-sm text-error-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || !email.trim() || !password}
            className="mt-6 w-full rounded-full bg-primary-600 py-3 font-semibold text-white hover:bg-primary-700 disabled:opacity-50 active:scale-[.98] transition inline-flex items-center justify-center gap-2"
          >
            {busy && <Spinner className="h-5 w-5" />}
            {mode === 'signin' ? 'Entrar' : 'Criar acesso'}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
              setError(null);
            }}
            className="mt-4 w-full text-center text-sm text-neutral-500 hover:text-primary-700 transition"
          >
            {mode === 'signin'
              ? 'Primeiro acesso? Criar senha de administrador'
              : 'Já tem acesso? Entrar'}
          </button>
        </form>

        <a
          href="#/"
          className="block text-center text-sm text-primary-200 hover:text-white mt-6 transition"
        >
          ← Voltar ao site
        </a>
      </div>
    </div>
  );
}
