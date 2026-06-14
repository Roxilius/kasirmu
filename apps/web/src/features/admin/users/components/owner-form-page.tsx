"use client";

import { useRouter } from "next/navigation";
import { useBreadcrumbLabel } from "@/features/admin/shared/components/breadcrumb-context";
import { setOwnerStatusAction, upsertOwnerAction } from "@/features/admin/users/actions";
import type { Owner } from "@kasirmu/types";
import type { OwnerFormValues } from "./owner-form";
import { OwnerForm } from "./owner-form";

interface OwnerFormPageProps {
  owner?: Owner;
}

export function OwnerFormPage({ owner }: OwnerFormPageProps) {
  const router = useRouter();

  useBreadcrumbLabel(owner?.id, owner?.business);

  async function handleSave(values: OwnerFormValues) {
    await upsertOwnerAction({
      ...values,
      nik: values.nik || undefined,
      trialEnds: values.trialEnds || undefined,
      id: owner?.id,
    });
    router.push("/admin/users");
  }

  async function handleSuspend() {
    if (!owner) return;
    await setOwnerStatusAction(owner, "suspended");
    router.push("/admin/users");
  }

  return (
    <OwnerForm owner={owner} onSave={handleSave} onSuspend={owner ? handleSuspend : undefined} />
  );
}
