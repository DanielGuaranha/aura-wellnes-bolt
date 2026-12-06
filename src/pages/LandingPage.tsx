import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Promotion, Raffle, Therapist } from '@/lib/types';
import { Link } from '@/lib/router';
import { Avatar, Badge } from '@/components/ui';
import { formatDateBR } from '@/lib/format';
import { Gift, Percent, Sparkles, ChevronRight, MessageCircle, ShieldCheck, Clock, Users } from 'lucide-react';

const HERO_IMG =
  'https://images.pexels.com/photos/37719540/pexels-photo-37719540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const BENEFITS = [
  {
    icon: <MessageCircle className="h-6 w-6" />,
    title: 'Chat anônimo e sem julgamento',
    text: 'Tire dúvidas sobre técnicas, valores e disponibilidade sem precisar se identificar. Pré-atendimento rápido, do jeito que você precisa.',
  },
  {
    icon: <ShieldCheck className="h-6 w-6" />,
    title: 'Terapeutas com curadoria',
    text: 'Todo perfil é analisado pela administração antes de aparecer no catálogo. Fotos só são publicadas após aprovação.',
  },
  {
    icon: <Gift className="h-6 w-6" />,
    title: 'Promoções e sorteios exclusivos',
    text: 'Clientes cadastrados recebem descontos exclusivos e participam de sorteios de brindes todos os meses.',
  },
];

export function LandingPage() {
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [raffles, setRaffles] = useState<Raffle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Equilíbrio — Massoterapia com Confiança';
    (async () => {
      const [t, p, r] = await Promise.all([
        supabase.from('therapists').select('*').eq('status', 'approved').limit(6),
        supabase.from('promotions').select('*, therapists(name)').eq('active', true).limit(3),
        supabase.from('raffles').select('*, clients(name)').eq('active', true).limit(2),
      ]);
      if (t.data) setTherapists(t.data as Therapist[]);
      if (p.data) setPromotions(p.data as unknown as Promotion[]);
      if (r.data) setRaffles(r.data as unknown as Raffle[]);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary-950 text-white">
        <img
          src={HERO_IMG}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-30"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950/70 via-primary-950/80 to-primary-950" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20 sm:pt-36 sm:pb-28">
          <div className="max-w-2xl animate-fade-up">
            <Badge tone="accent" className="mb-5 bg-white/10 text-accent-200 border border-white/15">
              <Sparkles className="h-3.5 w-3.5" /> Bem-estar com curadoria humana
            </Badge>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold leading-tight">
              O cuidado que você sente,
              <span className="text-accent-300"> na palma da mão.</span>
            </h1>
            <p className="mt-5 text-lg text-primary-100 leading-relaxed">
              Encontre terapeutas de massoterapia verificados, tire dúvidas pelo chat anônimo e
              participe de promoções exclusivas para clientes cadastrados.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/terapeutas"
                className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-6 py-3 font-semibold text-white shadow-lift hover:bg-accent-600 active:scale-95 transition"
              >
                Ver terapeutas <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-6 py-3 font-semibold hover:bg-white/20 active:scale-95 transition"
              >
                <MessageCircle className="h-5 w-5" /> Falar no chat anônimo
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-primary-200">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4" /> Resposta em minutos
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Perfis aprovados manualmente
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4" /> 60–100 clientes por dia no funil
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid sm:grid-cols-3 gap-5">
          {BENEFITS.map((b, i) => (
            <div
              key={b.title}
              className="rounded-2xl bg-white p-6 shadow-soft border border-neutral-100 hover:shadow-lift hover:-translate-y-1 transition-all duration-300 animate-fade-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="h-12 w-12 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center mb-4">
                {b.icon}
              </div>
              <h3 className="font-display font-semibold text-lg text-neutral-900">{b.title}</h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Promoções */}
      {promotions.length > 0 && (
        <section className="bg-white border-y border-neutral-100 py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">Exclusivo para cadastrados</p>
                <h2 className="font-display text-3xl font-semibold text-neutral-900 mt-1">Promoções do momento</h2>
              </div>
              <Link to="/cadastro" className="text-sm font-semibold text-primary-700 hover:text-primary-800 whitespace-nowrap">
                Quero participar →
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-5">
              {promotions.map((p) => {
                const th = (p as unknown as { therapists?: { name?: string } }).therapists;
                return (
                  <div key={p.id} className="rounded-2xl border border-accent-200 bg-accent-50 p-5 flex flex-col gap-2 animate-fade-up">
                    <div className="flex items-center gap-2">
                      <Percent className="h-4 w-4 text-accent-600" />
                      <span className="text-sm font-bold text-accent-800">{p.discount_label || 'Promoção'}</span>
                    </div>
                    <h3 className="font-semibold text-neutral-900">{p.title}</h3>
                    <p className="text-sm text-neutral-600 flex-1">{p.description}</p>
                    {p.valid_until && (
                      <p className="text-xs text-neutral-500">Válida até {formatDateBR(p.valid_until)}</p>
                    )}
                    {th?.name && <Badge tone="neutral" className="self-start">{th.name}</Badge>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Sorteios */}
      {raffles.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="rounded-3xl bg-primary-900 text-white p-8 sm:p-12 relative overflow-hidden">
            <Gift className="absolute -right-6 -top-6 h-48 w-48 text-primary-800/40" />
            <Badge tone="accent" className="bg-white/10 text-accent-200 border border-white/15 mb-4">Sorteios de brindes</Badge>
            <h2 className="font-display text-3xl font-semibold">Cadastre-se e concorra</h2>
            <p className="mt-3 text-primary-100 max-w-xl">
              Todo cliente cadastrado concorre automaticamente aos sorteios ativos. Sem custo, sem
              pegadinha — só brindes para quem cuida de si.
            </p>
            <div className="mt-6 grid sm:grid-cols-2 gap-4 max-w-2xl">
              {raffles.map((r) => (
                <div key={r.id} className="rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm">
                  <p className="font-semibold text-accent-200">{r.prize}</p>
                  <p className="text-sm text-primary-100 mt-1">{r.title}</p>
                  {r.draw_date && (
                    <p className="text-xs text-primary-200 mt-3">Sorteio em {formatDateBR(r.draw_date)}</p>
                  )}
                </div>
              ))}
            </div>
            <Link
              to="/cadastro"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent-500 px-6 py-3 font-semibold hover:bg-accent-600 active:scale-95 transition"
            >
              Cadastrar gratuitamente <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* Terapeutas destaque */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary-600">Curadoria ativa</p>
            <h2 className="font-display text-3xl font-semibold text-neutral-900 mt-1">Terapeutas em destaque</h2>
          </div>
          <Link to="/terapeutas" className="text-sm font-semibold text-primary-700 hover:text-primary-800 whitespace-nowrap">
            Ver todos →
          </Link>
        </div>
        {loading ? (
          <p className="text-neutral-500 text-sm">Carregando terapeutas…</p>
        ) : therapists.length === 0 ? (
          <div className="rounded-2xl bg-white border border-neutral-100 p-8 text-center text-neutral-500 text-sm">
            Em breve novos perfis aprovados aparecerão aqui.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {therapists.map((t) => (
              <Link
                key={t.id}
                to={`/terapeutas/${t.id}`}
                className="group rounded-2xl bg-white border border-neutral-100 p-5 shadow-soft hover:shadow-lift hover:-translate-y-1 transition-all"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={t.name} src={t.avatar_url || null} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-900 truncate group-hover:text-primary-700 transition-colors">
                      {t.name}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">
                      {t.neighborhood || t.city || 'Atendimento'}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-neutral-600 line-clamp-2">{t.specialties || 'Massoterapia'}</p>
                <div className="mt-3 flex items-center gap-2">
                  {t.trust_level === 'trusted' && <Badge tone="success">Perfil de confiança</Badge>}
                  {t.trust_level === 'verified' && <Badge>Verificado</Badge>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
