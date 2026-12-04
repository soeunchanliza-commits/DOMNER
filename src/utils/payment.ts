export interface VisaCardInput {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  now?: Date;
}

export function formatVisaCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatCardExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidLuhn(cardDigits: string): boolean {
  if (!/^\d{13,19}$/.test(cardDigits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = cardDigits.length - 1; i >= 0; i -= 1) {
    let digit = Number(cardDigits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function validateVisaCard(input: VisaCardInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const digits = input.cardNumber.replace(/\D/g, "");

  if (input.cardholderName.trim().length < 2) {
    errors.cardholderName = "Enter the name shown on the Visa card.";
  }

  if (!digits.startsWith("4")) {
    errors.cardNumber = "Visa card numbers must start with 4.";
  } else if (digits.length !== 16) {
    errors.cardNumber = "Enter a 16-digit Visa card number.";
  } else if (!isValidLuhn(digits)) {
    errors.cardNumber = "Card number check failed. Please verify the digits.";
  }

  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(input.expiry.trim());
  if (!expiryMatch) {
    errors.expiry = "Use MM/YY format.";
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    const now = input.now ?? new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (month < 1 || month > 12) {
      errors.expiry = "Month must be 01–12.";
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = "Card expiry date is in the past.";
    }
  }

  if (!/^\d{3}$/.test(input.cvv.trim())) {
    errors.cvv = "Enter the 3-digit CVV.";
  }

  return errors;
}

export function maskVisaLast4(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, "");
  const last4 = digits.slice(-4) || "0000";
  return `Visa •••• ${last4}`;
}

function tlv(tag: string, value: string): string {
  const len = String(value.length).padStart(2, "0");
  return `${tag}${len}${value}`;
}

export function buildKhqrPaymentPayload(params: {
  reference: string;
  amountUsd: number;
  merchantName?: string;
  city?: string;
}): string {
  const merchant = (params.merchantName ?? "DOMNER CAMBODIA").slice(0, 25);
  const city = (params.city ?? "Phnom Penh").slice(0, 15);
  const amount = Math.max(0.01, params.amountUsd).toFixed(2);

  // EMVCo / KHQR-inspired structured QR payload (USD currency code 840, Cambodia KH)
  const payload = [
    tlv("00", "01"),
    tlv("01", "12"),
    tlv("29", tlv("00", "domner.kh@bakong") + tlv("01", params.reference)),
    tlv("52", "4722"),
    tlv("53", "840"),
    tlv("54", amount),
    tlv("58", "KH"),
    tlv("59", merchant),
    tlv("60", city),
    tlv("62", tlv("01", params.reference)),
  ].join("");

  return `${payload}6304DOMN`;
}
