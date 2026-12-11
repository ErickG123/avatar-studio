# AF-07 — Rosto procedural e expressões faciais

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 05, 06.

## Objetivo e implementação
Refine anatomia estilizada da face com olhos separados, íris/pupila, pálpebras superiores/inferiores, sobrancelhas, nariz, lábios e mandíbula. Crie morph targets com topologia consistente ou controles geométricos equivalentes para blinkLeft/right, smile, frown, surprised, browUp, browDown, jawOpen, mouthPucker e visemas aa/ih/ou/ee/oh. Implemente lookAt limitado, fechamento real de olhos sem sumir a malha, sorriso que não deforma armadura; defina composição de expressões com clamp e prioridade. Se materiais ou morphs não forem exportáveis, use representação compatível ou declare limitações. Inclua painel com sliders, presets e pose neutra; preserve identidade do mascote.

## Critérios de aceite
Piscadas independentes, movimentos de olhar, sorriso, abertura de boca e visemas verificáveis; nenhuma expressão desloca a cabeça ou causa NaN; testes de pesos e composição; evidência de capturas de tela.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-07.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-07-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
