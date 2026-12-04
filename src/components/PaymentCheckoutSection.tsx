import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { PaymentMethod } from "../types/domner";
import {
  buildKhqrPaymentPayload,
  formatCardExpiry,
  formatVisaCardNumber,
} from "../utils/payment";

interface PaymentCheckoutSectionProps {
  method: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
  amountUsd: number;
  referencePreview: string;
  cardholderName: string;
  onCardholderNameChange: (v: string) => void;
  cardNumber: string;
  onCardNumberChange: (v: string) => void;
  expiry: string;
  onExpiryChange: (v: string) => void;
  cvv: string;
  onCvvChange: (v: string) => void;
  qrConfirmed: boolean;
  onQrConfirmedChange: (v: boolean) => void;
  errors: Record<string, string>;
}

export function PaymentCheckoutSection({
  method,
  onMethodChange,
  amountUsd,
  referencePreview,
  cardholderName,
  onCardholderNameChange,
  cardNumber,
  onCardNumberChange,
  expiry,
  onExpiryChange,
  cvv,
  onCvvChange,
  qrConfirmed,
  onQrConfirmedChange,
  errors,
}: PaymentCheckoutSectionProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [secondsLeft, setSecondsLeft] = useState<number>(600);

  const payload = buildKhqrPaymentPayload({
    reference: referencePreview,
    amountUsd,
  });

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      width: 196,
      margin: 1,
      color: {
        dark: "#173D2D",
        light: "#FBF9F5",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [payload]);

  useEffect(() => {
    if (method !== "qr") return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [method]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="pt-3 border-t border-[#173D2D]/12 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#556159]">
          Payment Method
        </span>
        <span className="text-xs text-[#556159] tabular-nums">
          Total: <strong className="text-[#173D2D]">${amountUsd.toFixed(2)}</strong>
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Choose payment method"
        className="grid grid-cols-2 gap-2 p-1 bg-[#F7F5F0] border border-[#173D2D]/12 rounded-md"
      >
        <button
          type="button"
          role="tab"
          aria-selected={method === "visa"}
          onClick={() => onMethodChange("visa")}
          className={`h-9 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${
            method === "visa"
              ? "bg-[#173D2D] text-[#FBF9F5]"
              : "text-[#556159] hover:text-[#173D2D]"
          }`}
        >
          Visa Card
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={method === "qr"}
          onClick={() => onMethodChange("qr")}
          className={`h-9 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${
            method === "qr"
              ? "bg-[#173D2D] text-[#FBF9F5]"
              : "text-[#556159] hover:text-[#173D2D]"
          }`}
        >
          QR Code (KHQR)
        </button>
      </div>

      {method === "visa" ? (
        <div className="p-4 bg-[#F7F5F0] border border-[#173D2D]/12 rounded-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#556159]">
              Pay securely with Visa Debit or Credit
            </span>
            <span className="text-xs font-bold tracking-widest text-[#173D2D] border border-[#173D2D]/25 px-2 py-0.5 rounded">
              VISA
            </span>
          </div>

          <div>
            <label
              htmlFor="visa-cardholder"
              className="block text-xs font-semibold text-[#556159] mb-1"
            >
              Cardholder Name
            </label>
            <input
              id="visa-cardholder"
              type="text"
              value={cardholderName}
              onChange={(e) => onCardholderNameChange(e.target.value)}
              placeholder="Sovannary Sok"
              autoComplete="cc-name"
              className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E]"
            />
            {errors.cardholderName && (
              <p className="mt-1 text-xs text-[#9A3412]">
                {errors.cardholderName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="visa-number"
              className="block text-xs font-semibold text-[#556159] mb-1"
            >
              Visa Card Number
            </label>
            <input
              id="visa-number"
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={(e) =>
                onCardNumberChange(formatVisaCardNumber(e.target.value))
              }
              placeholder="4111 1111 1111 4242"
              autoComplete="cc-number"
              maxLength={19}
              className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] tabular-nums"
            />
            {errors.cardNumber && (
              <p className="mt-1 text-xs text-[#9A3412]">{errors.cardNumber}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="visa-expiry"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                Expiry (MM/YY)
              </label>
              <input
                id="visa-expiry"
                type="text"
                inputMode="numeric"
                value={expiry}
                onChange={(e) =>
                  onExpiryChange(formatCardExpiry(e.target.value))
                }
                placeholder="12/28"
                autoComplete="cc-exp"
                maxLength={5}
                className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] tabular-nums"
              />
              {errors.expiry && (
                <p className="mt-1 text-xs text-[#9A3412]">{errors.expiry}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="visa-cvv"
                className="block text-xs font-semibold text-[#556159] mb-1"
              >
                CVV
              </label>
              <input
                id="visa-cvv"
                type="password"
                inputMode="numeric"
                value={cvv}
                onChange={(e) =>
                  onCvvChange(e.target.value.replace(/\D/g, "").slice(0, 3))
                }
                placeholder="•••"
                autoComplete="cc-csc"
                maxLength={3}
                className="w-full h-10 px-3 bg-[#FBF9F5] border border-[#173D2D]/18 rounded-md text-sm text-[#1A241E] tabular-nums"
              />
              {errors.cvv && (
                <p className="mt-1 text-xs text-[#9A3412]">{errors.cvv}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-[#F7F5F0] border border-[#173D2D]/12 rounded-md">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="shrink-0 bg-[#FBF9F5] border border-[#173D2D]/20 rounded-md overflow-hidden w-[164px]">
              <div className="bg-[#9A1B26] text-[#FBF9F5] text-center py-1 text-[11px] font-bold tracking-[0.18em]">
                KHQR
              </div>
              <div className="p-2 flex flex-col items-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`KHQR payment QR code for ${referencePreview}`}
                    className="w-36 h-36"
                  />
                ) : (
                  <div className="w-36 h-36 flex items-center justify-center text-xs text-[#556159]">
                    Generating QR...
                  </div>
                )}
                <span className="mt-1 text-[10px] font-semibold text-[#173D2D] tabular-nums">
                  USD ${amountUsd.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs text-[#556159]">
              <div className="font-semibold text-[#173D2D] text-sm">
                Scan with Bakong or any KHQR banking app
              </div>
              <p className="leading-relaxed">
                Merchant: <strong className="text-[#173D2D]">DOMNER CAMBODIA</strong>
                <br />
                Ref: <span className="tabular-nums font-medium">{referencePreview}</span> ·
                Expires in <span className="tabular-nums font-semibold">{mins}:{secs}</span>
              </p>

              <label className="flex items-start gap-2 pt-1 text-[#173D2D] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={qrConfirmed}
                  onChange={(e) => onQrConfirmedChange(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#173D2D]"
                />
                <span>I have scanned the KHQR code and completed payment</span>
              </label>
              {errors.qrConfirmed && (
                <p className="text-xs text-[#9A3412]">{errors.qrConfirmed}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
