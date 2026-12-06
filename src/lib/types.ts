export type TherapistStatus = 'pending' | 'approved' | 'rejected';
export type TrustLevel = 'unverified' | 'verified' | 'trusted';
export type ThreadStatus = 'open' | 'attending' | 'closed';
export type ChatSender = 'client' | 'pro';
export type CannedCategory =
  | 'greeting'
  | 'pricing'
  | 'location'
  | 'availability'
  | 'general';

export interface Therapist {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  specialties: string;
  bio: string;
  neighborhood: string;
  city: string;
  status: TherapistStatus;
  trust_level: TrustLevel;
  show_whatsapp: boolean;
  show_socials: boolean;
  instagram: string;
  facebook: string;
  avatar_url: string;
  created_at: string;
}

export interface TherapistPhoto {
  id: string;
  therapist_id: string;
  url: string;
  caption: string;
  status: 'pending' | 'approved' | 'rejected';
  sort_order: number;
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  birth_date: string | null;
  accepts_contact: boolean;
  created_at: string;
}

export interface ChatThread {
  id: string;
  anon_name: string;
  therapist_id: string | null;
  status: ThreadStatus;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  sender: ChatSender;
  body: string;
  audio_url: string;
  audio_seconds: number;
  canned_voice_message_id: string | null;
  read_at: string | null;
  created_at: string;
}

export interface CannedVoiceMessage {
  id: string;
  therapist_id: string | null;
  title: string;
  audio_url: string;
  audio_seconds: number;
  category: CannedCategory;
  use_count: number;
  created_at: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  discount_label: string;
  valid_until: string | null;
  therapist_id: string | null;
  active: boolean;
  created_at: string;
}

export interface Raffle {
  id: string;
  title: string;
  prize: string;
  draw_date: string | null;
  active: boolean;
  winner_client_id: string | null;
  kind: 'auto' | 'ticketed';
  ticket_price_cents: number;
  min_tickets: number;
  created_at: string;
}

export interface RaffleEntry {
  id: string;
  raffle_id: string;
  client_id: string;
  ticket_number: number | null;
  created_at: string;
}

export const DAILY_RAFFLE = {
  title: 'Rifa do dia — Massagem 1h',
  prize: 'Massagem relaxante de 1 hora',
  ticketPriceCents: 1000,
  minTickets: 20,
};

export const TRUST_LABELS: Record<TrustLevel, { label: string; hint: string }> = {
  unverified: {
    label: 'Aguardando curadoria',
    hint: 'Fotos só aparecem após aprovação manual',
  },
  verified: {
    label: 'Verificado',
    hint: 'Perfil revisado pela administração',
  },
  trusted: {
    label: 'Perfil de confiança',
    hint: 'Pode enviar fotos sem curadoria prévia',
  },
};

export const CANNED_CATEGORY_LABELS: Record<CannedCategory, string> = {
  greeting: 'Saudação',
  pricing: 'Quanto custa',
  location: 'Onde fica',
  availability: 'Horários',
  general: 'Geral',
};
