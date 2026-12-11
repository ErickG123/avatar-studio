# AF-16 — Motor de gestos e ações personalizadas

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 12, 15.

## Objetivo e implementação
Implemente reconhecimento por regras normalizadas ao tamanho da palma para pinça, punho, mão aberta, V, indicador, aceno e sequência simples de poses. Use histerese, dwell, cooldown, confiança e máquina de estados begin/update/end; tracking perdido cancela gesto. Editor de bindings para ações de aplicação: trocar expressão, câmera, fundo, ativar efeito, pose e iniciar/parar gravação com confirmação quando pertinente. Não dispare comandos do SO ou serviços externos. Inclua Gestures Lab com histórico, sensibilidade, modos de teste e replay.

## Critérios de aceite
Gestos reconhecidos com fixtures positivos/negativos; sem repetição indevida; perda de mão cancela; bindings persistem e podem ser desabilitados; falsos positivos medidos em sessão manual.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-16.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-16-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
