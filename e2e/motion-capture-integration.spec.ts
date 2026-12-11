import { expect, test } from '@playwright/test';

test('motion studio drives Zeca 3D rig bones during deterministic capture replay', async ({
  page,
}) => {
  await page.goto('/motion-studio');
  await expect(page.getByRole('heading', { name: 'Estúdio de movimento' })).toBeVisible();
  await expect(page.locator('.canvas-shell')).toHaveAttribute('data-render-state', 'ready', {
    timeout: 15000,
  });

  await page.getByLabel('Perfil de captura').selectOption('complete');
  await page.getByRole('button', { name: 'Reproduzir fixture determinística' }).click();
  await expect(page.locator('[data-session-state="running"]')).toBeVisible();
  await page.waitForTimeout(400);

  // Confirm bone inspector reports non-identity quaternion on upperArmRight
  await expect(page.locator('.bone-meta')).toContainText('Bone | upperArmRight');
  await expect(page.locator('.bone-meta')).not.toContainText('q: [0.00, 0.00, 0.00, 1.00]');

  await page.screenshot({
    path: 'docs/reports/screenshots/AF-AUX-07-motion-studio.png',
    fullPage: true,
  });

  await page.getByRole('button', { name: 'Parar sessão' }).click();
  await expect(page.locator('[data-session-state="idle"]')).toBeVisible();
});
