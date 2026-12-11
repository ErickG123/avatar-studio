# AF-13 — Captura facial e retargeting de expressões

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 10, 07, 12.

## Objetivo e implementação
Carregue FaceLandmarker local com outputFaceBlendshapes e matriz de transformação quando suportado. Valide convenções de matriz, quaternion, escala e referência de cabeça; converta para rig local e remova offset neutro. Mapeie categorias disponíveis para expressões do avatar e para VRM quando suportado; blinkLeft/right, sorriso, abertura de mandíbula, sobrancelhas e olhar, com filtros temporais e pesos limitados. Não exija correspondência 1:1 entre modelos. Execute worker com scheduler compartilhado ou separado segundo perfil; evite copiar frame excessivamente. Face Lab com status, calibração, overlay opcional e ajuste de sensibilidade. O olhar por webcam é aproximado; indique limitação.

## Critérios de aceite
Piscar, sorrir, abrir boca e virar cabeça atuam no avatar; loss/reacquire suave; testes de categorias ausentes e neutralização; nenhum vídeo facial persistido por padrão.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-13.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-13-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
