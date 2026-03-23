import { test, expect } from '../fixtures/app';

test.describe('Profile Page', () => {
  test.beforeEach(async ({ page, navigateTo }) => {
    await page.goto('/');
    await navigateTo('Profil');
  });

  test('should display profile page with correct heading', async ({ page }) => {
    await expect(page.getByText('Profil et préférences')).toBeVisible();
  });

  test('should show profile sections', async ({ page }) => {
    await expect(page.getByText('Informations personnelles')).toBeVisible();
    await expect(page.getByText('Résumé professionnel')).toBeVisible();
    await expect(page.getByText('Compétences principales')).toBeVisible();
    await expect(page.getByText('Mots-clés de tri')).toBeVisible();
    await expect(page.getByText('Documents de base')).toBeVisible();
    await expect(page.getByText('Préférences')).toBeVisible();
  });

  test('should enter edit mode and show form fields', async ({ page }) => {
    // Click "Modifier le profil"
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Should see save and cancel buttons
    await expect(page.getByRole('button', { name: /enregistrer/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /annuler/i })).toBeVisible();
  });

  test('should edit personal info and save', async ({ page }) => {
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Fill personal info
    const nameInput = page.getByLabel(/nom complet/i).or(page.locator('input').first());
    await nameInput.fill('Jean Dupont');

    // Save
    await page.getByRole('button', { name: /enregistrer/i }).click();

    // Verify saved
    await expect(page.getByText('Jean Dupont')).toBeVisible();
  });

  test('should cancel editing without saving', async ({ page }) => {
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Fill some data
    const nameInput = page.getByLabel(/nom complet/i).or(page.locator('input').first());
    await nameInput.fill('Should Not Save');

    // Cancel
    await page.getByRole('button', { name: /annuler/i }).click();

    // "Should Not Save" should NOT be visible
    await expect(page.getByText('Should Not Save')).not.toBeVisible();
  });

  test('should edit skills as comma-separated text', async ({ page }) => {
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Find the skills textarea
    const skillsTextarea = page.getByPlaceholder(/compétences par des virgules/i).or(
      page.locator('textarea').nth(1)
    );
    await skillsTextarea.fill('React, TypeScript, Node.js');

    await page.getByRole('button', { name: /enregistrer/i }).click();

    // Skills should appear as tags
    await expect(page.getByText('React')).toBeVisible();
    await expect(page.getByText('TypeScript')).toBeVisible();
  });

  test('should edit positive and negative keywords', async ({ page }) => {
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Find positive keywords textarea
    const positiveKw = page.getByPlaceholder(/design systems/i).or(
      page.locator('textarea').nth(2)
    );
    await positiveKw.fill('React, Design Systems');

    // Find negative keywords textarea
    const negativeKw = page.getByPlaceholder(/stage|alternance/i).or(
      page.locator('textarea').nth(3)
    );
    await negativeKw.fill('Stage, Web3');

    await page.getByRole('button', { name: /enregistrer/i }).click();

    await expect(page.getByText('React')).toBeVisible();
    await expect(page.getByText('Stage')).toBeVisible();
  });

  test('should edit preferences', async ({ page }) => {
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Find contract type input in preferences
    const contractInput = page.getByLabel(/type de contrat/i).or(
      page.getByPlaceholder(/cdi/i)
    ).first();
    await contractInput.fill('CDI');

    await page.getByRole('button', { name: /enregistrer/i }).click();

    await expect(page.getByText('CDI')).toBeVisible();
  });

  test('should add a document in edit mode', async ({ page }) => {
    await page.getByRole('button', { name: /modifier le profil/i }).click();

    // Find the document name input
    const docInput = page.locator('input[placeholder]').last();
    await docInput.fill('Mon CV');

    // Click "Ajouter" button for documents
    const addDocBtn = page.getByRole('button', { name: /ajouter/i }).last();
    await addDocBtn.click();

    await page.getByRole('button', { name: /enregistrer/i }).click();

    // Document should be visible
    await expect(page.getByText('Mon CV')).toBeVisible();
  });

  test('should show CV import modal', async ({ page }) => {
    await page.getByRole('button', { name: /remplir depuis un cv/i }).click();

    await expect(page.getByText(/remplir le profil depuis un cv/i)).toBeVisible();
    await expect(page.getByText(/contenu du cv/i)).toBeVisible();

    // Close modal
    const closeBtn = page.locator('[aria-label*="fermer" i]').or(
      page.locator('button:has(svg)').first()
    );
    await closeBtn.click();
  });
});
