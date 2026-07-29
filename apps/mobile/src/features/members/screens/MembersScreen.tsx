import { useState } from "react";
import { Alert, FlatList, Modal, Pressable, ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatCurrency } from "@kasirmu/format";
import type { MemberRow } from "@/src/db/schema";
import { GradientButton, Input, ScreenHeader, Text } from "@/src/shared/ui";
import { Colors, Shadow } from "@/src/shared/theme";
import { useMembers, useMemberTypes } from "@/src/queries/members";
import { addMember, updateMember, deleteMember, type MemberForm } from "../actions";

const EMPTY: MemberForm = { name: "", phone: "", email: "", address: "", memberTypeId: "" };

export function MembersScreen() {
  const members = useMembers();
  const memberTypes = useMemberTypes();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<MemberRow | null>(null);
  const [form, setForm] = useState<MemberForm | null>(null);

  const list = members.filter((m) => {
    if (m.name === "Umum") return false;
    const query = q.trim().toLowerCase();
    return !query || m.name.toLowerCase().includes(query) || m.phone.toLowerCase().includes(query);
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, memberTypeId: memberTypes[0]?.id ?? "" });
  };
  const openEdit = (m: MemberRow) => {
    setEditing(m);
    setForm({
      name: m.name,
      phone: m.phone,
      email: m.email,
      address: m.address,
      memberTypeId: m.memberTypeId,
      status: m.status,
    });
  };

  const save = () => {
    if (!form?.name.trim() || !form.phone.trim() || !form.memberTypeId) {
      return Alert.alert("Lengkapi", "Nama, telepon, & tipe member wajib diisi");
    }
    if (editing) updateMember(editing.id, form);
    else addMember(form);
    setForm(null);
  };

  const onDelete = (m: MemberRow) =>
    Alert.alert("Hapus member", m.name, [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          const r = deleteMember(m.id);
          if (!r.ok) Alert.alert("Gagal", r.error ?? "");
        },
      },
    ]);

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Kelola Member" subtitle={`${list.length} member`} />

      <View
        className="mx-4 my-3 h-12 flex-row items-center gap-2 rounded-xl bg-card px-3"
        style={Shadow.sm}
      >
        <Ionicons name="search-outline" size={18} color={Colors.textLight} />
        <TextInput
          className="flex-1 text-sm text-foreground"
          placeholder="Cari nama / telepon..."
          placeholderTextColor={Colors.textLight}
          value={q}
          onChangeText={setQ}
        />
        {q.length > 0 && (
          <Pressable onPress={() => setQ("")} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={Colors.textLight} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={list}
        keyExtractor={(m) => m.id}
        contentContainerClassName="gap-3 px-4 pb-28"
        ListEmptyComponent={
          <View className="items-center gap-3 p-10">
            <Ionicons name="people-outline" size={48} color={Colors.border} />
            <Text variant="muted">Belum ada member.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={Shadow.sm} className="flex-row items-center gap-3 rounded-2xl bg-card p-3">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-primary">
              <Text className="text-lg font-extrabold text-white">
                {item.name[0]?.toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="font-bold text-foreground" numberOfLines={1}>
                {item.name}
              </Text>
              <Text variant="muted" numberOfLines={1}>
                {item.phone} · {item.memberTypeName}
              </Text>
              <View className="mt-1 flex-row flex-wrap gap-1.5">
                {item.canCredit && (
                  <View className="rounded-md bg-success-soft px-2 py-0.5">
                    <Text className="text-[11px] font-bold text-success">Bisa Kredit</Text>
                  </View>
                )}
                {item.totalDebt > 0 && (
                  <View className="rounded-md bg-danger-soft px-2 py-0.5">
                    <Text className="text-[11px] font-bold text-danger">
                      Utang {formatCurrency(item.totalDebt)}
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => openEdit(item)}
                hitSlop={6}
                className="h-10 w-10 items-center justify-center rounded-xl bg-primary-100"
              >
                <Ionicons name="create-outline" size={18} color={Colors.primary} />
              </Pressable>
              <Pressable
                onPress={() => onDelete(item)}
                hitSlop={6}
                className="h-10 w-10 items-center justify-center rounded-xl bg-danger-soft"
              >
                <Ionicons name="trash-outline" size={18} color={Colors.error} />
              </Pressable>
            </View>
          </View>
        )}
      />

      <Pressable
        onPress={openAdd}
        style={Shadow.md}
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-secondary"
      >
        <Ionicons name="add" size={28} color={Colors.white} />
      </Pressable>

      <Modal
        visible={!!form}
        transparent
        animationType="slide"
        onRequestClose={() => setForm(null)}
      >
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setForm(null)}>
          <Pressable
            className="gap-3 rounded-t-2xl bg-card p-4"
            onPress={(e) => e.stopPropagation()}
          >
            <Text variant="title">{editing ? "Edit Member" : "Tambah Member"}</Text>
            {form ? (
              <ScrollView
                className="max-h-[60vh]"
                contentContainerClassName="gap-3"
                keyboardShouldPersistTaps="handled"
              >
                <Input
                  label="Nama *"
                  value={form.name}
                  onChangeText={(name) => setForm({ ...form, name })}
                />
                <Input
                  label="Telepon *"
                  keyboardType="phone-pad"
                  value={form.phone}
                  onChangeText={(phone) => setForm({ ...form, phone })}
                />
                <Input
                  label="Email"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={form.email}
                  onChangeText={(email) => setForm({ ...form, email })}
                />
                <Input
                  label="Alamat"
                  value={form.address}
                  onChangeText={(address) => setForm({ ...form, address })}
                />
                <Text variant="label">Tipe Member *</Text>
                <View className="flex-row flex-wrap gap-2">
                  {memberTypes.map((t) => (
                    <Pressable
                      key={t.id}
                      onPress={() => setForm({ ...form, memberTypeId: t.id })}
                      className={`rounded-lg border px-3 py-2 ${form.memberTypeId === t.id ? "border-primary bg-primary-100" : "border-border"}`}
                    >
                      <Text>
                        {t.name}
                        {t.canCredit ? " (kredit)" : ""}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <GradientButton
                  label="Simpan"
                  colors={[Colors.primary, Colors.primaryLight]}
                  onPress={save}
                />
              </ScrollView>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
