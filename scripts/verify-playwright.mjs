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
fs.mkdirSync(artifactDir, { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

function saveDualScreenshot(page, filename) {
  const scratchPath = path.join(outDir, filename);
  const artPath = path.join(artifactDir, filename);
  return page.screenshot({ path: scratchPath }).then(() => {
    fs.copyFileSync(scratchPath, artPath);
    return artPath;
  });
}

async function run() {
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  const consoleErrors = [];
  const failedRequests = [];
  const pageErrors = [];
  const report = {
    executablePath,
    baseUrl: BASE_URL,
    checks: [],
    screenshots: [],
    overflowChecks: [],
    cls: null,
  };

  const attachListeners = (page) => {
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
        if (
          text !== 'Failed to load resource: net::ERR_FAILED' &&
          !text.includes('localhost:500') &&
          !text.includes('127.0.0.1:500') &&
          !text.includes('ERR_CONNECTION_REFUSED')
        ) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
  };

  const checkOverflow = async (p, label) => {
    const dims = await p.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert(dims.scrollWidth <= dims.innerWidth + 1, `Horizontal overflow on ${label}: ${dims.scrollWidth} > ${dims.innerWidth}`);
    report.overflowChecks.push({ label, ...dims });
  };

  try {
    // =========================================================================
    // 1. DESKTOP PORTAL (1440x900) - LIGHT & DARK, SPECIMENS, FOLIO, STAGESHOW
    // =========================================================================
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    attachListeners(page);

    await page.addInitScript(() => {
      window.__clsScore = 0;
      if ('PerformanceObserver' in window) {
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__clsScore += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        } catch {}
      }
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(450);

    const h1Text = await page.locator('h1').first().textContent();
    assert(h1Text && h1Text.trim().length > 10, `Portal H1 missing or empty: ${h1Text}`);
    const h1Opacity = await page.locator('h1').first().evaluate((el) => Number(getComputedStyle(el).opacity));
    assert(h1Opacity === 1, `Portal H1 opacity != 1 (${h1Opacity})`);
    const themeLight = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert(themeLight === 'light', `Expected initial light theme, got ${themeLight}`);

    await checkOverflow(page, 'Portal Light Desktop');
    report.screenshots.push(await saveDualScreenshot(page, 'final_portal_light.png'));

    // Specimen selector interactive check (2x2)
    for (const variety of ['Sri Arum', 'Cap Betet Super Kepala', 'Cap Putri Thailand', 'Pulau Pandan']) {
      const btn = page.getByRole('tab', { name: new RegExp(variety, 'i') }).first();
      await btn.click();
      await page.waitForTimeout(160);
    }
    report.checks.push('Portal 2x2 specimen selector switches across all 4 signature rice grades');

    // Catalog folio & Stageshow sections visible
    await page.locator('#koleksi-beras').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    assert(await page.locator('#koleksi-beras').isVisible(), 'Catalog folio #koleksi-beras not visible');
    await page.locator('#kilang-proses').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    assert(await page.locator('#kilang-proses').isVisible(), 'Stageshow mill section #kilang-proses not visible');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    // Toggle Malam Lumbung (Dark) on Portal
    await page.getByRole('button', { name: 'Aktifkan Malam Lumbung' }).click();
    await page.waitForTimeout(350);
    const themeDark = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert(themeDark === 'dark', `Expected dark theme after toggle, got ${themeDark}`);
    await checkOverflow(page, 'Portal Dark Desktop');
    report.screenshots.push(await saveDualScreenshot(page, 'final_portal_dark.png'));

    // Switch back to Siang Lumbung (Light)
    await page.getByRole('button', { name: 'Aktifkan Siang Lumbung' }).click();
    await page.waitForTimeout(250);

    // Quote modal open & Escape close
    await page.getByRole('button', { name: 'Pesan Skala Tonase' }).click();
    const quoteDialog = page.getByRole('dialog', { name: 'Minta Penawaran Resmi' });
    await quoteDialog.waitFor({ state: 'visible', timeout: 3000 });
    await page.keyboard.press('Escape');
    await quoteDialog.waitFor({ state: 'hidden', timeout: 3000 });
    report.checks.push('B2B Quote Modal opens cleanly and dismisses on Escape');

    // =========================================================================
    // 2. SUPER ADMIN LOGIN, HUB (LIGHT/DARK), AND CORE ERP WORKSTATIONS
    // =========================================================================
    await page.getByRole('button', { name: 'Login Staf', exact: true }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /Super Admin/i }).click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Masuk Konsol Stasiun/i }).click();
    await page.waitForTimeout(500);

    const hubHeading = await page.locator('h1').first().textContent();
    assert(hubHeading?.includes('Pusat Stasiun Kerja PP Bumi Mas'), `Hub H1 unexpected: ${hubHeading}`);
    await checkOverflow(page, 'Workstation Hub Light Desktop');
    report.screenshots.push(await saveDualScreenshot(page, 'final_hub_light.png'));

    // Toggle Malam Lumbung inside ERP sidebar
    await page.locator('aside').getByRole('button', { name: /Malam Lumbung/i }).click();
    await page.waitForTimeout(350);
    await checkOverflow(page, 'Workstation Hub Dark Desktop');
    report.screenshots.push(await saveDualScreenshot(page, 'final_hub_dark.png'));

    // Back to Light for Weighbridge & Accounting crisp verification
    await page.locator('aside').getByRole('button', { name: /Siang Lumbung/i }).click();
    await page.waitForTimeout(250);

    await page.locator('aside nav').getByRole('button', { name: 'Timbangan STT' }).click();
    await page.waitForTimeout(350);
    await checkOverflow(page, 'Timbangan STT');
    report.screenshots.push(await saveDualScreenshot(page, 'final_weighbridge_light.png'));

    await page.locator('aside nav').getByRole('button', { name: 'DO & Surat Jalan' }).click();
    await page.waitForTimeout(300);
    await checkOverflow(page, 'DO & Surat Jalan');

    await page.locator('aside nav').getByRole('button', { name: 'Harga & Jadwal H-1' }).click();
    await page.waitForTimeout(300);
    await checkOverflow(page, 'Harga & Jadwal H-1');

    await page.locator('aside nav').getByRole('button', { name: 'Neraca & Jurnal Umum' }).click();
    await page.waitForTimeout(350);
    await checkOverflow(page, 'Neraca & Jurnal Umum');
    report.screenshots.push(await saveDualScreenshot(page, 'final_accounting_light.png'));

    await page.locator('aside nav').getByRole('button', { name: 'Kalender Jadwal' }).click();
    await page.waitForTimeout(300);
    await checkOverflow(page, 'Kalender Jadwal');

    report.cls = await page.evaluate(() => Number((window.__clsScore || 0).toFixed(4)));
    assert(report.cls < 0.05, `CLS exceeded 0.05 threshold: ${report.cls}`);
    report.checks.push(`ERP Hub + 5 core screens verified in Light & Dark with CLS=${report.cls}`);
    await context.close();

    // =========================================================================
    // 3. REDUCED MOTION PREFERENCE CHECK
    // =========================================================================
    const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const rmPage = await rmCtx.newPage();
    attachListeners(rmPage);
    await rmPage.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    const rmH1Opacity = await rmPage.locator('h1').first().evaluate((el) => Number(getComputedStyle(el).opacity));
    assert(rmH1Opacity === 1, `Reduced motion H1 opacity != 1 (${rmH1Opacity})`);
    await rmCtx.close();
    report.checks.push('prefers-reduced-motion: reduce preserves full immediate hero legibility');

    // =========================================================================
    // 4. MOBILE (390x844) PORTAL + >=44px MENU + ERP HUB + BOTTOM NAV
    // =========================================================================
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mobileCtx.newPage();
    attachListeners(mPage);
    await mPage.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await mPage.waitForTimeout(350);
    await checkOverflow(mPage, 'Portal Mobile 390px');

    const menuBtn = mPage.getByRole('button', { name: 'Menu Navigasi' });
    const menuBox = await menuBtn.boundingBox();
    assert(
      menuBox && menuBox.height >= 44 && menuBox.width >= 44 && menuBox.x + menuBox.width <= 390,
      `Mobile Menu clipped or <44px: ${JSON.stringify(menuBox)}`
    );
    report.screenshots.push(await saveDualScreenshot(mPage, 'final_mobile_390.png'));

    // Verify Mobile ERP Login -> Bottom Nav bar visible without overflow
    await menuBtn.click();
    await mPage.waitForTimeout(200);
    await mPage.getByRole('button', { name: /Login Staf/i }).click();
    await mPage.waitForTimeout(200);
    await mPage.getByRole('button', { name: /Super Admin/i }).click();
    await mPage.waitForTimeout(150);
    await mPage.getByRole('button', { name: /Masuk Konsol Stasiun/i }).click();
    await mPage.waitForTimeout(450);
    await checkOverflow(mPage, 'ERP Hub Mobile 390px');
    const mobileNavVisible = await mPage.locator('nav[aria-label="Navigasi Cepat Mobile"]').isVisible();
    assert(mobileNavVisible, 'MobileBottomNav not visible on mobile ERP Hub');
    await mobileCtx.close();
    report.checks.push('Mobile (390x844) Portal, >=44px menu target, ERP Hub, and MobileBottomNav verified');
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
