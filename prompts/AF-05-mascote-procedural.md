# AF-05 — Geração procedural do mascote branco e azul

Você é o agente de implementação do AvatarForge Studio. Execute esta fase no repositório aberto, não apenas descreva o plano.

**Dependências:** 04.

## Objetivo e implementação
Use referencias/mascote-original.png como referência visual privada; se ausente, solicite que o operador a coloque no caminho, prossiga com descrição documentada e marque limitação. Não recorte a foto como textura de rosto e não chame geradores externos. Crie preset original Corporate Tech Mascot v1: cabeça humanizada estilizada, olhos azuis grandes, cabelo castanho volumoso penteado para cima, sobrancelhas marcadas, sorriso discreto, rosto com pele, armadura branca com painéis azul cobalto metálico, juntas azul-escuras, luvas brancas e botas coerentes. Inventar costas e pés é decisão de design documentada, não reconstrução fiel. Remova tablet e cenário; corpo inteiro em A-pose neutra, simetria e proporções editáveis. Use perfis de seção/loft, BufferGeometry, curvas CatmullRom/Bezier, superfícies paramétricas, normais suaves, bevels, UV quando necessário e materiais PBR. Evite resultado composto apenas por esferas/cápsulas/caixas: modele silhueta da cabeça, bochechas, nariz, queixo, cabelo em mechas, tórax e placas com detalhes. Separe malha orgânica de placas rígidas; pivôs anatômicos e escala em metros. Gere cabelo, rosto, torso, braços, mãos, pernas e botas em módulos independentes; não use imagens de personagens de terceiros. Exporte vistas PNG frontal/lateral/traseira/3/4 via ferramenta de screenshot do app ou teste browser. Inclua parâmetros determinísticos e seed para variações.

## Critérios de aceite
Avatar completo aparece automaticamente no primeiro boot sem download de modelo 3D; não faltam partes; olhos/cabelo/armadura têm identidade coerente; vistas comparativas reais e relatório de diferenças da referência; aprovação visual manual pendente quando não for possível inspecionar a imagem.

## Regras vinculantes
Leia AGENTS.md, .agents e os relatórios das fases anteriores antes de alterar código. Inspecione o estado real do repositório e preserve funcionalidades existentes; não duplique módulos nem faça refatorações fora do escopo. Use Angular 22 standalone, Signals, zoneless, feature-based; templates e SCSS exclusivamente em arquivos separados, interfaces/types de domínio em *.model.ts; algoritmos puros em engines e utilitários coesos, sem injetar Angular no domínio. Proíba any injustificado, casts não validados, segredos, APIs pagas obrigatórias, código fictício e métricas simuladas na UI. Use inglês no código, PT-BR/EN na UI. Evite emojis na interface. Respeite licenças de assets e privacidade da câmera. Não faça commit/push/deploy sem autorização explícita.

## Processo SDD e saída obrigatória
1. Faça baseline do repositório, dependências e testes; registre falhas preexistentes.
2. Crie/atualize docs/specifications/SPEC-AF-05.md com requisitos numerados, contratos, casos de erro, critérios de aceite e não objetivos; registre ADR se necessário.
3. Implemente uma fatia funcional, com testes unitários e integração/E2E proporcionais. Execute os comandos reais do projeto (lint, typecheck, test, build e E2E quando aplicável); não invente resultados.
4. Gere docs/reports/AF-05-implementation-report.md com arquivos alterados, requisitos atendidos, evidências, comandos e resultados, decisões, limitações e pendências. Para UI/3D inclua screenshots reais quando possível; para webcam física indisponível use fixture e marque validação manual pendente.
5. Atualize docs/architecture e matriz de rastreabilidade. Termine com status PASS, PASS COM RESSALVAS ou BLOQUEADO, instruções de teste manual e dependências para próxima fase. Não avance automaticamente se um gate essencial falhar.
