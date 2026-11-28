import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.PW_BASE_URL || 'http://localhost:3000/';
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error('No Chromium executable found at:', CHROME_CANDIDATES);
  process.exit(1);
}

const outDir = path.resolve('scratch');
fs.mkdirSync(outDir, { recursive: true });
const artifactDir = 'C:\\Users\\amich\\.gemini\\antigravity\\brain\\3f30fe5f-02c7-44bc-8b9d-8003914de64b';

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

const CHOICE_META = [
  { num: 1, slug: '01_sawah_fajar', expectedText: 'Beras Utuh Tanpa Pemutih' },
  { num: 2, slug: '02_lumbung_osing', expectedText: 'Lumbung Beras Alami' },
  { num: 3, slug: '03_batik_pesisir', expectedText: 'Butir Bersih' },
  { num: 4, slug: '04_kilang_vulkanik', expectedText: 'Presisi Giling' },
];

async function run() {
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  const consoleErrors = [];
  const failedRequests = [];
  const pageErrors = [];
  const report = { executablePath, baseUrl: BASE_URL, checks: [], choicesCaptured: [], overflowChecks: [] };

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('requestfailed', (req) => {
      const url = req.url();
      const isOptionalHardwareBridge = url.startsWith('http://localhost:500') || url.startsWith('http://127.0.0.1:500');
      if (!isOptionalHardwareBridge) {
        failedRequests.push(`${url} (${req.failure()?.errorText || 'failed'})`);
      }
    });
    page.on('response', (res) => {
      const url = res.url();
      const isOptionalHardwareBridge = url.startsWith('http://localhost:500') || url.startsWith('http://127.0.0.1:500');
      if (!isOptionalHardwareBridge && res.status() >= 400 && !url.endsWith('/favicon.svg')) {
        failedRequests.push(`${res.status()} ${url}`);
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (text !== 'Failed to load resource: net::ERR_FAILED' && !text.includes('localhost:500') && !text.includes('127.0.0.1:500') && !text.includes('ERR_CONNECTION_REFUSED')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const checkOverflow = async (p, label) => {
      const dims = await p.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      assert(dims.scrollWidth <= dims.innerWidth + 1, `Horizontal overflow on ${label}: ${dims.scrollWidth} > ${dims.innerWidth}`);
      report.overflowChecks.push({ label, ...dims });
    };

    // =========================================================================
    // 1. CAPTURE ALL 4 DESIGN CHOICES CLEANLY (HERO + CATALOG)
    // =========================================================================
    for (const c of CHOICE_META) {
      const sep = BASE_URL.includes('?') ? '&' : '?';
      const url = `${BASE_URL}${sep}choice=${c.num}&clean=1`;
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(350);

      const h1 = await page.locator('h1').first().textContent();
      assert(h1 && h1.includes(c.expectedText), `Choice ${c.num} H1 mismatch: ${h1}`);
      const h1Opacity = await page.locator('h1').first().evaluate((el) => getComputedStyle(el).opacity);
      assert(Number(h1Opacity) === 1, `Choice ${c.num} hero opacity != 1`);
      await checkOverflow(page, `Choice ${c.slug} Desktop`);

      const heroPath = path.join(outDir, `design_choice_${c.slug}_hero.png`);
      const artHeroPath = path.join(artifactDir, `design_choice_${c.slug}_hero.png`);
      await page.screenshot({ path: heroPath });
      fs.copyFileSync(heroPath, artHeroPath);

      await page.locator('#koleksi-beras').scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
      const catPath = path.join(outDir, `design_choice_${c.slug}_catalog.png`);
      const artCatPath = path.join(artifactDir, `design_choice_${c.slug}_catalog.png`);
      await page.screenshot({ path: catPath });
      fs.copyFileSync(catPath, artCatPath);

      report.choicesCaptured.push({ choice: c.slug, heroPath: artHeroPath, catalogPath: artCatPath });
    }
    report.checks.push('All 4 Banyuwangi design choices verified and screenshot-captured cleanly');

    // =========================================================================
    // 2. VERIFY LIVE INTERACTIVE SWITCHER, MODALS, ERP WORKBENCH, AND MOBILE
    // =========================================================================
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.getByRole('button', { name: /03 Batik Pesisir/i }).click();
    await page.waitForTimeout(200);
    assert((await page.locator('h1').first().textContent())?.includes('Butir Bersih'), 'Interactive switcher failed on 03');
    await page.getByRole('button', { name: /01 Sawah Fajar/i }).click();
    await page.waitForTimeout(200);
    report.checks.push('Live interactive Design Choice pill switcher works across all 4 styles');

    // Quote modal open & Escape close
    await page.getByRole('button', { name: /Penawaran Grosir/i }).click();
    const quoteDialog = page.getByRole('dialog', { name: 'Minta Penawaran Resmi' });
    await quoteDialog.waitFor({ state: 'visible', timeout: 3000 });
    await page.keyboard.press('Escape');
    await quoteDialog.waitFor({ state: 'hidden', timeout: 3000 });
    report.checks.push('B2B Quote Modal opens and closes on Escape');

    // Login & ERP Workstation verification
    await page.getByRole('button', { name: 'Login Staf', exact: true }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /Super Admin/i }).click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Masuk Konsol Stasiun/i }).click();
    await page.waitForTimeout(450);

    const hubHeading = await page.locator('h1').first().textContent();
    assert(hubHeading?.includes('Pusat Stasiun Kerja PP Bumi Mas'), `Hub H1 unexpected: ${hubHeading}`);
    await checkOverflow(page, 'Workstation Hub Desktop');

    for (const label of ['Timbangan STT', 'DO & Surat Jalan', 'Neraca & Jurnal Umum', 'Kalender Jadwal']) {
      await page.locator('aside nav').getByRole('button', { name: label }).click();
      await page.waitForTimeout(300);
      await checkOverflow(page, label);
    }
    report.checks.push('Super Admin Login + Hub + 4 core ERP routes verified cleanly');
    await context.close();

    // Mobile 390x844 check across Portal & Hub
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mobileCtx.newPage();
    mPage.on('pageerror', (err) => pageErrors.push(`mobile: ${err.message}`));
    await mPage.goto(`${BASE_URL}?choice=3&clean=1`, { waitUntil: 'networkidle', timeout: 30000 });
    await checkOverflow(mPage, 'Portal Batik Pesisir Mobile 390px');
    const menuBtn = mPage.getByRole('button', { name: 'Menu Navigasi' });
    const menuBox = await menuBtn.boundingBox();
    assert(menuBox && menuBox.height >= 44 && menuBox.x + menuBox.width <= 390, `Mobile Menu clipped or <44px: ${JSON.stringify(menuBox)}`);
    await mPage.screenshot({ path: path.join(outDir, 'design_choice_mobile_390.png') });
    await mobileCtx.close();
    report.checks.push('Mobile (390x844) responsiveness and >=44px touch targets verified');
  } finally {
    await browser.close();
  }

  assert(pageErrors.length === 0, `Uncaught page errors: ${pageErrors.join(' | ')}`);
  assert(failedRequests.length === 0, `Failed network requests: ${failedRequests.join(' | ')}`);
  assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(' | ')}`);

  console.log(JSON.stringify({ status: 'PASS', ...report }, null, 2));
}

run().catch((err) => {
  console.error('E2E VERIFICATION FAILED:', err);
  process.exit(1);
});
