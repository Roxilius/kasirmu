import { useEffect } from "react";
import { Redirect } from "expo-router";
import { useAuthStore } from "@/src/features/auth";
import { useOutletStore } from "@/src/features/outlet";
import { useShiftStore } from "@/src/features/shift";

// Gate alur: kasir → pilih outlet → buka shift → tab POS. (Routing, bukan business logic.)
export default function Index() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const outlet = useOutletStore((s) => s.activeOutlet);
  const select = useOutletStore((s) => s.select);
  const shift = useShiftStore((s) => s.active);

  // Kasir dengan tepat 1 outlet → pilih otomatis, lewati layar Pilih Outlet.
  const soleOutlet = user?.outlets.length === 1 ? user.outlets[0] : null;
  useEffect(() => {
    if (status === "authenticated" && !outlet && soleOutlet) select(soleOutlet);
  }, [status, outlet, soleOutlet, select]);

  if (status !== "authenticated") return <Redirect href="/login" />;
  if (!outlet) {
    if (soleOutlet) return null; // auto-select sedang berjalan (satu frame)
    return <Redirect href="/select-outlet" />;
  }
  if (!shift) return <Redirect href="/open-shift" />;
  return <Redirect href="/kasir" />;
}
