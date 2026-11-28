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

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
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
  const report = { executablePath, baseUrl: BASE_URL, checks: [], webVitals: {}, overflowChecks: [] };

  try {
    // =========================================================================
    // 1. DESKTOP (1440x900) - PORTAL, TERROIR IJEN, CWV, DARK MODE, ERP SUITE
    // =========================================================================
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
        // Generic Chromium 'net::ERR_FAILED' console message for localhost:5000 hardware bridge under HTTPS is verified via requestfailed filter above
        if (text !== 'Failed to load resource: net::ERR_FAILED' && !text.includes('localhost:500') && !text.includes('127.0.0.1:500') && !text.includes('ERR_CONNECTION_REFUSED')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      window.__pwCls = 0;
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__pwCls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {
        // PerformanceObserver layout-shift fallback
      }
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });

    // First-paint Hero check + CTA contrast fill
    const h1Text = await page.locator('h1').first().textContent();
    assert(h1Text && h1Text.includes('Ijen'), `Hero H1 unexpected: ${h1Text}`);
    const h1Opacity = await page.locator('h1').first().evaluate((el) => getComputedStyle(el).opacity);
    assert(Number(h1Opacity) === 1, `Hero H1 opacity must be 1 immediately, got ${h1Opacity}`);
    const ctaBg = await page.getByRole('link', { name: /Lihat Koleksi Beras/i }).evaluate((el) => getComputedStyle(el).backgroundColor);
    assert(ctaBg && ctaBg !== 'rgba(0, 0, 0, 0)' && ctaBg !== 'transparent', `Primary CTA lost brand background: ${ctaBg}`);
    report.checks.push(`Hero immediately visible (opacity 1) with rendered brand CTA fill (${ctaBg})`);

    // Hero Interactive Grain Switcher tabs
    await page.getByRole('tab', { name: 'Pulau Pandan' }).click();
    await page.waitForTimeout(260);
    const activeTabHeading = await page.locator('section').first().locator('h2').textContent();
    assert(activeTabHeading?.includes('Pulau Pandan'), `Expected Pulau Pandan in hero card, got ${activeTabHeading}`);
    await page.getByRole('tab', { name: 'Cap Putri Thailand' }).click();
    await page.waitForTimeout(260);
    report.checks.push('Hero Grain Switcher tabs update variant cleanly');

    const checkOverflow = async (label) => {
      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      assert(dims.scrollWidth <= dims.innerWidth + 1, `Horizontal overflow on ${label}: ${dims.scrollWidth} > ${dims.innerWidth}`);
      report.overflowChecks.push({ label, ...dims });
    };

    await checkOverflow('Portal Light Desktop');
    await page.screenshot({ path: path.join(outDir, 'pw_portal_light_desktop.png') });

    // Verify Banyuwangi Terroir Section (/images/kawah-ijen.jpg + shadcn Tabs)
    const terroirSec = page.locator('#terroir-banyuwangi');
    await terroirSec.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    const ijenLoaded = await terroirSec.locator('img[src*="kawah-ijen"]').evaluate((img) => img.complete && img.naturalWidth > 0);
    assert(ijenLoaded, 'Local Banyuwangi Kawah Ijen photograph failed to load');
    await page.screenshot({ path: path.join(outDir, 'pw_banyuwangi_terroir.png') });

    await terroirSec.getByRole('tab', { name: /02 Kilang Srono/i }).click();
    await page.waitForTimeout(250);
    const sronoVisible = await terroirSec.getByText(/Wonosobo, Kec\. Srono/i).first().isVisible();
    assert(sronoVisible, 'Terroir tab 02 Kilang Srono content failed to render');
    await terroirSec.getByRole('tab', { name: /01 Hulu Ijen/i }).click();
    await page.waitForTimeout(200);
    report.checks.push('Banyuwangi Terroir Bento + local Kawah Ijen photo + elevation Tabs verified');

    // Measure CLS & FCP
    const vitals = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return {
        cls: Number((window.__pwCls || 0).toFixed(4)),
        fcpMs: fcp ? Math.round(fcp.startTime) : null,
        domReadyMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      };
    });
    report.webVitals = vitals;
    assert(vitals.cls < 0.05, `CLS exceeded Awwwards threshold 0.05: ${vitals.cls}`);

    // Scroll to Stageshow Digital Mill section and screenshot
    await page.locator('#kilang-proses').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(outDir, 'pw_portal_stageshow_desktop.png') });

    // Quote modal open & Escape close
    await page.getByRole('button', { name: 'Minta Penawaran B2B' }).click();
    const quoteDialog = page.getByRole('dialog', { name: 'Minta Penawaran Resmi' });
    await quoteDialog.waitFor({ state: 'visible', timeout: 3000 });
    await page.keyboard.press('Escape');
    await quoteDialog.waitFor({ state: 'hidden', timeout: 3000 });
    report.checks.push('B2B Quote Modal opens and closes on Escape');

    // Switch to Dark Mode (Malam Kilang Ijen) on Portal
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Aktifkan Malam Kilang Ijen/i }).click();
    await page.waitForTimeout(250);
    const darkTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert(darkTheme === 'dark', `Expected dark theme, got ${darkTheme}`);
    await page.screenshot({ path: path.join(outDir, 'pw_portal_dark_desktop.png') });
    report.checks.push('Portal Dark Mode (Malam Kilang Ijen) verified');

    // Login flow as Super Admin
    await page.getByRole('button', { name: 'Login Staf', exact: true }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /Super Admin/i }).click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Masuk Konsol Stasiun/i }).click();
    await page.waitForTimeout(450);

    const hubHeading = await page.locator('h1').first().textContent();
    assert(hubHeading?.includes('Pusat Stasiun Kerja PP Bumi Mas'), `Hub H1 unexpected: ${hubHeading}`);
    await checkOverflow('Workstation Hub Dark Desktop');
    await page.screenshot({ path: path.join(outDir, 'pw_hub_dark_desktop.png') });

    // Switch back to Light Mode inside ERP and verify Hub Light
    await page.getByRole('button', { name: /Aktifkan Pagi Sawah Srono/i }).click();
    await page.waitForTimeout(250);
    await checkOverflow('Workstation Hub Light Desktop');
    await page.screenshot({ path: path.join(outDir, 'pw_hub_light_desktop.png') });
    report.checks.push('Super Admin Login & Workstation Hub verified in Light and Dark modes');

    // Click through representative sidebar ERP screens
    const erpNavScreens = [
      { label: 'Timbangan STT', overflowTag: 'SCREEN_16 Weighbridge', screenshot: 'pw_erp_weighbridge_desktop.png' },
      { label: 'DO & Surat Jalan', overflowTag: 'SCREEN_15 Delivery Order' },
      { label: 'Gudang Buffer Cor', overflowTag: 'SCREEN_FINISHED_GOODS_BUFFER' },
      { label: 'Harga & Jadwal H-1', overflowTag: 'SCREEN_13 Owner H-1' },
      { label: 'Neraca & Jurnal Umum', overflowTag: 'SCREEN_SUPER_ADMIN_ACCOUNTING' },
      { label: 'Kalender Jadwal', overflowTag: 'SCREEN_CALENDAR' },
    ];

    for (const nav of erpNavScreens) {
      await page.locator('aside nav').getByRole('button', { name: nav.label }).click();
      await page.waitForTimeout(350);
      await checkOverflow(nav.overflowTag);
      if (nav.screenshot) {
        await page.screenshot({ path: path.join(outDir, nav.screenshot) });
      }
    }
    report.checks.push(`Visited ${erpNavScreens.length} sidebar ERP screens cleanly with 0 horizontal overflow`);
    await context.close();

    // =========================================================================
    // 2. REDUCED MOTION PREFERENCE CHECK (prefers-reduced-motion: reduce)
    // =========================================================================
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    rmPage.on('pageerror', (err) => pageErrors.push(`reducedMotion: ${err.message}`));
    await rmPage.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    const rmOpacity = await rmPage.locator('h1').first().evaluate((el) => getComputedStyle(el).opacity);
    assert(Number(rmOpacity) === 1, 'Hero invisible under prefers-reduced-motion: reduce');
    report.checks.push('prefers-reduced-motion: reduce honored cleanly');
    await rmCtx.close();

    // =========================================================================
    // 3. MOBILE (390x844) - RESPONSIVE OVERFLOW, MENU BUTTON (>=44px), BOTTOM NAV
    // =========================================================================
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mobileCtx.newPage();
    mPage.on('pageerror', (err) => pageErrors.push(`mobile: ${err.message}`));

    await mPage.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await mPage.evaluate(() => localStorage.clear());
    await mPage.reload({ waitUntil: 'networkidle', timeout: 30000 });

    const mobileOverflowPortal = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert(
      mobileOverflowPortal.scrollWidth <= mobileOverflowPortal.innerWidth + 1,
      `Mobile Portal horizontal overflow: ${mobileOverflowPortal.scrollWidth} > ${mobileOverflowPortal.innerWidth}`
    );
    report.overflowChecks.push({ label: 'Portal Light Mobile', ...mobileOverflowPortal });

    const menuBtn = mPage.getByRole('button', { name: 'Menu Navigasi' });
    const menuBox = await menuBtn.boundingBox();
    assert(menuBox && menuBox.height >= 44 && menuBox.x + menuBox.width <= 390, `Mobile Menu clipped or <44px: ${JSON.stringify(menuBox)}`);
    await mPage.screenshot({ path: path.join(outDir, 'pw_portal_light_mobile.png') });

    await menuBtn.click();
    await mPage.waitForTimeout(250);
    await mPage.getByRole('button', { name: /Masuk Konsol Staf Pabrik/i }).click();
    await mPage.waitForTimeout(250);
    await mPage.getByRole('button', { name: /Super Admin/i }).click();
    await mPage.waitForTimeout(200);
    await mPage.getByRole('button', { name: /Masuk Konsol Stasiun/i }).click();
    await mPage.waitForTimeout(450);

    const mobileOverflowHub = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert(
      mobileOverflowHub.scrollWidth <= mobileOverflowHub.innerWidth + 1,
      `Mobile ERP Hub horizontal overflow: ${mobileOverflowHub.scrollWidth} > ${mobileOverflowHub.innerWidth}`
    );
    report.overflowChecks.push({ label: 'ERP Hub Light Mobile', ...mobileOverflowHub });
    assert(await mPage.getByRole('navigation', { name: 'Navigasi Cepat Mobile' }).isVisible(), 'MobileBottomNav not visible');
    await mPage.screenshot({ path: path.join(outDir, 'pw_erp_hub_mobile.png') });
    report.checks.push('Mobile (390x844) Portal + unclipped Menu >=44px + ERP Hub + Bottom Nav verified');

    await mobileCtx.close();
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
