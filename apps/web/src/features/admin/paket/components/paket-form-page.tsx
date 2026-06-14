"use client";

import { useRouter } from "next/navigation";
import { useBreadcrumbLabel } from "@/features/admin/shared/components/breadcrumb-context";
import { deletePaketAction, upsertPaketAction } from "@/features/admin/paket/actions";
import type { PaketFormView } from "@/features/admin/paket/api/views";
import type { PaketUpsertInput } from "@kasirmu/types";
import type { FormValues } from "./paket-form";
import { PaketForm } from "./paket-form";

export function PaketFormPage({ initialData }: { initialData: PaketFormView }) {
  const { paket, features } = initialData;
  const router = useRouter();

  useBreadcrumbLabel(paket?.id, paket?.code);

  async function handleSave(values: FormValues & { features: string[] }) {
    const input: PaketUpsertInput = { ...values, id: paket?.id };
    await upsertPaketAction(input);
    router.push("/admin/paket");
  }

  async function handleDelete() {
    if (!paket) return;
    await deletePaketAction(paket.id);
    router.push("/admin/paket");
  }

  return (
    <PaketForm
      paket={paket ?? undefined}
      features={features}
      onSave={handleSave}
      onDelete={paket ? handleDelete : undefined}
    />
  );
}
