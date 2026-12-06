/*
# Rifas com números vendados (promoção diária de R$ 10)

1. Objetivo
Transformar sorteios genéricos em rifas: cada rifa tem preço por número,
mínimo de números vendados para o sorteio acontecer, e números atribuídos a
clientes. A promoção diária é uma rifa de R$ 10 por número para ganhar uma
massagem de 1h, com pelo menos 20 números vendados.

2. Tabelas modificadas
- `raffles` — novas colunas:
  - `kind` ('auto' | 'ticketed'): 'auto' = todos os clientes cadastrados
    entram automaticamente (rifa gratuita); 'ticketed' = números vendados.
  - `ticket_price_cents` (integer, default 0): preço de cada número em centavos.
  - `min_tickets` (integer, default 0): mínimo de números vendados para sortear.
- `raffle_entries` — nova coluna:
  - `ticket_number` (integer, nullable): número da rifa vendido ao cliente.
    Único por rifa (não pode repetir número na mesma rifa).

3. Segurança
- Nenhuma mudança de RLS: as policies existentes de anon/authenticated
  continuam valendo. GRANTs já cobrem as novas colunas (grant de tabela).

4. Notas
- Migração idempotente: colunas adicionadas via DO block com verificação.
- Rifas 'auto' continuam com o comportamento antigo (entrada automática).
- Em rifas 'ticketed', o vencedor é sorteado entre os números vendados.
*/

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'raffles' AND column_name = 'kind'
  ) THEN
    ALTER TABLE raffles
      ADD COLUMN kind text NOT NULL DEFAULT 'auto'
        CHECK (kind IN ('auto','ticketed')),
      ADD COLUMN ticket_price_cents integer NOT NULL DEFAULT 0,
      ADD COLUMN min_tickets integer NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'raffle_entries' AND column_name = 'ticket_number'
  ) THEN
    ALTER TABLE raffle_entries ADD COLUMN ticket_number integer;
  END IF;
END $$;

-- Número único por rifa (apenas quando preenchido)
DROP INDEX IF EXISTS idx_entries_ticket_number;
CREATE UNIQUE INDEX IF NOT EXISTS idx_entries_ticket_unique
  ON raffle_entries (raffle_id, ticket_number)
  WHERE ticket_number IS NOT NULL;
