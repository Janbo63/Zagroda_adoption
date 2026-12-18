import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import Stripe from 'stripe';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const baseRequire = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const fullPath = path.join(repoRoot, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const customRequire = (spec) => {
    if (spec.startsWith('@/')) {
      const target = spec.slice(2);
      if (fs.existsSync(path.join(repoRoot, `${target}.ts`))) {
        return loadTsModule(`${target}.ts`);
      }
      return baseRequire(path.join(repoRoot, target));
    }
    return baseRequire(spec);
  };
  const fn = new Function('exports', 'require', 'module', transpiled);
  fn(mod.exports, customRequire, mod);
  return mod.exports;
}

test('getAdminRecipients always enforces jan@ & fura.dorota@wp.pl and strips dead info@', () => {
  const prevAdmin = process.env.ADMIN_EMAIL;
  process.env.ADMIN_EMAIL = 'info@zagrodaalpakoterapii.com, custom@example.com, JAN@FUTURESOLUTIONSJF.COM';
  try {
    const { getAdminRecipients } = loadTsModule('lib/email-service.ts');
    const resolved = getAdminRecipients('info@zagrodaalpakoterapii.com');
    const list = resolved.split(',').map((s) => s.toLowerCase());
    assert.ok(list.includes('jan@futuresolutionsjf.com'), 'Missing jan@futuresolutionsjf.com');
    assert.ok(list.includes('fura.dorota@wp.pl'), 'Missing fura.dorota@wp.pl');
    assert.ok(!list.includes('info@zagrodaalpakoterapii.com'), 'Dead info@ address leaked');
    assert.equal(list.filter((x) => x === 'jan@futuresolutionsjf.com').length, 1, 'Duplicate jan@ email');
  } finally {
    if (prevAdmin === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = prevAdmin;
  }
});

test('EmailService dispatches purchase attempts, adoptions, vouchers (with & without PDF), and bookings to jan@ & dorota', async () => {
  const { emailService } = loadTsModule('lib/email-service.ts');
  const sent = [];
  emailService.transporter = {
    sendMail: async (opts) => {
      sent.push(opts);
      return { messageId: `<mock-${sent.length}@test>` };
    },
    verify: async () => true,
  };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zagroda-mail-test-'));
  const dummyPdf = path.join(tmpDir, 'dummy.pdf');
  fs.writeFileSync(dummyPdf, '%PDF-1.4\n%test\n');

  try {
    assert.equal(
      await emailService.sendPurchaseAttemptToAdmin({
        flow: 'voucher',
        stage: 'attempt_started',
        amountDisplay: '100 EUR',
        customerEmail: 'guest@example.com',
        reference: 'ALPACA-TEST99',
        summary: 'Gift Voucher checkout started (ALPACA-TEST99)',
        details: { Locale: 'cs', 'Recipient Name': 'Ludvík' },
        stripeId: 'cs_test_123',
      }),
      true
    );

    assert.equal(
      await emailService.sendAdoptionToAdmin({
        adopterName: 'Ewelina Chilmon',
        adopterEmail: 'ewelinachilmon@wp.pl',
        alpacaName: 'Teddy',
        tier: 'gold',
        amount: 99900,
        pdfPath: dummyPdf,
      }),
      true
    );

    // Without PDF (verifies admin still gets notified even if PDF generation crashes)
    assert.equal(
      await emailService.sendVoucherToAdmin({
        voucherCode: 'ALPACA-NOPDF',
        amount: 10000,
        currency: 'EUR',
        buyerName: 'Filip Wanderer',
        buyerEmail: 'filip@example.com',
        customerEmailSent: false,
      }),
      true
    );

    // With PDF
    assert.equal(
      await emailService.sendVoucherToAdmin({
        voucherCode: 'ALPACA-WITHPDF',
        amount: 30000,
        currency: 'PLN',
        buyerName: 'Jan Kowalski',
        buyerEmail: 'jan.k@example.com',
        customerEmailSent: true,
        pdfPath: dummyPdf,
      }),
      true
    );

    assert.equal(
      await emailService.sendBookingToAdmin({
        bookingRef: 'ZAP-TEST01',
        roomName: 'Forest Apartment',
        checkIn: '2027-01-15',
        checkOut: '2027-01-17',
        nights: 2,
        guestName: 'Test Guest',
        guestEmail: 'guest@example.com',
        guestPhone: '+48123456789',
        adults: 2,
        childrenCount: 0,
        totalPLN: 720,
        depositPLN: 72,
        balancePLN: 648,
        paidCurrency: 'PLN',
        paidDepositDisplay: 72,
        balanceDisplay: 648,
      }),
      true
    );

    assert.equal(sent.length, 5);
    for (const msg of sent) {
      const to = String(msg.to).toLowerCase();
      assert.ok(to.includes('jan@futuresolutionsjf.com'), `Missing jan@ in ${msg.subject}`);
      assert.ok(to.includes('fura.dorota@wp.pl'), `Missing fura.dorota@wp.pl in ${msg.subject}`);
    }
    assert.ok(!sent[2].attachments, 'No-PDF voucher admin alert should not require attachments');
    assert.equal(sent[3].attachments?.length, 1, 'With-PDF voucher admin alert should attach PDF');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Stripe signed webhook replay validates completed, failed, and expired payloads', () => {
  const stripe = new Stripe('sk_test_dummy_key_for_signature_test', { apiVersion: '2026-01-28.clover' });
  const secret = 'whsec_test_money_path_qa_secret_12345';

  const eventTypes = [
    'checkout.session.completed',
    'payment_intent.succeeded',
    'payment_intent.payment_failed',
    'checkout.session.expired',
  ];

  for (const type of eventTypes) {
    const payload = JSON.stringify({
      id: `evt_test_${type.replace(/\./g, '_')}`,
      object: 'event',
      type,
      data: { object: { id: 'obj_test_1', metadata: { locale: 'pl' } } },
    });
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    const verified = stripe.webhooks.constructEvent(payload, header, secret);
    assert.equal(verified.type, type);
  }
});
