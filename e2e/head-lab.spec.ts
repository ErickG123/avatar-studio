import { expect, test } from '@playwright/test';

test('head lab renders inspection views, facial controls and a procedural settings refresh', async ({
  page,
}) => {
  await page.goto('/head-lab');
  await expect(page.getByRole('heading', { name: 'Laboratório da cabeça' })).toBeVisible();
  await expect(page.locator('.head-stage-panel')).toHaveAttribute('data-render-state', 'ready', {
    timeout: 15000,
  });
  await expect(page.getByLabel('Prévia aproximada da cabeça procedural')).toBeVisible();

  for (const [label, name] of [
    ['Frontal', 'AF-AUX-04-head-front.png'],
    ['Lateral', 'AF-AUX-04-head-side.png'],
    ['Três quartos', 'AF-AUX-04-head-three-quarter.png'],
    ['Traseira', 'AF-AUX-04-head-back.png'],
  ]) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: `docs/reports/screenshots/${name}`, fullPage: true });
  }

  await page.getByRole('button', { name: 'Frontal', exact: true }).click();
  await page.getByRole('slider', { name: 'Sorriso', exact: true }).fill('1');
  await page.waitForTimeout(200);
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-AUX-04-expression-smile.png',
    fullPage: true,
  });
  await page.getByRole('slider', { name: 'Abertura da boca' }).fill('1');
  await page.waitForTimeout(200);
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-AUX-04-expression-open.png',
    fullPage: true,
  });
  await page.getByRole('slider', { name: 'Piscar olho esquerdo' }).fill('1');
  await page.getByRole('slider', { name: 'Piscar olho direito' }).fill('1');
  await page.waitForTimeout(200);
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-AUX-04-expression-blink.png',
    fullPage: true,
  });
  await page.getByRole('slider', { name: 'Piscar olho esquerdo' }).fill('0');
  await page.getByRole('slider', { name: 'Piscar olho direito' }).fill('0');
  await page.getByRole('checkbox', { name: 'Wireframe' }).check();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-AUX-04-head-wireframe.png',
    fullPage: true,
  });
  await page.getByRole('checkbox', { name: 'Wireframe' }).uncheck();
  await page.getByRole('checkbox', { name: 'Mostrar corpo' }).check();
  await page.screenshot({
    path: 'docs/reports/screenshots/AF-AUX-04-full-avatar-front.png',
    fullPage: true,
  });
  await expect(page.locator('.metrics')).toContainText(/draws · \d+ triangles/);
});
