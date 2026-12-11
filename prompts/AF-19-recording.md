# AF-19 — Gravação de movimentos e timeline

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 15, 17.

## Objetivo e implementação
Defina MotionRecording versionada contendo timestamps relativos, rig ID, bone quaternions, expressões, eventos e metadados de calibração estritamente necessários. Grave poses, não frames de câmera por padrão; amostragem configurável, chunks IndexedDB, limite de duração/tamanho, quota e recuperação de sessão interrompida. Timeline com play/pause/seek/velocidade/loop, interpolação slerp, duração e edição simples de início/fim sem modificar original. Export/import JSON ou binário documentado; valide esquema e dados não finitos. Playback desacoplado de webcam; respeite consentimento e exclusão.

## Critérios de aceite
Gravação e replay conservam poses em tolerância definida; seek determinístico; quota/arquivo inválido tratado; excluir sessão remove seus chunks; testes e documentação do formato.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-19.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-19-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
