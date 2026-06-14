import { useCallback, useEffect, useRef, useState } from "react";
import { Colors } from "@/src/shared/theme";
import { ActivityIndicator, Image, Pressable, Text, TextInput, View } from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { MIDTRANS_POLL_INTERVAL_MS } from "@kasirmu/constants";
import type { MidtransChargeResult, MidtransPublicConfig } from "@kasirmu/types";
import { formatCurrency } from "@kasirmu/format";
import type { MidtransPaymentRef } from "@/src/shared/types/transaction";
import type { PosPaymentMethod } from "@/src/features/catalog/hooks";
import { midtransApi } from "../api";
import { getCardToken } from "../lib/tokenize";

interface Props {
  method: PosPaymentMethod;
  amount: number;
  config: MidtransPublicConfig;
  /** Dipanggil saat pembayaran LUNAS — kasir lanjut commit transaksi. */
  onSettled: (ref: MidtransPaymentRef) => void;
  onCancel: () => void;
}

type Phase = "bank-select" | "card-form" | "processing" | "instruction" | "threeds" | "failed";

function newOrderId(): string {
  return `pos-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export function MidtransPaymentPanel({ method, amount, config, onSettled, onCancel }: Props) {
  // FE TIDAK mengenal channel Midtrans. Cabang UI ditentukan kunci metode domain:
  // kartu → form kartu; transfer → pilih bank VA (dari setting owner); selain itu (qris) → QR.
  const isCard = method.key === "kartu";
  const isTransfer = method.key === "transfer";
  const vaBanks = method.midtransVaBanks; // dari config owner (mock→BE); FE tak hardcode daftar bank

  const initialPhase: Phase = isCard
    ? "card-form"
    : isTransfer && vaBanks.length > 0
      ? "bank-select"
      : "processing";
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [charge, setCharge] = useState<MidtransChargeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Form kartu
  const [cardNumber, setCardNumber] = useState("");
  const [exp, setExp] = useState("");
  const [cvv, setCvv] = useState("");

  const orderIdRef = useRef<string>(newOrderId());

  const doCharge = useCallback(
    async (opts?: { bank?: string; cardTokenId?: string }) => {
      setBusy(true);
      setPhase("processing");
      setError(null);
      try {
        // FE kirim `method` (kunci domain); server/BE memetakan ke payment_type Midtrans.
        const result = await midtransApi.charge(
          { orderId: orderIdRef.current, grossAmount: amount, method: method.key, bank: opts?.bank, cardTokenId: opts?.cardTokenId },
          orderIdRef.current,
        );
        setCharge(result);
        if (result.status === "paid") {
          onSettled({ orderId: result.orderId, transactionId: result.transactionId, status: result.status });
        } else if (result.status === "failed") {
          setError("Pembayaran gagal.");
          setPhase("failed");
        } else if (result.redirectUrl3ds) {
          setPhase("threeds");
        } else {
          setPhase("instruction");
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memulai pembayaran.");
        setPhase("failed");
      } finally {
        setBusy(false);
      }
    },
    [amount, method.key, onSettled],
  );

  // QRIS (atau transfer tanpa daftar bank) → langsung charge saat mount.
  useEffect(() => {
    if (initialPhase === "processing") void doCharge();
    // hanya sekali di mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitCard() {
    setBusy(true);
    setError(null);
    try {
      const [mm, yy] = exp.split("/").map((s) => s.trim());
      const token = await getCardToken(
        { cardNumber, expMonth: mm ?? "", expYear: yy ? `20${yy}`.slice(-4) : "", cvv },
        config.clientKey,
        config.apiBaseUrl,
      );
      await doCharge({ cardTokenId: token });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tokenisasi kartu gagal.");
      setPhase("failed");
    } finally {
      setBusy(false);
    }
  }

  // Polling status (instruction / 3DS) — status sudah ternormalisasi.
  useEffect(() => {
    if ((phase !== "instruction" && phase !== "threeds") || !charge) return;
    let active = true;
    const id = setInterval(async () => {
      try {
        const status = await midtransApi.getStatus(charge.orderId);
        if (!active) return;
        if (status === "paid") {
          clearInterval(id);
          onSettled({ orderId: charge.orderId, transactionId: charge.transactionId, status });
        } else if (status === "failed") {
          clearInterval(id);
          setError("Pembayaran gagal atau kedaluwarsa.");
          setPhase("failed");
        }
      } catch {
        /* abaikan; coba lagi */
      }
    }, MIDTRANS_POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [phase, charge, onSettled]);

  return (
    <View className="px-4">
      {/* ── Pilih bank VA (dari setting owner) ── */}
      {phase === "bank-select" && (
        <View className="mb-2">
          <Text className="mb-2 text-xs font-bold text-neutral-500">Pilih Bank Virtual Account</Text>
          {vaBanks.map((b) => (
            <Pressable
              key={b}
              onPress={() => void doCharge({ bank: b })}
              className="mb-2 flex-row items-center justify-between rounded-md border-[1.5px] border-border bg-white p-3"
            >
              <Text className="text-sm font-semibold text-foreground">{b.toUpperCase()}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
            </Pressable>
          ))}
        </View>
      )}

      {/* ── Form kartu ── */}
      {phase === "card-form" && (
        <View className="mb-2">
          <Text className="mb-2 text-xs font-bold text-neutral-500">Data Kartu</Text>
          <TextInput
            className="mb-2 rounded-md border-[1.5px] border-border bg-white p-3 text-base text-foreground"
            value={cardNumber}
            onChangeText={(t) => setCardNumber(t.replace(/[^\d ]/g, ""))}
            keyboardType="numeric"
            placeholder="Nomor kartu (cth. 4811 1111 1111 1114)"
            placeholderTextColor={Colors.textLight}
          />
          <View className="mb-2 flex-row gap-2">
            <TextInput
              className="flex-1 rounded-md border-[1.5px] border-border bg-white p-3 text-base text-foreground"
              value={exp}
              onChangeText={(t) => setExp(t.replace(/[^\d/]/g, ""))}
              keyboardType="numeric"
              placeholder="MM/YY"
              placeholderTextColor={Colors.textLight}
            />
            <TextInput
              className="w-24 rounded-md border-[1.5px] border-border bg-white p-3 text-base text-foreground"
              value={cvv}
              onChangeText={(t) => setCvv(t.replace(/\D/g, ""))}
              keyboardType="numeric"
              placeholder="CVV"
              maxLength={4}
              placeholderTextColor={Colors.textLight}
            />
          </View>
          <Text className="mb-3 text-[11px] leading-4 text-neutral-500">
            Data kartu di-tokenisasi langsung ke Midtrans (clientKey). Nomor kartu tidak disimpan aplikasi.
          </Text>
          <Pressable
            disabled={busy || !cardNumber || !exp || !cvv}
            onPress={submitCard}
            className={`items-center rounded-md py-3 ${busy || !cardNumber || !exp || !cvv ? "bg-neutral-300" : "bg-primary"}`}
          >
            <Text className="text-sm font-extrabold text-white">Bayar {formatCurrency(amount)}</Text>
          </Pressable>
        </View>
      )}

      {/* ── Processing ── */}
      {phase === "processing" && (
        <View className="items-center gap-2 py-8">
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text className="text-xs text-neutral-500">Memproses pembayaran…</Text>
        </View>
      )}

      {/* ── 3DS WebView (kartu) ── */}
      {phase === "threeds" && charge?.redirectUrl3ds && (
        <View style={{ height: 420 }} className="overflow-hidden rounded-md border border-border">
          <WebView source={{ uri: charge.redirectUrl3ds }} />
        </View>
      )}

      {/* ── Instruksi bayar — render by-shape (VA / QRIS) + polling ── */}
      {phase === "instruction" && charge && (
        <View className="items-center">
          {charge.vaNumber ? (
            <View className="w-full items-center rounded-md border-[1.5px] border-border bg-primary-100 p-4">
              <Text className="text-xs text-neutral-500">Virtual Account {charge.vaBank?.toUpperCase()}</Text>
              <Text className="my-1 text-2xl font-extrabold tracking-wider text-foreground">{charge.vaNumber}</Text>
              <Text className="text-xs text-neutral-500">Transfer tepat {formatCurrency(charge.grossAmount)}</Text>
            </View>
          ) : charge.qrImageUrl ? (
            <View className="items-center">
              <Image source={{ uri: charge.qrImageUrl }} style={{ width: 220, height: 220 }} resizeMode="contain" />
              <Text className="mt-2 text-xs text-neutral-500">Scan QR untuk membayar {formatCurrency(charge.grossAmount)}</Text>
            </View>
          ) : null}
          <View className="mt-3 flex-row items-center gap-2">
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text className="text-xs text-neutral-400">Menunggu pembayaran…</Text>
          </View>
        </View>
      )}

      {/* ── Gagal ── */}
      {phase === "failed" && (
        <View className="items-center gap-3 py-6">
          <Ionicons name="close-circle" size={40} color={Colors.error} />
          <Text className="text-center text-sm text-neutral-600">{error ?? "Terjadi kesalahan."}</Text>
        </View>
      )}

      <Pressable onPress={onCancel} className="mt-3 items-center py-2">
        <Text className="text-xs font-semibold text-neutral-500">Batalkan</Text>
      </Pressable>
    </View>
  );
}
