# AF-03 — Motor Three.js e viewport de inspeção

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 01, 02.

## Objetivo e implementação
Implemente SceneHost independente de Angular com WebGLRenderer, PerspectiveCamera, OrbitControls, iluminação key/fill/rim, sombras configuráveis, plano, grid e eixos opcionais. Use ResizeObserver, DPR limitado, color space e tone mapping coerentes, context lost/restored e ciclo de vida explícito. Crie loop de renderização com delta limitado e desacoplado da UI; pause quando oculto conforme modo ativo. Ajuste câmera pelo Box3 e bounding sphere sem clipping; presets frontal/lateral/traseiro/3/4, reset e zoom. Selecione partes por raycasting com outline ou highlight. Métricas reais de frame time, FPS, draw calls e triângulos; não confunda FPS de render e inferência. Descarte geometria/material/textura com controle de propriedade, listeners e RAF.

## Critérios de aceite
Viewport funciona com objeto de teste real; resize e navegação não acumulam loops nem canvas; seleção e presets corretos; teste de perda de contexto e ausência de WebGL; perfil básico documentado.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-03.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-03-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
