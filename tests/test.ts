import { expect, test } from '@playwright/test';

test('index page has expected h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Barrel Aged');
});

test('homepage retains its Tailwind styling', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('navigation')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
	await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-weight', '700');
	await expect(page.locator('body')).toHaveCSS('font-family', /Montserrat/);
});

test('cocktail button loads the prerendered cocktail page', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Other cocktails', exact: true }).click();
	await expect(page).toHaveURL('/cocktails');
	await expect(page.getByRole('heading', { name: "Homer's Old Fashioned" })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('heading', { name: "Homer's Old Fashioned" })).toBeVisible();
});

test('cocktail recipes fit their cards at phone, tablet, and desktop widths', async ({ page }) => {
	await page.goto('/cocktails');
	await page.evaluate(() => document.fonts.ready);
	const grid = page.locator('main > div');

	for (const [width, columns] of [
		[320, 1],
		[768, 2],
		[1280, 3]
	]) {
		await page.setViewportSize({ width, height: 900 });
		const tracks = await grid.evaluate((element) => getComputedStyle(element).gridTemplateColumns);
		expect(tracks.split(' ')).toHaveLength(columns);
		const overflowingText = await grid
			.locator('h1, li')
			.evaluateAll((elements) =>
				elements
					.filter((element) => element.scrollWidth > element.clientWidth)
					.map((element) => element.textContent)
			);
		expect(overflowingText).toEqual([]);
	}
});
