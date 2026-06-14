import { CheckCircle2, Clock } from "lucide-react";
import { BUSINESS_TYPE_LABELS } from "@kasirmu/constants";
import { InfoRow } from "@/shared/ui/kpi-card";
import { COLORS, BRAND_DARK, WARN, WARN_BG } from "@/shared/lib/theme";
import type { Owner } from "@kasirmu/types";

export function OwnerAccount({ owner }: { owner: Owner }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
      <div className="text-[15px] font-semibold text-gray-900">Detail Akun</div>
      <div className="text-[12.5px] text-gray-500 mt-0.5 mb-4">
        Informasi akun &amp; identitas owner
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
        <InfoRow label="Jenis Usaha" value={BUSINESS_TYPE_LABELS[owner.biz_type]} />
        <InfoRow label="NIK / KTP" value={owner.nik ?? "—"} />
        <InfoRow label="Tanggal Bergabung" value={owner.joined} />
        <InfoRow
          label="Email Verified"
          value={
            <span className="flex items-center gap-1" style={{ color: BRAND_DARK }}>
              <CheckCircle2 size={12} />
              Verified
            </span>
          }
        />
        <InfoRow label="Last Login" value="14 Mei 2026, 09:24" />
        <InfoRow label="Login Device" value="Web Chrome (Win 11)" />
      </div>

      {owner.trialEnds && (
        <div
          className="rounded-lg p-3 text-[12px] border mt-4"
          style={{ background: WARN_BG, color: WARN, borderColor: COLORS.goldSoft }}
        >
          <div className="flex items-center gap-1.5 font-medium mb-1">
            <Clock size={12} />
            Trial berakhir {owner.trialEnds}
          </div>
          <div className="text-[11px]">Auto-downgrade ke mode terbatas jika tidak upgrade.</div>
        </div>
      )}
    </div>
  );
}
