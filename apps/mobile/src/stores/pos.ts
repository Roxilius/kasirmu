import { create } from "zustand";
import {
  computeTotals,
  effectiveUnitPrice,
  effectiveUnitCost,
  uuid,
  type CartTotals,
} from "@kasirmu/calc";
import type { Discount, ISODateString, PaymentMethodKey, Product, Rupiah } from "@kasirmu/types";
import type { PosTransaction } from "@/src/shared/types/transaction";
import type { CatalogProduct } from "@/src/queries/catalog";
import type { MemberRow } from "@/src/db/schema";
import type { CartLine, ManualDiscount, PosActor } from "@/src/core/types";
import { processPayment as processPaymentUseCase } from "@/src/core/usecases/process-payment";
import { processPaymentDeps } from "@/src/core/container";
import { useAuthStore } from "@/src/stores/auth";
import { useOutletStore } from "@/src/stores/outlet";
import { useShiftStore } from "@/src/stores/shift";
import { catalogDao, membersDao, cartDao, documentSequenceDao } from "@/src/db/dao";
import { ddmmyy } from "@/src/shared/lib/doc-code";

// Tipe keranjang dimiliki lapisan usecase; di-reekspor agar UI tak perlu tahu itu.
export type { CartLine, ManualDiscount };

export interface LineOptions {
  variantId?: string | null;
  uomConversionId?: string | null;
  qty?: number;
  note?: string;
}

/**
 * Baca identitas transaksi dari store sesi. Sengaja di sini, bukan di dalam
 * usecase — usecase tak boleh tahu ada Zustand.
 * Fallback "active"/"" mempertahankan perilaku lama saat sesi belum lengkap.
 */
function readActor(): PosActor {
  const user = useAuthStore.getState().user;
  const outlet = useOutletStore.getState().activeOutlet;
  const shift = useShiftStore.getState().active;
  return {
    userId: user?.id ?? "",
    userName: user?.name ?? "Kasir",
    outletId: outlet?.id ?? "",
    outletName: outlet?.name ?? "",
    shiftId: shift?.id ?? "active",
  };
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
    // Store = delivery layer: rakit input dari state + sesi, sisanya usecase.
    const tx = processPaymentUseCase(processPaymentDeps, {
      cart,
      method,
      cashReceived,
      discountConfig,
      manualDiscount,
      member: selectedMember,
      isCredit,
      actor: readActor(),
    });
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
