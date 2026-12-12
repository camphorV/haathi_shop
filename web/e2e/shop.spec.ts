import { expect, test } from '@playwright/test';

test('full HaathiShop storefront journey: browse, filter, compare, quote, cart, auth & save, revalidate', async ({
  page,
  request,
}) => {
  // 1. Homepage dynamic zone and seeded catalogue
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /Aircraft, cranes, submersibles/i }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Planes/i }).first()).toBeVisible();

  // 2. Category page filtering
  await page.goto('/category/planes');
  await expect(page.getByRole('heading', { name: 'Planes', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cessna 172S Skyhawk' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pilatus PC-12 NGX' })).toBeVisible();

  // 3. Search & Compare workflow
  await page.goto('/search?q=Triton+3300%2F6');
  await expect(page.getByRole('heading', { name: 'Triton 3300/6' })).toBeVisible();
  await page.getByRole('button', { name: /Compare/i }).first().click();

  await page.goto('/compare?slugs=triton-3300-6,cessna-172s-skyhawk');
  await expect(page.getByRole('heading', { name: 'Side-by-Side Spec Matrix' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Triton 3300/6' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cessna 172S Skyhawk' })).toBeVisible();

  // 4. Product detail, tabs, and quote enquiry via React Hook Form + Zod
  await page.goto('/product/triton-3300-6');
  await expect(page.getByRole('heading', { name: 'Triton 3300/6' })).toBeVisible();
  await expect(page.getByText('6 occupants')).toBeVisible();

  await page.getByRole('tab', { name: 'Technical Brief' }).click();
  await expect(page.getByText(/acrylic pressure hull/i)).toBeVisible();

  await page.getByLabel('Full Name *').fill('E2E Procurement Buyer');
  const uniqueEmail = `e2e-${Date.now()}@haathishop.example`;
  await page.getByLabel('Work Email *').fill(uniqueEmail);
  await page.getByRole('button', { name: 'Submit quote request' }).click();
  await expect(page.getByRole('status')).toContainText('Quote dossier request recorded');

  // 5. Add to reservation cart and verify $25,000 capped deposit
  await page.getByRole('button', { name: /Add to reservation cart/i }).click();
  await expect(page).toHaveURL(/\/cart/);
  await expect(page.getByRole('heading', { name: 'Reservation Cart' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Triton 3300/6' }).first()).toBeVisible();
  await expect(page.getByText('$25,000').first()).toBeVisible();

  // 6. Auth registration, protected account portal, and saving an asset
  const userStamp = Date.now();
  await page.goto('/register');
  await page.getByLabel('Username').fill(`buyer_${userStamp}`);
  await page.getByLabel('Work Email').fill(`buyer_${userStamp}@haathishop.example`);
  await page.getByLabel('Password').fill('HaathiTest123!');
  await page.getByLabel('Company').fill('Manipal Maritime Ops');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/account/);
  await expect(page.getByRole('heading', { name: `buyer_${userStamp}` })).toBeVisible();

  // Save asset from product page
  await page.goto('/product/cessna-172s-skyhawk');
  await page.getByRole('button', { name: /Save asset/i }).click();
  await expect(page.getByRole('button', { name: /Saved to account/i })).toBeVisible();

  await page.goto('/account/saved');
  await expect(page.getByRole('link', { name: 'Cessna 172S Skyhawk' }).first()).toBeVisible();

  // 7. Draft preview mode activation and exit
  await page.goto(
    `/api/draft?secret=${encodeURIComponent(process.env.DRAFT_SECRET ?? 'haathishop-dev-draft-secret')}&slug=cessna-172s-skyhawk`,
  );
  await expect(page.getByText('Strapi Draft Preview Active')).toBeVisible();
  await page.getByRole('link', { name: 'Exit Preview' }).click();
  await expect(page.getByText('Strapi Draft Preview Active')).toBeHidden();

  // 8. On-demand revalidation webhook verification
  const unauthorizedReval = await request.post('/api/revalidate', {
    data: { tags: ['products'] },
  });
  expect(unauthorizedReval.status()).toBe(401);

  const authorizedReval = await request.post('/api/revalidate', {
    headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET ?? 'haathishop-dev-revalidate-secret' },
    data: { tags: ['products'], paths: ['/'] },
  });
  expect(authorizedReval.status()).toBe(200);
  const revalJson = (await authorizedReval.json()) as { revalidated: boolean };
  expect(revalJson.revalidated).toBe(true);
});
