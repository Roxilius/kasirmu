# Domain Layering — Base entity (ikut DB) + FE projection

## Masalah yang diselesaikan

Web (owner) dan mobile (kasir) memakai **bentuk berbeda** untuk entity operasional yang sama — bukan
duplikat, melainkan **view berbeda** sesuai kebutuhan. Memaksa "satu tipe kanonik menang" akan merusak
salah satu app (mis. mobile kehilangan `clientTxnId/synced` yang wajib untuk transaksi offline). Saat ini
`@kasirmu/types` malah **mencampur** field device-local (mis. `clientTxnId`, `synced` di `Transaction`)
ke dalam yang seharusnya "base".

## Prinsip

```
@kasirmu/types  =  BASE = bentuk DTO BE granular yang MENGIKUTI DB (docs/DB-SCHEMA.md).
                   Komprehensif: kolom tabel + audit (createdAt/updatedAt, deletedAt bila relevan)
                   + denormalisasi standar yang BE sertakan di DTO (categoryName, kasirName, dst).
                   TIDAK memuat field device-local (yang tak ada di DB).
        │
        │  FE "memetakan sendiri" — ambil (Pick/projeksi) dari base apa yang dibutuhkan,
        │  lalu tambah HANYA yang murni FE:
        │
        ├─ web/features/owner/*/types.ts  →  Pick<Base, …> + agregasi (*Stats) + form (*FormValues)
        │                                     + turunan (mis. productCount kategori).
        │
        └─ mobile/src/features/*           →  Pick<Base, …> + field DEVICE-LOCAL (tak ada di DB):
                                              clientTxnId, synced, credit, change, cashReceived.
```

- **`@kasirmu/mock` menyimpan data bertipe BASE** (= yang BE kirim). FE memetakan base → view di lapisan
  `api/` (web) / `db/dao` (mobile).
- Saat BE asli aktif: BE mengembalikan base; FE tetap memetakan ke view-nya. **FE cukup "isi env"** tanpa
  ubah kode, karena mapping base→view sudah ada.
- Aturan emas: **apa pun yang dikirim BE → BASE** (`@kasirmu/types`). Termasuk **hitungan/agregat yang BE
  komputasi** (mis. `productCount`, `totalDebt`), **denormalisasi** (`categoryName`, `kasirName`), dan
  **`permissions` kasir** (dari `master.accounts` + `kasir_permissions`). FE **paginasi**, jadi angka hitung
  **selalu datang dari BE** — FE tidak menghitung ulang. Yang milik VIEW app hanya: input form (`*FormValues`),
  **device-local** offline (`clientTxnId/synced/credit/change/cashReceived`), dan **tampilan-lokal yang BE tak
  kirim** (mis. ikon Ionicons metode bayar yang dipetakan dari `method`; ikon fallback produk saat tanpa gambar).
  `password` kasir = write-only → hanya `*FormValues`.

## Kontrak per-entity (ringkas)

BASE = ikut tabel DB + audit + denormalisasi DTO. Kolom "FE-only" = yang BUKAN dari DB.

| Entity                   | BASE (@kasirmu/types, ikut DB)                                                                                                                                                                                               | Web view (FE-only)                             | Mobile view (FE-only)                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------- |
| **Outlet**               | id, name, address?, city?, phone?, openTime, closeTime, imageUrl?, status, createdAt, updatedAt                                                                                                                              | OutletStats, OutletFormValues                  | — (Pick)                                                   |
| **Category**             | id, name, **productCount** (BE komputasi, krn FE paginasi)                                                                                                                                                                   | — (Pick)                                       | — (tanpa icon/color)                                       |
| **Uom**                  | id, name, **productCount**                                                                                                                                                                                                   | —                                              | —                                                          |
| **MemberType**           | id, name, canCredit, tenorDays, description?, createdAt, updatedAt                                                                                                                                                           | FormValues                                     | —                                                          |
| **Member**               | id, name, phone, email?, address?, memberTypeId, memberTypeName, canCredit, status, totalDebt, createdAt, updatedAt                                                                                                          | FormValues, \*Stats                            | clientMemberId (offline-created)                           |
| **Kasir**                | id, accountId, name, email, phone?, outletIds, status, **permissions** (object `KasirPermissions`: canCancel, canDiscount, canViewShiftReport, canViewCostPrice, canManageMembers), avatar?, avatarBg?, createdAt, updatedAt | FormValues (+password write-only), ActiveKasir | —                                                          |
| **Shift**                | id, kasirId, kasirName, outletId, outletName, openedAt, closedAt?, kasAwal, kasAkhir?, selisih?, txnCount, totalOmzet, status, createdAt                                                                                     | ShiftStats                                     | —                                                          |
| **Transaction**          | id, code, createdAt, outletId, outletName, kasirId, kasirName, shiftId, memberId?, memberName?, discountId?, discountName?, items[], subtotal, discount, tax, total, method, status, cancelReason?, cancelledAt?             | LiveTransaction, \*Stats                       | clientTxnId, synced, credit, change, cashReceived, cashier |
| **TransactionItem**      | productId, variantId, variantName?, productName, unit, qty, hargaJual, hargaBeli, subtotal, uomConversionId?, note?                                                                                                          | —                                              | — (image produk TIDAK disnapshot ke transaksi)             |
| **Product** (sudah base) | variant-centric + imageUrl + createdAt/updatedAt                                                                                                                                                                             | — (Pick)                                       | — (gambar = `imageUrl`; null → ikon Ionicons di UI)        |

## Yang sudah selaras (langsung bisa dibagikan)

- **Product** (variant-centric + `imageUrl` + audit) sudah base → data produk web bisa dipakai mobile.
- **Category/Uom** base `{id,name}`.

## Urutan implementasi (incremental; tiap langkah verifikasi `pnpm typecheck` + run app)

1. **Katalog** (paling bernilai, "web↔mobile nyambung"): base `Category={id,name,productCount}` /
   `Uom={id,name,productCount}` (productCount dari BE); kategori **tanpa** icon/color; web Pick langsung.
   `MOCK_PRODUCTS/CATEGORIES/UOMS` di `@kasirmu/mock`; mobile seed pakai sumber bersama. ✅
2. **Outlet, Member, MemberType**: base @kasirmu/types ikut DB (audit fields); web/mobile Pick; data dari `@kasirmu/mock` (web & mobile seed sama). ✅
3. **Transaction/TransactionItem**: **keluarkan field device-local** (`clientTxnId/synced/credit/change/cashReceived`)
   dari base @kasirmu/types → pindah ke mobile view. Base = ikut DB. (Sentuh banyak kode POS mobile → uji app.)
4. **Kasir, Shift, DebtRecord, Stock**: idem.
5. **Finance/Laporan/Dashboard** (web-only, komputasi/random): TETAP di web (bukan data base statik).

## Catatan

- `transaction.ts` mock pakai tanggal relatif → factory `createMockTransactions(now)`.
- `derive.ts` (dashboard live) & sebagian `laporan.ts` (random) BUKAN data base → tetap di web.
- Mapping base→view: satu tempat per entity (`features/*/api/*` web; `db/dao` mobile).
