# AF-12 — Retargeting dos dedos e pulsos

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 11, 06, 04.

## Objetivo e implementação
Converta landmarks em base ortonormal da palma usando pulso e MCPs; trate degenerescência e handedness. Calcule flexão/abdução com vetores e quaternions no espaço local de cada osso, levando em conta rest pose e parent inverse; controle polegar separadamente. Use world landmarks para forma relativa da mão quando válidos; não trate origem de cada mão como posição global. Aplique calibração neutra, limites anatômicos, normalização e slerp temporal com alpha dependente do dt; One Euro opcional configurável. Controle rotação de punho sem duplicar rotação do antebraço. Implemente máquina de estados tracking/lost/reacquiring, hold curto e retorno suave à pose neutra; rejeite NaN e saltos extremos. Hand Lab lado a lado com avatar e overlay, sliders de sensibilidade e preset de calibração.

## Critérios de aceite
Abertura, punho, pinça, indicador, V e rotação de pulso observáveis em ambas as mãos; testes de espelho, rest pose, vetor degenerado e perda de tracking; não inverte dedos nem troca mãos sem indicação; gravação ou checklist real de teste.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-12.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-12-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
