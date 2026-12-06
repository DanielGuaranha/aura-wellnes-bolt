/*
# Função increment_canned_use + bucket de áudio

1. Objetivo
- Função RPC `increment_canned_use(msg_id uuid)` que soma 1 ao contador de uso
  de uma mensagem de voz pré-gravada (usada pelo painel do terapeuta ao enviar
  uma resposta rápida).
- Bucket `voice-messages` no Storage para as gravações de voz (público para
  leitura, escrita via anon key pelo painel).

2. Mudanças
- Nova função PL/pgSQL `increment_canned_use` (SECURITY DEFINER não é
  necessário — usa UPDATE comum, mas RLS já permite update anon nesta tabela).
- Bucket público `voice-messages` criado se não existir, com policies de
  leitura pública e escrita para anon/authenticated.

3. Segurança
- EXECUTE concedido a anon + authenticated (a função só incrementa um contador,
  operação inofensiva e já coberta pelo UPDATE policy da tabela).
- Storage: leitura pública para reproduzir os áudios no chat; upload permitido
  para anon/authenticated (app single-tenant sem login).

4. Notas
- Reexecução segura: DROP FUNCTION IF EXISTS antes de criar.
*/

CREATE OR REPLACE FUNCTION increment_canned_use(msg_id uuid)
RETURNS void
LANGUAGE sql
AS $$
  UPDATE canned_voice_messages
  SET use_count = use_count + 1
  WHERE id = msg_id;
$$;

GRANT EXECUTE ON FUNCTION increment_canned_use(uuid) TO anon, authenticated;

-- Bucket de storage para as gravações de voz
INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-messages', 'voice-messages', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "voice_public_read" ON storage.objects;
CREATE POLICY "voice_public_read" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id = 'voice-messages');

DROP POLICY IF EXISTS "voice_insert" ON storage.objects;
CREATE POLICY "voice_insert" ON storage.objects
FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'voice-messages');

DROP POLICY IF EXISTS "voice_delete" ON storage.objects;
CREATE POLICY "voice_delete" ON storage.objects
FOR DELETE TO anon, authenticated
USING (bucket_id = 'voice-messages');
