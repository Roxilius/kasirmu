import "server-only";
import type { StockEntry, StockMovement, StockOpname } from "@kasirmu/types";
import type { StockInItem, StockOutItem } from "../types";
import { MOCK_STOCK, MOCK_MOVEMENTS, MOCK_OPNAME } from "./_mock/stock";
import { mockStore, setAll } from "@/server/mock-store";

// opnameSeq = mock doc-sequence untuk nomor OPN (per BE: doc_sequences, lihat DB-SCHEMA §4.7)
const store = mockStore("owner:stok", () => ({
  stock: [...MOCK_STOCK],
  movements: [...MOCK_MOVEMENTS],
  opnameSeq: 0,
}));
const stock = store.stock;
const movements = store.movements;

export async function getStockEntries(outletId?: string): Promise<StockEntry[]> {
  if (outletId) return stock.filter((s) => s.outletId === outletId);
  return stock;
}

export async function getStockMovements(params?: {
  outletId?: string;
  productId?: string;
  variantId?: string;
  type?: string;
}): Promise<StockMovement[]> {
  let result = movements;
  if (params?.outletId) result = result.filter((m) => m.outletId === params.outletId);
  if (params?.productId) result = result.filter((m) => m.productId === params.productId);
  if (params?.variantId) result = result.filter((m) => m.variantId === params.variantId);
  if (params?.type) result = result.filter((m) => m.type === params.type);
  return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createStockIn(
  outletId: string,
  items: StockInItem[],
  note?: string,
): Promise<StockMovement[]> {
  const now = new Date().toISOString();
  const created: StockMovement[] = items.map((item) => {
    const entry = stock.find((s) => s.variantId === item.variantId && s.outletId === outletId);
    const before = entry?.stokSaat ?? 0;
    const after = before + item.qty;
    if (entry) {
      setAll(
        stock,
        stock.map((s) =>
          s.variantId === item.variantId && s.outletId === outletId
            ? {
                ...s,
                stokSaat: after,
                status: after <= 0 ? "empty" : after <= s.stokMinimum ? "low" : "ok",
              }
            : s,
        ),
      );
    }
    return {
      id: crypto.randomUUID(),
      type: "in",
      productId: item.productId,
      productName: item.productName,
      variantId: item.variantId,
      variantName: item.variantName,
      variantSku: entry?.variantSku ?? "",
      outletId,
      outletName: entry?.outletName ?? "",
      qty: item.qty,
      qtyBefore: before,
      qtyAfter: after,
      note: note ?? "Stok masuk",
      actor: "Owner",
      createdAt: now,
    } satisfies StockMovement;
  });
  setAll(movements, [...created, ...movements]);
  return created;
}

export async function createStockOut(
  outletId: string,
  items: StockOutItem[],
  note?: string,
): Promise<StockMovement[]> {
  const now = new Date().toISOString();
  const created: StockMovement[] = items.map((item) => {
    const entry = stock.find((s) => s.variantId === item.variantId && s.outletId === outletId);
    const before = entry?.stokSaat ?? 0;
    const after = Math.max(0, before - item.qty);
    if (entry) {
      setAll(
        stock,
        stock.map((s) =>
          s.variantId === item.variantId && s.outletId === outletId
            ? {
                ...s,
                stokSaat: after,
                status: after <= 0 ? "empty" : after <= s.stokMinimum ? "low" : "ok",
              }
            : s,
        ),
      );
    }
    return {
      id: crypto.randomUUID(),
      type: "out",
      outReason: item.reason,
      productId: item.productId,
      productName: item.productName,
      variantId: item.variantId,
      variantName: item.variantName,
      variantSku: entry?.variantSku ?? "",
      outletId,
      outletName: entry?.outletName ?? "",
      qty: item.qty,
      qtyBefore: before,
      qtyAfter: after,
      note: note ?? `Stok keluar — ${item.reason}`,
      actor: "Owner",
      createdAt: now,
    } satisfies StockMovement;
  });
  setAll(movements, [...created, ...movements]);
  return created;
}

export async function getStockOpnameTemplate(outletId: string): Promise<StockOpname> {
  const outletStock = stock.filter((s) => s.outletId === outletId);
  const outletName = outletStock[0]?.outletName ?? "";
  return {
    id: crypto.randomUUID(),
    outletId,
    outletName,
    date: new Date().toISOString().split("T")[0],
    status: "draft",
    items: outletStock.map((s) => ({
      productId: s.productId,
      productName: s.productName,
      variantId: s.variantId,
      variantName: s.variantName,
      variantSku: s.variantSku,
      unit: s.unit,
      systemQty: s.stokSaat,
      physicalQty: s.stokSaat,
      diff: 0,
    })),
  };
}

export async function submitStockOpname(opname: StockOpname): Promise<StockOpname> {
  const now = new Date().toISOString();
  // Apply adjustments for items with diff != 0
  opname.items.forEach((item) => {
    if (item.diff !== 0) {
      const entry = stock.find(
        (s) => s.variantId === item.variantId && s.outletId === opname.outletId,
      );
      if (entry) {
        const after = item.physicalQty;
        setAll(
          stock,
          stock.map((s) =>
            s.variantId === item.variantId && s.outletId === opname.outletId
              ? {
                  ...s,
                  stokSaat: after,
                  status: after <= 0 ? "empty" : after <= s.stokMinimum ? "low" : "ok",
                }
              : s,
          ),
        );
        setAll(movements, [
          {
            id: crypto.randomUUID(),
            type: "adjustment",
            productId: item.productId,
            productName: item.productName,
            variantId: item.variantId,
            variantName: item.variantName,
            variantSku: item.variantSku,
            outletId: opname.outletId,
            outletName: opname.outletName,
            qty: Math.abs(item.diff),
            qtyBefore: item.systemQty,
            qtyAfter: item.physicalQty,
            note: `Koreksi opname ${opname.date}`,
            actor: "Owner",
            createdAt: now,
          },
          ...movements,
        ]);
      }
    }
  });
  // BE meng-assign nomor dokumen via doc_sequences (OPN) saat submit; mock meniru.
  const code = `OPN-${new Date().getFullYear()}-${String(++store.opnameSeq).padStart(3, "0")}`;
  return { ...opname, code, status: "submitted" };
}

// Used only by dashboard mock — re-export live stock alerts
export async function getLiveStockAlerts() {
  return MOCK_OPNAME; // placeholder
}
