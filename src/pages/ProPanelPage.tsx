import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { ChatMessage, ChatThread, CannedVoiceMessage, Therapist } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { Badge, Spinner, EmptyState } from '@/components/ui';
import { useAudioRecorder } from '@/lib/useAudioRecorder';
import { useAudioPlayer } from '@/lib/useAudioPlayer';
import { timeAgoBR, formatSeconds } from '@/lib/format';
import {
  Mic, Square, X, Play, Pause, MessageSquare, Inbox, Send, AudioLines, CheckCheck,
} from 'lucide-react';

function VoicePreview({ url, seconds }: { url: string; seconds: number }) {
  const { playing, toggle } = useAudioPlayer(url);
  return (
    <button
      onClick={toggle}
      className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-200 transition"
    >
      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      {formatSeconds(seconds)}
    </button>
  );
}

export function ProPanelPage() {
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [therapistId, setTherapistId] = useState<string | null>(null);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [canned, setCanned] = useState<CannedVoiceMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [savingCanned, setSavingCanned] = useState(false);
  const [cannedTitle, setCannedTitle] = useState('');
  const [recordingFor, setRecordingFor] = useState<'quick' | 'reply'>('quick');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const recorder = useAudioRecorder();

  const therapist = useMemo(
    () => therapists.find((t) => t.id === therapistId) ?? null,
    [therapists, therapistId],
  );
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  useEffect(() => {
    document.title = 'Painel do terapeuta — Equilíbrio';
    (async () => {
      const { data } = await supabase
        .from('therapists')
        .select('*')
        .order('created_at', { ascending: false });
      setTherapists((data ?? []) as Therapist[]);
      if (data && data.length > 0) setTherapistId((data[0] as Therapist).id);
      setLoading(false);
    })();
  }, []);

  // Carrega conversas e mensagens rápidas do terapeuta escolhido
  useEffect(() => {
    if (!therapistId) return;
    (async () => {
      const { data: th } = await supabase
        .from('chat_threads')
        .select('*')
        .order('updated_at', { ascending: false });
      setThreads((th ?? []) as ChatThread[]);
      const { data: c } = await supabase
        .from('canned_voice_messages')
        .select('*')
        .eq('therapist_id', therapistId)
        .order('created_at', { ascending: false });
      setCanned((c ?? []) as CannedVoiceMessage[]);
    })();
  }, [therapistId]);

  // Mensagens da conversa aberta + tempo real
  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('thread_id', activeThreadId)
        .order('created_at', { ascending: true });
      setMessages((data ?? []) as ChatMessage[]);
      supabase
        .from('chat_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('thread_id', activeThreadId)
        .is('read_at', null)
        .then(() => undefined);
    })();
    const channel = supabase
      .channel(`pro-chat-${activeThreadId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `thread_id=eq.${activeThreadId}` },
        (payload) => {
          const row = payload.new as ChatMessage;
          setMessages((prev) => (prev.some((m) => m.id === row.id) ? prev : [...prev, row]));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeThreadId]);

  const uploadAudio = async (blob: Blob): Promise<string | null> => {
    const ext = blob.type.includes('webm') ? 'webm' : 'mp4';
    const path = `voice/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('voice-messages')
      .upload(path, blob, { contentType: blob.type, upsert: false });
    if (error) return null;
    const { data } = supabase.storage.from('voice-messages').getPublicUrl(path);
    return data.publicUrl;
  };

  const sendText = async () => {
    if (!activeThreadId || !draft.trim()) return;
    setBusy(true);
    await supabase
      .from('chat_messages')
      .insert({ thread_id: activeThreadId, sender: 'pro', body: draft.trim() });
    setDraft('');
    setBusy(false);
  };

  const sendCanned = async (c: CannedVoiceMessage) => {
    if (!activeThreadId) return;
    setBusy(true);
    await supabase.from('chat_messages').insert({
      thread_id: activeThreadId,
      sender: 'pro',
      body: c.title,
      audio_url: c.audio_url,
      audio_seconds: c.audio_seconds,
      canned_voice_message_id: c.id,
    });
    await supabase.rpc('increment_canned_use', { msg_id: c.id }).then(() => undefined);
    setBusy(false);
  };

  const saveQuickVoice = async () => {
    if (!recorder.recording || !therapistId || !cannedTitle.trim()) return;
    setSavingCanned(true);
    const result = await recorder.finish();
    if (!result) {
      setSavingCanned(false);
      return;
    }
    const url = await uploadAudio(result.blob);
    if (url) {
      await supabase.from('canned_voice_messages').insert({
        therapist_id: therapistId,
        title: cannedTitle.trim(),
        audio_url: url,
        audio_seconds: result.seconds,
        category: 'general',
      });
      const { data } = await supabase
        .from('canned_voice_messages')
        .select('*')
        .eq('therapist_id', therapistId)
        .order('created_at', { ascending: false });
      setCanned((data ?? []) as CannedVoiceMessage[]);
    }
    setCannedTitle('');
    setSavingCanned(false);
  };

  const recordReplyVoice = async () => {
    if (!activeThreadId) return;
    if (!recorder.recording) {
      setRecordingFor('reply');
      await recorder.start();
      return;
    }
    setBusy(true);
    const result = await recorder.finish();
    if (result) {
      const url = await uploadAudio(result.blob);
      if (url) {
        await supabase.from('chat_messages').insert({
          thread_id: activeThreadId,
          sender: 'pro',
          body: 'Mensagem de voz',
          audio_url: url,
          audio_seconds: result.seconds,
        });
      }
    }
    setBusy(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-primary-600">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (therapists.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <PageHeader title="Painel do terapeuta" backTo={{ to: '/', label: 'Início' }} />
        <EmptyState
          icon={<Inbox className="h-6 w-6" />}
          title="Nenhum terapeuta cadastrado"
          description="O administrador precisa cadastrar terapeutas pelo painel de controle antes de usar este painel."
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <PageHeader
        title="Painel do terapeuta"
        subtitle="Conversas e mensagens de voz rápidas"
        backTo={{ to: '/', label: 'Início' }}
        actions={
          <select
            value={therapistId ?? ''}
            onChange={(e) => setTherapistId(e.target.value)}
            className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-400"
          >
            {therapists.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[320px_1fr] gap-6">
        {/* Coluna: mensagens rápidas + conversas */}
        <div className="flex flex-col gap-6">
          {/* Mensagens de voz rápidas */}
          <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-9 w-9 rounded-xl bg-accent-100 text-accent-700 flex items-center justify-center">
                <AudioLines className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-semibold text-neutral-900 text-sm">Respostas de voz rápidas</h2>
                <p className="text-xs text-neutral-500">Grave uma vez, envie com 1 clique.</p>
              </div>
            </div>

            {/* Nova gravação */}
            <div className="rounded-2xl border border-dashed border-neutral-200 p-4 mb-4">
              <input
                value={cannedTitle}
                onChange={(e) => setCannedTitle(e.target.value)}
                placeholder="Título da resposta (ex.: Quanto custa)"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
              />
              <div className="mt-3 flex items-center gap-2">
                {!recorder.recording ? (
                  <button
                    onClick={() => {
                      setRecordingFor('quick');
                      recorder.start();
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700 active:scale-95 transition"
                  >
                    <Mic className="h-3.5 w-3.5" /> Gravar voz
                  </button>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-error-600 animate-pulse-soft">
                      <span className="h-2 w-2 rounded-full bg-error-500" /> Gravando… {formatSeconds(recorder.seconds)}
                    </span>
                    <button
                      onClick={saveQuickVoice}
                      disabled={!cannedTitle.trim() || savingCanned}
                      className="inline-flex items-center gap-1.5 rounded-full bg-success-600 px-4 py-2 text-xs font-semibold text-white hover:bg-success-700 disabled:opacity-50 active:scale-95 transition"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Salvar
                    </button>
                    <button
                      onClick={recorder.cancel}
                      className="h-8 w-8 rounded-full bg-neutral-100 text-neutral-500 flex items-center justify-center hover:bg-neutral-200 transition"
                      aria-label="Cancelar gravação"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
              {recorder.error && <p className="mt-2 text-xs text-error-600">{recorder.error}</p>}
            </div>

            {/* Lista de respostas gravadas */}
            {canned.length === 0 ? (
              <p className="text-xs text-neutral-400">Nenhuma resposta de voz gravada ainda.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {canned.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 rounded-xl bg-neutral-50 border border-neutral-100 px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-800 truncate">{c.title}</p>
                      <p className="text-[10px] text-neutral-400">usada {c.use_count}x</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <VoicePreview url={c.audio_url} seconds={c.audio_seconds} />
                      {activeThreadId && (
                        <button
                          onClick={() => sendCanned(c)}
                          disabled={busy}
                          className="h-8 w-8 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 active:scale-90 disabled:opacity-50 transition"
                          aria-label={`Enviar ${c.title}`}
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Lista de conversas */}
          <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft p-5">
            <h2 className="font-semibold text-neutral-900 text-sm mb-3 flex items-center gap-2">
              <Inbox className="h-4 w-4 text-primary-600" /> Conversas
              <Badge tone="neutral">{threads.length}</Badge>
            </h2>
            {threads.length === 0 ? (
              <p className="text-xs text-neutral-400">Sem conversas ainda.</p>
            ) : (
              <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto">
                {threads.map((t) => {
                  const unread = t.status === 'open';
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveThreadId(t.id)}
                      className={`w-full text-left rounded-xl px-3.5 py-2.5 transition ${
                        activeThreadId === t.id
                          ? 'bg-primary-100 border border-primary-200'
                          : 'hover:bg-neutral-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-neutral-800 truncate">{t.anon_name}</p>
                        {unread && <span className="h-2 w-2 rounded-full bg-accent-500 shrink-0 animate-pulse-soft" />}
                      </div>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        {t.status === 'open' ? 'aguardando' : t.status === 'attending' ? 'em atendimento' : 'encerrada'}
                        {' · '}
                        {timeAgoBR(t.updated_at)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Coluna: conversa ativa */}
        <section className="rounded-3xl bg-white border border-neutral-100 shadow-soft flex flex-col min-h-[60vh]">
          {!activeThread ? (
            <EmptyState
              icon={<MessageSquare className="h-6 w-6" />}
              title="Nenhuma conversa selecionada"
              description="Escolha uma conversa à esquerda para responder com texto ou com uma mensagem de voz."
            />
          ) : (
            <>
              <header className="flex items-center justify-between gap-3 px-6 py-4 border-b border-neutral-100">
                <div>
                  <p className="font-semibold text-neutral-900">{activeThread.anon_name}</p>
                  <p className="text-xs text-neutral-400">
                    {activeThread.status === 'open' ? 'aguardando atendimento' : activeThread.status === 'attending' ? 'em atendimento' : 'encerrada'}
                  </p>
                </div>
                {activeThread.status === 'open' && (
                  <button
                    onClick={async () => {
                      await supabase.from('chat_threads').update({ status: 'attending' }).eq('id', activeThread.id);
                      setThreads((prev) =>
                        prev.map((t) => (t.id === activeThread.id ? { ...t, status: 'attending' } : t)),
                      );
                    }}
                    className="rounded-full bg-accent-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-accent-600 transition"
                  >
                    Assumir atendimento
                  </button>
                )}
              </header>

              <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3">
                {messages.map((m) => {
                  const mine = m.sender === 'pro';
                  const isVoice = m.canned_voice_message_id !== null;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                          mine ? 'bg-primary-600 text-white rounded-br-md' : 'bg-neutral-100 text-neutral-800 rounded-bl-md'
                        }`}
                      >
                        {m.body && <p className="text-sm leading-relaxed">{m.body}</p>}
                        {isVoice && m.audio_url && (
                          <div className="mt-1.5">
                            <VoicePreview url={m.audio_url} seconds={m.audio_seconds} />
                          </div>
                        )}
                        <p className={`mt-1 text-[10px] ${mine ? 'text-primary-200' : 'text-neutral-400'}`}>
                          {timeAgoBR(m.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {activeThread.status !== 'closed' && (
                <footer className="border-t border-neutral-100 px-6 py-4">
                  {recorder.recording && recordingFor === 'reply' ? (
                    <div className="flex items-center justify-between rounded-full bg-error-50 border border-error-500/30 px-5 py-2.5">
                      <span className="text-sm font-semibold text-error-700 inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-error-500 animate-pulse-soft" />
                        Gravando… {formatSeconds(recorder.seconds)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={recordReplyVoice}
                          disabled={busy}
                          className="rounded-full bg-success-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-success-700 disabled:opacity-50 transition"
                        >
                          Enviar voz
                        </button>
                        <button
                          onClick={recorder.cancel}
                          className="h-8 w-8 rounded-full bg-white text-neutral-500 flex items-center justify-center hover:bg-neutral-100 transition"
                          aria-label="Cancelar"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') sendText();
                        }}
                        placeholder="Responder por texto…"
                        className="flex-1 rounded-full border border-neutral-200 px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                      />
                      <button
                        onClick={recordReplyVoice}
                        className="h-11 w-11 rounded-full bg-neutral-100 text-neutral-600 flex items-center justify-center hover:bg-neutral-200 active:scale-90 transition"
                        aria-label="Gravar resposta de voz"
                      >
                        <Mic className="h-5 w-5" />
                      </button>
                      <button
                        onClick={sendText}
                        disabled={!draft.trim() || busy}
                        className="h-11 w-11 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 active:scale-90 disabled:opacity-40 transition"
                        aria-label="Enviar"
                      >
                        <Send className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                  {recorder.error && <p className="mt-2 text-xs text-error-600">{recorder.error}</p>}
                </footer>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
