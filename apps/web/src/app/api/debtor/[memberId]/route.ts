import { NextRequest } from "next/server";
import { getDebtRecords } from "@/features/owner/debtor/api/service";
import { getMemberById } from "@/features/owner/member/api/service";
import { apiSuccess, apiNotFound, apiError, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

const RECORDS_SIZE = 10;

export async function GET(req: NextRequest, { params }: { params: Promise<{ memberId: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { memberId } = await params;
    const [member, all] = await Promise.all([
      getMemberById(memberId),
      getDebtRecords(memberId),
    ]);
    // Halaman pertama riwayat; halaman berikutnya via GET /debtor/{memberId}/records.
    const records = pageOf(all.slice(0, RECORDS_SIZE), 0, RECORDS_SIZE, all.length);
    return apiSuccess({ member, records });
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal mengambil detail piutang");
  }
}
