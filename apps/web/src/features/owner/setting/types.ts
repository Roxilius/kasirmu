// Tipe metode bayar = kanonik di @kasirmu/types (owner setting, dipakai bersama web & mobile).
import type { MidtransCredentials } from "@kasirmu/types";

/**
 * Midtrans POS in-store milik OWNER (DB owner `business_settings`) = base kredensial bersama.
 * Instance terpisah dari gateway langganan platform (admin `MidtransGatewayConfig` + merchantId).
 */
export type MidtransConfig = MidtransCredentials;
