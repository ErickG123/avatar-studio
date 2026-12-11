# AF-20 — Exportação audiovisual e integração OBS

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 18, 19, 17.

## Objetivo e implementação
Use canvas.captureStream e MediaRecorder com negociação MIME por isTypeSupported; combine track de áudio somente se autorizado e selecionado. Suporte WebM quando disponível e MP4 apenas se navegador oferecer; não renomeie formatos. UI com gravar/parar, resolução, FPS alvo, duração, indicação visível e download; pause/stop em erros e descarte tracks sem interromper câmera indevidamente. Gravação canvas captura avatar/cenário, não câmera de preview ou UI. Exporte clips glTF via AnimationClip de bones/morphs quando suportado e teste round trip. Documente OBS Browser Source/Window Capture com exemplos locais; VMC/virtual camera são backlog, não implementar falsos endpoints. Teste arquivo reproduzível e sincronismo aproximado.

## Critérios de aceite
Vídeo real reproduzível com e sem áudio, MIME consistente e duração medida; exportação GLB de clip testada; transparência de vídeo somente se codec comprovado; erros de suporte claros.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-20.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-20-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
