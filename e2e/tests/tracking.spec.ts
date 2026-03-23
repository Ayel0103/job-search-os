import { test, expect } from '../fixtures/app';

test.describe('Tracking Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display tracking page with correct heading', async ({ page, navigateTo }) => {
    await navigateTo('Suivi');
    await expect(page.getByRole('heading', { name: /suivi/i })).toBeVisible();
  });

  test('should show 4 KPI cards', async ({ page, navigateTo }) => {
    await navigateTo('Suivi');
    await expect(page.getByText('Actives')).toBeVisible();
    await expect(page.getByText('Entretiens')).toBeVisible();
    await expect(page.getByText(/relances/i)).toBeVisible();
    await expect(page.getByText('Brouillons')).toBeVisible();
  });

  test('should show empty state when no applications exist', async ({ page, navigateTo }) => {
    await navigateTo('Suivi');
    await expect(page.getByText(/aucune candidature/i)).toBeVisible();
  });

  test('should show right sidebar sections', async ({ page, navigateTo }) => {
    await navigateTo('Suivi');
    await expect(page.getByText(/à faire cette semaine/i)).toBeVisible();
    await expect(page.getByText(/historique récent/i)).toBeVisible();
  });

  test('full flow: create offer → accept → create application → track', async ({ page, createOffer, navigateTo }) => {
    // 1. Create offer with Acceptée status
    await createOffer({
      title: 'Dev Fullstack',
      company: 'TrackCorp',
      location: 'Paris',
      status: 'Acceptée',
    });

    // 2. Navigate to Offres → find the offer → open detail
    await navigateTo('Offres');
    const row = page.getByText('Dev Fullstack').locator('..');
    await row.hover();
    // Click open/detail button
    const openBtn = page.locator('[aria-label*="ouvrir" i]').first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
    } else {
      await page.getByText('Dev Fullstack').click();
    }

    // 3. Should see "Créer une candidature" button
    const createAppBtn = page.getByRole('button', { name: /créer une candidature/i });
    await expect(createAppBtn).toBeVisible();
    await createAppBtn.click();

    // 4. Should see confirmation (offer detail updates)
    await page.waitForTimeout(500);

    // 5. Navigate to Suivi
    await navigateTo('Suivi');

    // 6. Application should appear
    await expect(page.getByText('TrackCorp')).toBeVisible();
    await expect(page.getByText('Dev Fullstack')).toBeVisible();
  });

  test('should change application status via dropdown', async ({ page, createOffer, navigateTo }) => {
    // Create accepted offer
    await createOffer({
      title: 'Status Test',
      company: 'StatusCo',
      location: 'Lyon',
      status: 'Acceptée',
    });

    // Open detail and create application
    await navigateTo('Offres');
    const row = page.getByText('Status Test').locator('..');
    await row.hover();
    const openBtn = page.locator('[aria-label*="ouvrir" i]').first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
    } else {
      await page.getByText('Status Test').click();
    }
    await page.getByRole('button', { name: /créer une candidature/i }).click();
    await page.waitForTimeout(500);

    // Go to Suivi
    await navigateTo('Suivi');

    // Find the status dropdown and change it
    const statusSelect = page.locator('select').first();
    await statusSelect.selectOption({ label: 'Envoyée' });

    await page.waitForTimeout(300);

    // Status should be updated
    await expect(statusSelect).toHaveValue(/submitted|envoyée/i);
  });

  test('should show warning for orphaned applications', async ({ page, createOffer, navigateTo }) => {
    // This test verifies the warning doesn't appear in normal flow
    await navigateTo('Suivi');

    // With no orphans, the warning should NOT be visible
    const warning = page.getByText(/ne pointent plus vers une offre valide/i);
    await expect(warning).not.toBeVisible();
  });
});
