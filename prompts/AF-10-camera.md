# AF-10 — Captura de webcam e dispositivos

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 02, 03.

## Objetivo e implementação
Crie CameraService com getUserMedia mediante clique explícito, enumerateDevices, seleção de câmera/resolução/FPS, preview espelhável, estados idle/requesting/active/denied/unavailable/error e botão parar. Use requestVideoFrameCallback com fallback e timestamps monotônicos; separe espelhamento de exibição e frame de inferência. Trate mudança de dispositivo, track ended, page visibility e teardown. Não solicite microfone antes de módulo áudio. Documente localhost/HTTPS, mensagens de permissão para Windows e modo fake webcam em Playwright com fixture não pessoal. Não armazene vídeo por padrão.

## Critérios de aceite
Teste com webcam real quando disponível e fake media em CI; start/stop repetido libera tracks; troca de câmera não mantém stream antigo; erros de permissão não derrubam app.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-10.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-10-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
