import { useMemo, useState } from "react";
import { Alert, FlatList, Modal, Pressable, ScrollView, TextInput, View } from "react-native";
import { agingBucket } from "@kasirmu/calc";
import { formatCurrency, formatDate, groupDigits } from "@kasirmu/format";
import type { PaymentMethodKey } from "@kasirmu/types";
import type { MemberRow } from "@/src/db/schema";
import { GradientButton, ScreenHeader, Text } from "@/src/shared/ui";
import { Colors, Shadow } from "@/src/shared/theme";
import { useMembers } from "@/src/queries/members";
import { usePaymentMethods } from "@/src/queries/catalog";
import { useDebtRecords } from "@/src/queries/debt";
import { payDebt } from "../actions";

export function DebtorScreen() {
  const members = useMembers();
  const debtRecords = useDebtRecords();
  const payMethods = usePaymentMethods().filter((m) => m.isEnabled);
  const [active, setActive] = useState<MemberRow | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethodKey>("tunai");

  const debtors = useMemo(() => members.filter((m) => m.totalDebt > 0), [members]);
  const records = useMemo(
    () =>
      active
        ? debtRecords
            .filter(
              (r) => r.memberId === active.id && r.type === "debt" && (r.outstanding ?? 0) > 0,
            )
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        : [],
    [active, debtRecords],
  );

  const pay = () => {
    if (!active) return;
    const amt = parseInt(amount || "0", 10);
    const r = payDebt({ memberId: active.id, amount: amt, method });
    if (!r.ok) return Alert.alert("Gagal", r.error);
    Alert.alert("Pembayaran tercatat", `Sisa piutang: ${formatCurrency(r.memberTotalDebtAfter)}`);
    setActive(null);
    setAmount("");
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Piutang" subtitle={`${debtors.length} member berpiutang`} />
      <FlatList
        data={debtors}
        keyExtractor={(m) => m.id}
        contentContainerClassName="gap-2 p-4"
        ListEmptyComponent={
          <Text variant="muted" className="p-8 text-center">
            Tidak ada piutang.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setActive(item)}
            style={Shadow.sm}
            className="flex-row items-center justify-between rounded-2xl bg-card p-3"
          >
            <View>
              <Text className="font-semibold">{item.name}</Text>
              <Text variant="muted">{item.phone}</Text>
            </View>
            <Text className="font-bold text-danger">{formatCurrency(item.totalDebt)}</Text>
          </Pressable>
        )}
      />

      <Modal
        visible={!!active}
        transparent
        animationType="slide"
        onRequestClose={() => setActive(null)}
      >
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setActive(null)}>
          <Pressable
            className="max-h-[85%] gap-3 rounded-t-2xl bg-card p-4"
            onPress={(e) => e.stopPropagation()}
          >
            {active ? (
              <>
                <Text variant="title">{active.name}</Text>
                <Text className="font-bold text-danger">
                  Total piutang {formatCurrency(active.totalDebt)}
                </Text>
                <ScrollView className="max-h-52">
                  {records.map((r) => (
                    <View
                      key={r.id}
                      className="flex-row items-center justify-between border-b border-border py-2"
                    >
                      <View className="flex-1">
                        <Text>{r.note ?? "Hutang"}</Text>
                        <Text variant="muted">
                          {r.dueDate ? `Jatuh tempo ${formatDate(r.dueDate)}` : ""} ·{" "}
                          {agingBucket(r.createdAt)} hari
                        </Text>
                      </View>
                      <Text className="font-semibold text-danger">
                        {formatCurrency(r.outstanding ?? 0)}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
                <Text variant="label">Nominal bayar</Text>
                <TextInput
                  value={groupDigits(amount)}
                  onChangeText={(t) => setAmount(t.replace(/\D/g, ""))}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={Colors.textLight}
                  className="h-12 rounded-lg border border-primary bg-primary-100 px-3 text-lg font-bold text-foreground"
                />
                <View className="flex-row flex-wrap gap-2">
                  {payMethods.map((m) => (
                    <Pressable
                      key={m.key}
                      onPress={() => setMethod(m.key)}
                      className={`rounded-lg border px-3 py-2 ${method === m.key ? "border-primary bg-primary-100" : "border-border"}`}
                    >
                      <Text className="text-xs">{m.label}</Text>
                    </Pressable>
                  ))}
                </View>
                <GradientButton
                  label="Catat Pembayaran"
                  colors={[Colors.primary, Colors.primaryLight]}
                  onPress={pay}
                />
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
