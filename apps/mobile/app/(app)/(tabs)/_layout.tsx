import { Redirect, Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/src/shared/theme";
import { useOutletStore } from "@/src/stores/outlet";
import { useShiftStore } from "@/src/stores/shift";

export default function TabsLayout() {
  const outlet = useOutletStore((s) => s.activeOutlet);
  const shift = useShiftStore((s) => s.active);
  if (!outlet) return <Redirect href="/select-outlet" />;
  if (!shift) return <Redirect href="/open-shift" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
      }}
    >
      <Tabs.Screen
        name="kasir"
        options={{
          title: "Kasir",
          tabBarIcon: ({ color }) => <Ionicons name="storefront" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="hold"
        options={{
          title: "Tersimpan",
          tabBarIcon: ({ color }) => <Ionicons name="pause-circle" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="riwayat"
        options={{
          title: "Riwayat",
          tabBarIcon: ({ color }) => <Ionicons name="time" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: "Profil",
          tabBarIcon: ({ color }) => <Ionicons name="person" size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
