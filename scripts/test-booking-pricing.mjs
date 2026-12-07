import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

function loadPricingModule() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zagroda-pricing-test-'));
  const files = ['lib/currency.ts', 'lib/booking-pricing.ts'];

  for (const rel of files) {
    const src = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
    const rewritten = src.replace(/@\/lib\//g, './');
    const out = ts.transpileModule(rewritten, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    });
    const outPath = path.join(tmpDir, path.basename(rel).replace(/\.ts$/, '.cjs'));
    fs.writeFileSync(outPath, out.outputText.replace(/require\("\.\/currency"\)/g, 'require("./currency.cjs")'));
  }

  const mod = require(path.join(tmpDir, 'booking-pricing.cjs'));
  return { mod, cleanup: () => fs.rmSync(tmpDir, { recursive: true, force: true }) };
}

test('computeBookingPricing enforces authoritative PLN deposit & ignores client tampering', () => {
  const { mod, cleanup } = loadPricingModule();
  try {
    const pricing = mod.computeBookingPricing({ plnTotal: 1000, currency: 'PLN', voucher: null });
    assert.deepEqual(pricing, {
      originalPLNTotal: 1000,
      displayTotal: 1000,
      voucherAmount: 0,
      totalAmount: 1000,
      depositAmount: 100,
      balanceAmount: 900,
    });
  } finally {
    cleanup();
  }
});

test('computeBookingPricing applies PERCENT voucher identically to BookingWidget', () => {
  const { mod, cleanup } = loadPricingModule();
  try {
    const pricing = mod.computeBookingPricing({
      plnTotal: 1000,
      currency: 'PLN',
      voucher: { discountType: 'PERCENT', discountValue: 10 },
    });
    assert.equal(pricing.voucherAmount, 100);
    assert.equal(pricing.totalAmount, 900);
    assert.equal(pricing.depositAmount, 90);
    assert.equal(pricing.balanceAmount, 810);
  } finally {
    cleanup();
  }
});

test('computeBookingPricing applies FIXED voucher in PLN and converts for EUR', () => {
  const { mod, cleanup } = loadPricingModule();
  try {
    const plnPricing = mod.computeBookingPricing({
      plnTotal: 1000,
      currency: 'PLN',
      voucher: { discountType: 'FIXED', discountValue: 200 },
    });
    assert.equal(plnPricing.voucherAmount, 200);
    assert.equal(plnPricing.totalAmount, 800);
    assert.equal(plnPricing.depositAmount, 80);
    assert.equal(plnPricing.balanceAmount, 720);

    const eurPricing = mod.computeBookingPricing({
      plnTotal: 1000,
      currency: 'EUR',
      voucher: { discountType: 'FIXED', discountValue: 200 },
    });
    assert.equal(eurPricing.displayTotal, 234);
    assert.equal(eurPricing.voucherAmount, 47);
    assert.equal(eurPricing.totalAmount, 187);
    assert.equal(eurPricing.depositAmount, 19);
    assert.equal(eurPricing.balanceAmount, 168);
  } finally {
    cleanup();
  }
});

test('computeBookingPricing clamps oversized FIXED voucher safely to 0', () => {
  const { mod, cleanup } = loadPricingModule();
  try {
    const pricing = mod.computeBookingPricing({
      plnTotal: 300,
      currency: 'PLN',
      voucher: { discountType: 'FIXED', discountValue: 500 },
    });
    assert.equal(pricing.voucherAmount, 300);
    assert.equal(pricing.totalAmount, 0);
    assert.equal(pricing.depositAmount, 0);
    assert.equal(pricing.balanceAmount, 0);
  } finally {
    cleanup();
  }
});
