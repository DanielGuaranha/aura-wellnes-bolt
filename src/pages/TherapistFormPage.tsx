import { useEffect, useState } from 'react';
import { useRoute, navigateTo } from '@/lib/router';
import { supabase } from '@/lib/supabase';
import type { Therapist, TrustLevel } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/ui';
import {
  Save, X, Phone, Instagram, Facebook, MapPin, FileText, User, Trash2,
} from 'lucide-react';

interface FormState {
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  specialties: string;
  bio: string;
  neighborhood: string;
  city: string;
  status: 'pending' | 'approved' | 'rejected';
  trust_level: TrustLevel;
  show_whatsapp: boolean;
  show_socials: boolean;
  instagram: string;
  facebook: string;
  avatar_url: string;
}

const EMPTY: FormState = {
  name: '',
  email: '',
  phone: '',
  whatsapp: '',
  specialties: '',
  bio: '',
  neighborhood: '',
  city: '',
  status: 'pending',
  trust_level: 'unverified',
  show_whatsapp: true,
  show_socials: false,
  instagram: '',
  facebook: '',
  avatar_url: '',
};

export function TherapistFormPage() {
  const path = useRoute();
  const editingId = path.startsWith('/admin/terapeutas/') ? path.split('/')[3] : null;
  const isEdit = Boolean(editingId);

  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.title = isEdit ? 'Editar terapeuta — Equilíbrio' : 'Novo terapeuta — Equilíbrio';
    if (!editingId) return;
    (async () => {
      const { data } = await supabase
        .from('therapists')
        .select('*')
        .eq('id', editingId)
        .maybeSingle();
      if (data) {
        const t = data as Therapist;
        setForm({
          name: t.name,
          email: t.email ?? '',
          phone: t.phone ?? '',
          whatsapp: t.whatsapp ?? '',
          specialties: t.specialties,
          bio: t.bio,
          neighborhood: t.neighborhood,
          city: t.city,
          status: t.status,
          trust_level: t.trust_level,
          show_whatsapp: t.show_whatsapp,
          show_socials: t.show_socials,
          instagram: t.instagram,
          facebook: t.facebook,
          avatar_url: t.avatar_url,
        });
      } else {
        setError('Terapeuta não encontrado.');
      }
      setLoading(false);
    })();
  }, [editingId, isEdit]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    setError(null);
    if (form.name.trim().length < 3) {
      setError('Informe o nome do terapeuta.');
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      whatsapp: form.whatsapp.trim() || null,
    };
    let err;
    if (isEdit) {
      ({ error: err } = await supabase.from('therapists').update(payload).eq('id', editingId));
    } else {
      ({ error: err } = await supabase.from('therapists').insert(payload));
    }
    setSaving(false);
    if (err) {
      setError('Não foi possível salvar. Verifique os dados e tente novamente.');
      return;
    }
    setSaved(true);
    navigateTo('/admin');
  };

  const remove = async () => {
    if (!editingId) return;
    setSaving(true);
    await supabase.from('therapists').delete().eq('id', editingId);
    setSaving(false);
    navigateTo('/admin');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-primary-600">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <PageHeader
        title={isEdit ? `Editar ${form.name || 'terapeuta'}` : 'Novo terapeuta'}
        subtitle={isEdit ? 'Altere os dados e salve' : 'Preencha os dados para cadastrar'}
        backTo={{ to: '/admin', label: 'Painel' }}
        actions={
          <button
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60 active:scale-95 transition"
          >
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            Salvar
          </button>
        }
      />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        {error && (
          <p className="rounded-xl bg-error-50 border border-error-500/30 px-4 py-3 text-sm text-error-700">
            {error}
          </p>
        )}

        {/* Dados pessoais */}
        <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6">
          <h2 className="flex items-center gap-2 font-semibold text-neutral-900 mb-4">
            <User className="h-4 w-4 text-primary-600" /> Dados do terapeuta
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Nome *</span>
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Nome completo"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">E-mail</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="terapeuta@email.com"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Foto de perfil (URL)</span>
              <input
                value={form.avatar_url}
                onChange={(e) => set('avatar_url', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="https://…"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Especialidades (separadas por vírgula)</span>
              <input
                value={form.specialties}
                onChange={(e) => set('specialties', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Ex.: Massagem relaxante, Pedras quentes, Shiatsu"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-neutral-700">Biografia</span>
              <textarea
                value={form.bio}
                onChange={(e) => set('bio', e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="Um pouco sobre a experiência do terapeuta…"
              />
            </label>
          </div>
        </section>

        {/* Localização */}
        <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6">
          <h2 className="flex items-center gap-2 font-semibold text-neutral-900 mb-4">
            <MapPin className="h-4 w-4 text-primary-600" /> Localização
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Bairro</span>
              <input
                value={form.neighborhood}
                onChange={(e) => set('neighborhood', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Cidade</span>
              <input
                value={form.city}
                onChange={(e) => set('city', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </label>
          </div>
        </section>

        {/* Contato e botões */}
        <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6">
          <h2 className="flex items-center gap-2 font-semibold text-neutral-900 mb-4">
            <Phone className="h-4 w-4 text-primary-600" /> Contato e botões visíveis
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">WhatsApp</span>
              <input
                value={form.whatsapp}
                onChange={(e) => set('whatsapp', e.target.value)}
                inputMode="tel"
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="(11) 99999-9999"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Telefone</span>
              <input
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                inputMode="tel"
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <label className="flex items-center justify-between gap-3 rounded-2xl bg-neutral-50 border border-neutral-100 px-4 py-3.5 cursor-pointer hover:bg-neutral-100 transition">
              <span>
                <span className="text-sm font-medium text-neutral-800 flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#128C4A]" /> Botão de WhatsApp
                </span>
                <span className="text-xs text-neutral-500">Mostra o botão no perfil público</span>
              </span>
              <input
                type="checkbox"
                checked={form.show_whatsapp}
                onChange={(e) => set('show_whatsapp', e.target.checked)}
                className="h-5 w-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-400"
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-2xl bg-neutral-50 border border-neutral-100 px-4 py-3.5 cursor-pointer hover:bg-neutral-100 transition">
              <span>
                <span className="text-sm font-medium text-neutral-800 flex items-center gap-2">
                  <Instagram className="h-4 w-4 text-accent-600" /> Botão de redes sociais
                </span>
                <span className="text-xs text-neutral-500">Mostra Instagram e Facebook no perfil</span>
              </span>
              <input
                type="checkbox"
                checked={form.show_socials}
                onChange={(e) => set('show_socials', e.target.checked)}
                className="h-5 w-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-400"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <label className="block">
              <span className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                <Instagram className="h-3.5 w-3.5" /> Instagram
              </span>
              <input
                value={form.instagram}
                onChange={(e) => set('instagram', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="@usuario"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                <Facebook className="h-3.5 w-3.5" /> Facebook
              </span>
              <input
                value={form.facebook}
                onChange={(e) => set('facebook', e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder="pagina/facebook"
              />
            </label>
          </div>
        </section>

        {/* Curadoria */}
        <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-6">
          <h2 className="flex items-center gap-2 font-semibold text-neutral-900 mb-4">
            <FileText className="h-4 w-4 text-primary-600" /> Curadoria
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Status do perfil</span>
              <select
                value={form.status}
                onChange={(e) => set('status', e.target.value as FormState['status'])}
                className="mt-1 w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                <option value="pending">Pendente de aprovação</option>
                <option value="approved">Aprovado (aparece no site)</option>
                <option value="rejected">Rejeitado</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-neutral-700">Nível de confiança</span>
              <select
                value={form.trust_level}
                onChange={(e) => set('trust_level', e.target.value as TrustLevel)}
                className="mt-1 w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              >
                <option value="unverified">Aguardando curadoria — fotos precisam de aprovação</option>
                <option value="verified">Verificado — perfil revisado</option>
                <option value="trusted">Perfil de confiança — fotos entram sem curadoria</option>
              </select>
            </label>
          </div>
        </section>

        {/* Ações */}
        <div className="flex flex-wrap items-center gap-3 pb-4">
          <button
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60 active:scale-95 transition"
          >
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {isEdit ? 'Salvar alterações' : 'Cadastrar terapeuta'}
          </button>
          <button
            onClick={() => navigateTo('/admin')}
            className="inline-flex items-center gap-2 rounded-full bg-neutral-100 border border-neutral-200 px-6 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-200 active:scale-95 transition"
          >
            <X className="h-4 w-4" /> Cancelar
          </button>
          {isEdit && (
            <button
              onClick={remove}
              disabled={saving}
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-error-50 border border-error-500/30 px-5 py-3 text-sm font-semibold text-error-700 hover:bg-error-100 active:scale-95 disabled:opacity-60 transition"
            >
              <Trash2 className="h-4 w-4" /> Excluir
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
