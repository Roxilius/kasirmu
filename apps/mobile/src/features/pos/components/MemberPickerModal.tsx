import { useState } from "react";
import { Colors } from "@/src/shared/theme";
import { View, Text, Pressable, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatCurrency } from "@kasirmu/format";
import { AppBottomSheet } from "@/src/shared/ui";
import { useMembers } from "@/src/queries/members";
import { usePosStore } from "@/src/stores/pos";

export default function MemberPickerModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const members = useMembers();
  const selectedMember = usePosStore((s) => s.selectedMember);
  const setSelectedMember = usePosStore((s) => s.setSelectedMember);
  const setIsCredit = usePosStore((s) => s.setIsCredit);
  const [search, setSearch] = useState("");

  const umum = members.find((m) => m.name === "Umum") ?? null;
  const current = selectedMember ?? umum;

  const filtered = members.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name?.toLowerCase().includes(q) ||
      m.phone?.toLowerCase().includes(q) ||
      m.memberTypeName?.toLowerCase().includes(q)
    );
  });

  const close = () => {
    onClose();
    setSearch("");
  };

  return (
    <AppBottomSheet
      visible={visible}
      onClose={close}
      header={
        <View className="border-b border-neutral-100 px-4 pb-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-extrabold text-foreground">Pilih Member</Text>
            <Pressable onPress={close} hitSlop={8}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
          <View className="mt-3 h-11 flex-row items-center gap-2 rounded-md border border-neutral-100 bg-background px-3">
            <Ionicons name="search-outline" size={18} color={Colors.textLight} />
            <TextInput
              className="flex-1 text-xs text-foreground"
              placeholder="Cari nama / no. HP / tipe..."
              placeholderTextColor={Colors.textLight}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={18} color={Colors.textLight} />
              </Pressable>
            )}
          </View>
        </View>
      }
    >
      <View className="pb-2">
        {filtered.length === 0 ? (
          <View className="items-center py-9">
            <Ionicons name="people-outline" size={52} color={Colors.border} />
            <Text className="mt-3 text-base font-bold text-neutral-500">
              Member tidak ditemukan
            </Text>
          </View>
        ) : (
          filtered.map((c) => {
            const on = current?.id === c.id;
            return (
              <Pressable
                key={c.id}
                className={`mx-4 flex-row items-center gap-3 border-b border-neutral-100 p-3 ${on ? "bg-primary-100" : ""}`}
                onPress={() => {
                  setSelectedMember(c);
                  setIsCredit(false);
                  close();
                }}
              >
                <View className="h-10 w-10 items-center justify-center rounded-full bg-primary">
                  <Text className="text-base font-extrabold text-white">{c.name?.[0]}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-foreground">{c.name}</Text>
                  <Text className="mt-0.5 text-xs text-neutral-500">
                    {c.memberTypeName}
                    {c.canCredit ? " · bisa kredit" : ""}
                    {c.totalDebt > 0 ? ` · utang ${formatCurrency(c.totalDebt)}` : ""}
                  </Text>
                </View>
                {on && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
              </Pressable>
            );
          })
        )}
      </View>
    </AppBottomSheet>
  );
}
