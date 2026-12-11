# AF-06 — Rigging de mãos e armadura articulada

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 05.

## Objetivo e implementação
Implemente mãos com cinco dedos por mão, segmentos de falanges, polegar opositor com eixo independente, juntas e palma de luva. Para armadura rígida use malhas parentadas a ossos/pivôs; para regiões flexíveis use SkinnedMesh, skinIndex e skinWeight normalizados, bind matrices e pesos calculados por segmento/distância com transição suave. Construa dedos com proporções e orientação espelhadas corretas, preserve amplitude anatômica configurável, evite inversão e interpenetração grossa. Implemente poses neutra, mão aberta, punho, pinça, apontamento e V como presets testáveis; controles manuais por articulação, rotação do pulso e cotovelo. Não use um único slider para todos os dedos. Inclua overlays de eixos locais, limites e debug de pesos.

## Critérios de aceite
Testes verificam cinco dedos por mão, rotações independentes, pesos válidos e restauração da rest pose; presets visíveis sem desprender placas ou dedos; screenshot e checklist de interpenetração manual.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-06.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-06-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
