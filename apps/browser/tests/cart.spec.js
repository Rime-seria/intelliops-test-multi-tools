const { test, expect } = require('@playwright/test');

test('affiche le total attendu', async ({ page }) => {
  await page.goto('/');

  // Échec intentionnel : le total réel affiché est 10,00 €.
  await expect(page.getByTestId('cart-total')).toHaveText('Total : 12,00 €');
});
