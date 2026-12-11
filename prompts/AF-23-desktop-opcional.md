# AF-23 — Expansão opcional desktop Tauri

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 22.

## Objetivo e implementação
Antes de portar, faça spike de compatibilidade WebView2 com getUserMedia, WASM, WebGL, workers e MediaRecorder, com Windows 11 como alvo inicial. Se aprovado, adicione Tauri 2 e Rust modular somente para arquivos, configuração, distribuição e integrações nativas justificadas. Não reimplemente o motor Three.js em Rust. Avalie persistência SQLite via migrations se houver benefício; mantenha contratos de storage intercambiáveis e migração explícita de IndexedDB. Configure permissões/capabilities mínimas, CSP, IPC validado, diálogos nativos e instalação. Sem localhost server desnecessário. Se webcam não funcionar no WebView, documente bloqueio e mantenha versão web funcional; não force workaround inseguro.

## Critérios de aceite
Build desktop e teste em máquina Windows real ou estado bloqueado honesto; paridade de geração/hand tracking e exportação; nenhuma permissão ampla sem justificativa.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-23.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-23-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
