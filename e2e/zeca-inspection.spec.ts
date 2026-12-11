import { expect, test } from '@playwright/test';

test('zeca inspection studio renders high-res close-ups, full body, and validation poses', async ({
  page,
}) => {
  await page.goto('/head-lab');
  await expect(page.getByRole('heading', { name: 'Laboratório da cabeça' })).toBeVisible();
  await expect(page.locator('.head-stage-panel')).toHaveAttribute('data-render-state', 'ready', {
    timeout: 15000,
  });

  await page.getByLabel('Iluminação').selectOption('studio');
  await page.waitForTimeout(200);

  for (const [label, file] of [
    ['Frontal', 'AF-AUX-06-head-front.png'],
    ['Lateral', 'AF-AUX-06-head-side.png'],
    ['Três quartos', 'AF-AUX-06-head-three-quarter.png'],
    ['Traseira', 'AF-AUX-06-head-back.png'],
    ['Close-up rosto', 'AF-AUX-06-face-closeup.png'],
    ['Close-up cabelo', 'AF-AUX-06-hair-closeup.png'],
    ['Close-up torso', 'AF-AUX-06-torso-closeup.png'],
    ['Close-up mãos', 'AF-AUX-06-hands-closeup.png'],
    ['Corpo frontal', 'AF-AUX-06-full-body-front.png'],
    ['Corpo 3/4', 'AF-AUX-06-full-body-three-quarter.png'],
  ]) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await page.waitForTimeout(250);
    await page.locator('.canvas-shell').screenshot({
      path: `docs/reports/screenshots/${file}`,
    });
  }

  await page.getByRole('button', { name: 'Corpo frontal', exact: true }).click();
  await page.getByLabel('Pose de validação').selectOption('crossedArms');
  await page.waitForTimeout(250);
  await page.locator('.canvas-shell').screenshot({
    path: 'docs/reports/screenshots/AF-AUX-06-pose-crossed-arms.png',
  });

  await page.getByLabel('Pose de validação').selectOption('armsUp');
  await page.waitForTimeout(250);
  await page.locator('.canvas-shell').screenshot({
    path: 'docs/reports/screenshots/AF-AUX-06-pose-arms-up.png',
  });

  await page.getByRole('button', { name: 'Corpo 3/4', exact: true }).click();
  await page.getByLabel('Pose de validação').selectOption('handNearChin');
  await page.waitForTimeout(250);
  await page.locator('.canvas-shell').screenshot({
    path: 'docs/reports/screenshots/AF-AUX-06-pose-hand-near-chin.png',
  });

  await expect(page.locator('.metrics')).toContainText(/draws · \d+ triangles/);
});
