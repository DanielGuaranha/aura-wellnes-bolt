import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Client, Therapist, TherapistPhoto, Promotion, Raffle } from '@/lib/types';
import { DAILY_RAFFLE } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { Avatar, Badge, EmptyState, Spinner } from '@/components/ui';
import { formatDateBR, formatDateTimeBR, formatBRL } from '@/lib/format';
import { Link } from '@/lib/router';
import {
  Users, ImageIcon, Gift, Percent, Inbox, Trash2, ShieldCheck, BadgeCheck, Clock,
  Plus, X, UserCheck, UserX, Star, StarOff, Check, Ticket, Sparkles, PartyPopper,
} from 'lucide-react';

type Tab = 'therapists' | 'photos' | 'clients' | 'promotions' | 'raffles' | 'inbox';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'therapists', label: 'Terapeutas', icon: <Users className="h-4 w-4" /> },
  { id: 'photos', label: 'Fotos', icon: <ImageIcon className="h-4 w-4" /> },
  { id: 'clients', label: 'Clientes', icon: <UserCheck className="h-4 w-4" /> },
  { id: 'promotions', label: 'Promoções', icon: <Percent className="h-4 w-4" /> },
  { id: 'raffles', label: 'Sorteios', icon: <Gift className="h-4 w-4" /> },
  { id: 'inbox', label: 'Chat', icon: <Inbox className="h-4 w-4" /> },
];

export function AdminDashboardPage() {
  const [tab, setTab] = useState<Tab>('therapists');
  const [loading, setLoading] = useState(true);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [photos, setPhotos] = useState<(TherapistPhoto & { therapists?: { name: string } })[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [raffles, setRaffles] = useState<RaffleWithStats[]>([]);

  const loadAll = async () => {
    const [t, ph, c, p, r] = await Promise.all([
      supabase.from('therapists').select('*').order('created_at', { ascending: false }),
      supabase.from('therapist_photos').select('*, therapists(name)').order('created_at', { ascending: false }),
      supabase.from('clients').select('*').order('created_at', { ascending: false }),
      supabase.from('promotions').select('*').order('created_at', { ascending: false }),
      supabase.from('raffles').select('*, raffle_entries(count)').order('created_at', { ascending: false }),
    ]);
    setTherapists((t.data ?? []) as Therapist[]);
    setPhotos((ph.data ?? []) as unknown as typeof photos);
    setClients((c.data ?? []) as Client[]);
    setPromotions((p.data ?? []) as Promotion[]);
    setRaffles((r.data ?? []) as unknown as RaffleWithStats[]);
    setLoading(false);
  };

  useEffect(() => {
    document.title = 'Painel de controle — Equilíbrio';
    loadAll();
  }, []);

  const updateTherapist = async (id: string, patch: Partial<Therapist>) => {
    setTherapists((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    await supabase.from('therapists').update(patch).eq('id', id);
  };

  const updatePhoto = async (id: string, patch: Partial<TherapistPhoto>) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    await supabase.from('therapist_photos').update(patch).eq('id', id);
  };

  const removePhoto = async (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    await supabase.from('therapist_photos').delete().eq('id', id);
  };

  const removeTherapist = async (id: string) => {
    setTherapists((prev) => prev.filter((t) => t.id !== id));
    await supabase.from('therapists').delete().eq('id', id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-primary-600">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const pendingTherapists = therapists.filter((t) => t.status === 'pending');
  const pendingPhotos = photos.filter((p) => p.status === 'pending');

  return (
    <div className="min-h-screen bg-neutral-50">
      <PageHeader
        title="Painel de controle"
        subtitle="Administração geral — feito para o celular"
        backTo={{ to: '/', label: 'Início' }}
      />

      {/* Resumo */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Aprovações pendentes', value: pendingTherapists.length, icon: <Clock className="h-4 w-4" />, tone: 'warning' as const },
            { label: 'Fotos p/ curadoria', value: pendingPhotos.length, icon: <ImageIcon className="h-4 w-4" />, tone: 'accent' as const },
            { label: 'Clientes cadastrados', value: clients.length, icon: <Users className="h-4 w-4" />, tone: 'primary' as const },
            { label: 'Terapeutas aprovados', value: therapists.filter((t) => t.status === 'approved').length, icon: <ShieldCheck className="h-4 w-4" />, tone: 'success' as const },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white border border-neutral-100 shadow-soft p-4">
              <div className="flex items-center gap-2 text-neutral-400">{s.icon}<span className="text-xs font-medium">{s.label}</span></div>
              <p className="mt-2 font-display text-3xl font-semibold text-neutral-900">{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-16 z-20 bg-neutral-50/90 backdrop-blur border-b border-neutral-200 mt-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto py-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                tab === t.id ? 'bg-primary-600 text-white shadow-soft' : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24">
        {tab === 'therapists' && (
          <TherapistsTab
            therapists={therapists}
            onUpdate={updateTherapist}
            onRemove={removeTherapist}
          />
        )}
        {tab === 'photos' && (
          <PhotosTab photos={photos} onUpdate={updatePhoto} onRemove={removePhoto} />
        )}
        {tab === 'clients' && <ClientsTab clients={clients} />}
        {tab === 'promotions' && <PromotionsTab promotions={promotions} onReload={loadAll} />}
        {tab === 'raffles' && <RafflesTab raffles={raffles} clients={clients} onReload={loadAll} />}        {tab === 'inbox' && <InboxTab />}
      </main>
    </div>
  );
}

/* ---------- Aba: Terapeutas ---------- */
function TherapistsTab({
  therapists,
  onUpdate,
  onRemove,
}: {
  therapists: Therapist[];
  onUpdate: (id: string, patch: Partial<Therapist>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Todos os terapeutas ({therapists.length})
        </h2>
        <Link
          to="/admin/terapeutas/novo"
          className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 active:scale-95 transition shadow-soft"
        >
          <Plus className="h-4 w-4" /> Novo terapeuta
        </Link>
      </div>
      {therapists.length === 0 && (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="Nenhum terapeuta cadastrado"
          description="Cadastre o primeiro terapeuta para começar."
        />
      )}
      {therapists.map((t) => (
        <div key={t.id} className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={t.name} src={t.avatar_url || null} size="md" />
              <div className="min-w-0">
                <p className="font-semibold text-neutral-900 truncate">{t.name}</p>
                <p className="text-xs text-neutral-500 truncate">
                  {t.specialties || 'Sem especialidades'} · {t.neighborhood || t.city || 'sem local'}
                </p>
                <p className="text-xs text-neutral-400 mt-0.5">Desde {formatDateBR(t.created_at)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/admin/terapeutas/${t.id}`}
                className="rounded-full bg-neutral-100 border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 active:scale-95 transition"
              >
                Editar
              </Link>
              <Badge
                tone={t.status === 'approved' ? 'success' : t.status === 'pending' ? 'warning' : 'error'}
              >
                {t.status === 'approved' ? 'Aprovado' : t.status === 'pending' ? 'Pendente' : 'Rejeitado'}
              </Badge>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {t.status !== 'approved' && (
              <button
                onClick={() => onUpdate(t.id, { status: 'approved' })}
                className="inline-flex items-center gap-1.5 rounded-full bg-success-600 px-4 py-2 text-xs font-semibold text-white hover:bg-success-700 active:scale-95 transition"
              >
                <Check className="h-3.5 w-3.5" /> Aprovar
              </button>
            )}
            {t.status !== 'rejected' && (
              <button
                onClick={() => onUpdate(t.id, { status: 'rejected' })}
                className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 active:scale-95 transition"
              >
                <UserX className="h-3.5 w-3.5" /> Rejeitar
              </button>
            )}
            <button
              onClick={() => onUpdate(t.id, { trust_level: t.trust_level === 'trusted' ? 'verified' : 'trusted' })}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold active:scale-95 transition ${
                t.trust_level === 'trusted'
                  ? 'bg-accent-100 text-accent-800 hover:bg-accent-200'
                  : 'bg-neutral-100 border border-neutral-200 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {t.trust_level === 'trusted' ? <Star className="h-3.5 w-3.5" /> : <StarOff className="h-3.5 w-3.5" />}
              {t.trust_level === 'trusted' ? 'Perfil de confiança' : 'Conceder confiança'}
            </button>
            <div className="flex-1" />
            <button
              onClick={() => onRemove(t.id)}
              className="h-9 w-9 rounded-full bg-error-50 text-error-600 flex items-center justify-center hover:bg-error-100 transition"
              aria-label={`Remover ${t.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Aba: Fotos (curadoria) ---------- */
function PhotosTab({
  photos,
  onUpdate,
  onRemove,
}: {
  photos: (TherapistPhoto & { therapists?: { name: string } })[];
  onUpdate: (id: string, patch: Partial<TherapistPhoto>) => void;
  onRemove: (id: string) => void;
}) {
  const pending = photos.filter((p) => p.status === 'pending');
  const rest = photos.filter((p) => p.status !== 'pending');
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400 mb-3">
          Aguardando sua aprovação ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-neutral-400">Nenhuma foto pendente de curadoria.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {pending.map((p) => (
              <figure key={p.id} className="rounded-2xl bg-white border border-warning-500/40 overflow-hidden shadow-soft">
                <img src={p.url} alt={p.caption || 'Foto enviada'} className="aspect-square w-full object-cover" />
                <figcaption className="p-3 flex flex-col gap-2">
                  <p className="text-xs text-neutral-500 truncate">
                    {p.therapists?.name ?? 'Terapeuta'} · {p.caption || 'sem legenda'}
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => onUpdate(p.id, { status: 'approved' })}
                      className="flex-1 rounded-full bg-success-600 py-1.5 text-xs font-semibold text-white hover:bg-success-700 transition inline-flex items-center justify-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Aprovar
                    </button>
                    <button
                      onClick={() => onUpdate(p.id, { status: 'rejected' })}
                      className="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-200 transition"
                    >
                      Rejeitar
                    </button>
                    <button
                      onClick={() => onRemove(p.id)}
                      className="rounded-full bg-error-50 px-3 py-1.5 text-xs font-semibold text-error-600 hover:bg-error-100 transition"
                    >
                      Excluir
                    </button>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400 mb-3">
          Histórico de fotos ({rest.length})
        </h2>
        {rest.length === 0 ? (
          <p className="text-sm text-neutral-400">Nada aqui ainda.</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
            {rest.map((p) => (
              <figure key={p.id} className="relative rounded-xl overflow-hidden border border-neutral-100 group">
                <img
                  src={p.url}
                  alt={p.caption || 'Foto'}
                  className={`aspect-square w-full object-cover ${p.status === 'rejected' ? 'grayscale opacity-60' : ''}`}
                />
                <button
                  onClick={() => onRemove(p.id)}
                  className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-white/90 text-error-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  aria-label="Excluir foto"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <figcaption className="absolute bottom-1.5 left-1.5">
                  <Badge tone={p.status === 'approved' ? 'success' : 'neutral'} className="text-[9px] px-1.5">
                    {p.status === 'approved' ? 'aprovada' : 'rejeitada'}
                  </Badge>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------- Aba: Clientes ---------- */
function ClientsTab({ clients }: { clients: Client[] }) {
  return clients.length === 0 ? (
    <EmptyState
      icon={<UserCheck className="h-6 w-6" />}
      title="Nenhum cliente cadastrado"
      description="Os cadastros aparecem aqui automaticamente assim que os clientes se inscreverem."
    />
  ) : (
    <div className="rounded-3xl bg-white border border-neutral-100 shadow-soft overflow-hidden">
      <div className="divide-y divide-neutral-100">
        {clients.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-neutral-50 transition">
            <div className="min-w-0">
              <p className="font-medium text-neutral-900 truncate">{c.name}</p>
              <p className="text-xs text-neutral-500 truncate">
                {[c.whatsapp, c.email].filter(Boolean).join(' · ') || 'sem contato'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {c.accepts_contact && <Badge tone="primary">aceita contato</Badge>}
              <span className="text-xs text-neutral-400 hidden sm:inline">{formatDateTimeBR(c.created_at)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Aba: Promoções ---------- */
function PromotionsTab({ promotions, onReload }: { promotions: Promotion[]; onReload: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discount, setDiscount] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await supabase.from('promotions').insert({
      title: title.trim(),
      description: description.trim(),
      discount_label: discount.trim(),
      valid_until: validUntil || null,
      active: true,
    });
    setSaving(false);
    setShowForm(false);
    setTitle(''); setDescription(''); setDiscount(''); setValidUntil('');
    onReload();
  };

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={() => setShowForm((s) => !s)}
        className="self-start inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 active:scale-95 transition"
      >
        {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        {showForm ? 'Cancelar' : 'Nova promoção'}
      </button>

      {showForm && (
        <div className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6 animate-fade-up">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Título *</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="Ex.: Massagem relaxante com 20% off" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Selo de desconto</span>
              <input value={discount} onChange={(e) => setDiscount(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="Ex.: 20% OFF" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Válida até</span>
              <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Descrição</span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </label>
          </div>
          <button
            onClick={submit}
            disabled={saving || !title.trim()}
            className="mt-4 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 transition inline-flex items-center gap-2"
          >
            {saving && <Spinner className="h-4 w-4" />} Publicar promoção
          </button>
        </div>
      )}

      {promotions.length === 0 ? (
        <EmptyState icon={<Percent className="h-6 w-6" />} title="Nenhuma promoção" description="Crie a primeira promoção exclusiva para clientes cadastrados." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {promotions.map((p) => (
            <div key={p.id} className={`rounded-2xl border p-5 shadow-soft transition ${p.active ? 'bg-white border-accent-200' : 'bg-neutral-100 border-neutral-200 opacity-70'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-accent-700">{p.discount_label || 'Promoção'}</p>
                  <h3 className="font-semibold text-neutral-900 mt-0.5">{p.title}</h3>
                  <p className="text-sm text-neutral-600 mt-1 line-clamp-2">{p.description}</p>
                  {p.valid_until && <p className="text-xs text-neutral-400 mt-2">Válida até {formatDateBR(p.valid_until)}</p>}
                </div>
                <button
                  onClick={async () => {
                    await supabase.from('promotions').update({ active: !p.active }).eq('id', p.id);
                    onReload();
                  }}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${p.active ? 'bg-success-50 text-success-700' : 'bg-neutral-200 text-neutral-600'}`}
                >
                  {p.active ? 'Ativa' : 'Inativa'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Aba: Sorteios (rifas) ---------- */
interface RaffleWithStats extends Raffle {
  entries?: { count: number }[];
}

function RafflesTab({ raffles, clients, onReload }: { raffles: RaffleWithStats[]; clients: Client[]; onReload: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [prize, setPrize] = useState('');
  const [drawDate, setDrawDate] = useState('');
  const [kind, setKind] = useState<'ticketed' | 'auto'>('ticketed');
  const [price, setPrice] = useState('10');
  const [minTickets, setMinTickets] = useState('20');
  const [saving, setSaving] = useState(false);
  const [drawing, setDrawing] = useState<string | null>(null);
  const [sellFor, setSellFor] = useState<RaffleWithStats | null>(null);
  const [result, setResult] = useState<{ raffle: string; client: string } | null>(null);

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await supabase.from('raffles').insert({
      title: title.trim(),
      prize: prize.trim(),
      draw_date: drawDate || null,
      active: true,
      kind,
      ticket_price_cents: kind === 'ticketed' ? Math.round(parseFloat(price || '0') * 100) : 0,
      min_tickets: kind === 'ticketed' ? Math.max(0, parseInt(minTickets || '0', 10)) : 0,
    });
    setSaving(false);
    setShowForm(false);
    setTitle(''); setPrize(''); setDrawDate(''); setPrice('10'); setMinTickets('20');
    onReload();
  };

  const createDaily = async () => {
    setSaving(true);
    await supabase.from('raffles').insert({
      title: DAILY_RAFFLE.title,
      prize: DAILY_RAFFLE.prize,
      draw_date: new Date().toISOString().slice(0, 10),
      active: true,
      kind: 'ticketed',
      ticket_price_cents: DAILY_RAFFLE.ticketPriceCents,
      min_tickets: DAILY_RAFFLE.minTickets,
    });
    setSaving(false);
    onReload();
  };

  const drawWinner = async (raffle: RaffleWithStats) => {
    setDrawing(raffle.id);
    const { data: entries } = await supabase
      .from('raffle_entries')
      .select('client_id, ticket_number')
      .eq('raffle_id', raffle.id);

    let winnerId: string | null = null;
    if (raffle.kind === 'ticketed') {
      const sold = (entries ?? []).filter((e) => e.ticket_number !== null);
      if (sold.length < raffle.min_tickets) {
        setDrawing(null);
        return;
      }
      const winner = sold[Math.floor(Math.random() * sold.length)];
      winnerId = winner.client_id;
    } else {
      const pool = (entries ?? []).map((e) => e.client_id);
      const candidates = pool.length > 0 ? pool : clients.map((c) => c.id);
      if (candidates.length === 0) {
        setDrawing(null);
        return;
      }
      winnerId = candidates[Math.floor(Math.random() * candidates.length)];
    }

    await supabase
      .from('raffles')
      .update({ winner_client_id: winnerId, active: false })
      .eq('id', raffle.id);
    const winnerClient = clients.find((c) => c.id === winnerId);
    setResult({ raffle: raffle.prize || raffle.title, client: winnerClient?.name ?? '—' });
    setDrawing(null);
    onReload();
  };

  const dailyExists = raffles.some(
    (r) =>
      r.kind === 'ticketed' &&
      r.active &&
      r.draw_date === new Date().toISOString().slice(0, 10),
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Rifa do dia — destaque */}
      <div className="rounded-3xl bg-gradient-to-br from-accent-600 to-accent-800 text-white p-6 shadow-lift relative overflow-hidden">
        <Ticket className="absolute -right-4 -bottom-6 h-36 w-36 text-white/10" />
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-4 w-4 text-accent-200" />
          <span className="text-xs font-bold uppercase tracking-widest text-accent-200">Promoção diária</span>
        </div>
        <h2 className="font-display text-2xl font-semibold">Rifa de {formatBRL(DAILY_RAFFLE.ticketPriceCents)} — {DAILY_RAFFLE.prize}</h2>
        <p className="text-sm text-accent-100 mt-1.5 max-w-md">
          Sorteio válido quando {DAILY_RAFFLE.minTickets} números forem vendados. Números ilimitados
          por cliente. O sorteio escolhe entre os números vendados.
        </p>
        <button
          onClick={createDaily}
          disabled={saving || dailyExists}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-white text-accent-800 px-5 py-2.5 text-sm font-bold hover:bg-accent-50 disabled:opacity-60 active:scale-95 transition"
        >
          {saving ? <Spinner className="h-4 w-4" /> : dailyExists ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {dailyExists ? 'Rifa de hoje já criada' : 'Criar rifa do dia'}
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Todas as rifas e sorteios ({raffles.length})
        </h2>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 active:scale-95 transition"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Cancelar' : 'Nova rifa'}
        </button>
      </div>

      {showForm && (
        <div className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6 animate-fade-up">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Título *</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="Ex.: Rifa de junho — Cesta de aromaterapia" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Prêmio</span>
              <input value={prize} onChange={(e) => setPrize(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="Ex.: Sessão de 1h grátis" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Data do sorteio</span>
              <input type="date" value={drawDate} onChange={(e) => setDrawDate(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Tipo</span>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setKind('ticketed')}
                  className={`rounded-2xl border px-4 py-3 text-left transition ${kind === 'ticketed' ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-300' : 'border-neutral-200 hover:bg-neutral-50'}`}
                >
                  <p className="text-sm font-semibold text-neutral-900">Rifa com números</p>
                  <p className="text-xs text-neutral-500 mt-0.5">Cliente compra números pelo preço definido</p>
                </button>
                <button
                  type="button"
                  onClick={() => setKind('auto')}
                  className={`rounded-2xl border px-4 py-3 text-left transition ${kind === 'auto' ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-300' : 'border-neutral-200 hover:bg-neutral-50'}`}
                >
                  <p className="text-sm font-semibold text-neutral-900">Todos entram</p>
                  <p className="text-xs text-neutral-500 mt-0.5">Grátis para quem já é cadastrado</p>
                </button>
              </div>
            </label>
            {kind === 'ticketed' && (
              <>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700">Preço do número (R$)</span>
                  <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700">Mínimo de números para sortear</span>
                  <input type="number" min="0" value={minTickets} onChange={(e) => setMinTickets(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </label>
              </>
            )}
          </div>
          <button
            onClick={submit}
            disabled={saving || !title.trim()}
            className="mt-4 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 transition inline-flex items-center gap-2"
          >
            {saving && <Spinner className="h-4 w-4" />} Criar rifa
          </button>
        </div>
      )}

      {sellFor && (
        <SellTicketsModal
          raffle={sellFor}
          clients={clients}
          onClose={() => setSellFor(null)}
          onSold={() => {
            setSellFor(null);
            onReload();
          }}
        />
      )}

      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setResult(null)}>
          <div className="rounded-3xl bg-white p-8 max-w-sm w-full text-center animate-fade-up shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="h-16 w-16 rounded-full bg-success-50 text-success-600 flex items-center justify-center mx-auto">
              <PartyPopper className="h-8 w-8" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent-600 mt-4">Ganhador sorteado</p>
            <h3 className="font-display text-2xl font-semibold text-neutral-900 mt-1">{result.client}</h3>
            <p className="text-sm text-neutral-500 mt-2">Ganhou: {result.raffle}</p>
            <button
              onClick={() => setResult(null)}
              className="mt-6 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 transition"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {raffles.length === 0 ? (
        <EmptyState icon={<Gift className="h-6 w-6" />} title="Nenhuma rifa ou sorteio" description="Use o botão da rifa diária acima ou crie uma nova rifa personalizada." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {raffles.map((r) => {
            const sold = r.entries?.[0]?.count ?? 0;
            const winner = clients.find((c) => c.id === r.winner_client_id);
            const progress = r.min_tickets > 0 ? Math.min(100, Math.round((sold / r.min_tickets) * 100)) : 0;
            const canDraw = r.kind === 'ticketed' ? sold >= r.min_tickets : sold > 0 || clients.length > 0;
            return (
              <div key={r.id} className={`rounded-2xl border p-5 shadow-soft ${r.active ? 'bg-white border-primary-200' : 'bg-neutral-100 border-neutral-200 opacity-80'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone={r.kind === 'ticketed' ? 'accent' : 'primary'}>
                        {r.kind === 'ticketed' ? `${formatBRL(r.ticket_price_cents)} / número` : 'Grátis'}
                      </Badge>
                      <Badge tone={r.active ? 'success' : 'neutral'}>{r.active ? 'Ativa' : 'Encerrada'}</Badge>
                    </div>
                    <h3 className="font-semibold text-neutral-900 mt-2">{r.prize || r.title}</h3>
                    <p className="text-sm text-neutral-500">{r.title !== r.prize ? r.title : ''}</p>
                    {r.draw_date && <p className="text-xs text-neutral-400 mt-1">Sorteio em {formatDateBR(r.draw_date)}</p>}
                  </div>
                </div>

                {r.kind === 'ticketed' && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-neutral-700">{sold} números vendados</span>
                      <span className="text-neutral-400">mínimo {r.min_tickets}</span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${sold >= r.min_tickets ? 'bg-success-500' : 'bg-accent-500'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {winner && (
                  <Badge tone="success" className="mt-3">
                    <BadgeCheck className="h-3 w-3" /> Vencedor: {winner.name}
                  </Badge>
                )}

                {r.active && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {r.kind === 'ticketed' && (
                      <button
                        onClick={() => setSellFor(r)}
                        className="rounded-full bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 active:scale-95 transition"
                      >
                        Vender número
                      </button>
                    )}
                    <button
                      onClick={() => drawWinner(r)}
                      disabled={drawing === r.id || !canDraw}
                      className={`rounded-full py-2.5 text-xs font-semibold text-white transition disabled:opacity-40 active:scale-95 ${r.kind === 'ticketed' ? 'bg-accent-500 hover:bg-accent-600' : 'bg-accent-500 hover:bg-accent-600 col-span-2'}`}
                    >
                      {drawing === r.id ? <Spinner className="h-4 w-4 mx-auto" /> : sold >= r.min_tickets && r.kind === 'ticketed' ? 'Sortear vencedor' : 'Sortear'}
                    </button>
                  </div>
                )}
                {r.active && r.kind === 'ticketed' && sold < r.min_tickets && (
                  <p className="mt-2 text-[11px] text-neutral-400 text-center">
                    Faltam {r.min_tickets - sold} números para liberar o sorteio
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Modal: vender número de rifa ---------- */
function SellTicketsModal({
  raffle,
  clients,
  onClose,
  onSold,
}: {
  raffle: Raffle;
  clients: Client[];
  onClose: () => void;
  onSold: () => void;
}) {
  const [clientId, setClientId] = useState('');
  const [qty, setQty] = useState(1);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = clients.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const sell = async () => {
    if (!clientId) {
      setError('Escolha um cliente.');
      return;
    }
    setSaving(true);
    setError(null);
    // Busca os números já vendados nesta rifa
    const { data: existing } = await supabase
      .from('raffle_entries')
      .select('ticket_number')
      .eq('raffle_id', raffle.id);
    const used = new Set((existing ?? []).map((e) => e.ticket_number).filter((n) => n !== null));
    // Pega os primeiros números livres a partir do 1
    const next: number[] = [];
    let n = 1;
    while (next.length < qty && n < 10000) {
      if (!used.has(n)) next.push(n);
      n++;
    }
    const inserts = next.map((num) => ({ raffle_id: raffle.id, client_id: clientId, ticket_number: num }));
    const { error: err } = await supabase.from('raffle_entries').insert(inserts);
    setSaving(false);
    if (err) {
      setError('Erro ao vendar os números. Tente novamente.');
      return;
    }
    onSold();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div
        className="rounded-t-3xl sm:rounded-3xl bg-white w-full max-w-md max-h-[85vh] overflow-y-auto animate-fade-up shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-neutral-100 px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-neutral-900">Vender números</h3>
            <p className="text-xs text-neutral-500">{raffle.prize || raffle.title} · {formatBRL(raffle.ticket_price_cents)} cada</p>
          </div>
          <button onClick={onClose} className="h-9 w-9 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:bg-neutral-200 transition" aria-label="Fechar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <label className="block">
            <span className="text-sm font-medium text-neutral-700">Buscar cliente</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              placeholder="Digite o nome…"
            />
          </label>
          <div className="mt-3 max-h-48 overflow-y-auto rounded-2xl border border-neutral-100 divide-y divide-neutral-100">
            {filtered.length === 0 ? (
              <p className="text-sm text-neutral-400 text-center py-6">Nenhum cliente encontrado.</p>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setClientId(c.id)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between transition ${clientId === c.id ? 'bg-primary-50' : 'hover:bg-neutral-50'}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-900 truncate">{c.name}</p>
                    <p className="text-xs text-neutral-400 truncate">{c.whatsapp || c.email || '—'}</p>
                  </div>
                  {clientId === c.id && <Check className="h-4 w-4 text-primary-600 shrink-0" />}
                </button>
              ))
            )}
          </div>

          <label className="block mt-4">
            <span className="text-sm font-medium text-neutral-700">Quantidade de números</span>
            <div className="mt-2 flex items-center gap-3">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-11 w-11 rounded-full bg-neutral-100 text-neutral-700 font-bold hover:bg-neutral-200 active:scale-90 transition"
                aria-label="Diminuir"
              >
                −
              </button>
              <span className="font-display text-2xl font-semibold w-10 text-center tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(50, q + 1))}
                className="h-11 w-11 rounded-full bg-neutral-100 text-neutral-700 font-bold hover:bg-neutral-200 active:scale-90 transition"
                aria-label="Aumentar"
              >
                +
              </button>
              <span className="text-sm text-neutral-500 ml-2">
                Total: <strong className="text-neutral-900">{formatBRL(qty * raffle.ticket_price_cents)}</strong>
              </span>
            </div>
          </label>

          {error && (
            <p className="mt-4 rounded-xl bg-error-50 border border-error-500/30 px-4 py-3 text-sm text-error-700">{error}</p>
          )}

          <button
            onClick={sell}
            disabled={saving || !clientId}
            className="mt-6 w-full rounded-full bg-primary-600 py-3 font-semibold text-white hover:bg-primary-700 disabled:opacity-50 active:scale-[.98] transition inline-flex items-center justify-center gap-2"
          >
            {saving ? <Spinner className="h-5 w-5" /> : <Ticket className="h-5 w-5" />}
            Confirmar venda
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Aba: Chat (inbox admin) ---------- */
interface ThreadWithCount extends ChatThreadLike {
  chat_messages?: { count: number }[];
}
interface ChatThreadLike {
  id: string;
  anon_name: string;
  status: string;
  updated_at: string;
}

function InboxTab() {
  const [threads, setThreads] = useState<ThreadWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('chat_threads')
        .select('*, chat_messages(count)')
        .order('updated_at', { ascending: false });
      setThreads((data ?? []) as unknown as ThreadWithCount[]);
      setLoading(false);
    })();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    await supabase.from('chat_threads').update({ status }).eq('id', id);
  };

  if (loading) return <Spinner className="h-8 w-8 text-primary-600 mx-auto mt-12" />;

  return threads.length === 0 ? (
    <EmptyState icon={<Inbox className="h-6 w-6" />} title="Nenhuma conversa" description="As conversas anônimas dos clientes aparecem aqui." />
  ) : (
    <div className="rounded-3xl bg-white border border-neutral-100 shadow-soft overflow-hidden">
      <div className="divide-y divide-neutral-100">
        {threads.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="font-medium text-neutral-900">{t.anon_name}</p>
              <p className="text-xs text-neutral-500">
                {(t.chat_messages?.[0]?.count ?? 0)} mensagens · {formatDateTimeBR(t.updated_at)}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge tone={t.status === 'open' ? 'warning' : t.status === 'attending' ? 'primary' : 'neutral'}>
                {t.status === 'open' ? 'aguardando' : t.status === 'attending' ? 'atendimento' : 'encerrada'}
              </Badge>
              {t.status !== 'closed' && (
                <button
                  onClick={() => updateStatus(t.id, 'closed')}
                  className="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-200 transition"
                >
                  Encerrar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
