/*
# Login do admin: escritas exigem sessão autenticada

1. Objetivo
O painel de administração (CRUD de terapeutas, fotos, promoções, rifas e
clientes) agora exige login. O site público e o chat anônimo continuam
funcionando sem login.

2. Mudanças de segurança (RLS)
- Escritas (INSERT/UPDATE/DELETE) em `therapists`, `therapist_photos`,
  `promotions`, `raffles` passam a ser permitidas SOMENTE para
  `authenticated` (dono logado).
- `clients`: INSERT continua público (auto-cadastro no site), mas
  SELECT/UPDATE/DELETE só para `authenticated` (lista no painel).
- `raffle_entries`: SELECT e INSERT continuam públicos (contagem de
  participantes na página pública e entrada automática em sorteios grátis);
  DELETE só para `authenticated`.
- Leituras públicas existentes permanecem: terapeutas aprovados, fotos
  aprovadas, promoções ativas, rifas ativas.
- Chat (`chat_threads`, `chat_messages`, `canned_voice_messages`) permanece
  público — é anônimo por design, sem login para clientes e terapeutas.

3. Notas
- Policies recriadas com DROP IF EXISTS + CREATE (idempotente).
- Nenhuma coluna ou tabela é alterada — só policies.
*/

-- ============ therapists: escritas só autenticadas ============
DROP POLICY IF EXISTS "therapists_insert" ON therapists;
CREATE POLICY "therapists_insert" ON therapists
FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "therapists_update" ON therapists;
CREATE POLICY "therapists_update" ON therapists
FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "therapists_delete" ON therapists;
CREATE POLICY "therapists_delete" ON therapists
FOR DELETE TO authenticated USING (true);

-- ============ therapist_photos: escritas só autenticadas ============
DROP POLICY IF EXISTS "photos_insert" ON therapist_photos;
CREATE POLICY "photos_insert" ON therapist_photos
FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "photos_update" ON therapist_photos;
CREATE POLICY "photos_update" ON therapist_photos
FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "photos_delete" ON therapist_photos;
CREATE POLICY "photos_delete" ON therapist_photos
FOR DELETE TO authenticated USING (true);

-- ============ promotions: escritas só autenticadas ============
DROP POLICY IF EXISTS "promotions_insert" ON promotions;
CREATE POLICY "promotions_insert" ON promotions
FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "promotions_update" ON promotions;
CREATE POLICY "promotions_update" ON promotions
FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "promotions_delete" ON promotions;
CREATE POLICY "promotions_delete" ON promotions
FOR DELETE TO authenticated USING (true);

-- ============ raffles: escritas só autenticadas ============
DROP POLICY IF EXISTS "raffles_insert" ON raffles;
CREATE POLICY "raffles_insert" ON raffles
FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "raffles_update" ON raffles;
CREATE POLICY "raffles_update" ON raffles
FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "raffles_delete" ON raffles;
CREATE POLICY "raffles_delete" ON raffles
FOR DELETE TO authenticated USING (true);

-- ============ clients: leitura/edição só autenticadas; cadastro público ============
DROP POLICY IF EXISTS "clients_read" ON clients;
CREATE POLICY "clients_read" ON clients
FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "clients_update" ON clients;
CREATE POLICY "clients_update" ON clients
FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "clients_delete" ON clients;
CREATE POLICY "clients_delete" ON clients
FOR DELETE TO authenticated USING (true);

-- clients_insert permanece público (já existe policy TO anon, authenticated)

-- ============ raffle_entries: delete só autenticado ============
DROP POLICY IF EXISTS "entries_delete" ON raffle_entries;
CREATE POLICY "entries_delete" ON raffle_entries
FOR DELETE TO authenticated USING (true);

-- ============ Grants: ajustar escritas que agora são só authenticated ============
REVOKE INSERT, UPDATE, DELETE ON therapists FROM anon;
REVOKE INSERT, UPDATE, DELETE ON therapist_photos FROM anon;
REVOKE INSERT, UPDATE, DELETE ON promotions FROM anon;
REVOKE INSERT, UPDATE, DELETE ON raffles FROM anon;
REVOKE UPDATE, DELETE ON clients FROM anon;
REVOKE DELETE ON raffle_entries FROM anon;
