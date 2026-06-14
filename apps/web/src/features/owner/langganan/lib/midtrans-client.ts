/**
 * Loader + tokenisasi kartu client-side memakai Midtrans.js (Core API 3DS). Hanya clientKey (publik)
 * yang dipakai di browser — serverKey tetap di server. Bila script tak termuat (mis. offline), helper
 * balik token placeholder; gateway server akan fallback ke simulator mock (lihat midtrans-gateway).
 * `apiBaseUrl` (host endpoint Midtrans) DISEDIAKAN BE/mock — FE tak menurunkan/hardcode URL sendiri.
 */

interface CardData {
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvv: string;
}

interface MidtransNew3ds {
  getCardToken: (
    card: { card_number: string; card_exp_month: string; card_exp_year: string; card_cvv: string },
    callbacks: { onSuccess: (r: { status_code: string; token_id: string }) => void; onFailure: (r: unknown) => void },
  ) => void;
  authenticate: (
    redirectUrl: string,
    callbacks: {
      performAuthentication: (url: string) => void;
      onSuccess: (r: unknown) => void;
      onFailure: (r: unknown) => void;
      onPending: (r: unknown) => void;
    },
  ) => void;
}

declare global {
  interface Window {
    MidtransNew3ds?: MidtransNew3ds;
  }
}

const SCRIPT_ID = "midtrans-new-3ds";

/** Muat Midtrans.js sekali (idempoten). Resolve true bila global tersedia. `apiBaseUrl` dari BE/mock. */
export function loadMidtransScript(clientKey: string, apiBaseUrl: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.MidtransNew3ds) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(!!window.MidtransNew3ds));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.src = `${apiBaseUrl}/v2/assets/js/midtrans-new-3ds.min.js`;
    s.setAttribute("data-client-key", clientKey);
    s.onload = () => resolve(!!window.MidtransNew3ds);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

/** Tokenisasi kartu → token_id. Fallback "mock-card-token" bila Midtrans.js tak tersedia. */
export async function getCardToken(card: CardData, clientKey: string, apiBaseUrl: string): Promise<string> {
  const ready = await loadMidtransScript(clientKey, apiBaseUrl);
  if (!ready || !window.MidtransNew3ds) return "mock-card-token";
  return new Promise((resolve, reject) => {
    window.MidtransNew3ds!.getCardToken(
      {
        card_number: card.cardNumber.replace(/\s/g, ""),
        card_exp_month: card.expMonth,
        card_exp_year: card.expYear,
        card_cvv: card.cvv,
      },
      {
        onSuccess: (r) => resolve(r.token_id),
        onFailure: (r) => reject(new Error(`Tokenisasi kartu gagal: ${JSON.stringify(r)}`)),
      },
    );
  });
}
