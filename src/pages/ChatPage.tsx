import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { ChatMessage, ChatThread, Therapist } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { Spinner } from '@/components/ui';
import { timeAgoBR, formatSeconds } from '@/lib/format';
import { useAudioPlayer } from '@/lib/useAudioPlayer';
import { Mic, Play, Pause, ShieldCheck, Lock, Send, Sparkles, ChevronRight } from 'lucide-react';

// Funil de pré-atendimento: perguntas frequentes que o cliente pode tocar
// para responder rapidamente. É a base para a futura IA.
const FUNNEL_STEPS = [
  { label: 'Quanto custa a massagem?', reply: 'Olá! Gostaria de saber os valores das massagens.' },
  { label: 'Onde você atende?', reply: 'Oi! Onde fica o seu espaço de atendimento?' },
  { label: 'Quais horários têm livre?', reply: 'Olá! Quais horários você tem disponíveis esta semana?' },
  { label: 'Quais técnicas você faz?', reply: 'Oi! Quais tipos de massagem você atende?' },
  { label: 'Quero agendar um horário', reply: 'Olá! Gostaria de agendar um horário.' },
];

const ANON_ID_KEY = 'equilibrio_anon_thread';

function VoiceBubble({ url, seconds, mine }: { url: string; seconds: number; mine: boolean }) {
  const { playing, progress, toggle } = useAudioPlayer(url);
  return (
    <button
      onClick={toggle}
      className={`inline-flex items-center gap-2.5 rounded-full pl-2 pr-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
        mine ? 'bg-white/20 hover:bg-white/30' : 'bg-primary-100 hover:bg-primary-200 text-primary-800'
      }`}
    >
      <span className={`h-8 w-8 rounded-full flex items-center justify-center ${mine ? 'bg-white/25' : 'bg-white'}`}>
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </span>
      <span className="flex items-end gap-[2px] h-4" aria-hidden>
        {Array.from({ length: 16 }).map((_, i) => {
          const base = [8, 14, 10, 16, 7, 12, 15, 9, 13, 6, 11, 16, 8, 14, 10, 7][i];
          return (
            <span
              key={i}
              className={`w-[2px] rounded-full ${mine ? 'bg-white/70' : 'bg-primary-400'}`}
              style={{
                height: (progress > i / 16 || !playing ? base : 3) + 'px',
                transition: 'height .2s',
              }}
            />
          );
        })}
      </span>
      <span className="tabular-nums">{formatSeconds(seconds)}</span>
    </button>
  );
}

export function ChatPage() {
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [therapistName, setTherapistName] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const threadIdRef = useRef<string | null>(null);

  const ensureThread = async (): Promise<ChatThread> => {
    const savedId = localStorage.getItem(ANON_ID_KEY);
    if (savedId) {
      const { data } = await supabase
        .from('chat_threads')
        .select('*')
        .eq('id', savedId)
        .maybeSingle();
      if (data) return data as ChatThread;
    }
    const { data, error } = await supabase
      .from('chat_threads')
      .insert({ anon_name: 'Anônimo', status: 'open' })
      .select()
      .single();
    if (error) throw new Error('Não foi possível abrir o chat.');
    localStorage.setItem(ANON_ID_KEY, (data as ChatThread).id);
    return data as ChatThread;
  };

  useEffect(() => {
    document.title = 'Chat anônimo — Equilíbrio';
    (async () => {
      try {
        const th = await ensureThread();
        threadIdRef.current = th.id;
        setThread(th);
        const [msgRes, thRes] = await Promise.all([
          supabase
            .from('chat_messages')
            .select('*')
            .eq('thread_id', th.id)
            .order('created_at', { ascending: true }),
          th.therapist_id
            ? supabase.from('therapists').select('name').eq('id', th.therapist_id).maybeSingle()
            : Promise.resolve({ data: null }),
        ]);
        if (msgRes.data) setMessages(msgRes.data as ChatMessage[]);
        const t = thRes.data as { name: string } | null;
        setTherapistName(t?.name ?? null);
      } catch {
        // thread criada com erro — deixa tela de erro amigável
      }
      setLoading(false);
    })();
  }, []);

  // Atualização em tempo real das mensagens
  useEffect(() => {
    if (!thread) return;
    const channel = supabase
      .channel(`chat-${thread.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `thread_id=eq.${thread.id}` },
        (payload) => {
          const row = payload.new as ChatMessage;
          setMessages((prev) => (prev.some((m) => m.id === row.id) ? prev : [...prev, row]));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [thread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const send = async (body: string) => {
    if (!thread || !body.trim() || sending) return;
    setSending(true);
    setDraft('');
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({ thread_id: thread.id, sender: 'client', body: body.trim() })
      .select()
      .single();
    setSending(false);
    if (!error && data) {
      const row = data as ChatMessage;
      setMessages((prev) => (prev.some((m) => m.id === row.id) ? prev : [...prev, row]));
      supabase
        .from('chat_threads')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', thread.id)
        .then(() => undefined);
    }
  };

  const openFunnel = FUNNEL_STEPS.filter(
    (s) => !messages.some((m) => m.sender === 'client' && m.body === s.reply),
  );

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      <PageHeader
        title={thread ? (thread.status === 'closed' ? 'Conversa encerrada' : 'Chat anônimo') : 'Chat'}
        subtitle={therapistName ? `Atendimento · ${therapistName}` : 'Atendimento confidencial'}
        backTo={{ to: '/', label: 'Início' }}
        actions={
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
            <Lock className="h-3.5 w-3.5" /> Sem cadastro
          </span>
        }
      />

      <div className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-primary-600">
            <Spinner className="h-8 w-8" />
          </div>
        ) : !thread ? (
          <p className="text-center text-neutral-500 py-24">
            Não foi possível abrir o chat agora. Recarregue a página em alguns instantes.
          </p>
        ) : (
          <>
            {/* Selo de privacidade */}
            <div className="rounded-2xl bg-primary-100 border border-primary-200 px-4 py-3 text-xs text-primary-900 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0" />
              <p className="leading-relaxed">
                Você está falando de forma <strong>anônima</strong>. Nenhum nome, telefone ou e-mail
                é pedido aqui. Perguntas frequentes podem ser respondidas com um toque.
              </p>
            </div>

            {/* Mensagens */}
            <div className="flex-1 flex flex-col gap-3 min-h-[40vh]">
              {messages.length === 0 && (
                <div className="rounded-2xl bg-white border border-neutral-100 p-6 text-center animate-fade-up">
                  <Sparkles className="h-8 w-8 text-accent-500 mx-auto" />
                  <p className="mt-3 font-semibold text-neutral-800">Bem-vindo(a)!</p>
                  <p className="text-sm text-neutral-500 mt-1">
                    Toque em uma pergunta abaixo para começar em segundos — ou escreva do seu jeito.
                  </p>
                </div>
              )}
              {messages.map((m) => {
                const mine = m.sender === 'client';
                const isVoice = m.canned_voice_message_id !== null;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-soft ${
                        mine
                          ? 'bg-primary-600 text-white rounded-br-md'
                          : 'bg-white border border-neutral-100 text-neutral-800 rounded-bl-md'
                      }`}
                    >
                      {m.body && <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.body}</p>}
                      {isVoice && m.canned_voice_message_id !== null && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <Mic className={`h-3.5 w-3.5 ${mine ? 'text-primary-200' : 'text-primary-500'}`} />
                          {m.audio_url ? (
                            <VoiceBubble url={m.audio_url} seconds={m.audio_seconds} mine={mine} />
                          ) : (
                            <span className="text-xs font-medium opacity-80">
                              Mensagem de voz · {formatSeconds(m.audio_seconds)}
                            </span>
                          )}
                        </div>
                      )}
                      <p className={`mt-1 text-[10px] ${mine ? 'text-primary-200' : 'text-neutral-400'}`}>
                        {timeAgoBR(m.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Funil de respostas rápidas */}
            {thread.status !== 'closed' && openFunnel.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  Responda com um toque
                </p>
                <div className="flex flex-wrap gap-2">
                  {openFunnel.slice(0, 3).map((s) => (
                    <button
                      key={s.label}
                      onClick={() => send(s.reply)}
                      disabled={sending}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-primary-200 px-4 py-2 text-sm font-medium text-primary-800 hover:bg-primary-50 hover:border-primary-300 active:scale-95 disabled:opacity-50 transition shadow-soft"
                    >
                      {s.label} <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Entrada de mensagem */}
            {thread.status !== 'closed' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(draft);
                }}
                className="sticky bottom-4 flex items-center gap-2 rounded-full bg-white border border-neutral-200 shadow-lift pl-5 pr-2 py-2"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Escreva sua mensagem…"
                  className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-neutral-400"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="h-10 w-10 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 active:scale-90 disabled:opacity-40 transition"
                  aria-label="Enviar mensagem"
                >
                  {sending ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
