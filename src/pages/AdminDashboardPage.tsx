import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Client, Therapist, TherapistPhoto, Promotion, Raffle } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { Avatar, Badge, EmptyState, Spinner } from '@/components/ui';
import { formatDateBR, formatDateTimeBR } from '@/lib/format';
import { Link } from '@/lib/router';
import {
  Users, ImageIcon, Gift, Percent, Inbox, Trash2, ShieldCheck, BadgeCheck, Clock,
  Plus, X, UserCheck, UserX, Star, StarOff, Check,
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
  const [raffles, setRaffles] = useState<Raffle[]>([]);

  const loadAll = async () => {
    const [t, ph, c, p, r] = await Promise.all([
      supabase.from('therapists').select('*').order('created_at', { ascending: false }),
      supabase.from('therapist_photos').select('*, therapists(name)').order('created_at', { ascending: false }),
      supabase.from('clients').select('*').order('created_at', { ascending: false }),
      supabase.from('promotions').select('*').order('created_at', { ascending: false }),
      supabase.from('raffles').select('*').order('created_at', { ascending: false }),
    ]);
    setTherapists((t.data ?? []) as Therapist[]);
    setPhotos((ph.data ?? []) as unknown as typeof photos);
    setClients((c.data ?? []) as Client[]);
    setPromotions((p.data ?? []) as Promotion[]);
    setRaffles((r.data ?? []) as Raffle[]);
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
        {tab === 'raffles' && <RafflesTab raffles={raffles} clients={clients} onReload={loadAll} />}
        {tab === 'inbox' && <InboxTab />}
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

/* ---------- Aba: Sorteios ---------- */
function RafflesTab({ raffles, clients, onReload }: { raffles: Raffle[]; clients: Client[]; onReload: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [prize, setPrize] = useState('');
  const [drawDate, setDrawDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [drawing, setDrawing] = useState<string | null>(null);

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await supabase.from('raffles').insert({
      title: title.trim(),
      prize: prize.trim(),
      draw_date: drawDate || null,
      active: true,
    });
    setSaving(false);
    setShowForm(false);
    setTitle(''); setPrize(''); setDrawDate('');
    onReload();
  };

  const drawWinner = async (raffle: Raffle) => {
    if (clients.length === 0) return;
    setDrawing(raffle.id);
    // Pega participantes deste sorteio; se nenhum, usa todos os clientes
    const { data: entries } = await supabase
      .from('raffle_entries')
      .select('client_id')
      .eq('raffle_id', raffle.id);
    const pool = (entries ?? []).map((e) => e.client_id);
    const candidates = pool.length > 0 ? pool : clients.map((c) => c.id);
    const winner = candidates[Math.floor(Math.random() * candidates.length)];
    await supabase.from('raffles').update({ winner_client_id: winner, active: false }).eq('id', raffle.id);
    setDrawing(null);
    onReload();
  };

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={() => setShowForm((s) => !s)}
        className="self-start inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 active:scale-95 transition"
      >
        {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        {showForm ? 'Cancelar' : 'Novo sorteio'}
      </button>

      {showForm && (
        <div className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6 animate-fade-up">
          <div className="grid sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Título *</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="Ex.: Sorteio de maio" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Prêmio</span>
              <input value={prize} onChange={(e) => setPrize(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="Ex.: Sessão grátis" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Data do sorteio</span>
              <input type="date" value={drawDate} onChange={(e) => setDrawDate(e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </label>
          </div>
          <button
            onClick={submit}
            disabled={saving || !title.trim()}
            className="mt-4 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50 transition inline-flex items-center gap-2"
          >
            {saving && <Spinner className="h-4 w-4" />} Criar sorteio
          </button>
        </div>
      )}

      {raffles.length === 0 ? (
        <EmptyState icon={<Gift className="h-6 w-6" />} title="Nenhum sorteio" description="Crie o primeiro sorteio de brindes para engajar os clientes." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {raffles.map((r) => {
            const winner = clients.find((c) => c.id === r.winner_client_id);
            return (
              <div key={r.id} className={`rounded-2xl border p-5 shadow-soft ${r.active ? 'bg-white border-primary-200' : 'bg-neutral-100 border-neutral-200'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-900">{r.prize || r.title}</p>
                    <p className="text-sm text-neutral-500">{r.title !== r.prize ? r.title : ''}</p>
                    {r.draw_date && <p className="text-xs text-neutral-400 mt-1">Sorteio em {formatDateBR(r.draw_date)}</p>}
                    {winner && (
                      <Badge tone="success" className="mt-2">
                        <BadgeCheck className="h-3 w-3" /> Vencedor: {winner.name}
                      </Badge>
                    )}
                  </div>
                  <Badge tone={r.active ? 'primary' : 'neutral'}>{r.active ? 'Ativo' : 'Encerrado'}</Badge>
                </div>
                {r.active && (
                  <button
                    onClick={() => drawWinner(r)}
                    disabled={drawing === r.id || clients.length === 0}
                    className="mt-4 w-full rounded-full bg-accent-500 py-2.5 text-sm font-semibold text-white hover:bg-accent-600 disabled:opacity-50 active:scale-[.98] transition inline-flex items-center justify-center gap-2"
                  >
                    {drawing === r.id ? <Spinner className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
                    {clients.length === 0 ? 'Sem clientes ainda' : 'Sortear vencedor'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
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
