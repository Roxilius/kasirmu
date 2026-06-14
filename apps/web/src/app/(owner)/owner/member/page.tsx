import { requireRolePage } from "@/features/auth/api/guard";
import { getMemberScreen, type MemberFilter } from "@/features/owner/member/api/views";
import { MemberView } from "@/features/owner/member";

export default async function MemberPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const tab = str(sp.tab) === "types" ? "types" : "members";

  const filter: MemberFilter = {
    tab,
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: 10,
    type: str(sp.type),
    status: str(sp.status),
  };

  const data = await getMemberScreen(filter);
  return <MemberView initialData={data} />;
}
