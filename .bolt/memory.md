# Project memory

## Product intent & audience

- Plataforma (vite-react) de conexão entre clientes e terapeutas de massagem/relaxamento, em português.
- Três públicos-alvos:
  - **Admin (dono do projeto, usa celular):** painel de curadoria — aprovação de terapeutas e fotos, CRUD completo de terapeutas, gerência de clientes, promoções e rifas/sorteios.
  - **Clientes:** catálogo público de terapeutas aprovados, busca, páginas de perfil, participação em rifas/sorteios e chat anônimo.
  - **Terapeutas:** painel para assumir/responder conversas, incluindo mensagens de voz rápidas pré-gravadas.
- O **chat é o diferencial do produto**, mas em segundo plano: prioridade é o CRUD totalmente funcional. Base do chat existe (funil de perguntas rápidas, anônimo, sem login), pronta para plugar IA depois.
- Modelo de confiança: terapeutas só aparecem publicamente após aprovação do admin; fotos passam por curadoria, exceto de terapeutas com selo "Perfil de confiança".
- Sistema de rifas implementado: rifa diária de massa de 1h por R$ 10/número, mínimo de 20 números vendados para o sorteio valer; rifas personalizadas e sorteios grátis "Todos entram".

## Brand personality & voice

- Tom acolhedor, próximo e em PT-BR; comunicação orientada a "você" e benefícios prontos para uso (ex.: "o próximo passo natural é…").

## Visual design & UX direction

- App dividido em áreas por papel: painel admin (abas: resumo, terapeutas, fotos, clientes, promoções/sorteios), site público e painel do terapeuta.
- Padrões de UI estabelecidos: listas de cards com ações por item (aprovar/rejeitar/editar/excluir/vender número/sortear), formulários modal/rota para CRUD, contagens-resumo no topo do dashboard, badges para pendências.
- Rifa: barra de progresso de números vendados até o mínimo ("Faltam X números para liberar o sorteio"), botão de sortear desabilitado até a meta, balão de comemoração do vencedor; rifa diária destacada no topo com botão de criação que vira "Rifa de hoje já criada".
- Botões otimizados para toque/celular (admin opera pelo celular).
- Perfis públicos: WhatsApp e redes sociais condicionais à configuração do terapeuta.
- Página de cadastro pública mostra rifas ativas com preço do número ("R$ 10 / número"); entrada automática apenas em sorteios gratuitos.
- Tech: JSX + Tailwind, Lucide React para ícones, alias `@/` para `src/` (ver `.bolt/prompt`).

## Decisions, constraints & rationale

- Ordem de construção: CRUD completo primeiro, chat/IA depois (decisão explícita do usuário).
- Chat anônimo sem login, com funil de perguntas rápidas ("Quanto custa?", "Onde fica?", "Horários") — arquitetura pronta para IA no futuro.
- Mensagens de voz do terapeuta: gravadas previamente no painel e enviadas com um clique durante o chat.
- Curadoria centralizada no admin como mecanismo de qualidade; exceção via selo de confiança.
- Rifas: uma rifa diária por dia (massagem de 1h, R$ 10/número, mínimo 20 números); números atribuídos automaticamente em sequência, sem repetir na mesma rifa; venda registrada manualmente pelo admin (busca cliente por nome, escolhe quantidade, total em reais exibido na hora) — pagamento combinado por fora (ex.: Pix); sorteio liberado só após atingir o mínimo; sorteios grátis cadastram todos os clientes automaticamente.
- Stack enxuta: sem pacotes extras de UI/ícones além de lucide-react, salvo necessidade real.

## Open questions & assumptions

- Persistência: dados aparentemente locais/mock; backend/DB real ainda indefinido.
- Cobrança online (ex.: Stripe) para venda de números — sugerida como próximo passo, ainda manual/Pix.
- IA do chat: quando e como será implementada.
- Notificações para terapeutas (novas conversas) não abordadas.
- Regras de premiação das rifas (prazo, entrega do prêmio) ainda por definir.