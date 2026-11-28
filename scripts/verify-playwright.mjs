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
  const pageErrors = [];
  const report = { executablePath, baseUrl: BASE_URL, checks: [], overflowChecks: [] };

  try {
    // =========================================================================
    // 1. DESKTOP (1440x900) - PORTAL + LIGHT/DARK + LOGIN + ERP SCREENS
    // =========================================================================
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore network errors from optional local hardware bridges (5000/5001) during browser E2E
        if (!text.includes('localhost:500') && !text.includes('127.0.0.1:500') && !text.includes('ERR_CONNECTION_REFUSED')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });

    // First-paint Hero check (must be immediately visible opacity 1)
    const h1Text = await page.locator('h1').first().textContent();
    assert(h1Text && h1Text.includes('Ijen'), `Hero H1 unexpected: ${h1Text}`);
    const h1Opacity = await page.locator('h1').first().evaluate((el) => getComputedStyle(el).opacity);
    assert(Number(h1Opacity) === 1, `Hero H1 opacity must be 1 immediately, got ${h1Opacity}`);
    const ctaBg = await page.getByRole('link', { name: /Lihat Koleksi Beras/i }).evaluate((el) => getComputedStyle(el).backgroundColor);
    assert(ctaBg && ctaBg !== 'rgba(0, 0, 0, 0)' && ctaBg !== 'transparent', `Primary CTA lost brand background: ${ctaBg}`);
    report.checks.push(`Hero immediately visible (opacity 1) with rendered brand CTA fill (${ctaBg})`);

    // Interactive Grain Switcher tabs
    await page.getByRole('tab', { name: 'Pulau Pandan' }).click();
    await page.waitForTimeout(250);
    const activeTabHeading = await page.locator('section').first().locator('h2').textContent();
    assert(activeTabHeading?.includes('Pulau Pandan'), `Expected Pulau Pandan in hero card, got ${activeTabHeading}`);
    await page.getByRole('tab', { name: 'Cap Putri Thailand' }).click();
    await page.waitForTimeout(250);
    report.checks.push('Hero Grain Switcher tabs update variant smoothly');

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
    await page.waitForTimeout(400);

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
    // 2. MOBILE (390x844) - RESPONSIVE OVERFLOW, MENU BUTTON (>=44px), BOTTOM NAV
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
    assert(menuBox && menuBox.height >= 44, `Mobile Menu button tap target < 44px: ${menuBox?.height}`);
    await mPage.screenshot({ path: path.join(outDir, 'pw_portal_light_mobile.png') });

    // Open mobile menu and log in
    await menuBtn.click();
    await mPage.waitForTimeout(250);
    await mPage.getByRole('button', { name: /Masuk Konsol Staf Pabrik/i }).click();
    await mPage.waitForTimeout(250);
    await mPage.getByRole('button', { name: /Super Admin/i }).click();
    await mPage.waitForTimeout(200);
    await mPage.getByRole('button', { name: /Masuk Konsol Stasiun/i }).click();
    await mPage.waitForTimeout(400);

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
    report.checks.push('Mobile (390x844) Portal + Menu >=44px + ERP Hub + Bottom Nav verified cleanly');

    await mobileCtx.close();
  } finally {
    await browser.close();
  }

  assert(pageErrors.length === 0, `Uncaught page errors: ${pageErrors.join(' | ')}`);
  assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(' | ')}`);

  console.log(JSON.stringify({ status: 'PASS', ...report }, null, 2));
}

run().catch((err) => {
  console.error('E2E VERIFICATION FAILED:', err);
  process.exit(1);
});
