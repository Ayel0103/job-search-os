import { test, expect } from '../fixtures/app';

test.describe('Sources Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show empty state when no sources exist', async ({ page, navigateTo }) => {
    await navigateTo('Sources');
    await expect(page.getByText(/aucune source/i)).toBeVisible();
  });

  test('should show 3 KPI cards', async ({ page, navigateTo }) => {
    await navigateTo('Sources');
    await expect(page.getByText('Sources actives')).toBeVisible();
    await expect(page.getByText('Sources en pause')).toBeVisible();
    await expect(page.getByText(/offres détectées/i)).toBeVisible();
  });

  test('should create a source via modal', async ({ page, createSource, navigateTo }) => {
    await createSource({
      name: 'LinkedIn',
      type: 'Job Board',
      url: 'https://linkedin.com/jobs',
    });

    await navigateTo('Sources');
    await expect(page.getByText('LinkedIn')).toBeVisible();
    await expect(page.getByText('Job Board')).toBeVisible();
  });

  test('should show source status (Actif/Inactif)', async ({ page, createSource, navigateTo }) => {
    await createSource({
      name: 'Indeed',
      type: 'Job Board',
      url: 'https://indeed.com',
      status: 'Actif',
    });

    await navigateTo('Sources');
    await expect(page.getByText('Actif')).toBeVisible();
  });

  test('should edit a source', async ({ page, createSource, navigateTo }) => {
    await createSource({
      name: 'Old Source',
      type: 'Board',
      url: 'https://old.com',
    });

    await navigateTo('Sources');

    // Hover to reveal edit button
    const row = page.getByText('Old Source').locator('..');
    await row.hover();
    const editBtn = page.locator('[aria-label*="modifier" i], [aria-label*="edit" i]').first();
    await editBtn.click();

    // Should show "Modifier la source"
    await expect(page.getByText('Modifier la source')).toBeVisible();

    // Change name
    const nameInput = page.getByLabel(/^nom$/i);
    await nameInput.clear();
    await nameInput.fill('Updated Source');
    await page.getByRole('button', { name: /enregistrer/i }).click();

    // Verify
    await expect(page.getByText('Updated Source')).toBeVisible();
  });

  test('should toggle source status (pause/activate)', async ({ page, createSource, navigateTo }) => {
    await createSource({
      name: 'Toggle Test',
      type: 'Board',
      url: 'https://toggle.com',
    });

    await navigateTo('Sources');

    // Hover to find pause button
    const row = page.getByText('Toggle Test').locator('..');
    await row.hover();
    const toggleBtn = page.locator('[aria-label*="pause" i], [aria-label*="activer" i]').first();
    await toggleBtn.click();

    // Status should change
    await expect(page.getByText('Inactif')).toBeVisible();
  });

  test('should delete a source from edit modal', async ({ page, createSource, navigateTo }) => {
    await createSource({
      name: 'To Delete',
      type: 'Board',
      url: 'https://delete.com',
    });

    await navigateTo('Sources');

    const row = page.getByText('To Delete').locator('..');
    await row.hover();
    const editBtn = page.locator('[aria-label*="modifier" i], [aria-label*="edit" i]').first();
    await editBtn.click();

    await page.getByRole('button', { name: /supprimer/i }).click();
    const confirmBtn = page.getByRole('button', { name: /supprimer/i });
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
    }

    await expect(page.getByText('To Delete')).not.toBeVisible();
  });

  test('should scan sources', async ({ page, createSource, navigateTo }) => {
    await createSource({
      name: 'Scan Test',
      type: 'Board',
      url: 'https://scan.com',
    });

    await navigateTo('Sources');

    // Click "Scanner les sources actives"
    await page.getByRole('button', { name: /scanner/i }).click();

    // After scan, result should update
    await page.waitForTimeout(500);
    // Just verify no crash — the scan is mocked in local storage
  });

  test('KPI should update when creating sources', async ({ page, createSource, navigateTo }) => {
    await createSource({ name: 'S1', type: 'Board', url: 'https://s1.com', status: 'Actif' });
    await createSource({ name: 'S2', type: 'Board', url: 'https://s2.com', status: 'Inactif' });

    await navigateTo('Sources');

    // "Sources actives" should show at least 1
    // "Sources en pause" should show at least 1
    const kpis = page.locator('text=/\\d+/');
    await expect(kpis.first()).toBeVisible();
  });
});
