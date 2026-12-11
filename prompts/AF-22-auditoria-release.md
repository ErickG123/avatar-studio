# AF-22 — Auditoria integrada e release web

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 00–21.

## Objetivo e implementação
Audite arquitetura, regras .agents, separação de arquivos, modelos, dependências, licenças, segurança, acessibilidade, i18n, testes e funcionalidades de ponta a ponta. Crie matriz requisito -> spec -> implementação -> teste -> evidência -> status. Execute lint, typecheck, unit, E2E, build production, npm ci limpo e smoke em subdiretório. Teste no Chrome/Edge Windows e, se disponível, Firefox, documentando compatibilidade; valide webcam física apenas com consentimento e disponibilidade. Faça checklist visual completo de mascot, mãos, expressões, rig, perdas de tracking e gravação. Configure deploy GitHub Pages manual/por tag conforme autorização, sem distribuir referência corporativa ou modelo derivado sem permissão. Entregue README com quickstart, arquitetura, privacidade, troubleshooting e exemplos. Não declare versão 1.0 aprovada com gates críticos falhos.

## Critérios de aceite
Release candidate com evidências, riscos e bloqueios; sem funções falsas; licença de código e assets separadas; publicação só após aprovação explícita. MVP de mãos deve poder ser usado sem esperar todos os módulos.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-22.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-22-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
