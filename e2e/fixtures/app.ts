import { test as base, expect, type Page } from '@playwright/test';

/* ------------------------------------------------------------------ */
/*  Helpers — reusable across every test file                         */
/* ------------------------------------------------------------------ */

/** Navigate to a specific tab via the sidebar. */
async function navigateTo(page: Page, tabName: string) {
  await page.getByRole('button', { name: tabName }).click();
  // Let the hash route settle
  await page.waitForTimeout(300);
}

/** Open the "Ajouter une offre" modal from the Offers page. */
async function openAddOfferModal(page: Page) {
  await navigateTo(page, 'Offres');
  await page.getByRole('button', { name: /ajouter une offre/i }).click();
  await expect(page.getByText('Ajouter une offre')).toBeVisible();
}

/** Fill the offer modal with sample data and save. */
async function createOffer(
  page: Page,
  data: {
    title: string;
    company: string;
    location: string;
    source?: string;
    status?: string;
  },
) {
  await openAddOfferModal(page);

  // Fill required fields
  await page.getByLabel(/poste/i).fill(data.title);
  await page.getByLabel(/entreprise/i).fill(data.company);
  await page.getByLabel(/lieu/i).fill(data.location);

  if (data.source) {
    await page.getByLabel(/source/i).fill(data.source);
  }

  if (data.status) {
    await page.getByLabel(/statut offre/i).selectOption({ label: data.status });
  }

  await page.getByRole('button', { name: /enregistrer/i }).click();
  // Modal should close
  await expect(page.getByText('Ajouter une offre')).not.toBeVisible();
}

/** Open the "Ajouter une source" modal from the Sources page. */
async function openAddSourceModal(page: Page) {
  await navigateTo(page, 'Sources');
  await page.getByRole('button', { name: /ajouter une source/i }).click();
  await expect(page.getByText('Ajouter une source')).toBeVisible();
}

/** Fill the source modal with sample data and save. */
async function createSource(
  page: Page,
  data: {
    name: string;
    type: string;
    url: string;
    status?: string;
  },
) {
  await openAddSourceModal(page);

  await page.getByLabel(/^nom$/i).fill(data.name);
  await page.getByLabel(/type/i).fill(data.type);
  await page.getByLabel(/^url$/i).fill(data.url);

  if (data.status) {
    await page.getByLabel(/statut/i).selectOption({ label: data.status });
  }

  await page.getByRole('button', { name: /enregistrer/i }).click();
  await expect(page.getByText('Ajouter une source')).not.toBeVisible();
}

/* ------------------------------------------------------------------ */
/*  Extended test fixture                                              */
/* ------------------------------------------------------------------ */

type AppFixtures = {
  /** Navigate to a tab by name. */
  navigateTo: (tabName: string) => Promise<void>;
  /** Create a sample offer via the modal. */
  createOffer: (data: {
    title: string;
    company: string;
    location: string;
    source?: string;
    status?: string;
  }) => Promise<void>;
  /** Create a sample source via the modal. */
  createSource: (data: {
    name: string;
    type: string;
    url: string;
    status?: string;
  }) => Promise<void>;
};

export const test = base.extend<AppFixtures>({
  navigateTo: async ({ page }, use) => {
    await use((tab) => navigateTo(page, tab));
  },
  createOffer: async ({ page }, use) => {
    await use((data) => createOffer(page, data));
  },
  createSource: async ({ page }, use) => {
    await use((data) => createSource(page, data));
  },
});

export { expect };
