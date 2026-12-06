# Project memory

## Product intent & audience

- Plataforma (vite-react) de conexão entre clientes e terapeutas de massagem/relaxamento, em português.
- Três público-alvos distintos:
  - **Admin (dono do projeto, usa celular):** painel de curadoria — aprovação de terapeutas e fotos, CRUD completo de terapeutas, gerência de clientes, promoções e sorteios.
  - **Clientes:** catálogo público de terapeutas aprovados, busca, páginas de perfil, cadastro para promoções/sorteios e chat anônimo.
  - **Terapeutas:** painel para assumir/responder conversas, incluindo mensagens de voz rápidas pré-gravadas.
- O **chat é o diferencial do produto**, mas ficou explicitamente em segundo plano: prioridade é o CRUD totalmente funcional. A base do chat já existe (funil de perguntas rápidas, anônimo, sem login) pronta para plugar IA depois.
- Modelo de confiança: terapeutas só aparecem publicamente após aprovação do admin; fotos também passam por curadoria, exceto de terapeutas com selo "Perfil de confiança" (libera fotos sem curadoria).
- Sorteios: clientes cadastrados entram automaticamente na disputa; admin sorteia com um clique.

## Brand personality & voice

- Tom acolhedor, próximo e em PT-BR; comunicação orientada a "você" e benefícios prontos para uso (ex.: "o próximo passo natural é…").

## Visual design & UX direction

- App dividido em áreas por papel: painel admin (abas: resumo, terapeutas, fotos, clientes, promoções/sorteios), site público e painel do terapeuta.
- Padrões de UI já estabelecidos: listas de cards com ações por item (aprovar/rejeitar/editar/excluir), formulário modal/rota para CRUD de terapeutas (nome, contato, especialidades, bio, localização, foto, nível de confiança), contagem-resumo no topo do dashboard, badges para pendências (aprovações, fotos para curadoria).
- Botões de ação otimizados para toque/celular (admin opera pelo celular).
- Em perfis públicos, botão de WhatsApp e redes sociais aparecem condicionalmente conforme configuração do terapeuta.
- Tech: JSX + Tailwind, Lucide React para ícones, alias `@/` para `src/` (ver `.bolt/prompt`).

## Decisions, constraints & rationale

- Ordem de construção: CRUD completo primeiro, chat/IA depois (decisão explícita do usuário).
- Chat anônimo sem login, com funil de perguntas rápidas ("Quanto custa?", "Onde fica?", "Horários") respondidas com um toque — arquitetura pensada para receber IA automaticamente no futuro.
- Mensagens de voz do terapeuta: gravadas previamente pelo painel (usa microfone do dispositivo) e enviadas com um clique durante o chat, como mensagens rápidas.
- Curadoria centralizada no admin como mecanismo de qualidade; exceção via selo de confiança.
- Stack enxuta: sem pacotes extras de UI/ícones além de lucide-react, salvo necessidade real.

## Open questions & assumptions

- Dados aparentemente locais/mock — persistência real (backend/DB) ainda indefinida.
- IA do chat: quando e como será implementada (próximo passo natural sugerido).
- Notificações para terapeutas (novas conversas) não abordadas.
- Regras de promoções/sorteios (prazo, entrega do prêmio) ainda por definir.