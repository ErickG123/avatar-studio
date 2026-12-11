# AF-00 — Fundação e governança SDD

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** Nenhum.

## Objetivo e implementação
Inicialize o repositório avatarforge-studio com Angular CLI 22, standalone, strict, SCSS, roteamento e zoneless. Valide Node/npm/Angular oficialmente compatíveis e fixe versões resolvidas no lockfile. Use npm ci, ESLint, Prettier, Husky, commitlint, Vitest e Playwright; não introduza zone.js, backend, Python ou Rust nesta fase. Configure GitHub Actions para lint, typecheck, testes, build e artefatos; release por Conventional Commits com tags vX.Y.Z, somente após gates e aprovação de publicação. Configure .agents/rules, skills, workflows, AGENTS.md, README, docs/specifications, docs/architecture, docs/adr, docs/reports e docs/audits. Crie ADRs para procedural-first, web-first, offline após provisionamento, rastreamento privado e formatos de avatar. Separe engines de features, sem dependência Angular nos algoritmos puros. Defina scripts npm previsíveis e verifique build com base-href de subdiretório para GitHub Pages.

## Critérios de aceite
Projeto instala a partir de checkout limpo; lint, typecheck, testes e build passam; CI não publica em PR; estrutura e regras verificadas automaticamente; nenhum segredo ou dependência de serviços pagos.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-00.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-00-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
