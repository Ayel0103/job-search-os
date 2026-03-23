import { test, expect } from '../fixtures/app';

test.describe('Offers Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  // --- CRUD ---

  test('should show empty state when no offers exist', async ({ page, navigateTo }) => {
    await navigateTo('Offres');
    await expect(page.getByText(/aucune offre/i)).toBeVisible();
  });

  test('should create an offer via modal', async ({ page, createOffer, navigateTo }) => {
    await createOffer({
      title: 'Product Designer',
      company: 'Stripe',
      location: 'Paris / Remote',
      source: 'LinkedIn',
    });

    // Verify offer appears in list
    await navigateTo('Offres');
    await expect(page.getByText('Product Designer')).toBeVisible();
    await expect(page.getByText('Stripe')).toBeVisible();
  });

  test('should create multiple offers and show count', async ({ page, createOffer, navigateTo }) => {
    await createOffer({ title: 'Dev React', company: 'CompanyA', location: 'Paris' });
    await createOffer({ title: 'Dev Vue', company: 'CompanyB', location: 'Lyon' });
    await createOffer({ title: 'Dev Angular', company: 'CompanyC', location: 'Remote' });

    await navigateTo('Offres');
    await expect(page.getByText(/3 offre/)).toBeVisible();
  });

  test('should edit an existing offer', async ({ page, createOffer, navigateTo }) => {
    await createOffer({ title: 'Original Title', company: 'TestCo', location: 'Paris' });
    await navigateTo('Offres');

    // Hover over the row to reveal edit button, then click
    const row = page.getByText('Original Title').locator('..');
    await row.hover();
    // Find the edit button (Edit2 icon) — use aria-label if available
    const editBtn = page.getByRole('button', { name: /modifier/i }).or(
      page.locator('[aria-label*="edit" i], [aria-label*="modifier" i]')
    ).first();
    await editBtn.click();

    // Modal should open with "Modifier l'offre"
    await expect(page.getByText("Modifier l'offre")).toBeVisible();

    // Change title
    const titleInput = page.getByLabel(/poste/i);
    await titleInput.clear();
    await titleInput.fill('Updated Title');
    await page.getByRole('button', { name: /enregistrer/i }).click();

    // Verify updated
    await expect(page.getByText('Updated Title')).toBeVisible();
    await expect(page.getByText('Original Title')).not.toBeVisible();
  });

  test('should delete an offer from edit modal', async ({ page, createOffer, navigateTo }) => {
    await createOffer({ title: 'To Delete', company: 'DeleteCo', location: 'Paris' });
    await navigateTo('Offres');

    // Open edit modal
    const row = page.getByText('To Delete').locator('..');
    await row.hover();
    const editBtn = page.getByRole('button', { name: /modifier/i }).or(
      page.locator('[aria-label*="edit" i], [aria-label*="modifier" i]')
    ).first();
    await editBtn.click();

    // Click delete → confirmation → confirm
    await page.getByRole('button', { name: /supprimer/i }).click();
    // If there's a confirmation, click it
    const confirmBtn = page.getByRole('button', { name: /supprimer/i });
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
    }

    // Offer should be gone
    await expect(page.getByText('To Delete')).not.toBeVisible();
  });

  // --- FILTERS ---

  test('should filter offers by status tabs', async ({ page, createOffer, navigateTo }) => {
    await createOffer({ title: 'Offer New', company: 'A', location: 'Paris' }); // default: Nouvelle
    await createOffer({ title: 'Offer Accepted', company: 'B', location: 'Lyon', status: 'Acceptée' });

    await navigateTo('Offres');

    // Click "Acceptées" tab
    await page.getByRole('button', { name: /acceptées/i }).click();
    await expect(page.getByText('Offer Accepted')).toBeVisible();
    await expect(page.getByText('Offer New')).not.toBeVisible();

    // Click "Nouvelles" tab
    await page.getByRole('button', { name: /nouvelles/i }).click();
    await expect(page.getByText('Offer New')).toBeVisible();
    await expect(page.getByText('Offer Accepted')).not.toBeVisible();

    // Click "Toutes" tab
    await page.getByRole('button', { name: /toutes/i }).click();
    await expect(page.getByText('Offer New')).toBeVisible();
    await expect(page.getByText('Offer Accepted')).toBeVisible();
  });

  // --- VIEW MODES ---

  test('should switch between list and kanban view', async ({ page, createOffer, navigateTo }) => {
    await createOffer({ title: 'Kanban Test', company: 'KanCo', location: 'Paris' });
    await navigateTo('Offres');

    // Switch to Kanban
    const kanbanBtn = page.getByRole('button', { name: /grille|kanban/i }).or(
      page.locator('[aria-label*="kanban" i], [aria-label*="grille" i]')
    ).first();
    await kanbanBtn.click();

    // Should see kanban columns
    await expect(page.getByText('Nouvelle')).toBeVisible();
    await expect(page.getByText('Acceptée')).toBeVisible();
    await expect(page.getByText('Kanban Test')).toBeVisible();

    // Switch back to list
    const listBtn = page.getByRole('button', { name: /liste/i }).or(
      page.locator('[aria-label*="liste" i]')
    ).first();
    await listBtn.click();

    // Should see table
    await expect(page.getByText('Kanban Test')).toBeVisible();
  });

  // --- OFFER DETAIL ---

  test('should navigate to offer detail and back', async ({ page, createOffer, navigateTo }) => {
    await createOffer({ title: 'Detail Test', company: 'DetailCo', location: 'Lyon' });
    await navigateTo('Offres');

    // Click on the offer row to open detail (use the open/folder icon)
    const row = page.getByText('Detail Test').locator('..');
    await row.hover();
    const openBtn = page.locator('[aria-label*="ouvrir" i], [aria-label*="open" i]').first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
    } else {
      await page.getByText('Detail Test').click();
    }

    // Should see offer detail
    await expect(page.getByText('DetailCo')).toBeVisible();
    await expect(page.getByText('Detail Test')).toBeVisible();

    // Click back
    await page.getByText(/retour aux offres/i).click();
    await expect(page.getByText(/offres/i).first()).toBeVisible();
  });

  // --- PAGINATION ---

  test('should paginate when more than 5 offers', async ({ page, createOffer, navigateTo }) => {
    // Create 7 offers
    for (let i = 1; i <= 7; i++) {
      await createOffer({ title: `Offer ${i}`, company: `Co ${i}`, location: 'Paris' });
    }

    await navigateTo('Offres');

    // Should see pagination info
    await expect(page.getByText(/page 1 sur 2/i)).toBeVisible();

    // Click next
    const nextBtn = page.getByRole('button', { name: /suivant|next/i }).or(
      page.locator('[aria-label*="suivant" i]')
    ).first();
    await nextBtn.click();
    await expect(page.getByText(/page 2 sur 2/i)).toBeVisible();
  });
});
