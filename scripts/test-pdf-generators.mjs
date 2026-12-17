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

function loadGenerator(relPath) {
  const src = fs.readFileSync(path.join(repoRoot, relPath), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', transpiled);
  fn(mod.exports, require, mod);
  return mod.exports;
}

test('CertificateGenerator generates valid UTF-8 Polish PDF without Helvetica.afm', async () => {
  const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), 'zagroda-cert-test-'));
  process.env.CERTIFICATE_STORAGE_PATH = tmpOut;
  try {
    const { CertificateGenerator } = loadGenerator('lib/certificate-generator.ts');
    const gen = new CertificateGenerator();
    const { filePath } = await gen.generateCertificate({
      adoptionId: 'TESTCERT1',
      adopterName: 'Zażółć Gęślą Jaźń',
      alpacaName: 'Teddy',
      adoptionDate: '2026-12-17',
      tier: 'gold',
      locale: 'pl',
    });
    assert.ok(fs.existsSync(filePath), 'Certificate PDF missing');
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.subarray(0, 4).toString() === '%PDF', 'Not a valid PDF header');
    assert.ok(buf.length > 5000, `Certificate PDF unexpectedly small (${buf.length} bytes)`);
  } finally {
    delete process.env.CERTIFICATE_STORAGE_PATH;
    fs.rmSync(tmpOut, { recursive: true, force: true });
  }
});

test('VoucherGenerator generates valid PL/CS UTF-8 PDF without Helvetica.afm', async () => {
  const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), 'zagroda-voucher-test-'));
  process.env.VOUCHER_STORAGE_PATH = tmpOut;
  try {
    const { VoucherGenerator } = loadGenerator('lib/voucher-generator.ts');
    const gen = new VoucherGenerator();
    const { filePath } = await gen.generateVoucher({
      code: 'ALPACA-TEST01',
      amount: 30000,
      currency: 'PLN',
      buyerName: 'Łukasz Żółć',
      recipientName: 'Ludvík Dvořák',
      personalMessage: 'Wesołych Świąt i szczęśliwego Nowego Roku!',
      expiryDate: '2027-12-17',
    });
    assert.ok(fs.existsSync(filePath), 'Voucher PDF missing');
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.subarray(0, 4).toString() === '%PDF', 'Not a valid PDF header');
    assert.ok(buf.length > 5000, `Voucher PDF unexpectedly small (${buf.length} bytes)`);
  } finally {
    delete process.env.VOUCHER_STORAGE_PATH;
    fs.rmSync(tmpOut, { recursive: true, force: true });
  }
});
