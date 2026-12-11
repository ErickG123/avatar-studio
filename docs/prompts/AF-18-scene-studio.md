# AF-18 — Cenários, efeitos e apresentação

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 03, 15, 16.

## Objetivo e implementação
Crie SceneRecipe versionado com câmera, luz, fundo sólido/transparente/chroma, cenários procedurais originais de estúdio, biblioteca de mangás genérica e ambiente futurista corporativo sem logos externos. Controle enquadramento de busto/corpo inteiro, presets e transições; efeitos de aura/partículas opcionais com limites e reduced motion. Permita importar imagem local de fundo com validação e revogação de URL. Modo apresentação sem UI para captura via OBS Browser/Window Capture, sem alegar saída de câmera virtual; atalho seguro para retornar. Salve presets em IndexedDB.

## Critérios de aceite
Troca de cenários funciona sem resetar tracking; fundos configuráveis e transparência visual validada; modo apresentação real e acessível; nenhum asset externo obrigatório.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-18.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-18-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
