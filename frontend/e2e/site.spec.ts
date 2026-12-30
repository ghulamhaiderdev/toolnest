import { expect, test } from '@playwright/test';

test.describe('navigation and SEO basics', () => {
  test('theme choice is saved in a first-party cookie across reloads', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => document.cookie.split('; ').includes('toolnest-theme=dark'))).toBe(true);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();
    await page.context().clearCookies();
  });

  test('startup loader stays visible while CSS loads, then clears', async ({ page }) => {
    await page.route('**/*.css', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });

    const navigation = page.goto('/');
    await expect(page.locator('#app-loader')).toBeVisible();
    await navigation;
    await expect(page.locator('#app-loader')).toHaveCount(0);
  });

  test('home page lists the tools and links to a tool', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Less busywork');
    await expect(page.getByRole('link', { name: 'System Information Checker' }).first()).toHaveAttribute('href', '/tools/system-information-checker');
    await page.getByRole('link', { name: 'JSON Formatter & Validator' }).first().click();
    await expect(page).toHaveURL(/\/tools\/json-formatter$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('JSON Formatter & Validator');
  });

  test('mobile home search stacks the action without horizontal overflow', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    const layout = await page.evaluate(() => {
      const input = document.querySelector('#home-search')?.getBoundingClientRect();
      const button = document.querySelector('form[role="search"] button')?.getBoundingClientRect();
      return {
        inputBottom: input?.bottom ?? 0,
        buttonTop: button?.top ?? 0,
        viewportWidth: document.documentElement.clientWidth,
        pageWidth: document.documentElement.scrollWidth,
      };
    });
    expect(layout.buttonTop).toBeGreaterThanOrEqual(layout.inputBottom);
    expect(layout.pageWidth).toBe(layout.viewportWidth);
  });

  test('tool directory search filters tools', async ({ page }) => {
    await page.goto('/tools');
    await page.getByLabel('Search tools').fill('qr');
    await expect(page.getByText('1 tool found')).toBeVisible();
    await expect(page.getByRole('link', { name: /QR Code Generator/ })).toBeVisible();
  });

  test('unknown URL shows the 404 page', async ({ page }) => {
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page could not be found');
  });

  test('each tool page has a unique title and a description', async ({ page }) => {
    const titles = new Set<string>();
    for (const slug of ['json-formatter', 'word-counter', 'percentage-calculator', 'pakistan-salary-tax-calculator']) {
      await page.goto(`/tools/${slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(4);
  });

  test('mobile menu opens and navigates', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('link', { name: 'About' }).first().click();
    await expect(page).toHaveURL(/\/about$/);
  });
});

test.describe('tools work end to end', () => {
  test('JSON formatter formats and reports errors', async ({ page }) => {
    await page.goto('/tools/json-formatter');
    await page.getByLabel('Your JSON').fill('{"a":1,"b":[1,2]}');
    await page.getByRole('button', { name: 'Format' }).click();
    await expect(page.getByLabel('Result')).toHaveValue(/"a": 1/);
    await page.getByLabel('Your JSON').fill('{"a":}');
    await page.getByRole('button', { name: 'Format' }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid JSON');
  });

  test('word counter counts live', async ({ page }) => {
    await page.goto('/tools/word-counter');
    await page.getByLabel('Your text').fill('Hello world. How are you?');
    await expect(page.getByText('Words', { exact: true }).locator('..')).toContainText('5');
  });

  test('percentage calculator gives 360 for 15% of 2,400', async ({ page }) => {
    await page.goto('/tools/percentage-calculator');
    await page.getByLabel('Percentage (X)').fill('15');
    await page.getByLabel('Number (Y)').fill('2,400');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.getByText('360').first()).toBeVisible();
  });

  test('URL encoder encodes a value', async ({ page }) => {
    await page.goto('/tools/url-encoder-decoder');
    await page.getByLabel('Text or URL to encode').fill('tea & biscuits');
    await expect(page.getByLabel('Result')).toHaveValue('tea%20%26%20biscuits');
  });

  test('Base64 encodes Urdu text', async ({ page }) => {
    await page.goto('/tools/base64-encoder-decoder');
    await page.getByLabel('Text to encode').fill('پاکستان');
    await expect(page.getByLabel('Result')).toHaveValue('2b7Yp9qp2LPYqtin2YY=');
  });

  test('compound interest shows a final balance', async ({ page }) => {
    await page.goto('/tools/compound-interest-calculator');
    await expect(page.getByText('Final balance', { exact: true }).first()).toBeVisible();
  });

  test('System Information Checker downloads a PDF report', async ({ page }) => {
    await page.goto('/tools/system-information-checker');
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^toolnest-system-info-\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  test('System Checker cycles through all screen colors and exits on request', async ({ page }) => {
    await page.goto('/tools/system-information-checker');
    const patterns = ['White', 'Black', 'Red', 'Green', 'Blue', 'Cyan', 'Magenta', 'Yellow', 'Mid gray'];
    await page.getByRole('button', { name: 'Start color check' }).click();
    for (const [index, pattern] of patterns.entries()) {
      await expect(page.getByText(new RegExp(`${pattern} · \\d+s left`))).toBeVisible();
      if (index < patterns.length - 1) await page.getByRole('button', { name: 'Next' }).click();
    }
    await page.getByRole('button', { name: 'Exit test' }).click();
    await expect(page.getByRole('button', { name: 'Start color check' })).toBeEnabled();
  });

  test('System Checker cards stay readable in a laptop-width layout', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/tools/system-information-checker');
    const cardGrid = page.locator('.grid.items-stretch');
    await expect(cardGrid.locator('article')).toHaveCount(5);
    const columns = await cardGrid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(2);
    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
    }));
    expect(widths.page).toBe(widths.viewport);
  });

  test('System Checker detects edge swipes and both center-cross strokes', async ({ page }) => {
    await page.goto('/tools/system-information-checker');
    await page.getByRole('button', { name: 'Start touch check' }).click();
    const canvas = page.getByLabel('Touch screen drawing area');
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(300);
    const swipe = async (fromX: number, fromY: number, toX: number, toY: number) => {
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      if (!box) return;
      const x1 = box.x + box.width * fromX;
      const y1 = box.y + box.height * fromY;
      const x2 = box.x + box.width * toX;
      const y2 = box.y + box.height * toY;
      await page.mouse.move(x1, y1);
      await page.mouse.down();
      for (let step = 1; step <= 12; step += 1) {
        const fraction = step / 12;
        await page.mouse.move(x1 + (x2 - x1) * fraction, y1 + (y2 - y1) * fraction);
      }
      await page.mouse.up();
    };
    await swipe(0.02, 0.015, 0.98, 0.015);
    await swipe(0.99, 0.06, 0.99, 0.94);
    await swipe(0.02, 0.985, 0.98, 0.985);
    await swipe(0.01, 0.94, 0.01, 0.06);
    await swipe(0.1, 0.5, 0.9, 0.5);
    await swipe(0.5, 0.18, 0.5, 0.82);
    for (const area of ['Top', 'Right', 'Bottom', 'Left', 'Horizontal center', 'Vertical center']) {
      await expect(page.getByText(`✓ ${area}`, { exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: 'Exit test' }).click();
  });

  test('System Checker fullscreen camera switches between front and back and stops cleanly', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async (constraints: MediaStreamConstraints) => {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 24;
            const track = canvas.captureStream(1).getVideoTracks()[0];
            const requested = constraints.video as MediaTrackConstraints;
            const facingConstraint = requested.facingMode;
            const facingMode = typeof facingConstraint === 'string'
              ? facingConstraint
              : Array.isArray(facingConstraint)
                ? facingConstraint[0]
                : facingConstraint?.ideal;
            const getSettings = track.getSettings.bind(track);
            track.getSettings = () => ({ ...getSettings(), facingMode: String(facingMode) });
            return new MediaStream([track]);
          },
        },
      });
    });
    await page.goto('/tools/system-information-checker');
    await page.getByRole('button', { name: 'Test front / back camera' }).click();
    const cameraDialog = page.getByRole('dialog', { name: 'Fullscreen camera test' });
    await expect(cameraDialog).toBeVisible();
    await expect(cameraDialog.getByText('Camera test · Front camera')).toBeVisible();
    await expect(cameraDialog.getByRole('button', { name: 'Front camera' })).toBeDisabled();
    await cameraDialog.getByRole('button', { name: 'Back camera' }).click();
    await expect(cameraDialog.getByText('Camera test · Back camera')).toBeVisible();
    await cameraDialog.getByRole('button', { name: 'Front camera' }).click();
    await expect(cameraDialog.getByText('Camera test · Front camera')).toBeVisible();
    await cameraDialog.getByRole('button', { name: 'Exit camera test' }).click();
    await expect(cameraDialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Test front / back camera' })).toBeEnabled();
  });

  test('Tool pages hide the shared Limits notes', async ({ page }) => {
    await page.goto('/tools/loan-mortgage-calculator');
    await expect(page.getByRole('heading', { name: 'How to use' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Limits' })).toHaveCount(0);
  });

  test('salary tax: Rs 100,000 per month gives Rs 6,000 a year', async ({ page }) => {
    await page.goto('/tools/pakistan-salary-tax-calculator');
    await page.getByLabel('Monthly taxable salary (PKR)').fill('100000');
    await page.getByRole('button', { name: 'Calculate tax' }).click();
    await expect(page.getByText(/PKR\s6,000/).first()).toBeVisible();
  });

  test('QR code renders a canvas and offers downloads', async ({ page }) => {
    await page.goto('/tools/qr-code-generator');
    await expect(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Download PNG/ })).toBeEnabled();
  });

  test('image to PDF builds a PDF from a PNG', async ({ page }) => {
    await page.goto('/tools/image-to-pdf');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    await page.locator('input[type=file]').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Create PDF' }).click();
    await expect(page.getByText(/PDF ready: 1 page/)).toBeVisible();
  });

  test('image compressor produces a result for a PNG', async ({ page }) => {
    await page.goto('/tools/image-compressor');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    await page.locator('input[type=file]').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Compress images' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible();
  });
});
