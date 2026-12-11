# AF-09 — Importação VRM/GLB e exportação GLB

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 04, 08.

## Objetivo e implementação
Implemente provedor VRM via GLTFLoader e VRMLoaderPlugin, mais GLB/glTF com mapeamento manual de rig e declaração de capacidades. Verifique versão, compatibilidade de peer dependencies e metadata/licença; não ignore permissões. Arquivos locais via picker/drop; limite bytes, trate referências externas sem fetch automático, revogue object URLs; glTF com recursos separados exige pacote local explícito. Rejeite arquivo inválido com mensagem e não quebre avatar ativo. GLTFExporter exporta malha, materiais, ossos, skin e morph targets compatíveis; inclua animações quando existentes. Bake materiais customizados quando possível; valide round trip carregando GLB exportado e verificando pose, ossos e expressões. VRM export é extensão distinta: não renomeie .glb; deixe indisponível até implementar extensões e validação específicas. Use fixture autoral procedural para testes offline.

## Critérios de aceite
Importação local de GLB e VRM válidos testada, fallback procedural preservado; rig incompleto explicitamente detectado; GLB exportado reabre com geometria e rig funcional; permissões e limitações documentadas.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-09.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-09-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
