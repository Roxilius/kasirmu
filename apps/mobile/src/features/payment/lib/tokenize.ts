/**
 * Tokenisasi kartu DI DEVICE memakai clientKey (publik) langsung ke Midtrans `/v2/token` — serverKey
 * TIDAK pernah ada di device. `apiBaseUrl` & `clientKey` DISEDIAKAN BE/mock (config publik Midtrans);
 * FE tak menurunkan URL sendiri. Balik `token_id` untuk dikirim ke server (charge). Fallback
 * "mock-card-token" bila gagal/offline (server mock akan menyimulasikan paid).
 */
export interface CardInput {
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvv: string;
}

export async function getCardToken(card: CardInput, clientKey: string, apiBaseUrl: string): Promise<string> {
  if (!clientKey || !apiBaseUrl) return "mock-card-token";
  const params = new URLSearchParams({
    client_key: clientKey,
    card_number: card.cardNumber.replace(/\s/g, ""),
    card_exp_month: card.expMonth,
    card_exp_year: card.expYear,
    card_cvv: card.cvv,
  });
  try {
    const res = await fetch(`${apiBaseUrl}/v2/token?${params.toString()}`, {
      headers: { Accept: "application/json" },
    });
    const json = (await res.json()) as { status_code?: string; token_id?: string };
    if (!res.ok || !json.token_id) throw new Error(`Tokenisasi gagal (${json.status_code ?? res.status})`);
    return json.token_id;
  } catch {
    return "mock-card-token";
  }
}
