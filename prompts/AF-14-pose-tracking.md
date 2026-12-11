# AF-14 — Captura corporal e cinemática inversa

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 10, 12, 13.

## Objetivo e implementação
Integre PoseLandmarker lite com assets locais e worker. Normalize eixo, espelhamento, visibilidade/presença quando disponível e escala relativa. Calcule orientação de torso/ombros/quadril; use IK analítica de dois segmentos para braços e pernas com pole vector, limites e alcance; preserve comprimento dos ossos. Faça modo upper-body sentado como padrão e full-body experimental. Combine braço/pulso do Pose com orientação e dedos do Hand sem aplicar duas vezes. Não prometa movimento global ou profundidade absoluta; use posição relativa calibrada, chão aproximado e fallback quando parte corporal sai do enquadramento. Pose Lab com overlays e status por região.

## Critérios de aceite
Ombros, cotovelos e braços acompanham poses dentro do enquadramento; regiões invisíveis retornam suavemente; testes IK alcançável/inalcançável e convenção esquerda/direita; full-body claramente marcado experimental.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-14.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-14-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
