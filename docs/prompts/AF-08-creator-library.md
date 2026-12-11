# AF-08 — Avatar Creator e biblioteca local

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 05, 06, 07.

## Objetivo e implementação
Crie editor paramétrico com presets de mascote e humano estilizado, controles limitados de altura, proporções, rosto, cabelo, olhos, tons de pele, armadura, materiais e acessórios opcionais. Modele AvatarRecipe versionado, seed, schema e migrações; a receita serializa parâmetros e não objetos Three.js. Implemente undo/redo transacional, reset, duplicação, thumbnails, busca, filtros, paginação, import/export JSON e persistência IndexedDB (idb). Use debounce para mudanças caras e preview incremental; evite reconstruir rig ao alterar cor. Valide limites e tamanho de importação; confirm dialog ao excluir; erros de quota tratados. Mantenha referência corporativa privada e não inclua em distribuição sem autorização.

## Critérios de aceite
Receita gera avatar determinístico; CRUD persiste após reload; undo/redo e export/import round trip; filtros e paginação funcionam; não há vazamento de recursos ao editar continuamente.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-08.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-08-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
