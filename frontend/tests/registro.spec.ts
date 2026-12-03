import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Impedir que se creen registros reales.
  await page.route('**/api/auth/registro', route => route.abort());

  await page.goto('http://localhost:3000/registro');

  await page.getByPlaceholder('Ej. Inversiones SAC').fill('Empresa Prueba');
  await page.getByPlaceholder('20601234567').fill('12345678901');
  await page.getByPlaceholder('Nombre', { exact: true }).fill('Usuario');
  await page.getByPlaceholder('Apellido', { exact: true }).fill('Prueba');
  await page.locator('input[type="password"]').fill('Prueba123');
});

test('BUG-003A: Rechazar correo incorrecto', async ({ page }) => {
  await page.locator('input[type="email"]').fill('test@a');

  await page.getByRole('button', { name: 'Crear Cuenta' }).click();

  await expect(
    page.getByText('Ingresa un correo electrónico válido.')
  ).toBeVisible();
});

test('BUG-003B: Rechazar telefono con letras', async ({ page }) => {
  await page.locator('input[type="email"]').fill('prueba@example.com');
  await page.locator('input[type="tel"]').fill('abcdef');

  await page.getByRole('button', { name: 'Crear Cuenta' }).click();

  await expect(
    page.getByText('Ingresa un número de teléfono válido.')
  ).toBeVisible();
});
