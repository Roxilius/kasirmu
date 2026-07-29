import { computeTotals, kembalian } from "@kasirmu/calc";
import type { Discount, PaymentMethodKey, Rupiah, TransactionItem } from "@kasirmu/types";
import type { CreateTransactionRequest } from "@kasirmu/contracts";
import type { PosTransaction } from "@/src/shared/types/transaction";
import { yyyymmdd } from "@/src/shared/lib/doc-code";
import type { CartLine, ManualDiscount, MemberSnapshot, PosActor } from "../types";
import type {
  CatalogPort,
  ClockPort,
  DebtPort,
  DocSequencePort,
  IdPort,
  MemberPort,
  SyncPort,
  TransactionPort,
} from "../ports";

export interface ProcessPaymentDeps {
  catalog: CatalogPort;
  transactions: TransactionPort;
  debt: DebtPort;
  members: MemberPort;
  docSeq: DocSequencePort;
  sync: SyncPort;
  clock: ClockPort;
  id: IdPort;
}

export interface ProcessPaymentInput {
  cart: CartLine[];
  method: PaymentMethodKey;
  cashReceived: Rupiah;
  discountConfig: Discount | null;
  manualDiscount: ManualDiscount | null;
  member: MemberSnapshot | null;
  isCredit: boolean;
  actor: PosActor;
}

/** Snapshot satuan asli: nama uom konversi bila dipilih, selain itu satuan dasar produk. */
function buildItems(catalog: CatalogPort, cart: CartLine[]): TransactionItem[] {
  return cart.map((l) => {
    const product = catalog.getById(l.productId);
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
}

/** Kurangi stok per VARIAN (unit dasar; konversi uom dikali factor). */
function applyStockDeduction(catalog: CatalogPort, cart: CartLine[]): void {
  for (const l of cart) {
    const product = catalog.getById(l.productId);
    if (!product) continue;
    const variantId = l.variantId ?? product.variants[0]?.id;
    if (!variantId) continue;
    const factor = product.uomConversions.find((u) => u.id === l.uomConversionId)?.factor ?? 1;
    catalog.adjustStock(variantId, -(l.qty * factor));
  }
}

/** Jatuh tempo = hari ini + tenor tipe member (BE/DB; default kolom 0). */
function dueDateFor(d: ProcessPaymentDeps, memberTypeId: string): string {
  const tenor = d.members.getType(memberTypeId)?.tenorDays ?? 0;
  const due = d.clock.now();
  due.setDate(due.getDate() + tenor);
  return due.toISOString().slice(0, 10);
}

/**
 * Selesaikan pembayaran: hitung total, tulis transaksi lokal, kurangi stok,
 * catat piutang bila kredit, dan antre semuanya ke outbox.
 *
 * Online-first: SELALU antre (idempoten via `clientTxnId`) + commit lokal untuk
 * tampilan instan; push dilakukan SETELAH seluruh antrian transaksi ini terisi
 * agar piutang kredit ikut terkirim di siklus yang sama.
 */
export function processPayment(
  d: ProcessPaymentDeps,
  input: ProcessPaymentInput,
): PosTransaction {
  const { cart, method, cashReceived, member, actor } = input;

  const totals = computeTotals(cart, {
    discountConfig: input.discountConfig,
    manualDiscount: input.manualDiscount,
    tax: d.catalog.getTax(),
  });
  const credit = input.isCredit && !!member?.canCredit;
  const isCash = method === "tunai";

  const clientTxnId = d.id.uuid();
  // Kode device-final (terminal+seq lokal); BE simpan apa adanya (tak renumber) → struk tetap valid.
  const code = d.docSeq.nextDocCode("TRX", "transaction", yyyymmdd(d.clock.now()));
  const items = buildItems(d.catalog, cart);
  const online = d.sync.isOnline();

  const tx: PosTransaction = {
    id: clientTxnId,
    clientTxnId,
    code,
    createdAt: d.clock.now().toISOString(),
    items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total,
    method,
    cashReceived: isCash ? cashReceived : undefined,
    change: isCash ? kembalian(cashReceived, totals.total) : 0,
    cashier: actor.userName,
    kasirId: actor.userId,
    kasirName: actor.userName,
    memberName: member?.name ?? "Umum",
    memberId: member?.id,
    status: "completed",
    credit,
    outletId: actor.outletId,
    outletName: actor.outletName,
    shiftId: actor.shiftId,
    synced: online,
  };

  // Payload sync = CreateTransactionRequest (shape server), bukan entitas device penuh.
  const createReq: CreateTransactionRequest = {
    clientTxnId,
    code,
    outletId: actor.outletId,
    shiftId: actor.shiftId,
    memberId: member?.id,
    method,
    credit,
    items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total,
    cashReceived: isCash ? cashReceived : undefined,
  };

  d.sync.enqueue("transaction.create", clientTxnId, createReq);
  d.transactions.insert(tx);
  applyStockDeduction(d.catalog, cart);

  if (credit && member) {
    const debtRec = d.debt.addCreditDebt(
      member.id,
      totals.total,
      dueDateFor(d, member.memberTypeId),
      `Transaksi ${tx.code}`,
    );
    // Piutang ikut diantre; tanpa ini saldo hutang hanya hidup di device.
    d.sync.enqueue("debt.create", debtRec.id, debtRec);
  }

  if (online) d.sync.push();
  return tx;
}
