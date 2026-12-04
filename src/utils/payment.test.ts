import test from "node:test";
import assert from "node:assert/strict";
import {
  buildKhqrPaymentPayload,
  formatCardExpiry,
  formatVisaCardNumber,
  isValidLuhn,
  maskVisaLast4,
  validateVisaCard,
} from "./payment";

test("formatVisaCardNumber formats 16 digits in groups of 4", () => {
  assert.equal(
    formatVisaCardNumber("4111111111111111"),
    "4111 1111 1111 1111"
  );
  assert.equal(formatCardExpiry("1228"), "12/28");
});

test("isValidLuhn validates standard Visa test card numbers", () => {
  assert.equal(isValidLuhn("4111111111111111"), true);
  assert.equal(isValidLuhn("4111111111111112"), false);
});

test("validateVisaCard accepts valid Visa details and rejects non-Visa or expired", () => {
  const ok = validateVisaCard({
    cardholderName: "Sovannary Sok",
    cardNumber: "4111 1111 1111 1111",
    expiry: "12/28",
    cvv: "421",
    now: new Date("2026-12-04T00:00:00Z"),
  });
  assert.deepEqual(ok, {});

  const bad = validateVisaCard({
    cardholderName: "A",
    cardNumber: "5111 1111 1111 1111",
    expiry: "01/24",
    cvv: "1",
    now: new Date("2026-12-04T00:00:00Z"),
  });
  assert.ok(bad.cardholderName);
  assert.ok(bad.cardNumber);
  assert.ok(bad.expiry);
  assert.ok(bad.cvv);
});

test("maskVisaLast4 masks card number to last 4 digits only", () => {
  assert.equal(maskVisaLast4("4111 1111 1111 4242"), "Visa •••• 4242");
});

test("buildKhqrPaymentPayload encodes Cambodia USD reference and amount", () => {
  const payload = buildKhqrPaymentPayload({
    reference: "DOM-2612-108",
    amountUsd: 88,
  });
  assert.ok(payload.includes("DOMNER CAMBODIA"));
  assert.ok(payload.includes("DOM-2612-108"));
  assert.ok(payload.includes("88.00"));
  assert.ok(payload.includes("5802KH"));
});
