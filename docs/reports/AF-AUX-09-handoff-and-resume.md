# AF-AUX-09 — Estado Atual, Pendências e Prompt de Retomada

## 1. O que já foi concluído e validado
- **Pipeline Offline Blender 4.2.3 LTS + CC0 Human Base Meshes v1.4.1**:
  - `npm run avatar:setup` e `npm run avatar:assets` configurados e executados com sucesso.
  - Scripts modulares em `tools/avatar-pipeline/` (`base_import.py`, `build_materials.py`, `build_armor.py`, `sculpt_hair.py`, `build_rig_and_morphs.py`, `export_zeca.py`, `render_zeca.py`, `validate_zeca.py`).
  - Modelo exportado em `public/assets/avatars/zeca/v3/zeca-v3.glb` (2.573.244 bytes, 25 meshes, 1 armature, 51 ossos `Bone | *`, 7 shape keys faciais) + manifestos JSON.
  - Renders de estúdio gerados e inspecionados em `docs/reports/screenshots/AF-AUX-09-zeca-v3-*.png`.
- **Integração Three.js + Angular**:
  - `src/app/engines/avatar/zeca-v3-loader.ts` e teste unitário `src/app/engines/avatar/v2/zeca-v3-loader.spec.ts`.
  - `SceneHost` (`loadZecaV3`, `setFacialPose`, `setFusedMotion`) e `HeadLabPageComponent` (`zecaV3` no seletor de preset + traduções `en.json` / `pt-BR.json`).
- **Documentação**:
  - `README.md` atualizado com pré-requisitos e comandos completos de ambiente, execução, testes e pipeline Blender.
  - Relatórios AF-AUX-09 em `docs/reports/AF-AUX-09-*.md`.

## 2. O que ainda falta fazer na próxima sessão
1. **Executar e ampliar testes E2E com Playwright**:
   - Rodar `npx playwright test --workers=1` para validar toda a suíte E2E existente.
   - Adicionar um teste E2E em `e2e/` selecionando `zecaV3` no `/head-lab` (verificando carregamento sem erros no console e renderização no canvas WebGL).
2. **Validar Zeca V3 no Motion Studio (`/motion`)**:
   - Permitir selecionar `Zeca v3 (AF-AUX-09 Hybrid GLB)` também no `/motion` (ou validar que `SceneHost.loadZecaV3()` funciona em conjunto com MediaPipe Pose/Hands/Face ao vivo).
3. **Refinamento visual fino opcional do Zeca V3 (Blender)**:
   - Se desejar aproximar ainda mais o rosto/cabelo das referências `referencias/zeca/zeca-reference-01.png` e `zeca-reference-02.png`, ajustar proporções juvenis do rosto (maçãs do rosto, queixo mais suave, mechas frontais do topete mais baixas na testa) em `tools/avatar-pipeline/` e reexecutar `avatar:build:zeca` -> `avatar:export:zeca` -> `avatar:validate:zeca` -> `avatar:render:zeca`.

---

## 3. Prompt de Retomada (copie e cole para continuar)

```text
Continue a fase AF-AUX-09 no repositório AvatarForge_Studio a partir de docs/reports/AF-AUX-09-handoff-and-resume.md.

Contexto já pronto na branch main:
- O pipeline offline Blender 4.2.3 LTS + CC0 Human Base Meshes está em tools/avatar-pipeline/ e gera public/assets/avatars/zeca/v3/zeca-v3.glb (25 meshes, 51 ossos Bone | *, 7 shape keys).
- O loader Three.js (src/app/engines/avatar/zeca-v3-loader.ts) e a seleção zecaV3 no Head Lab (src/app/features/head-lab/head-lab-page.component.ts e SceneHost) já estão integrados.

O que falta executar agora:
1. Rode npx playwright test --workers=1 e corrija qualquer falha se houver.
2. Adicione um teste E2E validando o carregamento do preset zecaV3 em /head-lab sem erros de console.
3. Disponibilize e valide a seleção do Zeca V3 também no Motion Studio (/motion), garantindo compatibilidade com MediaPipe Pose/Hands/Face.
4. Opcionalmente, faça uma nova iteração visual em tools/avatar-pipeline/ (proporções faciais juvenis e topete) comparando os renders em docs/reports/screenshots/AF-AUX-09-zeca-v3-*.png com referencias/zeca/zeca-reference-01.png e zeca-reference-02.png.
5. Rode npm run lint, npm run typecheck, npm test, npm run check:governance, npm run build e npx playwright test --workers=1, atualize os relatórios em docs/reports/ com os resultados reais observados, e faça commit e push.
```
