import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Therapist } from '@/lib/types';
import { Link } from '@/lib/router';
import { Avatar, Badge, EmptyState, Spinner } from '@/components/ui';
import { PageHeader } from '@/components/PageHeader';
import { Search, MapPin, Sparkles, ShieldCheck } from 'lucide-react';

export function TherapistListPage() {
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Terapeutas — Equilíbrio';
    (async () => {
      const { data } = await supabase
        .from('therapists')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });
      setTherapists((data ?? []) as Therapist[]);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return therapists;
    return therapists.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.specialties.toLowerCase().includes(q) ||
        t.neighborhood.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q),
    );
  }, [therapists, query]);

  return (
    <div className="min-h-screen bg-neutral-50">
      <PageHeader title="Terapeutas" subtitle="Perfis verificados pela curadoria" backTo={{ to: '/', label: 'Início' }} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, especialidade ou bairro…"
            className="w-full rounded-full border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-primary-600">
            <Spinner className="h-8 w-8" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="Nenhum terapeuta encontrado"
            description="Ajuste a busca ou volte mais tarde — novos perfis aprovados aparecem aqui automaticamente."
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((t) => (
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
                    <p className="text-xs text-neutral-500 truncate flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {t.neighborhood || t.city || 'Atendimento'}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-neutral-600 line-clamp-2">{t.specialties || 'Massoterapia'}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {t.trust_level === 'trusted' && (
                    <Badge tone="success"><ShieldCheck className="h-3 w-3" /> Perfil de confiança</Badge>
                  )}
                  {t.trust_level === 'verified' && <Badge tone="primary">Verificado</Badge>}
                  {t.show_whatsapp && t.whatsapp && <Badge tone="neutral">WhatsApp</Badge>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
