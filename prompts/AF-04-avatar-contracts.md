# AF-04 — Contratos de avatar e rig humanoide canônico

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 03.

## Objetivo e implementação
Defina AvatarDefinition, AvatarInstance, AvatarRig, BoneId, BonePose, ExpressionId, RigCapabilities, AvatarSource, AvatarProvider, CoordinateConvention, AssetManifest e interfaces em *.model.ts. Use metros, Y-up, frontal +Z para rig interno; diferencie origem de captura, câmera, mundo e coordenadas locais. Defina hierarquia root/hips/spine/chest/neck/head, clavículas, braços, antebraços, mãos, pernas, pés, dedos (polegar com três ossos incluindo metacarpal e demais dedos com proximal/intermediate/distal), olhos e mandíbula opcional. Registre rest pose, eixos locais, limites, handedness e mapeamentos de cada provedor. Um adaptador expõe setPose, setExpressions, reset, update, dispose; rig incompleto declara capacidades ausentes. Crie rig debug visual com seleção de ossos e controles de rotação local. Nunca imponha os eixos do rig procedural ao VRM sem adaptação.

## Critérios de aceite
Hierarquia sem ciclos, IDs únicos, transformações finitas, pose neutra reproduzível e testes de mapeamento esquerda/direita; UI não depende de detalhes de Three.js para representar estado de domínio.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-04.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-04-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
