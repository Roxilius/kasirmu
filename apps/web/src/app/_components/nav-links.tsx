"use client";

import { useEffect, useState } from "react";
import { BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";

export interface NavLink {
  label: string;
  href: string; // hash, e.g. "#fitur"
}

export interface NavLinksProps {
  links: NavLink[];
  /** Optional class for the container; sensible default given. */
  className?: string;
}

/**
 * Tracks which section is currently in view and highlights the matching nav
 * link. Uses IntersectionObserver — no scroll handler thrashing.
 */
export function NavLinks({ links, className }: NavLinksProps) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sectionIds = links.map((l) => l.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    // Tracks which sections are currently intersecting and picks the one
    // closest to the top of the viewport as the active one.
    const visible = new Map<string, number>(); // id → intersectionRatio

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.intersectionRatio);
          } else {
            visible.delete(entry.target.id);
          }
        }

        if (visible.size === 0) {
          setActive(null);
          return;
        }

        // Pick the section with the highest visibility. Ties resolved by DOM order.
        let bestId: string | null = null;
        let bestRatio = -1;
        for (const id of sectionIds) {
          const ratio = visible.get(id);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        setActive(bestId);
      },
      {
        // Trigger when ~40% of section is visible, accounting for sticky navbar.
        rootMargin: "-15% 0px -45% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [links]);

  return (
    <nav className={className ?? "hidden items-center gap-1 text-[13.5px] md:flex"}>
      {links.map((l) => {
        const id = l.href.replace("#", "");
        const isActive = active === id;
        return (
          <a
            key={l.href}
            href={l.href}
            aria-current={isActive ? "true" : undefined}
            className={`rounded-md px-3 py-1.5 transition ${
              isActive ? "font-medium" : "text-gray-600 hover:text-gray-900"
            }`}
            style={isActive ? { background: BRAND_LIGHT, color: BRAND_DARK } : undefined}
          >
            {l.label}
          </a>
        );
      })}
    </nav>
  );
}
