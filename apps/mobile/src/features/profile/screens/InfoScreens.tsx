import { PlaceholderScreen } from "@/src/shared/ui";

// Layar placeholder untuk item Profil yang fiturnya belum dibuat (Perangkat & Bantuan).
// Navigasi sungguhan via route di app/(app)/*; isi menyusul.

export function PrinterScreen() {
  return (
    <PlaceholderScreen
      title="Printer Thermal"
      note="Hubungkan & atur printer thermal Bluetooth/USB. Fitur segera hadir."
    />
  );
}

export function HelpCenterScreen() {
  return (
    <PlaceholderScreen title="Pusat Bantuan" note="Panduan penggunaan & FAQ. Fitur segera hadir." />
  );
}

export function ContactOwnerScreen() {
  return (
    <PlaceholderScreen
      title="Kontak Owner"
      note="Hubungi owner toko untuk bantuan operasional. Fitur segera hadir."
    />
  );
}

export function AboutScreen() {
  return <PlaceholderScreen title="Tentang Aplikasi" note="KasirMu Mobile v1.0" />;
}
