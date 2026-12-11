import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('dashboard renders PT-BR and a real shell screenshot', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Crie um personagem que se move com você.' }),
  ).toBeVisible({ timeout: 15000 });
  await expect(page.locator('af-scene-viewport canvas')).toBeVisible();
  await expect(page.getByRole('group', { name: 'Posições de câmera' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Painel', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-03-render-viewport.png',
    fullPage: true,
  });
});

test('viewport camera presets, helpers, and real renderer status are available', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Lateral' }).click();
  await page.getByRole('button', { name: 'Traseira' }).click();
  await page.getByRole('button', { name: '3/4' }).click();
  await page.getByRole('button', { name: 'Frontal' }).click();
  await page.getByLabel('Grade').uncheck();
  await expect(page.getByLabel('Grade')).not.toBeChecked();
  await page.getByLabel('Eixos').uncheck();
  await expect(page.getByLabel('Eixos')).not.toBeChecked();
  await page.getByLabel('Sombras').uncheck();
  await expect(page.getByLabel('Sombras')).not.toBeChecked();
  await expect(page.getByRole('region', { name: 'Viewport 3D' })).toBeVisible();
  const rendererAvailable = await page
    .getByText('FPS', { exact: true })
    .isVisible()
    .catch(() => false);
  if (rendererAvailable) {
    await page.locator('af-scene-viewport canvas').click({ position: { x: 360, y: 200 } });
    await expect(page.locator('.selection-chip')).toContainText('Torso |');
    await expect(page.getByText('Triângulos', { exact: true })).toBeVisible();
  } else {
    await expect(page.getByText('WebGL não está disponível neste navegador.')).toBeVisible();
  }
});

test('procedural mascot renders full-body camera views without external model assets', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Crie um personagem que se move com você.' }),
  ).toBeVisible();
  const canvas = page.locator('af-scene-viewport canvas');
  await expect(canvas).toBeVisible();
  await page.getByRole('button', { name: 'Frontal' }).click();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-05-mascot-front.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Lateral' }).click();
  await page.screenshot({ path: 'docs/reports/screenshots/AF-05-mascot-side.png', fullPage: true });
  await page.getByRole('button', { name: 'Traseira' }).click();
  await page.screenshot({ path: 'docs/reports/screenshots/AF-05-mascot-back.png', fullPage: true });
  await page.getByRole('button', { name: '3/4' }).click();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-05-mascot-three-quarter.png',
    fullPage: true,
  });
  await expect(page.getByText('FPS', { exact: true })).toBeVisible();
});

test('viewport reports and recovers from WebGL context loss', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByText('FPS', { exact: true })).toBeVisible();
  await page.evaluate(() => {
    const canvas = document.querySelector('af-scene-viewport canvas');
    canvas?.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  });
  await expect(page.locator('.viewport-panel')).toHaveAttribute(
    'data-renderer-status',
    'contextLost',
  );
  await expect(page.getByText('O contexto gráfico foi perdido.')).toBeVisible();
  await page.evaluate(() => {
    const canvas = document.querySelector('af-scene-viewport canvas');
    canvas?.dispatchEvent(new Event('webglcontextrestored'));
  });
  await expect(page.locator('.viewport-panel')).toHaveAttribute('data-renderer-status', 'ready');
  await expect(page.getByText('O contexto gráfico foi perdido.')).toBeHidden();
  await expect(page.getByText('FPS', { exact: true })).toBeVisible();
});

test('locale, theme, timeline, and sidebar controls work from keyboard', async ({ page }) => {
  await page.goto('/dashboard');
  const locale = page.getByLabel('Idioma');
  await locale.selectOption('en');
  await expect(
    page.getByRole('heading', { name: 'Build a character that moves with you.' }),
  ).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  const themeToggle = page.getByRole('button', { name: 'Switch to light theme' });
  await themeToggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.keyboard.down('Control');
  await page.keyboard.down('Shift');
  await page.keyboard.press('t');
  await page.keyboard.up('Shift');
  await page.keyboard.up('Control');
  await expect(page.getByRole('region', { name: 'Timeline' })).toBeVisible();

  const navigationToggle = page.getByRole('button', { name: 'Collapse navigation' });
  await navigationToggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Expand navigation' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await page.keyboard.down('Control');
  await page.keyboard.press('\\');
  await page.keyboard.up('Control');
  await expect(page.getByRole('button', { name: 'Collapse navigation' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('unfinished feature routes report their phase without fake actions', async ({ page }) => {
  const routes = [
    { path: '/settings', title: 'Configurações', phase: 'AF-02+' },
    { path: '/diagnostics', title: 'Diagnósticos', phase: 'AF-21' },
  ];
  for (const route of routes) {
    await page.goto(route.path);
    await expect(page.getByRole('heading', { name: route.title })).toBeVisible();
    await expect(page.getByText(`Disponível na fase ${route.phase}`)).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(3);
  }
});

test('rig lab validates the canonical hierarchy and edits local pose', async ({ page }) => {
  await page.goto('/rig-lab');
  await expect(page.getByRole('heading', { name: 'Rig canônico humanoide' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Rig válido');
  await page.getByLabel('Osso selecionado').selectOption('upperArmLeft');
  const handBeforeRotation = await page
    .getByRole('button', { name: 'Selecionar osso handLeft' })
    .getAttribute('cy');
  await page.getByLabel('Rotação local').fill('35');
  await expect(page.getByText('35°')).toBeVisible();
  const handAfterRotation = await page
    .getByRole('button', { name: 'Selecionar osso handLeft' })
    .getAttribute('cy');
  expect(handAfterRotation).not.toBe(handBeforeRotation);
  await page.getByRole('button', { name: 'Restaurar pose neutra' }).click();
  await expect(page.getByText('0°')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Selecionar osso upperArmLeft' })).toBeVisible();
  const axeResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axeResults.violations).toEqual([]);
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-04-canonical-rig.png',
    fullPage: true,
  });
});

test('hand lab exposes independent finger controls and local pose presets', async ({ page }) => {
  await page.goto('/hand-lab');
  await expect(page.getByRole('heading', { name: 'Laboratório de mãos' })).toBeVisible();
  await page.getByRole('button', { name: 'Punho' }).click();
  await expect(page.getByRole('slider', { name: 'Indicador' })).toHaveValue('41');
  await page.getByRole('slider', { name: 'Indicador' }).fill('30');
  await expect(page.getByRole('slider', { name: 'Anelar' })).not.toHaveValue('30');
  await page.getByRole('button', { name: 'Mão esquerda' }).click();
  await expect(page.getByRole('button', { name: 'Mão esquerda' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByText(/A câmera inicia somente após sua ação explícita/)).toBeVisible();
  await expect(page.getByLabel('Prévia 3D da mão retargetada')).toBeVisible();
  const axeResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axeResults.violations).toEqual([]);
  await page.screenshot({ path: 'docs/reports/screenshots/AF-06-hand-lab.png', fullPage: true });
});

test('hand retargeting controls keep calibration explicit and render the procedural hand preview', async ({
  page,
}) => {
  await page.goto('/hand-lab');
  await page.getByRole('button', { name: 'Punho' }).click();
  await expect(page.getByLabel('Prévia 3D da mão retargetada')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Calibrar pose neutra' })).toBeDisabled();
  await page.getByRole('slider', { name: 'Sensibilidade da flexão' }).fill('1.5');
  await expect(page.locator('.retargeting-sensitivity output').first()).toHaveText('1.5');
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-12-hand-retargeting.png',
    fullPage: true,
  });
});

test('hand tracking starts on request, returns local inference, and stops cleanly', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['camera']);
  await page.goto('/hand-lab');
  await expect(page.locator('[data-inference-state="idle"]')).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar rastreamento' }).click();
  await expect(page.locator('[data-inference-state="ready"]')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.tracking-metrics')).toBeVisible({ timeout: 30000 });
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-11-hand-tracking.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Parar rastreamento' }).click();
  await expect(page.locator('[data-inference-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toBeHidden();
});

test('face lab composes expressions and bounded look-at controls', async ({ page }) => {
  await page.goto('/face-lab');
  await expect(page.getByRole('heading', { name: 'Laboratório facial' })).toBeVisible();
  await page.getByRole('button', { name: 'Feliz' }).click();
  await expect(page.getByRole('slider', { name: 'Sorriso' })).toHaveValue('75');
  await page.getByRole('slider', { name: 'Piscar olho esquerdo' }).fill('100');
  await page.getByRole('slider', { name: 'Yaw do olhar' }).fill('27');
  await expect(page.getByText(/resultados faciais/)).toBeVisible();
  const axeResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axeResults.violations).toEqual([]);
  await page.screenshot({ path: 'docs/reports/screenshots/AF-07-face-lab.png', fullPage: true });
});

test('face tracking starts only on request, animates the local avatar, and stops cleanly', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['camera']);
  await page.goto('/face-lab');
  await expect(page.locator('[data-face-inference-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toBeHidden();
  await expect(page.getByRole('region', { name: /personagem procedural/ })).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar rastreamento' }).click();
  await expect(page.locator('[data-face-inference-state="ready"]')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('video')).toBeVisible();
  await expect(page.locator('.inference-metrics')).toContainText(/\d+ rostos detectados/);
  await page.getByRole('slider', { name: /express/ }).fill('1.5');
  await expect(page.locator('.sensitivity-controls output').first()).toHaveText('1.5');
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-13-face-tracking.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Parar rastreamento' }).click();
  await expect(page.locator('[data-face-inference-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toBeHidden();
});

test('pose lab loads local inference after explicit start and stops the camera cleanly', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['camera']);
  await page.goto('/pose-lab');
  await expect(page.getByRole('heading', { name: /Laborat.rio de pose/ })).toBeVisible();
  await expect(page.locator('[data-pose-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toBeHidden();
  await expect(page.getByText(/experimental/)).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar captura corporal' }).click();
  await expect(page.locator('[data-pose-state="ready"]')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('video')).toBeVisible();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-14-pose-tracking.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Parar captura corporal' }).click();
  await expect(page.locator('[data-pose-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toBeHidden();
});

test('gestures lab replays fixtures and persists safe local bindings', async ({ page }) => {
  await page.goto('/gestures-lab');
  await expect(page.getByRole('heading', { name: /Laborat.rio de gestos/ })).toBeVisible();
  await page.getByRole('button', { name: /M.o aberta/ }).click();
  await expect(page.locator('.test-panel p[role="status"]')).toContainText(/fixture local/);
  await expect(page.locator('.history')).toContainText(/M.o aberta/);
  const pinchBinding = page.getByRole('checkbox', { name: /Ativado.*Pin.a/ });
  await pinchBinding.check();
  await page.getByLabel(/A..o vinculada.*Pin.a/).selectOption('apply-pose');
  await expect(page.getByLabel(/A..o vinculada.*Pin.a/)).toHaveValue('apply-pose');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('avatarforge.gesture-bindings.v1')))
    .toContain('apply-pose');
  await page.reload();
  await expect(page.getByRole('checkbox', { name: /Ativado.*Pin.a/ })).toBeChecked();
  await expect(page.getByLabel(/A..o vinculada.*Pin.a/)).toHaveValue('apply-pose');
  await expect(page.getByText(/exige confirma..o expl.cita/)).toBeVisible();
  await page.getByRole('button', { name: 'Testar perda de rastreamento' }).click();
  await expect(page.locator('.test-panel p[role="status"]')).toContainText(
    /encerrou o gesto ativo/,
  );
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-16-gestures-lab.png',
    fullPage: true,
  });
});

test('motion studio replays a selected tracker profile without requesting a camera', async ({
  page,
}) => {
  await page.goto('/motion-studio');
  await expect(page.getByRole('heading', { name: 'Estúdio de movimento' })).toBeVisible();
  await expect(page.locator('[data-session-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toHaveCount(0);
  await page.getByLabel('Perfil de captura').selectOption('complete');
  await page.getByRole('button', { name: 'Reproduzir fixture determinística' }).click();
  await expect(page.locator('[data-session-state="running"]')).toBeVisible();
  await expect(page.getByText('Face', { exact: true })).toBeVisible();
  await expect(page.getByText('Quadros processados: 0')).toBeHidden({ timeout: 5000 });
  await expect(page.locator('.metrics')).toContainText('Inferência p50');
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.locator('[data-session-state="paused"]')).toBeVisible();
  await page.getByRole('button', { name: 'Parar sessão' }).click();
  await expect(page.locator('[data-session-state="idle"]')).toBeVisible();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-15-motion-studio.png',
    fullPage: true,
  });
});

test('creator saves a validated recipe into the local avatar library', async ({ page }) => {
  await page.goto('/creator');
  await expect(page.getByRole('heading', { name: 'Criador de personagens' })).toBeVisible();
  const glbDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar avatar GLB' }).click();
  const downloaded = await glbDownload;
  const glbPath = await downloaded.path();
  if (!glbPath) throw new Error('The browser did not provide the exported GLB file.');
  await page.locator('input[accept*=".glb"]').setInputFiles({
    name: downloaded.suggestedFilename(),
    mimeType: 'model/gltf-binary',
    buffer: await readFile(glbPath),
  });
  await expect(page.getByText('Arquivo 3D carregado e validado localmente.')).toBeVisible();
  await expect(page.locator('.model-info')).toContainText('GLB');
  await page.screenshot({ path: 'docs/reports/screenshots/AF-09-glb-io.png', fullPage: true });
  await page.getByLabel('Nome').fill('Receita E2E');
  await page.getByRole('slider', { name: 'Altura' }).fill('1.95');
  await page.getByRole('button', { name: 'Salvar na biblioteca' }).click();
  await expect(page.getByText('Receita salva localmente.', { exact: true })).toBeVisible();
  await page.goto('/avatars');
  await expect(page.getByRole('heading', { name: 'Biblioteca de avatares' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Buscar receitas' }).fill('Receita E2E');
  await expect(page.getByRole('heading', { name: 'Receita E2E' })).toBeVisible();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-08-avatar-library.png',
    fullPage: true,
  });
});

test('camera requires explicit action and fake local media starts and stops cleanly', async ({
  page,
}) => {
  await page.context().grantPermissions(['camera']);
  await page.goto('/camera');
  await expect(page.getByRole('heading', { name: 'Captura de câmera' })).toBeVisible();
  await expect(page.locator('[data-camera-state="idle"]')).toBeVisible();
  await expect(page.locator('video')).toBeHidden();
  await page.getByRole('button', { name: 'Iniciar câmera' }).click();
  await expect(page.locator('[data-camera-state="active"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('video')).toBeVisible();
  await expect(page.locator('.frame-info')).toBeVisible();
  await page.getByRole('button', { name: 'Parar câmera' }).click();
  await expect(page.locator('[data-camera-state="idle"]')).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar câmera' }).click();
  await expect(page.locator('[data-camera-state="active"]')).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: 'Parar câmera' }).click();
  await expect(page.locator('[data-camera-state="idle"]')).toBeVisible();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-10-camera-stopped.png',
    fullPage: true,
  });
});

test('shell fits the required desktop viewport sizes', async ({ page }) => {
  await page.goto('/dashboard');
  for (const viewport of [
    { width: 1024, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(viewport.width);
  }
});

test('audio lab explains local microphone use without requesting permission on load', async ({
  page,
}) => {
  await page.goto('/audio-lab');
  await expect(page.getByRole('heading', { name: 'Laboratório de áudio' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ativar microfone' })).toBeVisible();
  await expect(page.getByText(/não reconhecimento de fonemas/i)).toBeVisible();
  await page.screenshot({ path: 'docs/reports/screenshots/AF-17-audio-lab.png', fullPage: true });
});

test('scene studio saves a chroma scene preset locally', async ({ page }) => {
  await page.goto('/scenes');
  await expect(page.locator('#scene-title')).toContainText('cenários');
  await expect(page.locator('.stage canvas')).toBeVisible();
  await page.getByLabel('Modo de fundo').selectOption('chroma');
  await expect(page.getByLabel('Prévia do cenário')).toHaveCSS(
    'background-color',
    'rgb(0, 177, 64)',
  );
  await expect.poll(() => page.locator('.renderer-status').textContent()).toContain('ready');
  await expect(page.locator('.renderer-status')).toContainText(/ [1-9]\d* calls/);
  await page.getByRole('button', { name: 'Salvar preset localmente' }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            const request = indexedDB.open('avatarforge-scene-library', 1);
            request.onsuccess = () => {
              const count = request.result
                .transaction('scenes', 'readonly')
                .objectStore('scenes')
                .count();
              count.onsuccess = () => resolve(count.result > 0);
              count.onerror = () => resolve(false);
            };
            request.onerror = () => resolve(false);
          }),
      ),
    )
    .toBe(true);
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-18-scene-studio.png',
    fullPage: true,
  });
});

test('recordings save pose samples locally, seek deterministically and trim a copy', async ({
  page,
}) => {
  await page.goto('/recordings');
  await expect(page.locator('#recordings-title')).toHaveText('Gravações');
  await expect(page.getByText(/nenhuma permissão de câmera/i)).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar gravação' }).click();
  await page.locator('#record-yaw').press('ArrowRight');
  await page.waitForTimeout(350);
  await page.getByRole('button', { name: 'Parar e salvar' }).click();
  await expect(page.getByRole('heading', { name: 'Timeline e reprodução' })).toBeVisible();
  await expect(page.locator('.pose-output')).toContainText('head');
  await page.locator('#timeline-seek').evaluate((element) => {
    const slider = element as HTMLInputElement;
    slider.value = String(Math.min(100, Number(slider.max)));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.getByRole('button', { name: 'Salvar cópia cortada' }).click();
  await expect(page.locator('.recording-item')).toHaveCount(2);
  await page.getByRole('button', { name: 'Excluir gravação' }).click();
  await expect(page.locator('.recording-item')).toHaveCount(1);
  const libraryHasNoOrphanChunks = await page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const request = indexedDB.open('avatarforge-motion-recordings', 1);
        request.onsuccess = () => {
          const transaction = request.result.transaction(['recordings', 'chunks'], 'readonly');
          const recordings = transaction.objectStore('recordings').getAll();
          const chunks = transaction.objectStore('chunks').getAll();
          transaction.oncomplete = () => {
            const knownIds = new Set(
              recordings.result.map((recording: { id: string }) => recording.id),
            );
            resolve(
              chunks.result.every((chunk: { recordingId: string }) =>
                knownIds.has(chunk.recordingId),
              ),
            );
          };
          transaction.onerror = () => resolve(false);
        };
        request.onerror = () => resolve(false);
      }),
  );
  expect(libraryHasNoOrphanChunks).toBe(true);
  await page.screenshot({ path: 'docs/reports/screenshots/AF-19-recordings.png', fullPage: true });
});

test('recordings recover an interrupted local session', async ({ page }) => {
  await page.goto('/recordings');
  await page.getByRole('button', { name: 'Iniciar gravação' }).click();
  await page.waitForTimeout(1100);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Recuperar sessão interrompida' })).toBeVisible();
  await page.getByRole('button', { name: 'Recuperar sessão interrompida' }).click();
  await expect(page.getByRole('heading', { name: 'Timeline e reprodução' })).toBeVisible();
});

test('dashboard has no WCAG 2.2 AA axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Crie um personagem que se move com você.' }),
  ).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);

  await page.getByRole('button', { name: 'Mudar para tema claro' }).click();
  const lightThemeResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(lightThemeResults.violations).toEqual([]);

  await page.getByRole('button', { name: 'Recolher navegação' }).click();
  const collapsedResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(collapsedResults.violations).toEqual([]);
});
