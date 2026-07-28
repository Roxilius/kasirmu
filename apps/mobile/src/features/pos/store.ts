import { create } from "zustand";
import {
  computeTotals,
  effectiveUnitPrice,
  effectiveUnitCost,
  kembalian,
  uuid,
  type CartTotals,
} from "@kasirmu/calc";
import type {
  Discount,
  ISODateString,
  PaymentMethodKey,
  Product,
  Rupiah,
  TransactionItem,
} from "@kasirmu/types";
import type { CreateTransactionRequest } from "@kasirmu/contracts";
import type { PosTransaction } from "@/src/shared/types/transaction";
import type { CatalogProduct } from "@/src/features/catalog/hooks";
import type { MemberRow } from "@/src/db/schema";
import { useAuthStore } from "@/src/features/auth/store";
import { useOutletStore } from "@/src/features/outlet/store";
import { useShiftStore } from "@/src/features/shift/store";
import { useSyncStore } from "@/src/features/sync/store";
import {
  catalogDao,
  membersDao,
  debtDao,
  transactionsDao,
  cartDao,
  documentSequenceDao,
} from "@/src/db/dao";
import { ddmmyy, yyyymmdd } from "@/src/shared/lib/doc-code";
import { pushOutbox } from "@/src/sync/engine";

export interface LineOptions {
  variantId?: string | null;
  uomConversionId?: string | null;
  qty?: number;
  note?: string;
}

export interface CartLine {
  lineId: string;
  productId: string;
  name: string;
  /** URI gambar produk; null → UI render ikon fallback. */
  image: string | null;
  variantId: string | null;
  uomConversionId: string | null;
  note: string;
  qty: number;
  unitPrice: Rupiah;
  hargaBeli: Rupiah;
  subtotal: Rupiah;
}

export interface ManualDiscount {
  type: "percentage" | "fixed";
  value: number;
}

export interface HeldOrder {
  id: string;
  /** Kode tampil untuk kartu Tersimpan, mis. "HOLD-1781233104078". */
  code: string;
  heldAt: ISODateString;
  items: CartLine[];
  discountConfig: Discount | null;
  manualDiscount: ManualDiscount | null;
  member: MemberRow | null;
  note: string;
  total: Rupiah;
  itemCount: number;
}

function lineKey(productId: string, variantId: string | null, uomId: string | null) {
  return `${productId}::${variantId ?? "-"}::${uomId ?? "-"}`;
}

function variantSuffix(product: Product, variantId: string | null, uomId: string | null) {
  const v = product.variants.find((x) => x.id === variantId);
  const u = product.uomConversions.find((x) => x.id === uomId);
  const parts = [v?.name, u?.name].filter(Boolean);
  return parts.length ? ` (${parts.join(", ")})` : "";
}

interface PosState {
  cart: CartLine[];
  heldOrders: HeldOrder[];
  selectedMember: MemberRow | null;
  discountConfig: Discount | null;
  manualDiscount: ManualDiscount | null;
  isCredit: boolean;
  /** Produk hasil scan kamera yang menunggu dibuka di ProductDetailModal (cross-screen). */
  pendingScan: CatalogProduct | null;
  /** True bila kasir menekan "Bayar" dari layar Tersimpan → PosScreen buka PaymentModal. */
  pendingCheckout: boolean;

  totals: () => CartTotals;
  buildLine: (product: Product, opts?: LineOptions) => CartLine;
  addToCart: (product: Product, opts?: LineOptions) => void;
  removeFromCart: (lineId: string) => void;
  updateCartQty: (lineId: string, qty: number) => void;
  clearCart: () => void;

  setSelectedMember: (m: MemberRow | null) => void;
  setDiscountConfig: (d: Discount | null) => void;
  setManualDiscount: (d: ManualDiscount | null) => void;
  setIsCredit: (v: boolean) => void;
  setPendingScan: (p: CatalogProduct | null) => void;
  setPendingCheckout: (v: boolean) => void;

  holdCurrentOrder: (note?: string) => HeldOrder | null;
  resumeHeldOrder: (id: string) => boolean;
  deleteHeldOrder: (id: string) => void;

  processPayment: (method: PaymentMethodKey, cashReceived: number) => PosTransaction;
  reset: () => void;
}

export const userPosDefaults = { selectedMember: null, discountConfig: null, manualDiscount: null };

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  heldOrders: [],
  selectedMember: null,
  discountConfig: null,
  manualDiscount: null,
  isCredit: false,
  pendingScan: null,
  pendingCheckout: false,

  totals: () => {
    const { cart, discountConfig, manualDiscount } = get();
    const tax = catalogDao.getTax();
    return computeTotals(cart, { discountConfig, manualDiscount, tax });
  },

  buildLine: (product, { variantId = null, uomConversionId = null, qty = 1, note = "" } = {}) => {
    const unitPrice = effectiveUnitPrice(product, { variantId, uomConversionId, qty });
    return {
      lineId: lineKey(product.id, variantId, uomConversionId),
      productId: product.id,
      name: product.name + variantSuffix(product, variantId, uomConversionId),
      image: product.imageUrl ?? null,
      variantId,
      uomConversionId,
      note,
      qty,
      unitPrice,
      hargaBeli: effectiveUnitCost(product, { variantId, uomConversionId }),
      subtotal: unitPrice * qty,
    };
  },

  addToCart: (product, opts = {}) =>
    set((state) => {
      const key = lineKey(product.id, opts.variantId ?? null, opts.uomConversionId ?? null);
      const existing = state.cart.find((l) => l.lineId === key);
      if (existing) {
        const qty = existing.qty + (opts.qty || 1);
        const unitPrice = effectiveUnitPrice(product, {
          variantId: existing.variantId,
          uomConversionId: existing.uomConversionId,
          qty,
        });
        return {
          cart: state.cart.map((l) =>
            l.lineId === key ? { ...l, qty, unitPrice, subtotal: unitPrice * qty } : l,
          ),
        };
      }
      return { cart: [...state.cart, get().buildLine(product, { qty: 1, ...opts })] };
    }),

  removeFromCart: (lineId) => set((s) => ({ cart: s.cart.filter((l) => l.lineId !== lineId) })),

  updateCartQty: (lineId, qty) =>
    set((state) => {
      if (qty <= 0) return { cart: state.cart.filter((l) => l.lineId !== lineId) };
      return {
        cart: state.cart.map((l) => {
          if (l.lineId !== lineId) return l;
          const product = catalogDao.getById(l.productId);
          const unitPrice = product
            ? effectiveUnitPrice(product, {
                variantId: l.variantId,
                uomConversionId: l.uomConversionId,
                qty,
              })
            : l.unitPrice;
          return { ...l, qty, unitPrice, subtotal: unitPrice * qty };
        }),
      };
    }),

  clearCart: () =>
    set({
      cart: [],
      discountConfig: null,
      manualDiscount: null,
      isCredit: false,
      selectedMember: null,
    }),

  setSelectedMember: (m) => set({ selectedMember: m, isCredit: false }),
  setDiscountConfig: (d) => set({ discountConfig: d }),
  setManualDiscount: (d) => set({ manualDiscount: d }),
  setIsCredit: (v) => set({ isCredit: v }),
  setPendingScan: (p) => set({ pendingScan: p }),
  setPendingCheckout: (v) => set({ pendingCheckout: v }),

  holdCurrentOrder: (note = "") => {
    const { cart, discountConfig, manualDiscount, selectedMember } = get();
    if (cart.length === 0) return null;
    const held: HeldOrder = {
      id: uuid(),
      code: documentSequenceDao.nextDocCode("HOLD", "hold", ddmmyy(new Date())),
      heldAt: new Date().toISOString(),
      items: cart,
      discountConfig,
      manualDiscount,
      member: selectedMember,
      note,
      total: get().totals().total,
      itemCount: cart.length,
    };
    set((s) => ({
      heldOrders: [held, ...s.heldOrders],
      cart: [],
      discountConfig: null,
      manualDiscount: null,
      isCredit: false,
      selectedMember: null,
    }));
    return held;
  },

  resumeHeldOrder: (id) => {
    const held = get().heldOrders.find((h) => h.id === id);
    if (!held) return false;
    set((s) => ({
      cart: held.items,
      discountConfig: held.discountConfig,
      manualDiscount: held.manualDiscount,
      selectedMember: held.member,
      heldOrders: s.heldOrders.filter((h) => h.id !== id),
    }));
    return true;
  },

  deleteHeldOrder: (id) => set((s) => ({ heldOrders: s.heldOrders.filter((h) => h.id !== id) })),

  processPayment: (method, cashReceived) => {
    const { cart, discountConfig, manualDiscount, selectedMember, isCredit } = get();
    const totals = computeTotals(cart, {
      discountConfig,
      manualDiscount,
      tax: catalogDao.getTax(),
    });
    const user = useAuthStore.getState().user;
    const outlet = useOutletStore.getState().activeOutlet;
    const shift = useShiftStore.getState().active;
    const sync = useSyncStore.getState();
    const credit = isCredit && !!selectedMember?.canCredit;

    const items: TransactionItem[] = cart.map((l) => {
      // Snapshot satuan asli: nama uom konversi bila dipilih, selain itu satuan dasar produk.
      const product = catalogDao.getById(l.productId);
      const unit =
        (l.uomConversionId
          ? product?.uomConversions.find((u) => u.id === l.uomConversionId)?.name
          : product?.unit) ??
        product?.unit ??
        "";
      return {
        productId: l.productId,
        productName: l.name,
        qty: l.qty,
        unit,
        hargaJual: l.unitPrice,
        hargaBeli: l.hargaBeli,
        subtotal: l.subtotal,
        note: l.note || undefined,
        variantId: l.variantId ?? "",
        uomConversionId: l.uomConversionId,
      };
    });

    const clientTxnId = uuid();
    const online = sync.online;
    // Kode device-final (terminal+seq lokal); BE simpan apa adanya (tak renumber) → struk tetap valid.
    const code = documentSequenceDao.nextDocCode("TRX", "transaction", yyyymmdd(new Date()));
    const tx: PosTransaction = {
      id: clientTxnId,
      clientTxnId,
      code,
      createdAt: new Date().toISOString(),
      items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total,
      method,
      cashReceived: method === "tunai" ? cashReceived : undefined,
      change: method === "tunai" ? kembalian(cashReceived, totals.total) : 0,
      cashier: user?.name ?? "Kasir",
      kasirId: user?.id ?? "",
      kasirName: user?.name ?? "Kasir",
      memberName: selectedMember?.name ?? "Umum",
      memberId: selectedMember?.id,
      status: "completed",
      credit,
      outletId: outlet?.id ?? "",
      outletName: outlet?.name ?? "",
      shiftId: shift?.id ?? "active",
      synced: online,
    };

    // Payload sync = CreateTransactionRequest (shape server), bukan entitas device penuh.
    const createReq: CreateTransactionRequest = {
      clientTxnId,
      code,
      outletId: outlet?.id ?? "",
      shiftId: shift?.id ?? "active",
      memberId: selectedMember?.id,
      method,
      credit,
      items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total,
      cashReceived: method === "tunai" ? cashReceived : undefined,
    };

    // Online-first: SELALU antri ke outbox (idempoten via clientTxnId) + commit lokal untuk tampilan
    // instan; bila online langsung push ke server (inert saat mock / pushOutbox menangani offline).
    sync.enqueue("transaction.create", clientTxnId, createReq);
    transactionsDao.insert(tx);

    // Kurangi stok per VARIAN (unit dasar; konversi uom dikali factor).
    for (const l of cart) {
      const product = catalogDao.getById(l.productId);
      if (!product) continue;
      const variantId = l.variantId ?? product.variants[0]?.id;
      if (!variantId) continue;
      const factor = product.uomConversions.find((u) => u.id === l.uomConversionId)?.factor ?? 1;
      catalogDao.adjustStock(variantId, -(l.qty * factor));
    }

    // Penjualan kredit → catat piutang.
    if (credit && selectedMember) {
      // Tenor kredit = dari tipe member (BE/DB; default kolom 0). Tak ada angka default fiktif di FE.
      const tenor = membersDao.getType(selectedMember.memberTypeId)?.tenorDays ?? 0;
      const due = new Date();
      due.setDate(due.getDate() + tenor);
      const debtRec = debtDao.addCreditDebt(
        selectedMember.id,
        totals.total,
        due.toISOString().slice(0, 10),
        `Transaksi ${tx.code}`,
      );
      // Piutang ikut diantre; tanpa ini saldo hutang hanya hidup di device.
      sync.enqueue("debt.create", debtRec.id, debtRec);
    }

    // Push SETELAH semua antrian transaksi ini terisi, supaya piutang kredit ikut
    // terkirim di siklus yang sama (bukan menunggu trigger berikutnya).
    if (online) void pushOutbox();

    set({
      cart: [],
      discountConfig: null,
      manualDiscount: null,
      isCredit: false,
      selectedMember: null,
    });
    return tx;
  },

  reset: () => {
    cartDao.clear();
    set({
      cart: [],
      heldOrders: [],
      selectedMember: null,
      discountConfig: null,
      manualDiscount: null,
      isCredit: false,
    });
  },
}));

// ── Persistensi draft (cart_draft, SDD §7.1 "tahan app-kill") ──────────
interface PosDraft {
  cart: CartLine[];
  heldOrders: HeldOrder[];
  selectedMember: MemberRow | null;
  discountConfig: Discount | null;
  manualDiscount: ManualDiscount | null;
  isCredit: boolean;
}

const pickDraft = (s: PosState): PosDraft => ({
  cart: s.cart,
  heldOrders: s.heldOrders,
  selectedMember: s.selectedMember,
  discountConfig: s.discountConfig,
  manualDiscount: s.manualDiscount,
  isCredit: s.isCredit,
});

/** Muat draft tersimpan ke store (dipanggil saat cold start). */
export function loadPosDraft(): void {
  const draft = cartDao.getState<PosDraft>();
  if (!draft) return;
  // Sanitasi: member snapshot di draft/held-order yang sudah tak ada di DB
  // (terhapus dari web, atau sisa wipe reconcile mode BE) → kembali ke "Umum".
  const resolve = (m: MemberRow | null): MemberRow | null =>
    m && membersDao.getById(m.id) ? m : null;
  usePosStore.setState({
    ...draft,
    selectedMember: resolve(draft.selectedMember),
    heldOrders: draft.heldOrders.map((h) => ({ ...h, member: resolve(h.member) })),
  });
}

let persistenceOn = false;
/** Aktifkan auto-persist draft POS ke SQLite (idempoten). */
export function enablePosDraftPersistence(): void {
  if (persistenceOn) return;
  persistenceOn = true;
  usePosStore.subscribe((s) => cartDao.saveState(pickDraft(s)));
}
