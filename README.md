# AvatarForge Studio

Estúdio local-first para geração, inspeção, animação e captura de movimentos em tempo real de avatares 3D estilizados (personagem **Zeca** V1, V2 procedural e V3 híbrido GLB) usando **Angular 22** (Standalone, Signals, Zoneless), **Three.js**, **MediaPipe Tasks Vision** e pipeline offline automatizado com **Blender 4.2.3 LTS**.

---

## 1. Pré-requisitos do Ambiente

Recomendado para **Windows 11**:

| Ferramenta | Versão recomendada | Observações |
| --- | --- | --- |
| **Node.js** | `24.13.0` (ver `.nvmrc`) | Runtime principal da aplicação e dos scripts Node. |
| **npm** | `12.x` | Gerenciador de pacotes do workspace. |
| **Git** | `2.40+` | Controle de versão e hooks Husky (`commitlint`). |
| **Navegador (Chrome / Edge / Chromium)** | Atualizado | WebGL2 e permissão de Webcam (WebRTC) para Motion Capture. |
| **Conexão à internet (apenas no setup inicial)** | — | Necessária apenas para baixar `node_modules`, assets MediaPipe, Blender portátil (`4.2.3 LTS`) e malhas base CC0. Depois do setup, a aplicação roda 100% local. |

> **Nota:** Não é necessário instalar Blender ou Python globalmente no sistema. O script `npm run avatar:setup` baixa uma cópia portátil do Blender 4.2.3 LTS em `.tools/blender/` (ignorado pelo Git).

---

## 2. Configuração Inicial (Passo a Passo)

1. **Instalar dependências JavaScript:**
   ```powershell
   npm ci
   ```

2. **Baixar modelos e runtimes locais do MediaPipe (`public/assets/vision/`):**
   ```powershell
   npm run assets:prepare
   ```
   Isso garante localmente os arquivos `face_landmarker.task`, `hand_landmarker.task`, `pose_landmarker_lite.task` e os binários WASM em `public/assets/vision/`.

3. **Instalar navegador do Playwright (para testes E2E e validação visual):**
   ```powershell
   npx playwright install chromium
   ```

4. **(Opcional — apenas se quiser reconstruir o Zeca V3 GLB offline):**
   ```powershell
   npm run avatar:setup
   npm run avatar:assets
   ```
   - `avatar:setup`: baixa e valida o Blender `4.2.3 LTS` portátil em `.tools/blender/`.
   - `avatar:assets`: baixa e valida o pacote CC0 *Blender Studio Human Base Meshes v1.4.1* em `assets-source/base-meshes/`.

---

## 3. Como Executar a Aplicação

Inicie o servidor de desenvolvimento Angular:

```powershell
npm start
```

Abra no navegador: `http://localhost:4200`

Principais rotas da aplicação:
- `/dashboard`: Visão geral do projeto e atalhos dos estúdios.
- `/head-lab`: **Inspection Studio** para comparar Zeca V3 (GLB Híbrido), Zeca V2, Zeca V1 e Legacy, alternar câmeras, poses de validação, wireframe, esqueleto e imagens de referência locais.
- `/motion`: **Motion Studio** integrado com webcam, MediaPipe (Face + Hands + Pose), retargeting de braços/dedos/pulsos/cabeça e inspector de rastreamento em tempo real.
- `/hand-lab`, `/face-lab`, `/pose-lab`, `/scene-studio`, `/recording`, `/diagnostics`, `/settings`.

---

## 4. Pipeline Automatizado do Avatar Zeca V3 (Blender + Three.js)

O modelo exportado já fica disponível em `public/assets/avatars/zeca/v3/zeca-v3.glb`. Caso deseje reconstruir, validar ou gerar novos renders em estúdio:

```powershell
npm run avatar:build:zeca
npm run avatar:export:zeca
npm run avatar:validate:zeca
npm run avatar:render:zeca
```

- `avatar:build:zeca`: monta `assets-source/zeca-v3.blend` a partir da anatomia CC0 estilizada, materiais PBR, armadura conformada (`Solidify` + `Subsurf`), cabelo escultórico, esqueleto `Bone | *` (51 ossos) e 7 shape keys faciais.
- `avatar:export:zeca`: exporta `public/assets/avatars/zeca/v3/zeca-v3.glb` e gera os manifestos `zeca-v3.manifest.json`, `zeca-v3.rig-map.json` e `zeca-v3.expression-map.json`.
- `avatar:validate:zeca`: reimporta o `.glb` no Blender para validar meshes, ossos e morph targets.
- `avatar:render:zeca`: gera capturas em alta resolução em `docs/reports/screenshots/AF-AUX-09-zeca-v3-*.png`.

---

## 5. Verificações, Testes e Build de Produção

```powershell
npm run lint
npm run typecheck
npm test
npm run check:governance
npm run build
npx playwright test --workers=1
```

---

## 6. Estrutura do Repositório

- `src/app/engines/`: motores puros em TypeScript (renderização Three.js, geração procedural V1/V2, loader GLB V3, retargeting e fusão de movimento, pipeline MediaPipe).
- `src/app/features/`: páginas e componentes standalone Angular (Signals + Zoneless).
- `tools/avatar-pipeline/`: scripts Node e Blender Python para reconstrução e exportação do Zeca V3.
- `assets-source/`: fontes locais de base meshes, licenças, manifestos e `.blend` intermediário (binários grandes ignorados no Git).
- `public/assets/`: assets servidos pela aplicação (`vision/` e `avatars/zeca/v3/`).
- `docs/`: especificações (`specifications/`), decisões arquiteturais (`adr/`) e relatórios de validação (`reports/`).
- `referencias/`: referências visuais privadas do usuário (ignoradas no Git e nunca copiadas para `public/`).
