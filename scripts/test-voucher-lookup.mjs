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

function loadVoucherModules() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zagroda-voucher-test-'));
  const files = ['lib/currency.ts', 'lib/voucher-server.ts', 'lib/zoho-booking.ts'];

  const state = {
    searchCalls: [],
    requestCalls: [],
    updateCalls: [],
    searchHandler: async () => ({ data: [] }),
    requestHandler: async () => ({ data: [] }),
    updateHandler: async () => ({ data: [] }),
  };

  const zohoMockSource = `
    const state = globalThis.__zagrodaVoucherTestState;
    exports.zoho = {
      searchRecord: async (moduleName, criteria) => {
        state.searchCalls.push({ moduleName, criteria });
        return state.searchHandler(moduleName, criteria);
      },
      request: async (endpoint, options) => {
        state.requestCalls.push({ endpoint, options });
        return state.requestHandler(endpoint, options);
      },
      updateRecord: async (moduleName, recordId, data) => {
        state.updateCalls.push({ moduleName, recordId, data });
        return state.updateHandler(moduleName, recordId, data);
      },
      createOrFindContact: async () => null,
      createRecord: async () => ({ data: [] }),
    };
  `;
  fs.writeFileSync(path.join(tmpDir, 'zoho.cjs'), zohoMockSource);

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
    const js = out.outputText
      .replace(/require\("\.\/zoho"\)/g, 'require("./zoho.cjs")')
      .replace(/require\("\.\/currency"\)/g, 'require("./currency.cjs")')
      .replace(/require\("\.\/voucher-server"\)/g, 'require("./voucher-server.cjs")');
    fs.writeFileSync(path.join(tmpDir, path.basename(rel).replace(/\.ts$/, '.cjs')), js);
  }

  globalThis.__zagrodaVoucherTestState = state;
  const voucherServer = require(path.join(tmpDir, 'voucher-server.cjs'));
  const zohoBooking = require(path.join(tmpDir, 'zoho-booking.cjs'));

  return {
    voucherServer,
    zohoBooking,
    state,
    cleanup: () => {
      delete globalThis.__zagrodaVoucherTestState;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

function isoOffsetDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

test('validateVoucherCode searches Name & Voucher_Name (never Voucher_Code) and normalizes Percentage', async () => {
  const { voucherServer, state, cleanup } = loadVoucherModules();
  try {
    state.searchHandler = async (_mod, criteria) => {
      if (criteria === '(Name:equals:ALPACA-PROMO1)') {
        return {
          data: [{
            id: '1001',
            Name: 'ALPACA-PROMO1',
            Status: 'Active',
            Discount_Type: 'Percentage',
            Discount_Value: 15,
            Expiration_Date: isoOffsetDays(30),
            Description: 'Winter promo',
          }],
        };
      }
      return { data: [] };
    };

    const res = await voucherServer.validateVoucherCode('alpaca-promo1');
    assert.equal(res.valid, true);
    assert.equal(res.code, 'ALPACA-PROMO1');
    assert.equal(res.discountType, 'PERCENT');
    assert.equal(res.discountValue, 15);
    assert.ok(state.searchCalls.every((c) => !c.criteria.includes('Voucher_Code')));
  } finally {
    cleanup();
  }
});

test('validateVoucherCode finds Voucher_Name and converts EUR Fixed Amount to PLN', async () => {
  const { voucherServer, state, cleanup } = loadVoucherModules();
  try {
    state.searchHandler = async (_mod, criteria) => {
      if (criteria === '(Voucher_Name:equals:ALPACA-EUR50)') {
        return {
          data: [{
            id: '1002',
            Name: 'ALPACA-1099',
            Voucher_Name: 'ALPACA-EUR50',
            Status: 'Active',
            Discount_Type: 'Fixed Amount',
            Discount_Value: 50,
            Discount_Currency: 'EUR',
            Expiration_Date: isoOffsetDays(60),
            Max_Uses: 1,
            Used_Count: 0,
          }],
        };
      }
      return { data: [] };
    };

    const res = await voucherServer.validateVoucherCode('ALPACA-EUR50');
    assert.equal(res.valid, true);
    assert.equal(res.discountType, 'FIXED');
    assert.equal(res.discountValue, Math.round(50 / 0.234));
    assert.ok(state.searchCalls.every((c) => !c.criteria.includes('Voucher_Code')));
  } finally {
    cleanup();
  }
});

test('validateVoucherCode falls back to legacy Description token when Name/Voucher_Name miss', async () => {
  const { voucherServer, state, cleanup } = loadVoucherModules();
  try {
    state.requestHandler = async () => ({
      data: [{
        id: '1003',
        Name: 'ALPACA-1005',
        Status: 'Active',
        Discount_Type: 'Fixed Amount',
        Discount_Value: 200,
        Discount_Currency: 'PLN',
        Description: 'Voucher Code: ALPACA-LEG99',
        Expiration_Date: isoOffsetDays(10),
      }],
    });

    const res = await voucherServer.validateVoucherCode('alpaca-leg99');
    assert.equal(res.valid, true);
    assert.equal(res.discountType, 'FIXED');
    assert.equal(res.discountValue, 200);
    assert.equal(state.requestCalls.length, 1);
  } finally {
    cleanup();
  }
});

test('validateVoucherCode rejects malformed/injection codes without calling Zoho', async () => {
  const { voucherServer, state, cleanup } = loadVoucherModules();
  try {
    const res = await voucherServer.validateVoucherCode('BAD)or(Name:equals:ALPACA-1003');
    assert.equal(res.valid, false);
    assert.equal(res.error, 'Voucher code not found');
    assert.equal(state.searchCalls.length, 0);
    assert.equal(state.requestCalls.length, 0);
  } finally {
    cleanup();
  }
});

test('validateVoucherCode enforces Status, Max_Uses, Valid_From, Expiration_Date, and Discount_Value', async () => {
  const { voucherServer, state, cleanup } = loadVoucherModules();
  try {
    let currentRecord = null;
    state.searchHandler = async () => ({ data: currentRecord ? [currentRecord] : [] });

    currentRecord = { id: '1', Status: 'Used', Discount_Type: 'Fixed Amount', Discount_Value: 100 };
    assert.equal((await voucherServer.validateVoucherCode('TEST-USED')).error, 'This voucher has already been used');

    currentRecord = { id: '2', Status: 'Redeemed', Discount_Type: 'Fixed Amount', Discount_Value: 100 };
    assert.equal((await voucherServer.validateVoucherCode('TEST-REDEEMED')).error, 'This voucher has already been used');

    currentRecord = { id: '3', Status: 'Active', Max_Uses: 1, Used_Count: 1, Discount_Type: 'Fixed Amount', Discount_Value: 100 };
    assert.equal((await voucherServer.validateVoucherCode('TEST-MAXED')).error, 'This voucher has already been used');

    currentRecord = { id: '4', Status: 'Active', Valid_From: isoOffsetDays(5), Discount_Type: 'Fixed Amount', Discount_Value: 100 };
    assert.equal((await voucherServer.validateVoucherCode('TEST-FUTURE')).error, 'This voucher is not valid yet');

    currentRecord = { id: '5', Status: 'Active', Expiration_Date: isoOffsetDays(-1), Discount_Type: 'Fixed Amount', Discount_Value: 100 };
    assert.equal((await voucherServer.validateVoucherCode('TEST-EXPIRED')).error, 'This voucher has expired');

    currentRecord = { id: '6', Status: 'Active', Expiration_Date: isoOffsetDays(0), Discount_Type: 'Fixed Amount', Discount_Value: 100 };
    assert.equal((await voucherServer.validateVoucherCode('TEST-TODAY')).valid, true);

    currentRecord = { id: '7', Status: 'Active', Expiration_Date: isoOffsetDays(10), Discount_Type: 'Fixed Amount', Discount_Value: null };
    assert.equal((await voucherServer.validateVoucherCode('TEST-NOVAL')).error, 'This voucher has no discount value configured');
  } finally {
    cleanup();
  }
});

test('redeemVoucherInZoho updates real Zoho Vouchers fields only (Status, Used_Count, Description)', async () => {
  const { zohoBooking, state, cleanup } = loadVoucherModules();
  try {
    let mockVoucher = {
      id: '9001',
      Name: 'ALPACA-1010',
      Voucher_Name: 'ALPACA-XMAS1',
      Status: 'Active',
      Max_Uses: 1,
      Used_Count: 0,
      Description: 'Voucher Code: ALPACA-XMAS1',
    };
    state.searchHandler = async (_mod, criteria) =>
      criteria === '(Voucher_Name:equals:ALPACA-XMAS1)' ? { data: [mockVoucher] } : { data: [] };

    await zohoBooking.redeemVoucherInZoho('ALPACA-XMAS1', 'DEAL-777');
    assert.equal(state.updateCalls.length, 1);
    const payload = state.updateCalls[0].data;
    assert.equal(payload.Status, 'Used');
    assert.equal(payload.Used_Count, 1);
    assert.match(payload.Description, /Booking DEAL-777/);
    assert.equal('Redeemed_Date' in payload, false);
    assert.equal('Booking_Deal_ID' in payload, false);

    state.updateCalls.length = 0;
    mockVoucher = {
      id: '9002',
      Name: 'ALPACA-1011',
      Voucher_Name: 'ALPACA-MULTI',
      Status: 'Active',
      Max_Uses: 3,
      Used_Count: 1,
      Description: '',
    };
    state.searchHandler = async (_mod, criteria) =>
      criteria === '(Voucher_Name:equals:ALPACA-MULTI)' ? { data: [mockVoucher] } : { data: [] };

    await zohoBooking.redeemVoucherInZoho('ALPACA-MULTI', 'DEAL-888');
    assert.equal(state.updateCalls[0].data.Status, 'Active');
    assert.equal(state.updateCalls[0].data.Used_Count, 2);
  } finally {
    cleanup();
  }
});
