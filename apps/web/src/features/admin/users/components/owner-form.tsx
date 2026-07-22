"use client";

import { ArrowLeft, Briefcase, CreditCard, Power, Save, Sparkles, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { PaketBadge, StatusBadge } from "@/features/admin/shared/components/badges";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { PhoneInput } from "@/shared/ui/phone-input";
import { COLORS, BRAND, BRAND_DARK, ERR } from "@/shared/lib/theme";
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_LABELS,
  OWNER_STATUSES,
  PAKET_NAMES,
} from "@kasirmu/constants";
import type { BusinessType, Owner, OwnerStatus, PaketName } from "@kasirmu/types";

export interface OwnerFormValues {
  name: string;
  email: string;
  phone: string;
  city: string;
  business: string;
  biz_type: BusinessType;
  nik: string;
  paket: PaketName;
  status: OwnerStatus;
  trialEnds: string;
}

export interface OwnerFormProps {
  owner?: Owner;
  onSave: (values: OwnerFormValues) => Promise<void>;
  onSuspend?: () => Promise<void>;
}

// Daftar nilai enum = @kasirmu/constants (kontrak); label = presentasi FE.
const PAKET_OPTIONS: readonly PaketName[] = PAKET_NAMES;

const STATUS_LABEL: Record<OwnerStatus, string> = {
  active: "Active",
  trial: "Trial",
  past_due: "Past Due",
  suspended: "Suspended",
};
const STATUS_OPTIONS = OWNER_STATUSES.map((value) => ({ value, label: STATUS_LABEL[value] }));

const INPUT_CLASS =
  "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-lg bg-white transition focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";

function defaultValues(owner: Owner | undefined): OwnerFormValues {
  return {
    name: owner?.name ?? "",
    email: owner?.email ?? "",
    phone: owner?.phone ?? "",
    city: owner?.city ?? "",
    business: owner?.business ?? "",
    biz_type: owner?.biz_type ?? BUSINESS_TYPES[0],
    nik: owner?.nik ?? "",
    paket: owner?.paket ?? "Starter",
    status: owner?.status ?? "trial",
    trialEnds: owner?.trialEnds ?? "",
  };
}

export function OwnerForm({ owner, onSave, onSuspend }: OwnerFormProps) {
  const isEdit = Boolean(owner);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<OwnerFormValues>({ defaultValues: defaultValues(owner) });

  const status = useWatch({ control, name: "status" });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      await onSave(values);
    });
  });

  function handleSuspend() {
    if (!onSuspend) return;
    startTransition(async () => {
      await onSuspend();
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <Link
          href="/admin/users"
          className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft size={13} />
          Kembali ke daftar Owner
        </Link>
        <div className="flex items-center gap-2">
          {isEdit && onSuspend && owner?.status !== "suspended" && (
            <button
              type="button"
              onClick={handleSuspend}
              disabled={isPending}
              className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium border rounded-lg transition disabled:opacity-60 hover:bg-gray-50"
              style={{ borderColor: COLORS.roseSoft, color: ERR }}
            >
              <Power size={13} />
              Suspend Owner
            </button>
          )}
          <button
            type="submit"
            disabled={isPending || (isEdit && !isDirty)}
            className="flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium text-white rounded-lg transition disabled:opacity-60 hover:opacity-90"
            style={{ background: BRAND }}
          >
            <Save size={13} />
            {isPending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Buat Owner"}
          </button>
        </div>
      </div>

      {/* Header gradient */}
      <div
        className="rounded-xl shadow-sm p-5 mb-3 text-white"
        style={{ backgroundImage: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})` }}
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-[18px] font-semibold shrink-0 bg-white/15 ring-1 ring-white/25">
            {isEdit ? owner?.avatar : <Sparkles size={22} />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[18px] font-semibold">
                {isEdit ? `Edit ${owner?.name}` : "Tambah Owner Baru"}
              </h2>
              {isEdit && owner && (
                <>
                  <StatusBadge status={owner.status} />
                  <PaketBadge paket={owner.paket} />
                </>
              )}
            </div>
            <p className="text-[12px] text-white/85 mt-1">
              {isEdit
                ? `${owner?.email} · Bergabung ${owner?.joined}`
                : "Avatar, tanggal bergabung, dan MRR dihitung otomatis."}
            </p>
          </div>
        </div>
      </div>

      <Section icon={User} title="Informasi Owner">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nama" error={errors.name?.message}>
            <input
              type="text"
              {...register("name", { required: "Nama wajib diisi" })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input
              type="email"
              {...register("email", {
                required: "Email wajib diisi",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Format email tidak valid",
                },
              })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Telepon">
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  className={INPUT_CLASS}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </Field>
          <Field label="Kota">
            <input type="text" {...register("city")} className={INPUT_CLASS} />
          </Field>
        </div>
      </Section>

      <Section icon={Briefcase} title="Bisnis">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nama Bisnis">
            <input type="text" {...register("business")} className={INPUT_CLASS} />
          </Field>
          <Field label="Jenis Bisnis">
            <Controller
              name="biz_type"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={BUSINESS_TYPES.map((t) => ({
                    value: t,
                    label: BUSINESS_TYPE_LABELS[t],
                  }))}
                />
              )}
            />
          </Field>
          <Field label="NIK" className="sm:col-span-2">
            <input type="text" {...register("nik")} className={INPUT_CLASS} />
          </Field>
        </div>
      </Section>

      <Section icon={CreditCard} title="Langganan">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Paket" hint="MRR dihitung dari paket terpilih">
            <Controller
              name="paket"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={PAKET_OPTIONS.map((p) => ({ value: p, label: p }))}
                />
              )}
            />
          </Field>
          <Field label="Status">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={STATUS_OPTIONS.map((s) => ({ value: s.value, label: s.label }))}
                />
              )}
            />
          </Field>
          {status === "trial" && (
            <Field label="Trial Berakhir" hint='mis. "16 Mei 2026"' className="sm:col-span-2">
              <input type="text" {...register("trialEnds")} className={INPUT_CLASS} />
            </Field>
          )}
        </div>
      </Section>
    </form>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mb-3">
      <div className="flex items-center gap-2 mb-4">
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: COLORS.brandLight }}
        >
          <Icon size={15} style={{ color: BRAND_DARK }} />
        </span>
        <span className="text-[14px] font-semibold text-gray-900">{title}</span>
      </div>
      {children}
    </div>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

function Field({ label, hint, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label className="block text-[11px] uppercase tracking-wider text-gray-500 mb-1.5">
        {label}
      </label>
      {children}
      {hint && !error && <div className="text-[10.5px] text-gray-400 mt-1">{hint}</div>}
      {error && (
        <div className="text-[10.5px] mt-1" style={{ color: ERR }}>
          {error}
        </div>
      )}
    </div>
  );
}
