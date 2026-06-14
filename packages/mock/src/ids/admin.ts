// Canonical mock IDs for admin/platform entities (SATU sumber, dipakai web admin).
// Primary keys (ID_*) = UUID. Kode bisnis (CODE_*/NO_*) = candidate key, bukan PK.

// ── Paket ────────────────────────────────────────────────────────
export const ID_PKG_STARTER  = "d72f8987-8d1c-4e7f-b0b3-c0e0a7642398";
export const ID_PKG_PRO      = "f7021cec-5723-4132-bfe9-1754fcd58ee2";
export const ID_PKG_ENT      = "02827dba-2528-4698-9342-864b3a002394";

export const CODE_PKG_STARTER = "PKG-STARTER";
export const CODE_PKG_PRO     = "PKG-PRO";
export const CODE_PKG_ENT     = "PKG-ENT";

// ── Owners ───────────────────────────────────────────────────────
export const ID_OWNER_BUDI   = "09d32fe7-3c36-4e35-a18a-2dc2ad4f84a5";
export const ID_OWNER_SITI   = "0c0210f1-dc56-49d0-89fb-91bbd144af69";
export const ID_OWNER_AHMAD  = "69d405eb-ee57-4474-bb41-0c1e36556ef9";
export const ID_OWNER_DEWI   = "b44da5a5-44f6-4d20-94ff-ec73847cde92";
export const ID_OWNER_RUDI   = "5ff4fb9f-7587-4c38-b535-d73ab8447bdd";
export const ID_OWNER_LINA   = "15300165-8370-4e1d-bbe7-18d283a0e7d4";
export const ID_OWNER_HENDRA = "74564061-3d44-414b-bcb9-911eab843ac6";
export const ID_OWNER_MAYA   = "6b6f0ece-bec3-494d-bf56-8678d66de040";

// ── Accounts (master.accounts — identitas/login terpusat semua role) ──
// PK akun login. Kasir: account.id ditautkan dari owner.kasirs.account_id (lihat kasir.ts).
export const ID_ACC_SUPERADMIN  = "9a000000-0000-4000-8000-000000000001";
export const ID_ACC_OWNER_DEMO  = "9a000000-0000-4000-8000-000000000002";
export const ID_ACC_KASIR_AHMAD = "9a000000-0000-4000-8000-000000000031";
export const ID_ACC_KASIR_SITI  = "9a000000-0000-4000-8000-000000000032";
export const ID_ACC_KASIR_RIZKY = "9a000000-0000-4000-8000-000000000033";
export const ID_ACC_KASIR_DEWI  = "9a000000-0000-4000-8000-000000000034";

// ── Subscriptions ────────────────────────────────────────────────
export const ID_SUB_001 = "7194e504-494b-4087-b01a-144bc34fa189";
export const ID_SUB_002 = "1ff470f6-8da5-467e-91e4-1364ec4aefed";
export const ID_SUB_003 = "48e075a3-af75-4646-8382-d3c652984fdb";
export const ID_SUB_004 = "4578f4f5-643a-44d3-8e65-59f1b9c07839";
export const ID_SUB_005 = "72c49e1f-b6a6-42b2-a581-0b8b4b8d15b6"; // cancelled
export const ID_SUB_006 = "ed6461bd-10c3-47f2-a272-b7010fd443bd";
export const ID_SUB_007 = "0eacf8c5-4a63-4a38-bf2c-4d3d8f3923fa";
export const ID_SUB_008 = "1eaabbf5-7b89-4b23-9b81-2005b658ba49"; // past_due

export const NO_SUB_001 = "SUB-2026-0001";
export const NO_SUB_002 = "SUB-2026-0002";
export const NO_SUB_003 = "SUB-2026-0003";
export const NO_SUB_004 = "SUB-2026-0004";
export const NO_SUB_005 = "SUB-2026-0005";
export const NO_SUB_006 = "SUB-2026-0006";
export const NO_SUB_007 = "SUB-2026-0007";
export const NO_SUB_008 = "SUB-2026-0008";

// ── Invoices ─────────────────────────────────────────────────────
export const ID_INV_0598 = "36b3498b-9685-47f5-ade8-5b6f57681a06";
export const ID_INV_0594 = "4b791e0c-b24e-420a-94b4-4f6b0e8ee0c7";
export const ID_INV_0588 = "39a06364-831d-4e05-b2d3-4c54b7323dae";
export const ID_INV_0584 = "ee98e40c-2570-4af6-a0f9-529e22454536";
export const ID_INV_0582 = "57fde646-403f-40f2-9eda-d5ff00113b44";
export const ID_INV_0579 = "4d2d333f-fe9d-4e4a-ba77-90ed7ed2cd6c";
export const ID_INV_0571 = "a1a64a67-9759-49d8-bca5-3e54f2286a48";
export const ID_INV_0569 = "d33bf4c8-8e94-464b-93ab-5377914017c1";
export const ID_INV_0562 = "109a4d94-f80c-492f-84d8-2656cd9863cf";
export const ID_INV_0558 = "4c7644e0-d2bd-4e40-8322-822f424840de";
export const ID_INV_0450 = "b7abdb4d-b6ea-41d1-ad8c-883c8d0444f6";
export const ID_INV_0438 = "e3a12c7a-46e9-452e-b9a2-e21c173a876b";
export const ID_INV_0314 = "9a839fe9-2f23-4704-94af-5bf771e68341";
export const ID_INV_0302 = "5ae2ec67-5ea9-4dc7-98cc-ab63771b294c";
export const ID_INV_0166 = "2dde225d-a2ee-4308-b6ad-f6ca1c752413";
export const ID_INV_0028 = "ecdf624e-3108-4fb3-93b9-7a439b97224d";
export const ID_INV_1842 = "46d87007-a3a0-449c-adbb-d72f6c9266c5";

export const NO_INV_0598 = "INV-2026-0598";
export const NO_INV_0594 = "INV-2026-0594";
export const NO_INV_0588 = "INV-2026-0588";
export const NO_INV_0584 = "INV-2026-0584";
export const NO_INV_0582 = "INV-2026-0582";
export const NO_INV_0579 = "INV-2026-0579";
export const NO_INV_0571 = "INV-2026-0571";
export const NO_INV_0569 = "INV-2026-0569";
export const NO_INV_0562 = "INV-2026-0562";
export const NO_INV_0558 = "INV-2026-0558";
export const NO_INV_0450 = "INV-2026-0450";
export const NO_INV_0438 = "INV-2026-0438";
export const NO_INV_0314 = "INV-2026-0314";
export const NO_INV_0302 = "INV-2026-0302";
export const NO_INV_0166 = "INV-2026-0166";
export const NO_INV_0028 = "INV-2026-0028";
export const NO_INV_1842 = "INV-2025-1842";

// ── Payments ─────────────────────────────────────────────────────
export const ID_PAY_0598 = "95fdebc5-27bd-4bfd-9a2f-ff64457cb15e"; // failed
export const ID_PAY_0594 = "9ef8bf93-8383-4a27-b14e-d21ebfc7c8ea"; // refunded
export const ID_PAY_0588 = "c7dc4f1d-49db-43a9-bf84-8cc1216412d9"; // succeeded
export const ID_PAY_0584 = "f7aa9917-49e7-493d-8de2-56d70d34b5b4"; // succeeded
export const ID_PAY_0582 = "ef06f470-3410-4d81-8d2d-5feff29fb5b3"; // succeeded
export const ID_PAY_0579 = "8e699e55-1a6a-4ee3-8245-b23fa98a0ab7"; // failed
export const ID_PAY_0571 = "99f882d4-3941-4158-b894-25ae45b27e9a"; // pending
export const ID_PAY_0569 = "67349424-9991-46de-a1a8-b1040d6f9fbe"; // partially_refunded
export const ID_PAY_0562 = "eecc4fbf-2073-49b5-ac2a-171ac43a198b"; // failed
export const ID_PAY_0558 = "66f24dc9-95c4-4071-94f1-ccbb599b2e2d"; // succeeded

export const NO_PAY_0598 = "PAY-2026-0598";
export const NO_PAY_0594 = "PAY-2026-0594";
export const NO_PAY_0588 = "PAY-2026-0588";
export const NO_PAY_0584 = "PAY-2026-0584";
export const NO_PAY_0582 = "PAY-2026-0582";
export const NO_PAY_0579 = "PAY-2026-0579";
export const NO_PAY_0571 = "PAY-2026-0571";
export const NO_PAY_0569 = "PAY-2026-0569";
export const NO_PAY_0562 = "PAY-2026-0562";
export const NO_PAY_0558 = "PAY-2026-0558";

// ── Refunds ──────────────────────────────────────────────────────
export const ID_RFD_0011 = "759a6cb1-7795-4254-bd35-696949fa09b1"; // full refund
export const ID_RFD_0007 = "ee8804ee-9474-4fba-ae1b-725c3aed9f9e"; // partial refund

export const NO_RFD_0011 = "RFD-2026-0011";
export const NO_RFD_0007 = "RFD-2026-0007";

// ── Pending Actions ──────────────────────────────────────────────
export const ID_PA_0041 = "89e58654-21a2-457f-954f-0a83241f6097"; // dispute
export const ID_PA_0042 = "adb62874-a73e-403a-9603-79b55f402631"; // failed_payment
export const ID_PA_0043 = "dbedf43e-bae3-4138-95d9-3ea9b561f15d"; // manual_upgrade
export const ID_PA_0044 = "42a7cbfe-573e-4d44-b90f-80d6c9769220"; // downgrade_request
export const ID_PA_0046 = "b545df05-59e7-495f-a4f0-aacb9d340793"; // refund_request
export const ID_PA_0048 = "fd46e9bc-5c9e-4ae0-8d56-202854c2ccb2"; // manual_upgrade

export const NO_PA_0041 = "PA-2026-0041";
export const NO_PA_0042 = "PA-2026-0042";
export const NO_PA_0043 = "PA-2026-0043";
export const NO_PA_0044 = "PA-2026-0044";
export const NO_PA_0046 = "PA-2026-0046";
export const NO_PA_0048 = "PA-2026-0048";
