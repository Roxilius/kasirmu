"use client";

import { ArrowLeft, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { CurrencyInput } from "@/shared/ui/currency-input";
import { COLORS, BRAND, ERR } from "@/shared/lib/theme";
import { fmtNumber } from "@/shared/lib/format";
import { PAKET_STATUSES, PAKET_TIERS } from "@kasirmu/constants";
import type { FeatureDefinition, Paket, PaketStatus, PaketTier } from "@kasirmu/types";

export interface PaketFormProps {
  paket?: Paket;
  features: FeatureDefinition[];
  onSave: (values: FormValues & { features: string[] }) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export interface FormValues {
  name: string;
  tier: PaketTier;
  tagline: string;
  status: PaketStatus;
  priceMonthly: number;
  priceYearly: number;
  trialDays: number;
  maxKasir: number;
  maxOutlet: number;
  maxSku: number;
}

// Daftar nilai enum = @kasirmu/constants (kontrak); label = presentasi FE.
const TIER_LABEL: Record<PaketTier, string> = {
  starter: "Starter",
  pro: "Pro",
  enterprise: "Enterprise",
};
const STATUS_LABEL: Record<PaketStatus, string> = {
  active: "Active",
  draft: "Draft",
  archived: "Archived",
};

const TIER_OPTIONS = PAKET_TIERS.map((value) => ({ value, label: TIER_LABEL[value] }));
const STATUS_OPTIONS = PAKET_STATUSES.map((value) => ({ value, label: STATUS_LABEL[value] }));

function defaultValues(paket: Paket | undefined): FormValues {
  return {
    name: paket?.name ?? "",
    tier: paket?.tier ?? "starter",
    tagline: paket?.tagline ?? "",
    status: paket?.status ?? "draft",
    priceMonthly: paket?.priceMonthly ?? 0,
    priceYearly: paket?.priceYearly ?? 0,
    trialDays: paket?.trialDays ?? 0,
    maxKasir: paket?.maxKasir ?? 1,
    maxOutlet: paket?.maxOutlet ?? 1,
    maxSku: paket?.maxSku ?? 50,
  };
}

export function PaketForm({ paket, features, onSave, onDelete }: PaketFormProps) {
  const isEdit = Boolean(paket);
  const [isPending, startTransition] = useTransition();
  const [enabledFeatures, setEnabledFeatures] = useState<Set<string>>(
    () => new Set(paket?.features ?? []),
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ defaultValues: defaultValues(paket) });

  const grouped = useMemo(() => groupFeatures(features), [features]);

  function toggleFeature(key: string) {
    setEnabledFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      await onSave({ ...values, features: Array.from(enabledFeatures) });
    });
  });

  function handleDelete() {
    if (!onDelete) return;
    startTransition(async () => {
      await onDelete();
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <Link
          href="/admin/paket"
          className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft size={13} />
          Kembali ke list
        </Link>
        <div className="flex items-center gap-2">
          {isEdit && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border rounded-md disabled:opacity-60"
              style={{ borderColor: COLORS.roseSoft, color: ERR }}
            >
              <Trash2 size={12} />
              Hapus Paket
            </button>
          )}
          <button
            type="submit"
            disabled={
              isPending || (!isDirty && enabledFeatures.size === (paket?.features.length ?? -1))
            }
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] text-white rounded-md disabled:opacity-60"
            style={{ background: BRAND }}
          >
            <Save size={13} />
            {isPending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Buat Paket"}
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <h2 className="text-[16px] font-medium text-gray-900 mb-1">
          {isEdit ? `Edit ${paket?.name}` : "Tambah Paket Baru"}
        </h2>
        <p className="text-[12px] text-gray-500">
          {isEdit
            ? `${paket?.code} · ${fmtNumber(paket?.subscriberCount ?? 0)} subscriber aktif`
            : "Atur harga, batas, dan fitur untuk paket baru."}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="text-[11px] uppercase tracking-wider text-gray-400 font-medium mb-3">
          Informasi Dasar
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nama Paket" error={errors.name?.message}>
            <input
              type="text"
              {...register("name", { required: "Nama paket wajib diisi" })}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
            />
          </Field>
          <Field label="Tier">
            <Controller
              name="tier"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={TIER_OPTIONS.map((t) => ({ value: t.value, label: t.label }))}
                />
              )}
            />
          </Field>
          <Field label="Tagline" hint="Tampil di kartu pricing." className="sm:col-span-2">
            <input
              type="text"
              {...register("tagline")}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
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
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="text-[11px] uppercase tracking-wider text-gray-400 font-medium mb-3">
          Harga
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Harga Bulanan (IDR)" hint="0 = gratis">
            <Controller
              name="priceMonthly"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  value={field.value ?? 0}
                  onChange={field.onChange}
                  className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                />
              )}
            />
          </Field>
          <Field label="Harga Tahunan (IDR)" hint="0 = tidak ditawarkan">
            <Controller
              name="priceYearly"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  value={field.value ?? 0}
                  onChange={field.onChange}
                  className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                />
              )}
            />
          </Field>
          <Field label="Free Trial (hari)" hint="0 = tanpa trial">
            <input
              type="number"
              min={0}
              {...register("trialDays", { valueAsNumber: true, min: 0 })}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
            />
          </Field>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="text-[11px] uppercase tracking-wider text-gray-400 font-medium mb-3">
          Batas Penggunaan
        </div>
        <p className="text-[11px] text-gray-500 mb-3">
          Gunakan nilai <strong>-1</strong> untuk unlimited.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Max Outlet">
            <input
              type="number"
              {...register("maxOutlet", { valueAsNumber: true })}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
            />
          </Field>
          <Field label="Max Kasir">
            <input
              type="number"
              {...register("maxKasir", { valueAsNumber: true })}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
            />
          </Field>
          <Field label="Max SKU">
            <input
              type="number"
              {...register("maxSku", { valueAsNumber: true })}
              className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
            />
          </Field>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[14px] font-medium text-gray-900">Fitur Aktif di Paket</div>
            <div className="text-[11px] text-gray-500">
              {enabledFeatures.size} dari {features.length} fitur aktif
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {grouped.map(([category, items]) => (
            <div key={category}>
              <div className="text-[10.5px] uppercase tracking-wider text-gray-400 font-medium mb-1.5">
                {category}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {items.map((f) => {
                  const checked = enabledFeatures.has(f.key);
                  return (
                    <label
                      key={f.key}
                      className="flex items-start gap-2.5 p-2.5 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50"
                      style={
                        checked ? { borderColor: BRAND, background: COLORS.mintBg } : undefined
                      }
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFeature(f.key)}
                        className="mt-0.5 accent-current"
                        style={{ accentColor: BRAND }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[12.5px] font-medium text-gray-900">{f.label}</div>
                        <div className="text-[11px] text-gray-500">{f.description}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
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
      <label className="block text-[11px] uppercase tracking-wider text-gray-500 mb-1">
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

function groupFeatures(features: FeatureDefinition[]): [string, FeatureDefinition[]][] {
  const map = new Map<string, FeatureDefinition[]>();
  for (const f of features) {
    const arr = map.get(f.category) ?? [];
    arr.push(f);
    map.set(f.category, arr);
  }
  return Array.from(map.entries());
}
