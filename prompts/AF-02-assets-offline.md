# AF-02 — Provisionamento automático de assets e modelos

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 00.

## Objetivo e implementação
Implemente scripts Node ESM npm run assets:prepare e assets:verify. Resolva arquivos WASM da versão instalada de @mediapipe/tasks-vision; copie apenas arquivos necessários preservando nomes. Obtenha modelos hand_landmarker.task, face_landmarker.task e pose_landmarker_lite.task de links oficiais verificados na documentação; fixe versão ou URL imutável e SHA-256 em manifest versionado, registrando origem, licença, tamanho, finalidade e política de redistribuição. Se o hash oficial não estiver disponível, calcule no download inicial aprovado, congele no manifesto e valide em execuções futuras; não confunda isso com verificação de assinatura. Download idempotente com arquivo temporário, timeout, retry limitado, limite de bytes e falhas claras; nunca faça bypass de TLS. Não envie o mascote para serviços externos. Adicione um modo opcional de baixar avatar de exemplo somente após confirmar licença e permissão de redistribuição; ausência não bloqueia o procedural. Resolva caminhos via base URI e teste em subdiretório. O app não deve buscar CDN em runtime. Documente npm ci + npm run assets:prepare + npm start; permita colocar arquivos manualmente em ambiente sem rede.

## Critérios de aceite
Segunda execução não baixa arquivos válidos novamente; arquivo corrompido detectado; assets carregam sem rede após instalação/provisionamento; manifesto completo e nenhuma licença inventada; CI falha com erro útil se assets necessários faltarem.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-02.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-02-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
