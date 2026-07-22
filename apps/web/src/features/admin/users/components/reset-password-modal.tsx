"use client";

import { Check, Copy, KeyRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { COLORS, BRAND, ERR } from "@/shared/lib/theme";

interface ResetPasswordModalProps {
  ownerName: string;
  onConfirm: () => Promise<string>;
  onClose: () => void;
}

type Phase = "confirm" | "loading" | "done" | "error";

export function ResetPasswordModal({ ownerName, onConfirm, onClose }: ResetPasswordModalProps) {
  const [phase, setPhase] = useState<Phase>("confirm");
  const [tempPassword, setTempPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  // Lock body scroll & handle ESC
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function handleConfirm() {
    setPhase("loading");
    try {
      const pwd = await onConfirm();
      setTempPassword(pwd);
      setPhase("done");
    } catch (e) {
      setErrorMsg((e as Error).message || "Gagal mereset password.");
      setPhase("error");
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard tidak tersedia — abaikan */
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center overflow-y-auto p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl shadow-xl"
      >
        <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: COLORS.mintBg }}
            >
              <KeyRound size={16} style={{ color: BRAND }} />
            </div>
            <div>
              <div className="text-[15px] font-medium text-gray-900">Reset Password</div>
              <div className="text-[12px] text-gray-500">{ownerName}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 -mt-0.5 -mr-0.5"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5">
          {(phase === "confirm" || phase === "loading") && (
            <>
              <p className="text-[13px] text-gray-600 leading-relaxed">
                Buat password sementara baru untuk <strong>{ownerName}</strong>? Password lama akan
                tidak berlaku dan owner perlu menggantinya saat login berikutnya.
              </p>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={phase === "loading"}
                  className="px-3 py-2 text-[13px] border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-60"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={phase === "loading"}
                  className="px-3 py-2 text-[13px] text-white rounded-md disabled:opacity-60"
                  style={{ background: BRAND }}
                >
                  {phase === "loading" ? "Memproses..." : "Reset Password"}
                </button>
              </div>
            </>
          )}

          {phase === "done" && (
            <>
              <p className="text-[13px] text-gray-600 leading-relaxed mb-3">
                Password sementara berhasil dibuat. Berikan ke owner dan minta untuk segera
                menggantinya.
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-3 py-2.5 text-[14px] font-mono tracking-wide bg-gray-50 border border-gray-200 rounded-md text-gray-900 break-all">
                  {tempPassword}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-2.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50 shrink-0"
                  style={copied ? { color: BRAND, borderColor: BRAND } : undefined}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? "Tersalin" : "Salin"}
                </button>
              </div>
              <div className="flex justify-end mt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-2 text-[13px] text-white rounded-md"
                  style={{ background: BRAND }}
                >
                  Selesai
                </button>
              </div>
            </>
          )}

          {phase === "error" && (
            <>
              <p className="text-[13px] leading-relaxed" style={{ color: ERR }}>
                {errorMsg}
              </p>
              <div className="flex justify-end mt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-2 text-[13px] border border-gray-200 rounded-md hover:bg-gray-50"
                >
                  Tutup
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
