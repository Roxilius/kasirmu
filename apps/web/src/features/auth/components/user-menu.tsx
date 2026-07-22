"use client";

import { ChevronDown, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { PublicUser } from "@/features/auth/types";
import { logoutAction } from "@/features/auth/actions";
import { COLORS, INFO_BG, WARN_BG } from "@/shared/lib/theme";

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

export function UserMenu({ user }: { user: PublicUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutAction();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const isAdmin = user.role === "SUPER_ADMIN";
  const avatarBg = isAdmin ? INFO_BG : WARN_BG;
  const avatarColor = isAdmin ? COLORS.skyDark : COLORS.goldFg2;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="w-full flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-gray-50 transition"
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
          style={{ background: avatarBg, color: avatarColor }}
        >
          {initials(user.name)}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="text-[12px] font-medium text-gray-900 truncate">{user.name}</div>
          <div className="text-[10px] text-gray-500 truncate">{user.email}</div>
        </div>
        <ChevronDown
          size={14}
          className="text-gray-400 transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-left text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <LogOut size={14} className="text-gray-500" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      )}
    </div>
  );
}
