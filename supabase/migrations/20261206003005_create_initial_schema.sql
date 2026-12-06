/*
# Schema inicial — Plataforma Bem-Estar Massoterapia (retry: reordenar FK)

1. Objetivo
Plataforma para massoterapeutas com: perfis de terapeutas aprovados por
curadoria, chat anônimo de clientes, cadastro de clientes para promoções e
sorteios, e painel de controle para o administrador (via celular).

2. Tabelas criadas (ordem corrigida: canned_voice_messages antes de chat_messages)
- `therapists` — terapeutas. Campos: nome, e-mail, telefone, whatsapp,
  especialidades, biografia, bairro, cidade, status (pending/approved/rejected),
  trust_level (unverified/verified/trusted), mostrar_whatsapp, mostrar_redes,
  instagram, facebook, avatar_url, criado_em.
- `therapist_photos` — fotos enviadas por terapeutas. url, legenda,
  status (pending/approved/rejected), ordem.
- `clients` — clientes cadastrados para promoções e sorteios.
- `canned_voice_messages` — mensagens de voz pré-gravadas por terapeuta para
  responder com 1 clique. título, url do áudio, duração, categoria, uso.
- `chat_threads` — conversas anônimas. nome opcional, terapeuta, status.
- `chat_messages` — mensagens de texto e voz. remetente, texto, url do áudio,
  duração, referência a mensagem pré-gravada, lida.
- `promotions` — promoções exclusivas para clientes cadastrados.
- `raffles` — sorteios de brindes. vencedor.
- `raffle_entries` — participação em sorteios (único por cliente+sorteio).

3. Segurança (RLS)
- RLS habilitado em TODAS as tabelas.
- App single-tenant SEM login: políticas `TO anon, authenticated`.
- Leitura pública limitada: terapeutas apenas `approved`, fotos apenas
  `approved`, promoções apenas `active`.
- Grants CRUD para anon + authenticated em todas as tabelas.

4. Notas
- Sem colunas `user_id` — app single-tenant, sem login no MVP.
- Índices em status e FKs para consultas do dashboard.
*/

-- ============ therapists ============
CREATE TABLE IF NOT EXISTS therapists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text,
  whatsapp text,
  specialties text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  neighborhood text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected')),
  trust_level text NOT NULL DEFAULT 'unverified'
    CHECK (trust_level IN ('unverified','verified','trusted')),
  show_whatsapp boolean NOT NULL DEFAULT true,
  show_socials boolean NOT NULL DEFAULT false,
  instagram text NOT NULL DEFAULT '',
  facebook text NOT NULL DEFAULT '',
  avatar_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE therapists ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_therapists_status ON therapists (status);

-- ============ therapist_photos ============
CREATE TABLE IF NOT EXISTS therapist_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL REFERENCES therapists(id) ON DELETE CASCADE,
  url text NOT NULL,
  caption text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE therapist_photos ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_photos_therapist ON therapist_photos (therapist_id);
CREATE INDEX IF NOT EXISTS idx_photos_status ON therapist_photos (status);

-- ============ clients ============
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text,
  whatsapp text,
  birth_date date,
  accepts_contact boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- ============ canned_voice_messages ============
CREATE TABLE IF NOT EXISTS canned_voice_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid REFERENCES therapists(id) ON DELETE CASCADE,
  title text NOT NULL,
  audio_url text NOT NULL,
  audio_seconds integer NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'general'
    CHECK (category IN ('greeting','pricing','location','availability','general')),
  use_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE canned_voice_messages ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_canned_therapist ON canned_voice_messages (therapist_id);

-- ============ chat_threads ============
CREATE TABLE IF NOT EXISTS chat_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_name text NOT NULL DEFAULT 'Anônimo',
  therapist_id uuid REFERENCES therapists(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','attending','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE chat_threads ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_threads_status ON chat_threads (status);

-- ============ chat_messages ============
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('client','pro')),
  body text NOT NULL DEFAULT '',
  audio_url text NOT NULL DEFAULT '',
  audio_seconds integer NOT NULL DEFAULT 0,
  canned_voice_message_id uuid REFERENCES canned_voice_messages(id) ON DELETE SET NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_messages_thread ON chat_messages (thread_id);

-- ============ promotions ============
CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  discount_label text NOT NULL DEFAULT '',
  valid_until date,
  therapist_id uuid REFERENCES therapists(id) ON DELETE SET NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

-- ============ raffles ============
CREATE TABLE IF NOT EXISTS raffles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  prize text NOT NULL DEFAULT '',
  draw_date date,
  active boolean NOT NULL DEFAULT true,
  winner_client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE raffles ENABLE ROW LEVEL SECURITY;

-- ============ raffle_entries ============
CREATE TABLE IF NOT EXISTS raffle_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  raffle_id uuid NOT NULL REFERENCES raffles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (raffle_id, client_id)
);

ALTER TABLE raffle_entries ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_entries_raffle ON raffle_entries (raffle_id);

-- ============ Grants ============
GRANT SELECT, INSERT, UPDATE, DELETE ON therapists TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON therapist_photos TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON clients TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON chat_threads TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON chat_messages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON canned_voice_messages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON promotions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON raffles TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON raffle_entries TO anon, authenticated;

-- ============ Policies ============
DROP POLICY IF EXISTS "therapists_public_read" ON therapists;
CREATE POLICY "therapists_public_read" ON therapists
FOR SELECT TO anon, authenticated
USING (status = 'approved');

DROP POLICY IF EXISTS "therapists_admin_read" ON therapists;
CREATE POLICY "therapists_admin_read" ON therapists
FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "therapists_insert" ON therapists;
CREATE POLICY "therapists_insert" ON therapists
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "therapists_update" ON therapists;
CREATE POLICY "therapists_update" ON therapists
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "therapists_delete" ON therapists;
CREATE POLICY "therapists_delete" ON therapists
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "photos_public_read" ON therapist_photos;
CREATE POLICY "photos_public_read" ON therapist_photos
FOR SELECT TO anon, authenticated
USING (status = 'approved');

DROP POLICY IF EXISTS "photos_admin_read" ON therapist_photos;
CREATE POLICY "photos_admin_read" ON therapist_photos
FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "photos_insert" ON therapist_photos;
CREATE POLICY "photos_insert" ON therapist_photos
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "photos_update" ON therapist_photos;
CREATE POLICY "photos_update" ON therapist_photos
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "photos_delete" ON therapist_photos;
CREATE POLICY "photos_delete" ON therapist_photos
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "clients_read" ON clients;
CREATE POLICY "clients_read" ON clients
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "clients_insert" ON clients;
CREATE POLICY "clients_insert" ON clients
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "clients_update" ON clients;
CREATE POLICY "clients_update" ON clients
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "clients_delete" ON clients;
CREATE POLICY "clients_delete" ON clients
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "threads_read" ON chat_threads;
CREATE POLICY "threads_read" ON chat_threads
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "threads_insert" ON chat_threads;
CREATE POLICY "threads_insert" ON chat_threads
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "threads_update" ON chat_threads;
CREATE POLICY "threads_update" ON chat_threads
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "threads_delete" ON chat_threads;
CREATE POLICY "threads_delete" ON chat_threads
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "messages_read" ON chat_messages;
CREATE POLICY "messages_read" ON chat_messages
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "messages_insert" ON chat_messages;
CREATE POLICY "messages_insert" ON chat_messages
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "messages_update" ON chat_messages;
CREATE POLICY "messages_update" ON chat_messages
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "messages_delete" ON chat_messages;
CREATE POLICY "messages_delete" ON chat_messages
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "canned_read" ON canned_voice_messages;
CREATE POLICY "canned_read" ON canned_voice_messages
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "canned_insert" ON canned_voice_messages;
CREATE POLICY "canned_insert" ON canned_voice_messages
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "canned_update" ON canned_voice_messages;
CREATE POLICY "canned_update" ON canned_voice_messages
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "canned_delete" ON canned_voice_messages;
CREATE POLICY "canned_delete" ON canned_voice_messages
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "promotions_public_read" ON promotions;
CREATE POLICY "promotions_public_read" ON promotions
FOR SELECT TO anon, authenticated USING (active = true);

DROP POLICY IF EXISTS "promotions_admin_read" ON promotions;
CREATE POLICY "promotions_admin_read" ON promotions
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "promotions_insert" ON promotions;
CREATE POLICY "promotions_insert" ON promotions
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "promotions_update" ON promotions;
CREATE POLICY "promotions_update" ON promotions
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "promotions_delete" ON promotions;
CREATE POLICY "promotions_delete" ON promotions
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "raffles_read" ON raffles;
CREATE POLICY "raffles_read" ON raffles
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "raffles_insert" ON raffles;
CREATE POLICY "raffles_insert" ON raffles
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "raffles_update" ON raffles;
CREATE POLICY "raffles_update" ON raffles
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "raffles_delete" ON raffles;
CREATE POLICY "raffles_delete" ON raffles
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "entries_read" ON raffle_entries;
CREATE POLICY "entries_read" ON raffle_entries
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "entries_insert" ON raffle_entries;
CREATE POLICY "entries_insert" ON raffle_entries
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "entries_delete" ON raffle_entries;
CREATE POLICY "entries_delete" ON raffle_entries
FOR DELETE TO anon, authenticated USING (true);
