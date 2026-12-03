import { test, expect } from '@playwright/test';

test('BUG-001: Correo de recuperacion debe estar vacio', async ({ page }, testInfo) => {

  await page.goto('http://localhost:3000/recuperar-contrasena');

  const correo = page.locator('input[type="email"]');

  await expect(correo).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath('BUG-001.png'),
    fullPage: true
  });

  await expect(correo).toHaveValue('');

});