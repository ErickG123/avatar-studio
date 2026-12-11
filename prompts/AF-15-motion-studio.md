# AF-15 — Orquestração de captura e estúdio integrado

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 12, 13, 14.

## Objetivo e implementação
Implemente pipeline CameraFrame -> scheduler -> trackers -> MotionFrame -> retargeting -> RigPose -> render. Render independente da cadência de inferência; sincronize resultados pela idade/timestamp e defina janela de validade, não combine dados obsoletos silenciosamente. Perfis mãos, face, upper-body, completo; prioridade mãos no MVP. Uma sessão controla start/pause/stop; inicialização cancelável, workers, memória, backpressure, recuperação e fallback de GPU. Calibração por perfil e avatar; monitorar FPS câmera/render/tracking, p50/p95 tempo de inferência, frames descartados e latência estimada até render, não chamar de sensor-to-photon. UI com viewport, câmera opcional, controles e status por região. Replay deterministicamente sem câmera.

## Critérios de aceite
Todos modos testados com fixture; nenhum pipeline duplicado ao trocar rota/avatar; métricas baseadas em timestamps reais; stop libera recursos; degrade gracefully em hardware fraco.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-15.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-15-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
