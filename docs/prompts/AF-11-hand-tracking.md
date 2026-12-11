# AF-11 — Hand Tracking e Hand Lab

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 10, 02, 06.

## Objetivo e implementação
Inicialize HandLandmarker com runningMode VIDEO, dois hands, asset local e thresholds configuráveis. Crie Worker dedicado, transfira ImageBitmap/VideoFrame quando suportado, libere frames; máximo um em voo e descarte frames antigos. Verifique se o delegate GPU funciona no ambiente worker; use CPU ou caminho main thread limitado e explícito se necessário. Exponha timestamps, landmarks normalizados, world landmarks, handedness e estado/confiança disponível na API, sem inventar scores por landmark. Overlay 2D com 21 pontos por mão, conexões, alinhamento com aspect ratio/letterbox e mirror; painel de coordenadas, ângulos, taxas e detecção. Defina replay sintético e fixture autorizada; nunca envie imagens. Trate duas mãos cruzadas com associação temporal e perda de identidade.

## Critérios de aceite
Detecção de 0/1/2 mãos, landmarks 21 por mão, overlay alinhado, worker sem fila crescente; stop encerra inferência; testes sintéticos e manual de webcam com critérios reais.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-11.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-11-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
