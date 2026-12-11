# AF-01 — Design system e shell de navegação

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 00.

## Objetivo e implementação
Construa shell responsivo de estúdio: sidebar recolhível, barra de ferramentas, viewport central, inspector à direita e timeline opcional; rotas lazy para Dashboard, Avatares, Creator, Rig Lab, Hand Lab, Face Lab, Pose Lab, Motion Studio, Scenes, Recordings, Settings e Diagnostics. Implemente tokens SCSS para tipografia, superfícies, elevação, estados, contraste, espaçamento e temas claro/escuro; tema escuro inicial, acentos azuis, ícones PrimeIcons sem emojis. Transloco PT-BR e EN, padrão PT-BR. Componentes acessíveis, atalhos documentados, foco, mensagens de erro, empty/loading states e layout adaptado a 1024x768 e 1920x1080. Rotas ainda não implementadas devem mostrar estado explicitamente indisponível, sem botões enganosos. Evite dependências pesadas sem justificativa.

## Critérios de aceite
Navegação e mudança de idioma/tema funcionam; não há overflow horizontal nas resoluções de referência; testes de teclado e contraste; nenhuma métrica simulada exibida como real.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-01.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-01-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
