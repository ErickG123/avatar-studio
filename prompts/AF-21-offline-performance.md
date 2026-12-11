# AF-21 — Offline, otimização e diagnóstico

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 02, 15, 20.

## Objetivo e implementação
Audite carregamento local, CSP, privacidade, bundles lazy, workers, caches e uso de memória. Se PWA for adotada, cache versionado de assets e modelos apenas após provisionamento, UI de progresso, quota e atualização segura; não prometa offline antes do cache. Disponibilize perfis CPU/qualidade com DPR, frequência de inferência, resolução, sombras e partículas adaptáveis. Benchmark em máquina identificada com 1 mão/2 mãos/face/full; medir p50/p95, dropped frames, render FPS e crescimento de heap/recursos após start/stop. Objetivos iniciais de referência: render 30 FPS e tracking de mãos 15 FPS em hardware de teste, sem garantia universal; registrar resultados reais, regressões e limitações. Logs estruturados locais com níveis, rotação e export redigido sem imagens, áudio ou landmarks sensíveis por padrão.

## Critérios de aceite
Funciona com rede bloqueada após assets prontos; nenhuma requisição externa inesperada; 20 ciclos de start/stop analisados; benchmarks reproduzíveis; resultados reais distinguem metas de medições.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-21.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-21-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
