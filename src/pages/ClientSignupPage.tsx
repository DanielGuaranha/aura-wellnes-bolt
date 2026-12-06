import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/PageHeader';
import { Badge, Spinner } from '@/components/ui';
import { formatDateBR, formatBRL } from '@/lib/format';
import { Gift, PartyPopper, UserPlus, Ticket } from 'lucide-react';

interface RaffleWithCount {
  id: string;
  title: string;
  prize: string;
  draw_date: string | null;
  active: boolean;
  kind: 'auto' | 'ticketed';
  ticket_price_cents: number;
  min_tickets: number;
  entries: { count: number }[];
}

export function ClientSignupPage() {
  const [raffles, setRaffles] = useState<RaffleWithCount[]>([]);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [birth, setBirth] = useState('');
  const [accepts, setAccepts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadRaffles = async () => {
    const { data } = await supabase
      .from('raffles')
      .select('id, title, prize, draw_date, active, kind, ticket_price_cents, min_tickets, raffle_entries(count)')
      .eq('active', true)
      .order('created_at', { ascending: false });
    if (data) {
      setRaffles(
        (data as unknown as RaffleWithCount[]).map((r) => ({
          ...r,
          entries: (r as unknown as { raffle_entries: { count: number }[] }).raffle_entries ?? [],
        })),
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    document.title = 'Cadastro de clientes — Equilíbrio';
    loadRaffles();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 3) {
      setError('Informe seu nome completo.');
      return;
    }
    if (whatsapp.replace(/\D/g, '').length < 10) {
      setError('Informe um WhatsApp válido com DDD.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from('clients').insert({
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim() || null,
      birth_date: birth || null,
      accepts_contact: accepts,
    });
    setSaving(false);
    if (err) {
      setError('Não foi possível concluir o cadastro. Tente novamente.');
      return;
    }
    // Participa automaticamente das rifas gratuitas ("todos entram")
    const { data: client } = await supabase
      .from('clients')
      .select('id')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (client) {
      const autoRaffles = raffles.filter((r) => r.kind === 'auto');
      if (autoRaffles.length > 0) {
        await supabase
          .from('raffle_entries')
          .insert(autoRaffles.map((r) => ({ raffle_id: r.id, client_id: client.id })));
      }
    }
    setDone(true);
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <PageHeader title="Cadastro de clientes" subtitle="Promoções exclusivas e sorteios de brindes" backTo={{ to: '/', label: 'Início' }} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {done ? (
          <div className="rounded-3xl bg-white border border-success-500/30 shadow-soft p-8 text-center animate-fade-up">
            <div className="h-16 w-16 rounded-full bg-success-50 text-success-600 flex items-center justify-center mx-auto">
              <PartyPopper className="h-8 w-8" />
            </div>
            <h2 className="font-display text-2xl font-semibold mt-4 text-neutral-900">Cadastro concluído!</h2>
            <p className="mt-2 text-neutral-600">
              Você já está participando dos sorteios gratuitos ativos. Para comprar números da rifa
              do dia, fale com a gente pelo WhatsApp.
            </p>
            <a
              href="#/"
              className="mt-6 inline-flex rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition"
            >
              Voltar ao início
            </a>
          </div>
        ) : (
          <>
            {/* Sorteios ativos */}
            <div className="rounded-3xl bg-primary-900 text-white p-6 sm:p-8 mb-8 relative overflow-hidden">
              <Gift className="absolute -right-4 -top-4 h-32 w-32 text-primary-800/40" />
              <h2 className="font-display text-2xl font-semibold">Sorteios ativos</h2>
              <p className="text-primary-100 text-sm mt-1">Cadastre-se e concorra automaticamente.</p>
              <div className="mt-4 grid gap-3">
                {loading ? (
                  <Spinner className="h-6 w-6 text-accent-300" />
                ) : raffles.length === 0 ? (
                  <p className="text-sm text-primary-200">Nenhum sorteio ativo no momento — mas cadastre-se para não perder o próximo.</p>
                ) : (
                  raffles.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-4 rounded-2xl bg-white/10 border border-white/15 px-5 py-4">
                      <div>
                        <p className="font-semibold text-accent-200">{r.prize}</p>
                        <p className="text-xs text-primary-200 mt-0.5">
                          {r.title}
                          {r.draw_date && ` · sorteio ${formatDateBR(r.draw_date)}`}
                        </p>
                      </div>
                      {r.kind === 'ticketed' ? (
                        <Badge tone="accent" className="bg-white/10 text-accent-200 border border-white/15 shrink-0">
                          <Ticket className="h-3 w-3" /> {formatBRL(r.ticket_price_cents)} / número
                        </Badge>
                      ) : (
                        <Badge tone="accent" className="bg-white/10 text-accent-200 border border-white/15 shrink-0">
                          {r.entries[0]?.count ?? 0} participantes
                        </Badge>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Formulário */}
            <form onSubmit={submit} className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-11 w-11 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-neutral-900">Seus dados</h3>
                  <p className="text-xs text-neutral-500">Usamos apenas para promoções e sorteios.</p>
                </div>
              </div>

              <div className="grid gap-4">
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700">Nome completo *</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition"
                    placeholder="Como você quer ser chamado(a)"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700">WhatsApp com DDD *</span>
                  <input
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    inputMode="tel"
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition"
                    placeholder="(11) 99999-9999"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700">E-mail (opcional)</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition"
                    placeholder="voce@email.com"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700">Data de nascimento (opcional)</span>
                  <input
                    type="date"
                    value={birth}
                    onChange={(e) => setBirth(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition"
                  />
                </label>
                <label className="flex items-start gap-3 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={accepts}
                    onChange={(e) => setAccepts(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-400"
                  />
                  Aceito receber promoções exclusivas e avisos de sorteios pelo WhatsApp.
                </label>
              </div>

              {error && (
                <p className="mt-4 rounded-xl bg-error-50 border border-error-500/30 px-4 py-3 text-sm text-error-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="mt-6 w-full rounded-full bg-primary-600 py-3 font-semibold text-white hover:bg-primary-700 active:scale-[.98] disabled:opacity-60 transition inline-flex items-center justify-center gap-2"
              >
                {saving ? <Spinner className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
                {saving ? 'Enviando…' : 'Quero participar'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
