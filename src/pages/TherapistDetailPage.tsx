import { useEffect, useState } from 'react';
import { useParams } from '@/lib/router';
import { supabase } from '@/lib/supabase';
import type { Therapist, TherapistPhoto } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { Avatar, Badge, Spinner } from '@/components/ui';
import { TRUST_LABELS } from '@/lib/types';
import { formatWhatsappLink, formatInstagramLink, formatFacebookLink } from '@/lib/format';
import { MessageCircle, MapPin, ShieldCheck, Instagram, Facebook, Phone } from 'lucide-react';

export function TherapistDetailPage() {
  const { id } = useParams();
  const [therapist, setTherapist] = useState<Therapist | null>(null);
  const [photos, setPhotos] = useState<TherapistPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: t } = await supabase
        .from('therapists')
        .select('*')
        .eq('id', id)
        .eq('status', 'approved')
        .maybeSingle();
      if (!t) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setTherapist(t as Therapist);
      document.title = `${(t as Therapist).name} — Equilíbrio`;
      const { data: ph } = await supabase
        .from('therapist_photos')
        .select('*')
        .eq('therapist_id', id)
        .eq('status', 'approved')
        .order('sort_order');
      setPhotos((ph ?? []) as TherapistPhoto[]);
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-primary-600">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (notFound || !therapist) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <PageHeader title="Perfil não encontrado" backTo={{ to: '/terapeutas', label: 'Terapeutas' }} />
        <p className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-neutral-500">
          Este perfil não está disponível. Ele pode ainda estar em processo de aprovação.
        </p>
      </div>
    );
  }

  const trust = TRUST_LABELS[therapist.trust_level];
  const waLink = therapist.whatsapp ? formatWhatsappLink(therapist.whatsapp) : null;

  return (
    <div className="min-h-screen bg-neutral-50">
      <PageHeader
        title={therapist.name}
        subtitle={therapist.neighborhood || therapist.city || 'Atendimento'}
        backTo={{ to: '/terapeutas', label: 'Terapeutas' }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar name={therapist.name} src={therapist.avatar_url || null} size="xl" className="shrink-0" />
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-2xl font-semibold text-neutral-900">{therapist.name}</h2>
              <p className="mt-1 text-sm text-neutral-500 flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {[therapist.neighborhood, therapist.city].filter(Boolean).join(', ') || 'Atendimento'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {therapist.trust_level !== 'unverified' ? (
                  <Badge tone={therapist.trust_level === 'trusted' ? 'success' : 'primary'}>
                    <ShieldCheck className="h-3 w-3" /> {trust.label}
                  </Badge>
                ) : (
                  <Badge tone="warning">{trust.label}</Badge>
                )}
              </div>
            </div>
          </div>

          {therapist.bio && (
            <p className="mt-6 text-neutral-700 leading-relaxed border-t border-neutral-100 pt-6">
              {therapist.bio}
            </p>
          )}

          {therapist.specialties && (
            <div className="mt-6 border-t border-neutral-100 pt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-400 mb-3">
                Especialidades
              </h3>
              <div className="flex flex-wrap gap-2">
                {therapist.specialties.split(',').map((s) => s.trim()).filter(Boolean).map((s) => (
                  <Badge key={s} tone="neutral">{s}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Ações */}
          <div className="mt-6 border-t border-neutral-100 pt-6 flex flex-wrap gap-3">
            <a
              href="#/chat"
              className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 active:scale-95 transition"
            >
              <MessageCircle className="h-4 w-4" /> Conversar no chat
            </a>
            {therapist.show_whatsapp && waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366]/10 text-[#128C4A] border border-[#25D366]/40 px-5 py-2.5 text-sm font-semibold hover:bg-[#25D366]/20 active:scale-95 transition"
              >
                <Phone className="h-4 w-4" /> WhatsApp
              </a>
            )}
            {therapist.show_socials && therapist.instagram && (
              <a
                href={formatInstagramLink(therapist.instagram)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200 px-5 py-2.5 text-sm font-semibold hover:bg-neutral-200 active:scale-95 transition"
              >
                <Instagram className="h-4 w-4" /> Instagram
              </a>
            )}
            {therapist.show_socials && therapist.facebook && (
              <a
                href={formatFacebookLink(therapist.facebook)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200 px-5 py-2.5 text-sm font-semibold hover:bg-neutral-200 active:scale-95 transition"
              >
                <Facebook className="h-4 w-4" /> Facebook
              </a>
            )}
          </div>
        </div>

        {photos.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-400 mb-4">
              Galeria (aprovada pela curadoria)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((p) => (
                <figure key={p.id} className="group rounded-2xl overflow-hidden bg-white border border-neutral-100 shadow-soft">
                  <img
                    src={p.url}
                    alt={p.caption || 'Foto do atendimento'}
                    className="aspect-[4/3] w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {p.caption && (
                    <figcaption className="px-3 py-2 text-xs text-neutral-500 truncate">{p.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
