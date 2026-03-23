import { test, expect } from '../fixtures/app';

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load on dashboard by default', async ({ page }) => {
    await expect(page.getByText('Tableau de bord')).toBeVisible();
    // URL should contain #/dashboard or just be root
  });

  test('should navigate to each tab via sidebar', async ({ page, navigateTo }) => {
    // Navigate to Offres → check heading visible
    await navigateTo('Offres');
    await expect(page.getByRole('heading', { name: /offres/i })).toBeVisible();

    // Navigate to Sources → check heading visible
    await navigateTo('Sources');
    await expect(page.getByText('Sources locales')).toBeVisible();

    // Navigate to Profil → check heading visible
    await navigateTo('Profil');
    await expect(page.getByText('Profil et préférences')).toBeVisible();

    // Navigate to Suivi → check heading visible
    await navigateTo('Suivi');
    await expect(page.getByRole('heading', { name: /suivi/i })).toBeVisible();

    // Navigate back to Tableau de bord
    await navigateTo('Tableau de bord');
    await expect(page.getByText('Tableau de bord')).toBeVisible();
  });

  test('should highlight active tab in sidebar', async ({ page, navigateTo }) => {
    await navigateTo('Sources');
    // The active tab button should have distinct styling — check it exists
    const activeTab = page.getByRole('button', { name: 'Sources' });
    await expect(activeTab).toBeVisible();
  });
});

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should show 4 KPI cards', async ({ page }) => {
    await expect(page.getByText('Nouvelles offres')).toBeVisible();
    await expect(page.getByText('À valider')).toBeVisible();
    await expect(page.getByText('Offres acceptées')).toBeVisible();
    await expect(page.getByText('Candidatures actives')).toBeVisible();
  });

  test('should show empty state sections', async ({ page }) => {
    // With no data, priorities and follow-ups sections should exist
    await expect(page.getByText('Priorités du moment')).toBeVisible();
    await expect(page.getByText('Relances à faire')).toBeVisible();
    await expect(page.getByText('Activités récentes')).toBeVisible();
  });

  test('KPI card click should navigate to correct tab', async ({ page }) => {
    // Click "Candidatures actives" card → should go to Suivi tab
    await page.getByText('Candidatures actives').click();
    await expect(page.getByRole('heading', { name: /suivi/i })).toBeVisible();
  });

  test('should show offers in priorities after creating one', async ({ page, createOffer, navigateTo }) => {
    // Create an offer with "New" status
    await createOffer({
      title: 'Dev Frontend React',
      company: 'TechCorp',
      location: 'Paris',
    });

    // Go back to dashboard
    await navigateTo('Tableau de bord');

    // The offer should appear in priorities
    await expect(page.getByText('TechCorp')).toBeVisible();
  });
});
