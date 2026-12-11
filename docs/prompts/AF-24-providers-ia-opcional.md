# AF-24 — Expansão opcional Image-to-3D e export VRM

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 22.

## Objetivo e implementação
Somente mediante escolha do usuário, crie interface MeshGenerationProvider para provedores locais ou externos, sem dependência obrigatória. Avalie modelos atuais e licenças, hardware/VRAM, tempo e instalação antes de baixar; suporte diretório local e jobs canceláveis. Nenhum envio de referência corporativa sem consentimento explícito. Resultado gerado é mesh não confiável: valide geometria, topologia, UV, materiais, dedos, pesos e rig; pipeline não deve declarar avatar pronto se faltar articulação. Documente integração opcional com Blender/headless ou ferramentas de rigging quando necessário. Para VRM export, implemente extensões VRMC_vrm e mapeamento humanoide/expressões/meta conforme especificação, valide com leitor independente e preserve licenças; não simule export renomeando GLB. Se escopo de IA ou VRM não for viável, entregue spike com decisão e mantenha core procedural.

## Critérios de aceite
Core continua sem Python/IA generativa; provedor desativado por padrão; fixture de integração e validação de export; custos e limitações explícitos, nenhuma falsa promessa de reconstrução exata.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-24.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-24-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
